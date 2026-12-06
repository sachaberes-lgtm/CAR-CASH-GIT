/* ===== VIDÉO PORTFOLIO, SON : LE MIXAGE D'UN CHAPITRE (6/12/2026, charte-son) =====
   Une partition JSON → le WAV du chapitre aux réglages communs (float32, 48 kHz, stéréo, EXACTEMENT images × 800 échantillons), plus ses deux
   pistes séparées (<base>-musique.wav, <base>-sons.wav) pour le mixage final (masteriser.cjs : -14 LUFS, versions sans musique / musique seule).
   usage : VIDEO_LABO=<labo> node mixer.cjs <partition.json> [--sortie <chapitre.wav>]

   LA PARTITION (instants en IMAGES du chapitre, 60 i/s ; niveaux en dB) :
   { "images": 1800,
     "musique": [ { "boucle": "garage-lofi", "pose": 0,              ← l'image où tombe le premier échantillon musical (= la mesure 0)
                    "de": 0, "a": 1800,                             ← la boucle ne joue qu'entre ces images (coupée net, ou en fondu :)
                    "fonduEntree": 0, "fonduSortie": 30, "db": -3,
                    "couche": "c3" } ],                             ← facultatif : une couche séparée (neon-drive--c3.m4a…) au lieu du mélange
     "sons": [ { "son": "piece", "image": 412, "db": 0, "st": 4,    ← st = hauteur en demi-tons, comme dans le jeu (base la plus proche, playbackRate)
                 "prise": "hasard" | 0, "pan": -0.3,                 ← pan : −1 gauche … +1 droite (loi à puissance constante)
                 "decalage": 0 } ],                                  ← en échantillons, pour un son posé entre deux images
     "creux": [ { "de": 1010, "a": 1053, "db": -12, "rampe": 6 } ],  ← la musique baisse (images, rampe en images)
     "studio": [ { "plan": "<dossier d'un film du studio>", "image": 0,   ← les SONS DU JEU posés seuls depuis le sons.json du studio, à partir de l'image du chapitre
                   "carte": { "decollage": "decollage", … },         ← facultatif : remplace la carte par défaut (CARTE_STUDIO ; null = muet)
                   "db": 0, "distanceRef": 15, "visiblesSeuls": false } ],
     "pistes": [ { "fichier": "charte-son/sons/conduite/x.wav",       ← un WAV déjà rendu (le son de conduite du jeu : conduite.html), tel quel
                   "image": 0, "de": 0, "a": 600, "db": 0, "fonduEntree": 0, "fonduSortie": 12 } ],
     "silences": [ { "impact": 1240, "duree": 30, "db": -40, "rampe": 4,  ← RÈGLE COMMUNE : 0,5 s de presque-silence (≤ −35 LUFS) avant chaque
                     "quoi": "crash" } ],                              ←   impact (crash, décollage-clé, logo) ; tout revient À l'image de l'impact
     "graine": 1 }                                                  ← le hasard des prises est fixé : même partition, même WAV au bit près
   Niveau d'un son : dbDuJeu (son niveau dans le jeu) + bus du jeu (ui −5, rec 0, fx +1, amb −4 : sfx.js) + db de la partition.
   Les sons sont SECS (sans la salle du jeu) ; la musique est la boucle du jeu telle quelle, bouclée à sa longueur exacte. */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { wav, lire } = require('./wav.cjs'), TEMPS = require('./temps.cjs'), SONIE = require('./sonie.cjs');
const DEPOT = path.resolve(__dirname, '..', '..', '..', '..', '..'), VP = path.join(DEPOT, 'VERSION PRINCIPALE');
const SR = 48000, PAR_IMAGE = 800, BUS = { ui: -5, rec: 0, fx: 1, amb: -4 };
const dbg = x => Math.pow(10, x / 20);

