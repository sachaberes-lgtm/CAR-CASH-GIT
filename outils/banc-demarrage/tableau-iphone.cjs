// LE TABLEAU DES PASSAGES « PUCE D'IPHONE » (2026-12-14, demarrage-iphone-fable) : lit les JSON de lancement-froid.cjs --iphone 1 et de outils/multi/banc-iphone-survivant.cjs,
// les range par série (le nom du fichier sans son dernier « -N ») et écrit un tableau Markdown : chaque passage, puis la MÉDIANE et le PIRE de la série.
//   node outils/banc-demarrage/tableau-iphone.cjs mesures/*.json [--detail]     (--detail : une ligne par passage ; sinon médiane et pire seulement)
'use strict';
const fs = require('fs'), path = require('path');
const detail = process.argv.includes('--detail');
const F = process.argv.slice(2).filter(a => /\.json$/.test(a));
const S = {};
for (const f of F) { let j; try { j = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { continue; } if (!j.resume) continue;
  const nom = path.basename(f, '.json'), serie = nom.replace(/-\d+$/, ''), r = j.resume, multi = r.depart_s != null || r.salle_s != null;
  (S[serie] = S[serie] || { multi, L: [] }).L.push({ nom, r }); }
const med = a => { const b = a.filter(x => x != null && !isNaN(x)).sort((x, y) => x - y); if (!b.length) return null; const m = b.length >> 1; return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; };
const pire = (a, haut) => { const b = a.filter(x => x != null && !isNaN(x)); return b.length ? (haut ? Math.max(...b) : Math.min(...b)) : null; };
const f1 = x => x == null ? '–' : (Math.round(x * 10) / 10).toString().replace('.', ','), s = ms => ms == null ? '–' : f1(ms / 1000);
/* colonnes : [titre, valeur(r), « plus haut = pire » ?, format] */
const V = (r, k) => r.vrai ? r.vrai[k] : null, ent = x => x == null ? '–' : String(Math.round(x)); /* (2026-12-15, lot A) les chiffres que le vrai iPhone note lui-même (resume.vrai) : étapes libérées, « prêt », trous sous le serpent, programmes au « prêt » */
const DEM = [['Étapes libérées (s)', r => V(r, 'etapes_s'), 1, f1], ['« Prêt » (s)', r => V(r, 'pret_s'), 1, f1], ['Film (s)', r => r.film_s, 1, f1], ['Boule (s)', r => r.boule_s, 1, f1], ['Menu (s)', r => r.menu_s, 1, f1], ['Pire gel (s)', r => r.pireGel_ms, 1, s], ['Pire trou serpent (s)', r => V(r, 'pireTrouSerpent_ms'), 1, s], ['Trous > 120 ms serpent', r => V(r, 'trousSerpent'), 1, ent], ['Trous > 250 ms', r => V(r, 'trous250'), 1, ent], ['Prog. au « prêt » (three)', r => V(r, 'programmesPret'), 1, ent], ['dont film (s)', r => r.pireGel.film, 1, s], ['dont menu (s)', r => r.pireGel.menu, 1, s],
  ['Film (i/s)', r => r.ips.film, 0, f1], ['Menu (i/s)', r => r.ips.menu, 0, f1], ['Pire appel (ms)', r => r.pireAppel_ms, 1, x => x == null ? '–' : String(Math.round(x))], ['Bloqué (s)', r => r.bloque_s, 1, f1],
  ['Prog. avant boule', r => r.programmes.avantBoule, 1, x => x == null ? '–' : String(Math.round(x))], ['En vol max', r => r.enVolMax, 1, x => x == null ? '–' : String(Math.round(x))], ['Coupures', r => r.coupures, 1, x => x == null ? '–' : String(x)]];
const MUL = [['Menu (s)', r => r.menu_s, 1, f1], ['Salle (s)', r => r.salle_s, 1, f1], ['Départ (s)', r => r.depart_s, 1, f1], ['Course (s)', r => r.course_s, 1, f1],
  ['Gel menu (s)', r => r.pireGel.menu, 1, s], ['Gel salle (s)', r => r.pireGel.salle, 1, s], ['Gel départ (s)', r => r.pireGel.depart, 1, s], ['Gel course (s)', r => r.pireGel.course, 1, s],
  ['Course (i/s)', r => r.ips.course, 0, f1], ['Pire appel (ms)', r => r.pireAppel_ms, 1, x => x == null ? '–' : String(Math.round(x))], ['Bloqué (s)', r => r.bloque_s, 1, f1], ['Prog. à la course', r => r.programmes.avantCourse, 1, x => x == null ? '–' : String(Math.round(x))], ['Coupures', r => r.coupures, 1, x => x == null ? '–' : String(x)]];
for (const multi of [false, true]) { const K = Object.keys(S).filter(k => S[k].multi === multi).sort(); if (!K.length) continue; const C = multi ? MUL : DEM;
  console.log('\n' + (multi ? '### Survivant (essai, 7 bots)' : '### Démarrage à froid') + '\n');
  console.log('| Série | n | ' + C.map(c => c[0]).join(' | ') + ' |'); console.log('|---|---|' + C.map(() => '---').join('|') + '|');
  for (const k of K) { const L = S[k].L;
    if (detail) for (const x of L) console.log('| ' + x.nom + ' | | ' + C.map(c => c[3](c[1](x.r))).join(' | ') + ' |');
    console.log('| **' + k + '** médiane | ' + L.length + ' | ' + C.map(c => c[3](med(L.map(x => c[1](x.r))))).join(' | ') + ' |');
    if (L.length > 1) console.log('| ' + k + ' pire | | ' + C.map(c => c[3](pire(L.map(x => c[1](x.r)), c[2]))).join(' | ') + ' |'); } }
