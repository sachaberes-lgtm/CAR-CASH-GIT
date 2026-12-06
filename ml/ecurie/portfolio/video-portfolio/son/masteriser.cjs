/* ===== VIDÉO PORTFOLIO, SON : LE MIXAGE FINAL À −14 LUFS (6/12/2026, charte-son ; PRÉPARÉ, à lancer par le chef sur la vidéo finie) =====
   Entrée : les WAV des chapitres, dans l'ordre, chacun avec ses pistes séparées (mixer.cjs écrit <base>.wav, <base>-musique.wav, <base>-sons.wav ;
   une piste <base>-voix.wav est prise si elle existe). Sortie : trois versions de la vidéo entière, À LA MÊME ÉCHELLE :
     <sortie>-complet.wav        musique + sons (+ voix)       → −14 LUFS intégrés, crête vraie ≤ −2 dBTP avant l'AAC (≤ −1 dBTP mesurée sur le MP4 encodé)
     <sortie>-sans-musique.wav   sons (+ voix)                 → même gain que le complet (pas renormalisé : les deux se recollent)
     <sortie>-musique-seule.wav  musique                       → même gain
   et <sortie>-mesures.json (sonie intégrée, plage, crête vraie de chaque version, gain appliqué, creux, silences avant impact).
   Les silences avant impact (mixer.cjs, « silences ») sont remesurés ici APRÈS le gain, depuis les <base>-impacts.json des chapitres.
   Étapes :
     1. chaque piste est recollée à l'échantillon près (chaque chapitre doit faire un multiple de 800 échantillons, sinon on s'arrête) ;
     2. LES CREUX POUR LA VOIX : si une piste voix existe, la musique baisse de --creux dB (−8 par défaut) quand la voix parle (enveloppe de la voix
        en fenêtres de 50 ms, seuil −45 dBFS, attaque 80 ms, relâche 400 ms) ; plus les creux donnés à la main (--creux-images "a-b:db,…",
        images de la vidéo entière) ;
     3. la sonie du complet est MESURÉE (ffmpeg ebur128, EBU R128 / ITU-R BS.1770) et UN gain linéaire l'amène à −14 LUFS ; le même gain va aux
        trois versions ;
     4. LES CRÊTES, SANS ÉCRASER LES EXPLOSIONS (6/12, demande de la chef) : d'abord un ÉCRÊTEUR DOUX sur-échantillonné ×8 (courbe tanh au-dessus
        d'un genou à 60 % du plafond, plafond −1 dBTP, --ecreteur) qui ne rabote que l'attaque des explosions, quelques millisecondes, sans
        relâchement ; puis le limiteur de crête vraie (ffmpeg alimiter, sur-échantillonné ×4) à −2,2 dBTP pour le reste. Le limiteur seul, avec
        son relâchement de 60 ms, rabaissait tout le CORPS de l'explosion : sur l'essai v4 de ch5 à −14 LUFS, −3,8 dB de sonie sur 400 ms et
        −6,8 dB sur 50 ms ; avec l'écrêteur devant : −1,7 et −3,2 dB, et l'explosion sort 1,6 dB plus forte. L'écrêteur touche 0,13 s sur
        ces 10 s, sa distorsion est ~20 dB sous l'explosion (un bruit large, qui la masque) et à −35 dB ailleurs. Le limiteur compense son
        retard (latency=1 : sans elle, 3,3 ms de décalage, qui faussaient aussi la mesure du point 6). --sans-ecreteur : l'ancienne chaîne ;
     5. le gain est REPRIS après les crêtes (jusqu'à 3 fois) pour que la sonie finale tombe à ±0,15 LU de la cible (avant : −14,7 au lieu de −14
        dès que le limiteur mordait) ;
     6. LA RÈGLE DES EXPLOSIONS est mesurée : à chaque impact déclaré (les -impacts.json) et sur les cinq plus fortes pertes du film, la sonie
        sur 50 ms et sur 400 ms comparée au même mix SANS traitement des crêtes (même gain) ; ⚠ au-delà de 3 dB perdus. Si cela arrive : l'explosion
        est trop pointue par rapport au reste du film (crête vraie plus de ~15 dB au-dessus de −14 LUFS). Remède dans le mixage du chapitre,
        pas dans le master : voir son/LISEZ-MOI.md, « Les explosions ».
   usage : node masteriser.cjs <sortie> <ch1> <ch2> … [--creux -8] [--creux-images "1200-1500:-10,…"] [--cible -14]
           (<chN> = le WAV d'un chapitre, celui sans suffixe ; ses -musique/-sons/-voix sont trouvés à côté)
   L'AAC : l'assembleur (reglages/assembler.cjs --son <sortie>-complet.wav) l'encode une seule fois, en 320 k. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync, spawnSync } = require('child_process');
const { wav, lire } = require('./wav.cjs'), SONIE = require('./sonie.cjs');
const SR = 48000, PAR_IMAGE = 800;
/* (6/12, règle de la chef) l'AAC 320 k fait remonter la crête vraie (master à −1,2 dBTP → +0,5 dans un MP4) : le limiteur vise −2 dBTP
   (−2,2 au plafond), et la crête se contrôle sur le MP4 encodé (reglages/verifier.cjs, assembler.cjs) : −1 dBTP au plus. --plafond -2 */
