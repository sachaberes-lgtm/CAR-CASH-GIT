#!/usr/bin/env node
/* ===== CHAPITRE 6, PARTIE 1 : LA PARTITION DU SON (6/12/2026, session ch6 ; verdict partie 1 v1, point 4 : « le son n'est pas fini ») =====
   Ecrit la partition de son/mixer.cjs pour les 860 images de la partie 1 (DECOUPAGE.md, colonne « son ») :
     10        le son du titre (ui.banniere : la charte ne fixe pas de son de titre ; « impact grave » de la banque) ;
     70        le volet qui ouvre l'ecran en deux (ui.volet) ;
     130-309   UN TIC PAR DECISION, a gauche la main humaine, a droite la main de robot, cale sur les decisions du rejeu (la trace sans ecran des
               rejeux filmes, si elle refait la meme course ; sinon les appuis du journal des touches), place a l'image du film ou le temps de
               course de chaque film passe cette decision (au ralenti x 0,25 : 2,5 tics par seconde a gauche, 5 a droite ; la rampe les accelere) ;
     moteurs   les deux sons de conduite (son/conduite.html, &palier=30) : la main de robot de 10 a 830, la main humaine de 70 (sa moitie s'ouvre)
               a sa mort ;
     studio    decollages et poses de chaque voiture (sons.json du film ; -3 dB sur les poses), dans SA moitie (pan -0,6 / +0,6, puis 0 quand le
               robot a tout l'ecran) ; l'humaine seulement a partir de 70 ; son crash a -12 dB (le limiteur du master mordait de 6 dB a -6), sur la colonne « boom » du studio si elle existe ;
     600-689   la nappe (niv-altitude, couche ACCORDS) ; 690-829 la montee : BASSE, puis RYTHME et GROSSE CAISSE, chacune sur un temps ;
     830-859   silence : tout est coupe a 830 avec un fondu de 3 images (option --couper, apres le mixage).
   usage : node son-partie1.cjs partition <film humain> <film robot> <sortie.json> [--trace-h <trace.json>] [--trace-r <trace.json>]
                 [--rejeu-h <rejeu.json>] [--rejeu-r <rejeu.json>] [--conduite-h <wav relatif au labo>] [--conduite-r <wav>]
           node son-partie1.cjs couper <base.wav> <image> [fondu]     (base.wav, base-musique.wav, base-sons.wav : zero apres l'image) */
'use strict';
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? A[i + 1] : d; };
global.window = {}; require('../animatique/decoupage.js'); const D = window.DECOUPAGE;

if (A[0] === 'couper') {
  const { wav, lire } = require('../../../son/wav.cjs');
  const base = A[1].replace(/\.wav$/, ''), img = +A[2], fondu = +(A[3] || 3);
  for (const f of [base + '.wav', base + '-musique.wav', base + '-sons.wav']) {
    if (!fs.existsSync(f)) continue; const r = lire(f), a = (img - fondu) * 800, b = img * 800;
    for (const c of r.can) for (let i = a; i < c.length; i++) c[i] *= i >= b ? 0 : 1 - (i - a) / (b - a);
    fs.writeFileSync(f, wav(r.can, r.sr)); console.log('coupe a ' + img + ' (fondu ' + fondu + ') : ' + path.basename(f)); }
  process.exit(0);
}

