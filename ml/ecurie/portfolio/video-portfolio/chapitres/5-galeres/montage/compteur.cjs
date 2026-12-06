/* ===== LE CHIFFRE DU COMPTEUR DU JEU, IMAGE PAR IMAGE, POUR UN FILM DU STUDIO (6/12/2026, ch5 : verdict de l'essai v1, point 1) =====
   ⚠ RETIRÉ DU MONTAGE (6/12, ~11 h, règle etat/studio-regle-kmh.md) : il avait une image de jeu de retard (354 images à plus de ±1 sur B,
   mesure du studio). La vérité est la 4e colonne de sons.json d'un film tourné avec le studio ≥ 62ad55a0a. Gardé pour l'histoire.
   Le compteur du jeu affiche :
     sur la route  : |vF| × 3,6 × SPD × vitMult()       (code/moteur/boucle-2-conduite.js:140, spdMult = vitMult() l. 86)
     en vol        : volH(fallVel) × 3,6 × SPD           (code/moteur/boucle-3-physique.js:392 : la vitesse d'AVANCE, sans vitMult)
     puis elSpeed.textContent = Math.round(speedKmh)      (code/moteur/boucle-6-hud.js)
   La trajectoire du jeu (code/moteur/enregistreur-jeu.js:70 et 88), ~10 fois par seconde, donne :
     kmh = |vA| × SPD × 3,6 sur la route, la NORME 3D de fallVel × SPD × 3,6 en vol ; vm = vitMult() ; y = la hauteur (m, arrondie).
   D'où, par échantillon : route → kmh × vm ; vol → √(kmh² − vy²), vy = dy/dt × 3,6 (différence centrée sur y) ; mort → aucun.
   Puis, pour chaque image du film : interpolation au temps de course de l'image (images.json du studio). L'erreur d'arrondi de y (1 m sur
   ~0,23 s) ne touche la vitesse horizontale qu'au second ordre (< 1 km/h à 1 500 km/h).
   On n'utilise PAS la colonne km/h de sons.json du studio : avant fb81b419c elle valait |vA| × 3,6 (sans SPD), depuis elle lit elSpeed, qui
   vaut 0 sur nos films (signalé au studio).
   Sortie : une copie de sons.json dont la colonne km/h est le chiffre du compteur (entier ; −1 = mort ou inconnu), + un journal par échantillon.
   usage : node compteur.cjs <dossier du film du studio> <trajectoire .json.gz (partie du casting ou trajectoire)> <dossier de sortie> */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const [FILM, TRAJ, SORTIE] = process.argv.slice(2);
if (!SORTIE) { console.error('usage : node compteur.cjs <film> <trajectoire.json.gz> <sortie>'); process.exit(1); }
const lire = f => JSON.parse(/\.gz$/.test(f) ? zlib.gunzipSync(fs.readFileSync(f)) : fs.readFileSync(f, 'utf8'));
const T0 = lire(TRAJ), T = T0.partie || T0, C = T.cols, E = T.ech;
const ci = n => { const i = C.indexOf(n); if (i < 0) throw new Error('colonne absente : ' + n); return i; };
const iT = ci('t'), iM = ci('m'), iK = ci('kmh'), iV = ci('vm'), iY = ci('y');
/* le compteur de chaque échantillon */
const ech = E.map((r, i) => {
  const m = r[iM];
  if (m === 0) return { t: r[iT], m, kmh: r[iK], vm: r[iV], compteur: r[iK] * r[iV] };
  if (m === 1 || m === 2) {
    const a = E[Math.max(0, i - 1)], b = E[Math.min(E.length - 1, i + 1)], dt = b[iT] - a[iT];
    const vy = dt > 0 ? (b[iY] - a[iY]) / dt * 3.6 : 0;
    return { t: r[iT], m, kmh: r[iK], vm: r[iV], vy: Math.round(vy), compteur: Math.sqrt(Math.max(0, r[iK] * r[iK] - vy * vy)) };
  }
  return { t: r[iT], m, kmh: r[iK], vm: r[iV], compteur: null };
});
const auTemps = t => {
  let j = 1; while (j < ech.length - 1 && ech[j].t < t) j++;
  const p = ech[j - 1], q = ech[j];
  if (p.compteur == null && q.compteur == null) return null;
  if (p.compteur == null) return t >= q.t ? q.compteur : null;
  if (q.compteur == null) return t <= q.t ? p.compteur : null;
  const u = Math.max(0, Math.min(1, (t - p.t) / ((q.t - p.t) || 1)));
  return p.compteur + u * (q.compteur - p.compteur);
};
const IM = JSON.parse(fs.readFileSync(path.join(FILM, 'images.json'), 'utf8'));
const SO = JSON.parse(fs.readFileSync(path.join(FILM, 'sons.json'), 'utf8'));
const V = SO.voitures[0].images;
if (V.length !== IM.images.length) throw new Error('sons.json et images.json n\'ont pas le même nombre d\'images');
let vols = 0;
V.forEach((x, k) => {
  const t = IM.images[k].course, c = x[0] === 3 ? null : auTemps(t);
  x[3] = c == null ? -1 : Math.round(c);
  if (x[0] === 2) vols++;
});
SO.aide = 'COPIE ch5 de sons.json : la colonne km/h est le chiffre AFFICHE par le compteur du jeu (entier, -1 = mort ou inconnu), recalculé par '
  + 'chapitres/5-galeres/montage/compteur.cjs depuis la trajectoire du jeu (route : kmh x vm ; vol : vitesse horizontale). Le reste est celui du studio. '
  + 'Aide du studio : ' + SO.aide;
SO.compteur = { trajectoire: path.basename(TRAJ), film: path.basename(FILM), imagesEnVol: vols };
fs.mkdirSync(SORTIE, { recursive: true });
fs.writeFileSync(path.join(SORTIE, 'sons.json'), JSON.stringify(SO));
fs.copyFileSync(path.join(FILM, 'images.json'), path.join(SORTIE, 'images.json'));
const t0 = IM.images[0].course, t1 = IM.images[IM.images.length - 1].course;
fs.writeFileSync(path.join(SORTIE, 'compteur-journal.json'), JSON.stringify({ film: FILM, trajectoire: TRAJ, echantillons: ech.filter(e => e.t >= t0 - 0.2 && e.t <= t1 + 0.2) }, null, 0));
console.log(path.basename(FILM), ': ', V.length, 'images ;', vols, 'en vol ; vm vus :', [...new Set(ech.filter(e => e.t >= t0 && e.t <= t1).map(e => e.vm))].join(', '));
