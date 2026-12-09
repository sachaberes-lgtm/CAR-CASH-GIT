#!/usr/bin/env node
/* ===== LA MUSIQUE DE COURSE FIGÉE SUR LE SITE (2026-12-09, passe debug Vercel) =====
   retraits-publies.cjs retire assets/audio/music/course/ de la copie publiée ; or pouce-bleu-jeu.js (figeOn) charge course/index.js sur
   un TÉLÉPHONE (__ccAllege) ou un ordinateur dont le fil audio décroche : absent (404), le morceau du tirage tournait en direct (~190
   oscillateurs, chaleur). Comme app-ios/preparer-www.js le fait pour l'app : on remet seulement les morceaux du TIRAGE (favoris.json) qui
   ont un rendu figé, octets intacts, et un index.js réduit à ces morceaux. Pas de favoris.json lisible = tous les rendus.
   usage : node outils/publie-musique-figee.cjs <VERSION PRINCIPALE> <dossier publié> */
'use strict';
const fs = require('fs'), path = require('path');
const [, , SRC, DEST] = process.argv;
const MC = ['assets', 'audio', 'music', 'course'], src = path.join(SRC, ...MC, 'index.js');
if (!fs.existsSync(src)) { console.log('musique figée : pas de course/index.js, rien à publier'); process.exit(0); }
let ids = null;
try { const f = JSON.parse(fs.readFileSync(path.join(SRC, 'assets', 'audio', 'music', 'favoris.json'), 'utf8')); if ((f.ids || []).length) ids = new Set(f.ids); } catch (e) {}
const w = {}; new Function('window', fs.readFileSync(src, 'utf8'))(w);
const PC = w.PALIERS_COURSE || {}, K = {}; let oc = 0;
for (const id of Object.keys(PC)) {
  if (ids && !ids.has(id)) continue;
  const d = path.join(SRC, ...MC, id);
  if (!fs.existsSync(d)) { console.error('musique figée : le dossier ' + id + ' manque'); process.exit(1); }
  fs.cpSync(d, path.join(DEST, ...MC, id), { recursive: true }); K[id] = PC[id];
  for (const x of fs.readdirSync(d)) oc += fs.statSync(path.join(d, x)).size;
}
if (Object.keys(K).length) {
  fs.writeFileSync(path.join(DEST, ...MC, 'index.js'), 'window.PALIERS_COURSE=' + JSON.stringify(K) + ';\n');
  console.log('musique de course figée publiée : ' + Object.keys(K).join(', ') + ' (' + (oc / 1048576).toFixed(1) + ' Mo)');
}