const [, FH, FR, SORTIE] = A;
const lireJ = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const SH = lireJ(path.join(FH, 'sons.json')), SR = lireJ(path.join(FR, 'sons.json'));
const IH = lireJ(path.join(FH, 'images.json')).images, IR = lireJ(path.join(FR, 'images.json')).images;
const N = D.tempsFort, sons = [], bilan = {};
/* l'image du film (avec la fraction, en echantillons) ou le temps de course d'un film passe t (s) */
function imageDe(IM, t) { for (let f = 0; f < IM.length - 1; f++) { const a = IM[f].course, b = IM[f + 1].course; if (a <= t && t < b) return [f, Math.round((t - a) / (b - a) * 800)]; } return null; }
/* les decisions : la trace (images de course ou le cerveau a decide) ou, faute de mieux, les appuis du journal des touches */
function decisions(trace, rejeu) {
  if (trace && fs.existsSync(trace)) { const T = lireJ(trace); return { source: 'trace ' + path.basename(trace), images: T.decisions.map(x => Array.isArray(x) ? x[0] : x.image != null ? x.image : Math.round(x.t * 60)) }; }   /* epreuve-trace.js : { t (s de course), volant… } */
  const R = lireJ(rejeu), out = []; let i = 0; for (const [, n, l] of R.touches.matchAll(/(\d*)([A-Za-z])/g)) { i += +(n || 0); if (l === l.toUpperCase()) out.push(i); }
  return { source: 'appuis du journal ' + path.basename(rejeu), images: [...new Set(out)] };
}
for (const [cote, IM, tr, rj, pan, st] of [['humaine', IH, opt('trace-h'), opt('rejeu-h'), -0.6, 0], ['robot', IR, opt('trace-r'), opt('rejeu-r'), 0.6, 5]]) {
  if (!tr && !rj) continue; const d = decisions(tr, rj); let n = 0;
  for (const g of d.images) { const p = imageDe(IM, g / 60); if (!p || p[0] < D.ralenti[0] || p[0] >= D.rampe[1]) continue;
    sons.push({ son: 'alerte.tic', image: p[0], decalage: p[1], db: -8, pan, st, prise: 0, origine: cote + ' decision ' + g }); n++; }
  bilan['tics ' + cote] = n + ' (' + d.source + ')';
}
/* les evenements du studio, chacun dans sa moitie */
let FM = N; for (let f = 0; f < N; f++) if (SH.voitures[0].images[f][0] === 3) { FM = f; break; }
for (const [cote, S, pan] of [['humaine', SH, -0.6], ['robot', SR, 0.6]]) {
  const I = S.voitures[0].images, boom = I.some(x => x.length > 6 && x[6] > 0); let crash = false;
  for (let i = 1; i < N; i++) { const a = I[i - 1], b = I[i], p = cote === 'robot' && i >= FM + D.apresMort.attente + D.apresMort.fermeture ? 0 : pan;
    if (cote === 'humaine' && i < D.partage[0]) continue; if (cote === 'robot' && i < D.titre[0]) continue;
    if (a[0] === 1 && b[0] === 2) sons.push({ son: 'decollage', image: i, db: -3, pan: p, origine: cote + ' decollage' });
    if (a[0] === 2 && b[0] === 1) sons.push({ son: 'pose.choc', image: i, db: -10, pan: p, origine: cote + ' pose' });   /* -10 : a -6 les poses (440, 314, 295) faisaient mordre le limiteur du maitre de 3,9 dB */
    const choc = boom ? (!crash && b[6] > 0) : (a[0] !== 3 && b[0] === 3);
    if (choc) { crash = true; sons.push({ son: 'explosion', image: i, db: -12, pan: p, origine: cote + ' crash (' + (boom ? 'boom' : 'mode 3') + ')' }); bilan['crash ' + cote] = i; } }
}
sons.push({ son: 'ui.banniere', image: D.titre[0], db: -4, origine: 'titre' }, { son: 'ui.volet', image: D.partage[0], db: -8, origine: 'volet' });
const temps = f => { const b = 3600 / 128; return Math.round(FM + Math.ceil((f - FM) / b) * b); };   /* le premier temps de niv-altitude a partir de l'image f */
const P = { images: N, graine: 6,
  aide: 'ch6 partie 1, ecrit par chapitres/6-expert/montage/son-partie1.cjs le ' + new Date().toISOString().slice(0, 16) + ' : ' + JSON.stringify(bilan),
  /* niv-altitude (128 bpm, couches ACCORDS, BASSE, RYTHME, GROSSE CAISSE : les seules boucles a couches separees du depot avec pluie-neon) ;
     la mesure 0 posee sur la mort humaine, chaque couche entre sur un temps */
  musique: [
    { boucle: 'niv-altitude', couche: 'c1', pose: FM, de: FM, a: D.silence1[0], fonduEntree: 30, fonduSortie: 3, db: -9 },
    { boucle: 'niv-altitude', couche: 'c2', pose: FM, de: temps(D.moyenne[0]), a: D.silence1[0], fonduEntree: 8, fonduSortie: 3, db: -9 },
    { boucle: 'niv-altitude', couche: 'c3', pose: FM, de: temps(D.moyenne[0] + 60), a: D.silence1[0], fonduEntree: 4, fonduSortie: 3, db: -11 },
    { boucle: 'niv-altitude', couche: 'c4', pose: FM, de: temps(D.moyenne[0] + 100), a: D.silence1[0], fonduEntree: 2, fonduSortie: 3, db: -11 }],
  sons,
  pistes: [
    opt('conduite-r') && { fichier: opt('conduite-r'), image: D.titre[0], de: D.titre[0], a: D.silence1[0], fonduEntree: 4, fonduSortie: 3, db: -3 },
    opt('conduite-h') && { fichier: opt('conduite-h'), image: D.partage[0], de: D.partage[0], a: FM + 1, fonduEntree: 8, fonduSortie: 2, db: -3 }].filter(Boolean) };
fs.writeFileSync(SORTIE, JSON.stringify(P, null, 1));
console.log(SORTIE + ' : ' + sons.length + ' sons ; mort humaine a ' + FM + ' ; ' + JSON.stringify(bilan));