const PLAFOND = +((process.argv.indexOf('--plafond') >= 0 ? process.argv[process.argv.indexOf('--plafond') + 1] : null) ?? -2);
/* l'écrêteur doux : son plafond (dBTP) ; null = pas d'écrêteur (--sans-ecreteur) */
const ECRETEUR = process.argv.includes('--sans-ecreteur') ? null : +((process.argv.indexOf('--ecreteur') >= 0 ? process.argv[process.argv.indexOf('--ecreteur') + 1] : null) ?? PLAFOND + 1);
const PERTE_MAX = 3;

function recoller(fichiers) {
  const parts = fichiers.map(f => { const r = lire(f); if (r.sr !== SR) throw new Error(f + ' : ' + r.sr + ' Hz'); if (r.can[0].length % PAR_IMAGE) throw new Error(f + ' : ' + r.can[0].length + ' échantillons, pas un multiple de 800'); return r.can.length === 1 ? [r.can[0], r.can[0]] : r.can; });
  const n = parts.reduce((s, p) => s + p[0].length, 0), o = [new Float32Array(n), new Float32Array(n)]; let k = 0;
  for (const p of parts) { o[0].set(p[0], k); o[1].set(p[1], k); k += p[0].length; }
  return o;
}
function mesurer(can) {
  const f = path.join(require('os').tmpdir(), 'masteriser-' + process.pid + '.wav'); fs.writeFileSync(f, wav(can, SR));
  try {
    const r = spawnSync('ffmpeg', ['-nostats', '-hide_banner', '-i', f, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-'], { maxBuffer: 2 ** 28 });
    return { stderr: String(r.stderr || '') };
  } finally { fs.rmSync(f, { force: true }); }
}
function lireMesure(t) {
  const res = t.slice(t.lastIndexOf('Summary:'));
  return { integre: +(res.match(/I:\s+(-?[\d.]+) LUFS/) || [0, NaN])[1], plage: +(res.match(/LRA:\s+(-?[\d.]+) LU/) || [0, NaN])[1], creteVraie: +(res.match(/Peak:\s+(-?[\d.]+|-inf) dBFS/) || [0, NaN])[1] };
}
function sonie(can) { const m = lireMesure(mesurer(can).stderr); return { integre: m.integre, plage: m.plage, creteVraie: m.creteVraie }; }
function limiter(can, plafondDb) {
  const f = path.join(require('os').tmpdir(), 'masteriser-l-' + process.pid + '.wav'); fs.writeFileSync(f, wav(can, SR));
  try {
    const lim = Math.pow(10, plafondDb / 20);
    const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', 'aresample=192000,alimiter=limit=' + lim.toFixed(6) + ':attack=1:release=60:level=disabled:asc=1:latency=1,aresample=48000:filter_size=128:cutoff=0.97', '-f', 'f32le', '-ac', '2', '-'], { maxBuffer: 2 ** 31 });
    const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = can[0].length, o = [new Float32Array(n), new Float32Array(n)];
    for (let i = 0; i < n && 2 * i + 1 < x.length; i++) { o[0][i] = x[2 * i]; o[1][i] = x[2 * i + 1]; }
    return o;
  } finally { fs.rmSync(f, { force: true }); }
}
/* L'ÉCRÊTEUR DOUX, sur-échantillonné ×8 par ffmpeg, par tranches de 10 s (seules celles qui passent le genou sont traitées ; 0,1 s de
   recouvrement de chaque côté, jeté au retour) : au-dessus du genou g = 0,6 × plafond, |y| = g + (p − g)·tanh((|x| − g)/(p − g)), jamais au-dessus
   du plafond p. Sous le genou, rien ne change. */
function ecreter(can, plafondDb) {
  const p = Math.pow(10, plafondDb / 20), g = 0.6 * p, n = can[0].length, T = 10 * SR, B = Math.round(0.1 * SR), o = can.map(c => Float32Array.from(c));
  const tmp = path.join(require('os').tmpdir(), 'masteriser-e-' + process.pid); let touches = 0;
  for (let t0 = 0; t0 < n; t0 += T) {
    const t1 = Math.min(n, t0 + T); let depasse = false;
    for (let i = t0; i < t1 && !depasse; i++) depasse = Math.abs(can[0][i]) > g * 0.9 || Math.abs(can[1][i]) > g * 0.9;
    if (!depasse) continue;
    const a = Math.max(0, t0 - B), b = Math.min(n, t1 + B), m = b - a;
    try {
      fs.writeFileSync(tmp + '.wav', wav([can[0].subarray(a, b), can[1].subarray(a, b)], SR));
      const h = execFileSync('ffmpeg', ['-v', 'error', '-i', tmp + '.wav', '-af', 'aresample=384000:filter_size=128:cutoff=0.97', '-f', 'f32le', '-ac', '2', '-'], { maxBuffer: 2 ** 30 });
      const x = new Float32Array(h.buffer.slice(h.byteOffset, h.byteOffset + h.length));
      for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > g) { x[i] = Math.sign(x[i]) * (g + (p - g) * Math.tanh((v - g) / (p - g))); touches++; } }
      fs.writeFileSync(tmp + '.raw', Buffer.from(x.buffer));
      const r = execFileSync('ffmpeg', ['-v', 'error', '-f', 'f32le', '-ar', '384000', '-ac', '2', '-i', tmp + '.raw', '-af', 'aresample=48000:filter_size=128:cutoff=0.97', '-f', 'f32le', '-ac', '2', '-'], { maxBuffer: 2 ** 30 });
      const y = new Float32Array(r.buffer.slice(r.byteOffset, r.byteOffset + r.length));
      for (let i = t0; i < t1; i++) { const j = i - a; if (2 * j + 1 < y.length && j < m) { o[0][i] = y[2 * j]; o[1][i] = y[2 * j + 1]; } }
    } finally { fs.rmSync(tmp + '.wav', { force: true }); fs.rmSync(tmp + '.raw', { force: true }); }
  }
  return { can: o, secondesTouchees: +(touches / 2 / (8 * SR)).toFixed(3) };
}
/* les crêtes : écrêteur doux (si demandé) puis limiteur ; le gain est repris jusqu'à ce que la sonie tombe sur la cible */
function cretes(can, cible) {
  let k = 1, fin = can, m = sonie(can), info = { reprises: 0, ecreteurSecondes: 0 };
  for (let essai = 0; essai < 4; essai++) {
    const x = k === 1 ? can : can.map(c => c.map(v => v * k)), brut = sonie(x);
    if (brut.creteVraie <= PLAFOND) { fin = x; m = brut; break; }
    const e = ECRETEUR !== null ? ecreter(x, ECRETEUR) : { can: x, secondesTouchees: 0 };
    fin = limiter(e.can, PLAFOND - 0.2); m = sonie(fin); info.ecreteurSecondes = e.secondesTouchees; info.avantCretes = brut;
    if (cible === null || Math.abs(m.integre - cible) <= 0.15 || essai === 3) break;
    k *= Math.pow(10, (cible - m.integre) / 20); info.reprises++;
  }
  info.gainRepris = +(20 * Math.log10(k)).toFixed(2);
  return { fin, mesure: m, info, ref: k === 1 ? can : can.map(c => c.map(v => v * k)) };
}
/* LA PERTE DES EXPLOSIONS : sonie sur 50 ms et 400 ms, mix traité contre mix brut au même gain, par blocs de 10 ms */
function blocs(can) { const k = SONIE.ponderer(can), b = 480, nb = Math.floor(k[0].length / b), e = new Float64Array(nb);
  for (let j = 0; j < nb; j++) { let s = 0; for (const c of k) for (let i = j * b; i < (j + 1) * b; i++) s += c[i] * c[i]; e[j] = s / b; } return e; }
