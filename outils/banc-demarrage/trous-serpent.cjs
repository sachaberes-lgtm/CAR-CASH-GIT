#!/usr/bin/env node
// LES TROUS SOUS LE SERPENT, COMPTÉS SUR LA LISTE ENTIÈRE (retour iPhone, lot G, 16/12/2026).
// Pourquoi cet outil : un premier comptage lisait les notes « serpent | T s : trou N ms » de la boîte noire. Or la sonde du jeu n'écrit en note que ses 20 PREMIERS trous :
// tout trou venu après (vers 20 s et plus) manquait, et les tableaux étaient faux. Ici on lit la liste entière, rangée avec chaque passage dans passation/mesures-fable/ :
//   · serpentTous  : la liste de la sonde du jeu (dbgSerpent : ses 60 derniers trous de plus de 120 ms), [début ms, durée ms, JS, GL] ; serpentComplet = 1 si elle les a tous ;
//   · trousBanc    : les trous relevés par le banc lui-même entre deux images (plus de 120 ms, avant le menu), [début ms, durée ms] — toujours complets, mais sans la ligne JS / GL.
// La fenêtre : de la FIN de la lecture du script (le plus grand trou commencé avant 6 s : le navigateur lit le fichier du jeu, rien ne peut le couper) au départ du film.
//
//   node outils/banc-demarrage/trous-serpent.cjs <fichier rangé .json> [--banc] [--detail] "titre=passage,passage" [ "titre=…" … ]
//   --banc : compter sur trousBanc même quand la sonde est complète.   --detail : les six pires trous de chaque passage.
// Sortie : par groupe, « médiane · pire » du nombre de trous de plus de 250 ms, de leur somme, des trous de plus d'une seconde, du pire ; puis une ligne par passage.
'use strict';
const fs = require('fs');
const a = process.argv.slice(2), FICHIER = a.shift();
let BANC = 0, DETAIL = 0;
while (a[0] === '--banc' || a[0] === '--detail') { if (a.shift() === '--banc') BANC = 1; else DETAIL = 1; }
if (!FICHIER || !a.length) { console.error('usage : node trous-serpent.cjs <fichier rangé .json> [--banc] [--detail] "titre=passage,passage" …'); process.exit(2); }
const J = JSON.parse(fs.readFileSync(FICHIER, 'utf8'));
const med = x => { const s = x.slice().sort((p, q) => p - q); return s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const f1 = x => (Math.round(x * 10) / 10).toFixed(1).replace('.', ','), fr = x => String(x).replace('.', ',');
function un(nom) {
  const p = J[nom]; if (!p) return { n: nom, absent: 1 };
  const film = p.resume.film_s * 1000;
  let L = null, source = '';
  if (!BANC && p.serpentTous && p.serpentComplet) { L = p.serpentTous; source = 'sonde'; }
  else if (p.trousBanc) { L = p.trousBanc; source = 'banc'; }
  if (!L) return { n: nom, incomplet: 1 };
  const script = L.filter(x => x[0] < 6000).sort((p9, q9) => q9[1] - p9[1])[0];
  if (!script || script[1] < 4000) return { n: nom, incomplet: 1 };
  const fin = script[0] + script[1], A = L.filter(x => x !== script && x[0] >= fin - 1 && x[0] < film), g = A.filter(x => x[1] > 250);
  return { n: nom, source: source, script: script[1] / 1000, c: g.length, s: g.reduce((s9, x) => s9 + x[1], 0) / 1000, u: A.filter(x => x[1] > 1000).length,
    p: A.reduce((m9, x) => Math.max(m9, x[1]), 0) / 1000,
    top: g.slice().sort((p9, q9) => q9[1] - p9[1]).slice(0, 6).map(x => f1(x[0] / 1000) + ' s : ' + x[1] + ' ms' + (x[2] ? ' · JS ' + x[2] + ' · GL ' + x[3] : '')) };
}
for (const arg of a) {
  const i = arg.indexOf('='), titre = arg.slice(0, i), P = arg.slice(i + 1).split(',').map(un), B = P.filter(p => p.c !== undefined), K = P.filter(p => p.c === undefined);
  if (!B.length) { console.log(titre + ' : rien de comptable (' + K.map(p => p.n + (p.absent ? ' absent' : ' liste incomplète')).join(', ') + ')'); continue; }
  const mp = (k, ff) => ff(med(B.map(p => p[k]))) + ' · ' + ff(Math.max.apply(null, B.map(p => p[k])));
  console.log(titre + ' (' + B.length + ' passage' + (B.length > 1 ? 's' : '') + (K.length ? ' ; écartés : ' + K.map(p => p.n).join(' ') : '') + ') | trous de plus de 250 ms : ' + mp('c', fr) +
    ' | somme ' + mp('s', f1) + ' s | de plus de 1 s : ' + mp('u', fr) + ' | le pire ' + mp('p', f1) + ' s');
  for (const p of B) {
    console.log('    ' + p.n.padEnd(13) + ' (' + p.source + ') lecture du script ' + f1(p.script) + ' s | ' + p.c + ' trous > 250 ms, ' + f1(p.s) + ' s, ' + p.u + ' de plus de 1 s, le pire ' + f1(p.p) + ' s');
    if (DETAIL) for (const x of p.top) console.log('          ' + x);
  }
}
