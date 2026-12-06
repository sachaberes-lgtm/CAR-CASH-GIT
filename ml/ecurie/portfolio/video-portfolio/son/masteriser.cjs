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
     4. un limiteur de crête vraie (ffmpeg alimiter, sur-échantillonné ×4 par le contrôle) ne touche que ce qui dépasse −1 dBTP ; la mesure
        finale est refaite et écrite (si le limiteur a dû mordre plus de 3 dB, c'est dit : le mixage des chapitres est trop compressé ou trop fort).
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
    const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', 'aresample=192000,alimiter=limit=' + lim.toFixed(6) + ':attack=1:release=60:level=disabled:asc=1,aresample=48000:filter_size=128:cutoff=0.97', '-f', 'f32le', '-ac', '2', '-'], { maxBuffer: 2 ** 31 });
    const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = can[0].length, o = [new Float32Array(n), new Float32Array(n)];
    for (let i = 0; i < n && 2 * i + 1 < x.length; i++) { o[0][i] = x[2 * i]; o[1][i] = x[2 * i + 1]; }
    return o;
  } finally { fs.rmSync(f, { force: true }); }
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
  journal.avant = avant; journal.gainDb = +gainDb.toFixed(2);
  const versions = { complet: somme(M, S, V), 'sans-musique': somme(S, V), 'musique-seule': somme(M) };
  journal.versions = {}; let completFini = null;
  for (const [nom, can] of Object.entries(versions)) {
    for (const c of can) for (let i = 0; i < n; i++) c[i] *= k;
    const brut = sonie(can), fin = brut.creteVraie > PLAFOND ? limiter(can, PLAFOND - 0.2) : can, apres = fin === can ? brut : sonie(fin);
    fs.writeFileSync(sortie + '-' + nom + '.wav', wav(fin, SR)); if (nom === 'complet') completFini = fin;
    journal.versions[nom] = { avantLimiteur: brut, apres, limiteurDb: +(Math.max(0, brut.creteVraie - apres.creteVraie)).toFixed(2) };
    console.log(nom.padEnd(14) + ' ' + apres.integre + ' LUFS · plage ' + apres.plage + ' LU · crête vraie ' + apres.creteVraie + ' dBTP' + (journal.versions[nom].limiteurDb > 3 ? ' ⚠ limiteur ' + journal.versions[nom].limiteurDb + ' dB' : ''));
  }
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
