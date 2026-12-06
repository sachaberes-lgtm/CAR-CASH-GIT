/* ===== VIDÉO PORTFOLIO, SON : LIRE LA CARTE DES TEMPS (6/12/2026, charte-son) =====
   Une boucle posée dans un chapitre à l'image P (60 i/s) : où tombent ses mesures, ses temps, en images du chapitre et en échantillons (48 kHz,
   800 par image). La grille vient de carte-des-temps.json (mesurée et vérifiée à ±2 ms) : temps k à P + k·periode, mesure m à P + 4m·periode.
   « Posée à l'image P » = le premier échantillon MUSICAL du fichier (amorce AAC retirée, ce que fait ffmpeg au décodage) tombe à l'image P.
   usage : node temps.cjs <boucle> [--pose P] [--jusqua I] [--temps]          (ex. node temps.cjs neon-drive --pose 0 --jusqua 2700)
   module : const T = require('./temps.cjs'); T.grille('neon-drive', {pose: 0}).mesures → [{m, image, echantillon, t}] */
'use strict';
const path = require('path');
const CARTE = require(path.join(__dirname, 'carte-des-temps.json'));
const IPS = 60, PAR_IMAGE = 800, SR = PAR_IMAGE * IPS;

function boucle(id) { const b = CARTE.boucles[id]; if (!b) throw new Error('boucle inconnue : ' + id + ' (connues : ' + Object.keys(CARTE.boucles).join(', ') + ')'); return b; }
/* la grille d'une boucle posée à l'image `pose`, qui tourne en boucle jusqu'à l'image `jusqua` */
function grille(id, { pose = 0, jusqua = null } = {}) {
  const b = boucle(id), T = b.periode * 1 /* s */, L = b.longueurBoucle, fin = jusqua == null ? pose + L * IPS : jusqua;
  const parMesure = 4, mesures = [], temps = [];
  for (let k = 0; ; k++) {
    const t = k * T, image = pose + t * IPS; if (image >= fin) break;
    const tour = Math.floor(t / L + 1e-9), dansLaBoucle = t - tour * L;
    const e = { k, t: +t.toFixed(5), image: Math.round(image), imageExacte: +image.toFixed(3), echantillon: Math.round(pose * PAR_IMAGE + t * SR), tour, dansLaBoucle: +dansLaBoucle.toFixed(5) };
    temps.push(e); if (k % parMesure === 0) mesures.push(Object.assign({ m: k / parMesure }, e));
  }
  /* les reprises : chaque tour de boucle recommence à L·n (la boucle fait un nombre entier de mesures : une reprise = un début de mesure) */
  const reprises = []; for (let n = 1; pose + n * L * IPS < fin; n++) reprises.push({ tour: n, image: Math.round(pose + n * L * IPS), imageExacte: +(pose + n * L * IPS).toFixed(3), echantillon: Math.round(pose * PAR_IMAGE + n * L * SR) });
  return { id, bpm: b.bpm, periode: T, imagesParTemps: T * IPS, imagesParMesure: 4 * T * IPS, longueurBoucle: L, pose, mesures, temps, reprises,
    amorceDansLeFichier: b.amorceDansLeFichier, verifiee: b.grilleVerifiee, ecartMesureMs: b.ecartALaGrilleMs };
}
module.exports = { grille, boucle, CARTE };

if (require.main === module) {
  const A = process.argv.slice(2), opt = (n, d) => { const i = A.indexOf('--' + n); return i >= 0 ? A[i + 1] : d; };
  const id = A[0]; if (!id || id.startsWith('--')) { console.log('usage : node temps.cjs <boucle> [--pose P] [--jusqua I] [--temps]\nboucles : ' + Object.keys(CARTE.boucles).join(', ')); process.exit(1); }
  const g = grille(id, { pose: +opt('pose', 0), jusqua: opt('jusqua', null) == null ? null : +opt('jusqua') });
  console.log(id + ' : ' + g.bpm + ' BPM · ' + g.imagesParTemps.toFixed(4) + ' images par temps · ' + g.imagesParMesure.toFixed(4) + ' par mesure · boucle de ' + g.longueurBoucle + ' s · grille ' +
    (g.verifiee ? 'vérifiée (' + g.ecartMesureMs + ' ms)' : 'NON VÉRIFIÉE') + ' · posée à l\'image ' + g.pose + ' (dans le fichier brut, la musique commence à ' + g.amorceDansLeFichier + ' s : amorce AAC)');
  for (const e of (A.includes('--temps') ? g.temps : g.mesures)) console.log((e.m != null ? 'mesure ' + String(e.m).padStart(3) : 'temps ' + String(e.k).padStart(4)) + '  image ' + String(e.image).padStart(6) + '  (' + e.imageExacte + ')  t ' + e.t.toFixed(4) + ' s' + (e.tour ? '  tour ' + e.tour : ''));
  if (g.reprises.length) console.log('reprises de la boucle : ' + g.reprises.map(r => 'image ' + r.image + ' (' + r.imageExacte + ')').join(', '));
}