function decoderBoucle(f) {
  const b = execFileSync('ffmpeg', ['-v', 'error', '-i', f, '-af', 'aresample=filter_size=128:phase_shift=12:cutoff=0.97:filter_type=kaiser:kaiser_beta=12', '-ar', String(SR), '-ac', '2', '-f', 'f32le', '-'], { maxBuffer: 2 ** 31 });
  const x = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = x.length / 2, L = new Float32Array(n), R = new Float32Array(n);
  for (let i = 0; i < n; i++) { L[i] = x[2 * i]; R[i] = x[2 * i + 1]; }
  return [L, R];
}
/* lecture à vitesse variable (st) : interpolation d'Hermite à 4 points */
function hermite(x, p) {
  const i = Math.floor(p), t = p - i, a = x[i - 1] || 0, b = x[i] || 0, c = x[i + 1] || 0, d = x[i + 2] || 0;
  return b + 0.5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
}
/* LES ÉVÉNEMENTS DU STUDIO → LES SONS DU JEU. sons.json : par voiture, par image du film, [mode 1 route 2 vol 3 explosion, nitro 0/1, argent,
   km/h, distance à la caméra (m), visible 0/1, boom 0 rien · 1 coup contre une paroi · 2 boule de feu]. Un son par changement.
   LE CRASH (6/12, studio 75833355a, ch5 d'accord) : il tombe sur « boom » 0 → 1 ou 2, relevé au pas où la caisse DESSINÉE touche. Le mode,
   lui, passe à 3 un pas de jeu plus tôt que l'image : au ralenti ×0,1, 10 images trop tôt (mine A de ch5 : 215 au lieu de 225). Un sons.json
   sans cette colonne (ancien film : absente ou −1) garde mode → 3. Après la fin du rejeu, boom n'est plus relevé : la boule de feu qui suit se
   pose à l'image, dans la partition du chapitre. Le niveau suit la distance (−6 dB par doublement au-delà de distanceRef),
   la balance suit la place à l'écran (images.json, « ecran », quand le studio la donne). La nitro et le moteur ne sont pas dans la banque (calculés
   en direct dans le jeu) : rendus à part, en attendant la nitro est muette. */
