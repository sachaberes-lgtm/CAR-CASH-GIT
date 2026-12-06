/* ===== CH7 : LES VRAIES TRAJECTOIRES DE LA ROUTE 0, POUR LA POSE LONGUE (6/12/2026, ch7 : « uniquement de vraies traînées, leur nombre réel ») =====
   Lit toutes les trajectoires enregistrées par le jeu (format cashcar-jeurec-1, échantillon toutes les 0,1 s, x y z en mètres du monde) d'une
   graine, garde la route 0 (la seule commune à toutes les courses d'une graine : casting, CONSTATS § 1), écarte les doublons exacts (le même
   pilote rejoué en régime max et en régime allégé roule au mètre près pareil : une seule course), lisse le pas d'un mètre, et écrit un JSON
   pour la page essai-fin/. Rien n'est inventé : une traînée = une course jouée.
   usage : VIDEO_LABO=… node trajectoires-route0.cjs <graine> <sortie.json> <dossier de trajectoires> [<dossier> …] */
'use strict';
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const [graine, sortie, ...dossiers] = process.argv.slice(2);
if (!graine || !sortie || !dossiers.length) { console.error('usage : trajectoires-route0.cjs <graine> <sortie.json> <dossier>…'); process.exit(1); }
const courses = [], vues = new Map(), doublons = [];
let routeL = null, routeId = null;
for (const d of dossiers) {
  for (const f of fs.readdirSync(d).filter(n => n.endsWith('-g' + graine + '.json.gz')).sort()) {
    const j = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(d, f))));
    if (!j.bot || +j.bot.graine !== +graine) continue;
    const c = j.cols, ix = c.indexOf('x'), iy = c.indexOf('y'), iz = c.indexOf('z'), ir = c.indexOf('r'), it = c.indexOf('t'), ih = c.indexOf('h');
    const e = j.ech.filter(r => r[ir] === 0);
    if (e.length < 20) continue;
    if (routeL === null) { routeL = j.routes[0].L; routeId = j.routes[0].id; }
    else if (j.routes[0].L !== routeL) throw new Error('route 0 différente : ' + f);
    const cle = e.map(r => r[ix] + ',' + r[iy] + ',' + r[iz]).join(';');
    const id = f.replace('.json.gz', '');
    if (vues.has(cle)) { doublons.push([id, vues.get(cle)]); continue; }
    vues.set(cle, id);
    /* lissage du pas d'un mètre : moyenne glissante sur trois échantillons (0,3 s), extrémités gardées */
    const P = e.map(r => [r[ix], r[iy], r[iz]]), Q = P.map((p, k) => k === 0 || k === P.length - 1 ? p :
      [(P[k - 1][0] + p[0] + P[k + 1][0]) / 3, (P[k - 1][1] + p[1] + P[k + 1][1]) / 3, (P[k - 1][2] + p[2] + P[k + 1][2]) / 3]);
    courses.push({ id, regime: j.bot.regime, t0: e[0][it], t1: e[e.length - 1][it], vol: e.filter(r => r[ih] > 0.5).length,
      p: Q.flat().map(v => Math.round(v * 10) / 10) });
  }
}
const out = { graine: +graine, route: routeId, longueur: routeL, courses: courses.length, doublons,
  source: 'trajectoires enregistrees par le jeu (cashcar-jeurec-1), route 0, 0,1 s par point, lissees sur 0,3 s', liste: courses };
fs.mkdirSync(path.dirname(sortie), { recursive: true });
fs.writeFileSync(sortie, JSON.stringify(out));
console.log(courses.length + ' courses sur la route 0 (' + routeId + ', ' + routeL + ' m) ; doublons écartés : ' + doublons.length +
  (doublons.length ? ' (' + doublons.map(d => d[0] + ' = ' + d[1]).join(', ') + ')' : ''));
