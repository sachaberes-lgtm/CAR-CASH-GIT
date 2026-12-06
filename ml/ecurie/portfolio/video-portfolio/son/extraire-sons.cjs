/* ===== VIDÉO PORTFOLIO, SON : LES SONS DU JEU, EXTRAITS PROPRES (6/12/2026, charte-son) =====
   La banque du jeu (VERSION PRINCIPALE/sons-banque.js, cuite par atelier-son/cuire.js) : 237 sons, 395 enregistrements (une clé
   « nom#variante#base » (sfx.js : id+'#'+v+'#'+b) : variante = une autre prise du même son, base = hauteur en demi-tons). Chaque enregistrement est un MP3 32 kHz ou un WAV,
   avec 30 ms de silence en tête. On les sort tels que le jeu les joue, SECS (sans la « salle » du jeu, la réverbe du lecteur : le mixage de la
   vidéo met la sienne) :
     - décodés par ffmpeg (l'en-tête Xing/LAME retire le retard de l'encodeur : l'étalon de la banque a sa crête à 30,00 ms, vérifié ici) ;
     - coupés à la tête − 1,5 ms (la règle de sfx.js : l'attaque est à la tête exacte) ; la queue sous −90 dBFS retirée (50 ms gardées) ;
     - rééchantillonnés à 48 kHz (swr, Kaiser 128 points : ce ffmpeg n'a pas soxr), float32, leurs canaux d'origine.
   Plus les trois sons de mort en fichiers (assets/audio/death/). Le niveau du jeu (db du son, bus) est noté dans le manifeste, pas appliqué :
   l'outil de mixage l'applique. Les moteurs ne sont pas ici : ils sont calculés en direct (worklets), voir rendre-moteurs (à venir).
   usage : VIDEO_LABO=<labo> node extraire-sons.cjs      → $VIDEO_LABO/charte-son/sons/banque/*.wav + sons.json (manifeste) */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const DEPOT = path.resolve(__dirname, '..', '..', '..', '..', '..'), VP = path.join(DEPOT, 'VERSION PRINCIPALE');
const LABO = process.env.VIDEO_LABO; if (!LABO) { console.error('VIDEO_LABO manquant'); process.exit(1); }
const SORTIE = path.join(LABO, 'charte-son', 'sons', 'banque'); fs.mkdirSync(SORTIE, { recursive: true });
const SR = 48000;
const { wav } = require('./wav.cjs');

function decoder(octets) {
  /* canaux d'origine : on les lit d'abord (ffprobe), puis on décode entrelacé */
  const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', '-i', 'pipe:0'], { input: octets }).toString()).streams[0];
  const nc = info.channels, b = execFileSync('ffmpeg', ['-v', 'error', '-i', 'pipe:0', '-af', 'aresample=filter_size=128:phase_shift=12:cutoff=0.97:filter_type=kaiser:kaiser_beta=12', '-ar', String(SR), '-f', 'f32le', '-'], { input: octets, maxBuffer: 2 ** 30 });
  const f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), n = f.length / nc, can = [];
  for (let c = 0; c < nc; c++) { const x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = f[i * nc + c]; can.push(x); }
  return { can, format: info.codec_name, srOrigine: +info.sample_rate };
}
function nettoyer(can, debut) {
  const n = can[0].length, seuil = Math.pow(10, -90 / 20); let fin = n;
  while (fin > debut && can.every(x => Math.abs(x[fin - 1]) < seuil)) fin--;
  fin = Math.min(n, fin + Math.round(0.05 * SR));
  return can.map(x => x.slice(debut, fin));
}
function mesurer(can) {
  let crete = 0, e = 0; const n = can[0].length;
  for (const x of can) for (let i = 0; i < n; i++) { const v = Math.abs(x[i]); if (v > crete) crete = v; e += v * v; }
  return { duree: +(n / SR).toFixed(4), creteDb: +(20 * Math.log10(crete + 1e-12)).toFixed(1), rmsDb: +(10 * Math.log10(e / (n * can.length) + 1e-12)).toFixed(1) };
}

global.window = global; require(path.join(VP, 'sons-banque.js'));
const B = global.CCSON_BANQUE, TETE = B.tete || 0.03;
/* contrôle de l'étalon : sa crête doit tomber sur la tête (sinon le décodeur garde un retard et toutes les coupes seraient fausses) */
const et = decoder(Buffer.from(B.d.__etalon, 'base64')); let k = 0, m = 0; et.can[0].forEach((v, i) => { if (Math.abs(v) > m) { m = Math.abs(v); k = i; } });
const creteEtalon = k / SR; if (Math.abs(creteEtalon - TETE) > 0.0005) { console.error('ÉTALON : crête à ' + creteEtalon + ' s au lieu de ' + TETE + ' : décodeur à retard, on arrête'); process.exit(1); }
console.log('étalon : crête à ' + (creteEtalon * 1000).toFixed(2) + ' ms (tête ' + TETE * 1000 + ' ms) : bon');

const manifeste = { date: new Date().toISOString().slice(0, 10), source: 'VERSION PRINCIPALE/sons-banque.js + assets/audio/death', frequence: SR, coupeEnTete: +(TETE - 0.0015).toFixed(4), sons: {} };
const debut = Math.round((TETE - 0.0015) * SR);
let n = 0, octets = 0;
for (const cle of Object.keys(B.d)) {
  if (cle === '__etalon' || !B.d[cle]) continue;
  const [nom, variante, base] = cle.split('#'), meta = B.m[nom] || {};
  const d = decoder(Buffer.from(B.d[cle], 'base64')), can = nettoyer(d.can, debut);
  const fichier = nom + '__v' + variante + '_b' + base + '.wav', buf = wav(can, SR);
  fs.writeFileSync(path.join(SORTIE, fichier), buf); octets += buf.length; n++;
  const s = manifeste.sons[nom] || (manifeste.sons[nom] = { dit: meta.dit || '', famille: meta.fam || null, bus: meta.bus || null, dbDuJeu: meta.db ?? 0, bases: meta.bases || [0], prises: [] });
  s.prises.push(Object.assign({ fichier, base: +base, variante: +variante, canaux: can.length, format: d.format, frequenceOrigine: d.srOrigine }, mesurer(can)));
}
for (const f of fs.readdirSync(path.join(VP, 'assets', 'audio', 'death'))) {
  const nom = 'fichier.' + path.basename(f, path.extname(f)), d = decoder(fs.readFileSync(path.join(VP, 'assets', 'audio', 'death', f)));
  const can = nettoyer(d.can, 0), fichier = nom + '__v0_b0.wav', buf = wav(can, SR); fs.writeFileSync(path.join(SORTIE, fichier), buf); octets += buf.length; n++;
  manifeste.sons[nom] = { dit: 'son de mort en fichier : assets/audio/death/' + f, famille: 'mort', bus: 'fx', dbDuJeu: 0, bases: [0], prises: [Object.assign({ fichier, base: 0, variante: 0, canaux: can.length, format: d.format, frequenceOrigine: d.srOrigine }, mesurer(can))] };
}
fs.writeFileSync(path.join(SORTIE, '..', 'sons.json'), JSON.stringify(manifeste, null, 1));
console.log(n + ' enregistrements, ' + Object.keys(manifeste.sons).length + ' sons, ' + (octets / 1e6).toFixed(1) + ' Mo → ' + SORTIE);