const CARTE_STUDIO = { decollage: 'decollage', atterrissage: 'pose.choc', crash: 'explosion', crashLoin: 'explosion.loin', piece: 'piece', nitro: null };
function evenementsStudio(st, { labo }) {
  const dos = path.isAbsolute(st.plan) ? st.plan : path.join(labo, 'studio', 'films', st.plan), J = JSON.parse(fs.readFileSync(path.join(dos, 'sons.json'), 'utf8'));
  let ecran = null; try { const I = JSON.parse(fs.readFileSync(path.join(dos, 'images.json'), 'utf8')); if (I.images && I.images[0] && I.images[0].ecran) ecran = I.images; } catch (e) { /* pas de positions : centré */ }
  const carte = Object.assign({}, CARTE_STUDIO, st.carte || {}), ref = st.distanceRef || 15, sons = [];
  J.voitures.forEach((v, nv) => { const I = v.images; let combo = 0, dernierePiece = -99;
    const aBoom = I.some(x => typeof x[6] === 'number' && x[6] >= 0);
    for (let i = 1; i < I.length; i++) {
      const a = I[i - 1], b = I[i]; if (st.visiblesSeuls && !b[5]) continue;
      const d = Math.max(ref, b[4] || ref), db = (st.db || 0) - 20 * Math.log10(d / ref);
      let pan = 0; if (ecran && ecran[i] && ecran[i].ecran && ecran[i].ecran[nv]) { const e = ecran[i].ecran[nv], x = e.length >= 5 ? e[2] : e[0]; /* [x, y au-dessus du toit, x, y du centre, visible] */ if (typeof x === 'number') pan = Math.max(-0.7, Math.min(0.7, (x / 1920) * 2 - 1)); }
      const poser = (quoi, extra) => { const nom = carte[quoi]; if (nom) sons.push(Object.assign({ son: nom, image: (st.image || 0) + i, db, pan, origine: v.rejeu + ' ' + quoi }, extra || {})); };
      if (a[0] === 1 && b[0] === 2) poser('decollage');
      if (a[0] === 2 && b[0] === 1) poser('atterrissage');
      if (aBoom ? !(a[6] > 0) && b[6] > 0 : a[0] !== 3 && b[0] === 3) poser(d > 60 ? 'crashLoin' : 'crash');
      if (!a[1] && b[1]) poser('nitro');
      if (b[2] > a[2]) { combo = i - dernierePiece < 45 ? combo + 1 : 0; dernierePiece = i; poser('piece', { st: [0, 2, 4, 7, 9, 12, 14, 16][Math.min(7, combo)] }); }
    } });
  return sons;
}
function hasard(graine) { let s = graine >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function mixer(P, { labo = process.env.VIDEO_LABO } = {}) {
  const N = P.images * PAR_IMAGE, M = [new Float32Array(N), new Float32Array(N)], S = [new Float32Array(N), new Float32Array(N)], journal = [];
  const BANQUE = path.join(labo, 'charte-son', 'sons'), MAN = JSON.parse(fs.readFileSync(path.join(BANQUE, 'sons.json'), 'utf8'));
  const tirer = hasard(P.graine || 1);
  /* LA MUSIQUE */
  const cache = {};
  for (const m of P.musique || []) {
    const b = TEMPS.boucle(m.boucle), f = m.couche ? b.fichier.replace(/\.m4a$/, '--' + m.couche + '.m4a') : b.fichier;
    const x = cache[f] || (cache[f] = decoderBoucle(path.join(DEPOT, f)));
    const Lb = b.longueurBoucle * SR, de = Math.round((m.de ?? 0) * PAR_IMAGE), a = Math.min(N, Math.round((m.a ?? P.images) * PAR_IMAGE));
    const p0 = (m.pose ?? 0) * PAR_IMAGE + (m.depuis ? -m.depuis * SR : 0), g = dbg(m.db ?? 0);
    const fe = (m.fonduEntree || 0) * PAR_IMAGE, fs_ = (m.fonduSortie || 0) * PAR_IMAGE;
    if (x[0].length < Lb) throw new Error(m.boucle + ' : le fichier décodé (' + x[0].length + ') est plus court que la boucle (' + Lb + ')');
    for (let i = Math.max(0, de); i < a; i++) {
      const t = i - p0; if (t < 0) continue;
      const tour = Math.floor(t / Lb), q = t - tour * Lb; /* position dans la boucle (fractionnaire : la boucle ne fait pas un nombre entier d'échantillons) */
      let e = g; if (fe && i - de < fe) e *= (i - de) / fe; if (fs_ && a - i < fs_) e *= (a - i) / fs_;
      M[0][i] += e * hermite(x[0], q); M[1][i] += e * hermite(x[1], q);
    }
    journal.push('musique ' + m.boucle + (m.couche ? ' (' + m.couche + ')' : '') + ' posée à l\'image ' + (m.pose ?? 0) + ', de ' + (m.de ?? 0) + ' à ' + (m.a ?? P.images) + ', ' + (m.db ?? 0) + ' dB');
  }
  /* LES CREUX (la musique baisse) */
  if ((P.creux || []).length) {
    const env = new Float32Array(N).fill(1);
    for (const c of P.creux) { const d = c.de * PAR_IMAGE, f = c.a * PAR_IMAGE, r = (c.rampe ?? 6) * PAR_IMAGE, bas = dbg(c.db ?? -12);
      for (let i = Math.max(0, d - r); i < Math.min(N, f + r); i++) { const u = i < d ? (i - (d - r)) / r : i > f ? (f + r - i) / r : 1, v = 1 + (bas - 1) * (0.5 - 0.5 * Math.cos(Math.PI * Math.max(0, Math.min(1, u)))); env[i] = Math.min(env[i], v); } }
    for (let i = 0; i < N; i++) { M[0][i] *= env[i]; M[1][i] *= env[i]; }
  }
  /* LES SONS (ceux de la partition, puis ceux des plans du studio) */
  const lus = {}, tous = (P.sons || []).slice();
  for (const st of P.studio || []) { const e = evenementsStudio(st, { labo }); tous.push(...e); journal.push('studio ' + st.plan + ' : ' + e.length + ' sons posés'); }
  for (const s of tous) {
    const fiche = MAN.sons[s.son]; if (!fiche) throw new Error('son inconnu : ' + s.son);
    const st = s.st || 0, base = fiche.bases.reduce((m, b) => Math.abs(st - b) < Math.abs(st - m) ? b : m, fiche.bases[0]);
    const prises = fiche.prises.filter(p => p.base === base), pr = s.prise === undefined || s.prise === 'hasard' ? prises[Math.floor(tirer() * prises.length)] : prises[s.prise % prises.length];
    const x = lus[pr.fichier] || (lus[pr.fichier] = lire(path.join(BANQUE, 'banque', pr.fichier)).can);
    const vit = Math.pow(2, (st - base) / 12), g = dbg((fiche.dbDuJeu || 0) + (BUS[fiche.bus] || 0) + (s.db || 0));
    const pan = Math.max(-1, Math.min(1, s.pan || 0)), gl = g * Math.cos((pan + 1) * Math.PI / 4), gr = g * Math.sin((pan + 1) * Math.PI / 4);
    const i0 = Math.round(s.image * PAR_IMAGE + (s.decalage || 0)), n = Math.floor((x[0].length - 1) / vit);
    for (let k = 0; k < n; k++) { const i = i0 + k; if (i < 0) continue; if (i >= N) break;
      const p = k * vit, l = hermite(x[0], p), r = x.length > 1 ? hermite(x[1], p) : l;
      /* mono : centré par le pan ; stéréo : chaque canal garde le sien, le pan penche la balance */
      if (x.length > 1) { S[0][i] += l * g * Math.min(1, 1 - pan) ; S[1][i] += r * g * Math.min(1, 1 + pan); } else { S[0][i] += l * gl; S[1][i] += r * gr; } }
    journal.push('son ' + s.son + ' image ' + s.image + (st ? ' st ' + st : '') + ' prise ' + pr.fichier);
  }
  /* LES PISTES TOUTES FAITES (6/12) : un WAV déjà rendu, posé tel quel sur la piste des sons — le son de conduite du jeu (conduite.html),
     calé à l'image près sur le même plan du studio. fichier : chemin absolu ou relatif à $VIDEO_LABO ; image : où il commence dans le chapitre ;
     de / a : la tranche du fichier, en images ; db ; fonduEntree / fonduSortie en images. */
  for (const p of P.pistes || []) {
    const f = path.isAbsolute(p.fichier) ? p.fichier : path.join(labo || '', p.fichier), r = lire(f);
    if (r.sr !== SR) throw new Error(f + ' : ' + r.sr + ' Hz');
    const x = r.can.length > 1 ? r.can : [r.can[0], r.can[0]], g = dbg(p.db || 0);
    const de = Math.round((p.de || 0) * PAR_IMAGE), a = Math.min(x[0].length, p.a != null ? Math.round(p.a * PAR_IMAGE) : x[0].length), i0 = Math.round((p.image || 0) * PAR_IMAGE);
    const fe = (p.fonduEntree || 0) * PAR_IMAGE, fs = (p.fonduSortie || 0) * PAR_IMAGE, L = a - de;
    for (let k = 0; k < L; k++) { const i = i0 + k; if (i < 0) continue; if (i >= N) break;
      const e = (fe ? Math.min(1, k / fe) : 1) * (fs ? Math.min(1, (L - 1 - k) / fs) : 1);
      S[0][i] += x[0][de + k] * g * e; S[1][i] += x[1][de + k] * g * e; }
    journal.push('piste ' + path.basename(f) + ' images ' + (p.de || 0) + '-' + (a / PAR_IMAGE) + ' posée à l\'image ' + (p.image || 0) + ', ' + (p.db || 0) + ' dB');
  }
  /* LES SILENCES AVANT IMPACT (6/12, verdict SON-PRET : « 0,5 s de presque-silence, −35 LUFS ou moins, avant chaque impact ») : sur les
     `duree` images qui précèdent l'image de l'impact, TOUT baisse (musique, sons, pistes) de `db` (−40 par défaut), en `rampe` images
     (fondu en cosinus, pris AVANT la tranche) ; tout revient d'un coup À l'image de l'impact, en 64 échantillons (1,3 ms, contre le clic,
     posés juste APRÈS l'image : la tranche reste entière à `db`, et 1,3 ms d'attaque adoucie ne s'entend pas). La tranche est mesurée (BS.1770) et le mixeur le dit si elle passe −35 LUFS.
     Les impacts sont écrits dans <base>-impacts.json : masteriser.cjs les remesure après son gain. */
  const impacts = [];
  if ((P.silences || []).length) {
    const env = new Float32Array(N).fill(1), REMONTE = 64;
    for (const s of P.silences) {
      const imp = Math.round(s.impact * PAR_IMAGE), d = imp - Math.round((s.duree ?? 30) * PAR_IMAGE), r = Math.round((s.rampe ?? 4) * PAR_IMAGE), bas = dbg(s.db ?? -40);
      for (let i = Math.max(0, d - r); i < Math.min(N, imp + REMONTE); i++) {
        const v = i < d ? 1 + (bas - 1) * (0.5 - 0.5 * Math.cos(Math.PI * (i - (d - r)) / r)) : i < imp ? bas : bas + (1 - bas) * (i - imp + 1) / (REMONTE + 1);
        env[i] = Math.min(env[i], v);
      }
      impacts.push({ impact: s.impact, duree: s.duree ?? 30, db: s.db ?? -40, quoi: s.quoi || '' });
    }
    for (const X of [M, S]) for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) X[c][i] *= env[i];
  }
  const T = [new Float32Array(N), new Float32Array(N)]; let crete = 0;
  for (let c = 0; c < 2; c++) for (let i = 0; i < N; i++) { T[c][i] = M[c][i] + S[c][i]; crete = Math.max(crete, Math.abs(T[c][i])); }
  if (impacts.length) {
    const k = SONIE.ponderer(T);
    for (const m of impacts) {
      const imp = Math.round(m.impact * PAR_IMAGE); m.lufs = +SONIE.tranche(k, imp - Math.round(m.duree * PAR_IMAGE), imp).toFixed(1);
      journal.push('silence avant l\'impact image ' + m.impact + (m.quoi ? ' (' + m.quoi + ')' : '') + ' : ' + m.duree + ' images à ' + m.db + ' dB → ' + m.lufs + ' LUFS' + (m.lufs > -35 ? ' ⚠ AU-DESSUS DE −35 LUFS (baissez db, ou le son qui déborde dans la tranche)' : ''));
    }
  }
  return { total: T, musique: M, sons: S, crete, journal, impacts };
}
module.exports = { mixer };