function perte(eRef, eFin, j0, j1) {
  const L = (e, a, w) => { let s = 0; for (let j = a; j < a + w; j++) s += e[j]; return -0.691 + 10 * Math.log10(s / w + 1e-30); };
  let r = { p50: 0, p400: 0, sonie50: -Infinity, sonie400: -Infinity };
  for (const [w, cle] of [[5, '50'], [40, '400']]) for (let j = Math.max(0, j0); j + w <= Math.min(eRef.length, j1 + w); j++) {
    const a = L(eRef, j, w), b = L(eFin, j, w); if (a < -40) continue;
    if (a - b > r['p' + cle]) r['p' + cle] = +(a - b).toFixed(1); r['sonie' + cle] = Math.max(r['sonie' + cle], +b.toFixed(1));
  }
  return r;
}
/* enveloppe de la voix → gain de la musique (1 = rien, bas = creux) */
function creuxVoix(voix, creuxDb) {
  const n = voix[0].length, w = Math.round(0.05 * SR), seuil = Math.pow(10, -45 / 20), bas = Math.pow(10, creuxDb / 20), g = new Float32Array(n);
  const aA = Math.exp(-1 / (0.08 * SR)), aR = Math.exp(-1 / (0.4 * SR)); let v = 1;
  for (let i0 = 0; i0 < n; i0 += w) { let e = 0; const i1 = Math.min(n, i0 + w); for (let i = i0; i < i1; i++) e += voix[0][i] * voix[0][i] + voix[1][i] * voix[1][i];
    const parle = Math.sqrt(e / (2 * (i1 - i0))) > seuil, cible = parle ? bas : 1;
    for (let i = i0; i < i1; i++) { const a = cible < v ? aA : aR; v = cible + (v - cible) * a; g[i] = v; } }
  return g;
}