if (require.main === module) {
  const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
  const fp = A[0]; if (!fp) { console.log('usage : VIDEO_LABO=<labo> node mixer.cjs <partition.json> [--sortie <chapitre.wav>]'); process.exit(1); }
  const P = JSON.parse(fs.readFileSync(fp, 'utf8')), sortie = path.resolve(opt('sortie', fp.replace(/\.json$/, '.wav')));
  const r = mixer(P), base = sortie.replace(/\.wav$/, '');
  fs.writeFileSync(sortie, wav(r.total, SR)); fs.writeFileSync(base + '-musique.wav', wav(r.musique, SR)); fs.writeFileSync(base + '-sons.wav', wav(r.sons, SR));
  if (r.impacts.length) fs.writeFileSync(base + '-impacts.json', JSON.stringify({ images: P.images, impacts: r.impacts }, null, 1)); else fs.rmSync(base + '-impacts.json', { force: true });
  console.log(r.journal.join('\n'));
  console.log('écrit : ' + sortie + ' (' + P.images + ' images, ' + P.images * PAR_IMAGE + ' échantillons, crête ' + (20 * Math.log10(r.crete + 1e-12)).toFixed(1) + ' dBFS' + (r.crete > 1 ? ' ⚠ AU-DESSUS DE 0 dBFS : le mixage final remettra le niveau, mais baissez les sons' : '') + ') + -musique.wav, -sons.wav');
}