if (require.main === module) {
  const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
  const libres = A.filter((x, i) => !x.startsWith('--') && !(i > 0 && A[i - 1].startsWith('--')));
  const [sortie, ...chs] = libres; if (!sortie || !chs.length) { console.log('usage : node masteriser.cjs <sortie> <ch1.wav> <ch2.wav> … [--creux -8] [--creux-images "a-b:db,…"] [--cible -14]'); process.exit(1); }
  const base = f => f.replace(/\.wav$/, ''), existe = f => fs.existsSync(f);
  const M = recoller(chs.map(f => base(f) + '-musique.wav')), S = recoller(chs.map(f => base(f) + '-sons.wav'));
  const aVoix = chs.every(f => existe(base(f) + '-voix.wav')), V = aVoix ? recoller(chs.map(f => base(f) + '-voix.wav')) : null, n = M[0].length;
  if (S[0].length !== n || (V && V[0].length !== n)) throw new Error('pistes de longueurs différentes');
  const journal = { chapitres: chs.map(f => path.basename(f)), images: n / PAR_IMAGE, voix: !!V, creux: [] };
  let g = V ? creuxVoix(V, +opt('creux', -8)) : null;
  for (const c of (opt('creux-images', '') || '').split(',').filter(Boolean)) {
    const [ab, db] = c.split(':'), [a, b] = ab.split('-').map(Number), bas = Math.pow(10, +db / 20), r = 6 * PAR_IMAGE; g = g || new Float32Array(n).fill(1);
    for (let i = Math.max(0, a * PAR_IMAGE - r); i < Math.min(n, b * PAR_IMAGE + r); i++) { const u = i < a * PAR_IMAGE ? (i - (a * PAR_IMAGE - r)) / r : i > b * PAR_IMAGE ? (b * PAR_IMAGE + r - i) / r : 1; g[i] = Math.min(g[i], 1 + (bas - 1) * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u))))); }
    journal.creux.push({ de: a, a: b, db: +db });
  }
  if (g) for (let i = 0; i < n; i++) { M[0][i] *= g[i]; M[1][i] *= g[i]; }
  const somme = (...P) => [0, 1].map(c => { const o = new Float32Array(n); for (const p of P) if (p) for (let i = 0; i < n; i++) o[i] += p[c][i]; return o; });
  const complet = somme(M, S, V), avant = sonie(complet), cible = +opt('cible', -14), gainDb = cible - avant.integre, k = Math.pow(10, gainDb / 20);
  journal.avant = avant;
  const versions = { complet: somme(M, S, V), 'sans-musique': somme(S, V), 'musique-seule': somme(M) };
  journal.versions = {}; let completFini = null, completRef = null, kRepris = 1;
  for (const [nom, can] of Object.entries(versions)) {
    for (const c of can) for (let i = 0; i < n; i++) c[i] *= k;
    /* le complet fixe la reprise du gain ; les deux autres prennent la même (elles se recollent au complet) */
    const r = cretes(can, nom === 'complet' ? cible : null);
    if (nom === 'complet') { kRepris = Math.pow(10, r.info.gainRepris / 20); completRef = r.ref; }
    const fin = nom === 'complet' || kRepris === 1 ? r.fin : cretes(can.map(c => c.map(v => v * kRepris)), null).fin, apres = nom === 'complet' ? r.mesure : sonie(fin);
    fs.writeFileSync(sortie + '-' + nom + '.wav', wav(fin, SR)); if (nom === 'complet') completFini = fin;
    journal.versions[nom] = { avantCretes: r.info.avantCretes || r.mesure, apres, ecreteur: ECRETEUR, ecreteurSecondes: r.info.ecreteurSecondes, gainReprisDb: nom === 'complet' ? r.info.gainRepris : +(20 * Math.log10(kRepris)).toFixed(2) };
    console.log(nom.padEnd(14) + ' ' + apres.integre + ' LUFS · plage ' + apres.plage + ' LU · crête vraie ' + apres.creteVraie + ' dBTP' + (nom === 'complet' ? ' · écrêteur ' + (ECRETEUR === null ? 'non' : ECRETEUR + ' dBTP, ' + r.info.ecreteurSecondes + ' s touchées') + ' · gain repris ' + r.info.gainRepris + ' dB' : ''));
  }
  journal.gainDb = +(gainDb + 20 * Math.log10(kRepris)).toFixed(2);
  /* LA RÈGLE DES EXPLOSIONS (≤ 3 dB perdus sur 50 ms et sur 400 ms), aux impacts déclarés et aux cinq pires endroits du film */
  const eRef = blocs(completRef), eFin = blocs(completFini); journal.explosions = [];
  { let decal = 0; for (const f of chs) { const fi = base(f) + '-impacts.json', images = lire(base(f) + '-sons.wav').can[0].length / PAR_IMAGE;
      if (existe(fi)) for (const m of JSON.parse(fs.readFileSync(fi, 'utf8')).impacts) { const j = Math.round((decal + m.impact) * PAR_IMAGE / 480);
        journal.explosions.push(Object.assign({ image: decal + m.impact, quoi: m.quoi || 'impact', chapitre: path.basename(f) }, perte(eRef, eFin, j - 10, j + 100))); }
      decal += images; } }
  const pires = []; for (let j = 0; j + 5 <= eRef.length; j += 5) { const p = perte(eRef, eFin, j, j + 1); if (p.p50 > 0.5) pires.push({ j, p }); }
  pires.sort((a, b) => b.p.p50 - a.p.p50); const pris = [];
  for (const x of pires) { if (pris.length >= 5) break; if (pris.some(y => Math.abs(y.j - x.j) < 100)) continue; pris.push(x);
    if (!journal.explosions.some(e => Math.abs(e.image * PAR_IMAGE / 480 - x.j) < 100)) journal.explosions.push(Object.assign({ image: Math.round(x.j * 480 / PAR_IMAGE), quoi: 'crête (trouvée)' }, perte(eRef, eFin, x.j - 10, x.j + 100))); }
  for (const e of journal.explosions) { e.ok = e.p50 <= PERTE_MAX && e.p400 <= PERTE_MAX;
    console.log((e.ok ? '  ' : '⚠ ') + 'explosion image ' + e.image + ' (' + e.quoi + ') : perdu ' + e.p50 + ' dB sur 50 ms, ' + e.p400 + ' dB sur 400 ms (sonie 400 ms ' + e.sonie400 + ' LUFS)' + (e.ok ? '' : ' — plus de ' + PERTE_MAX + ' dB : voir son/LISEZ-MOI.md, « Les explosions »')); }
  /* LES SILENCES AVANT IMPACT, REMESURÉS APRÈS LE GAIN (règle commune : ≤ −35 LUFS sur la tranche) : les <base>-impacts.json écrits par
     mixer.cjs, décalés de la place de leur chapitre dans la vidéo */
  journal.silences = []; let decal = 0; const kc = SONIE.ponderer(completFini);
  for (const f of chs) {
    const fi = base(f) + '-impacts.json', images = lire(base(f) + '-sons.wav').can[0].length / PAR_IMAGE;
    if (existe(fi)) for (const m of JSON.parse(fs.readFileSync(fi, 'utf8')).impacts) {
      const imp = (decal + m.impact) * PAR_IMAGE, l = +SONIE.tranche(kc, imp - m.duree * PAR_IMAGE, imp).toFixed(1);
      journal.silences.push({ chapitre: path.basename(f), image: decal + m.impact, quoi: m.quoi, lufs: l, ok: l <= -35 });
      if (l > -35) console.log('⚠ silence avant l\'impact image ' + (decal + m.impact) + ' (' + path.basename(f) + (m.quoi ? ', ' + m.quoi : '') + ') : ' + l + ' LUFS après le gain, au-dessus de −35');
    }
    decal += images;
  }
  if (journal.silences.length) console.log('silences avant impact : ' + journal.silences.filter(x => x.ok).length + '/' + journal.silences.length + ' à −35 LUFS ou moins (le plus fort : ' + Math.max(...journal.silences.map(x => x.lufs)) + ' LUFS)');
  fs.writeFileSync(sortie + '-mesures.json', JSON.stringify(journal, null, 1));
  console.log('gain ' + journal.gainDb + ' dB (complet mesuré à ' + avant.integre + ' LUFS) → ' + sortie + '-{complet,sans-musique,musique-seule}.wav');
}
