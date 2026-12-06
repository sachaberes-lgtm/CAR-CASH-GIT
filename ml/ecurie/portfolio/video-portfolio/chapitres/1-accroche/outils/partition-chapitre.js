#!/usr/bin/env node
/* ===== LA PARTITION DU SON DU CHAPITRE 1 (6/12/2026, session ch1 : « sons du jeu seuls, pas de musique, durée exacte ») =====
   Lit montage.json (les plans, leur film et leur 1re image) et montage/son-plans.json (par plan : le son de conduite rendu par conduite.html,
   son niveau, les sons posés à la main), puis écrit montage/chapitre-son.json pour son/mixer.cjs :
   - pour chaque plan dont le film existe dans $VIDEO_LABO : la tranche montrée de son sons.json (outils/sons-tranche.js, dans
     $VIDEO_LABO/ch1/son/tranches/<plan>) posée à la 1re image du plan → les sons ponctuels du jeu (décollages, atterrissages, figures) ;
   - les plans qui se suivent dans le même film (T1 → L) forment UNE tranche (pas de son coupé à la coupe) ;
   - T1 → L + logo : le son de l'essai v2 ACCORDÉ (montage/essai-10s-son.json), recalé de +962 images ;
   - les silences de montage.json (0,5 s avant le flash).
   Un plan dont le film manque est listé dans « manque » (pas de son inventé à sa place).
   usage : VIDEO_LABO=<labo> node partition-chapitre.js */
'use strict';
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ICI = path.join(__dirname, '..'), L = process.env.VIDEO_LABO;
if (!L) { console.error('VIDEO_LABO manque'); process.exit(1); }
const M = JSON.parse(fs.readFileSync(path.join(ICI, 'montage.json'), 'utf8'));
const SP = JSON.parse(fs.readFileSync(path.join(ICI, 'montage', 'son-plans.json'), 'utf8'));
const ESSAI = JSON.parse(fs.readFileSync(path.join(ICI, 'montage', 'essai-10s-son.json'), 'utf8')), DEC_ESSAI = 962;
const P = { note: 'Son du chapitre 1 (généré par outils/partition-chapitre.js, ne pas éditer à la main) : sons du jeu seuls, pas de musique.',
  images: M.total || 1500, graine: 1, studio: [], pistes: [], sons: [], silences: [], manque: [] };

/* les tranches : plans consécutifs du même film, images qui se suivent */
const groupes = [];
for (const pl of M.plans) {
  const s = pl.source || {}; if (!s.film) continue;
  const g = groupes[groupes.length - 1], n = pl.a - pl.de;
  if (g && g.film === s.film && g.a === pl.de && g.fin === s.image) { g.a = pl.a; g.fin = s.image + n; g.ids.push(pl.id); continue; }
  groupes.push({ film: s.film, de: pl.de, a: pl.a, debut: s.image, fin: s.image + n, ids: [pl.id] });
}
for (const g of groupes) {
  const dos = path.join(L, path.dirname(g.film));
  if (!fs.existsSync(path.join(dos, 'sons.json'))) { P.manque.push(g.ids.join('+') + ' (' + path.dirname(g.film) + ')'); continue; }
  const nom = g.ids.join('-'), sortie = path.join(L, 'ch1', 'son', 'tranches', nom);
  execFileSync('node', [path.join(__dirname, 'sons-tranche.js'), dos, String(g.debut), String(g.fin), sortie]);
  P.studio.push({ plan: sortie, image: g.de, distanceRef: 15, plans: nom, film: path.dirname(g.film) + ' ' + g.debut + '–' + (g.fin - 1) });
}
/* T1 → L : le son de l'essai accordé (ses pistes et sons ; sa piste studio est déjà la tranche T1-T2-T3-L) */
for (const p of ESSAI.pistes) P.pistes.push({ ...p, image: p.image + DEC_ESSAI, de_essai: true });
for (const s of ESSAI.sons) P.sons.push({ ...s, image: s.image + DEC_ESSAI });
for (const s of ESSAI.silences) P.silences.push({ ...s, impact: s.impact + DEC_ESSAI });
/* les autres plans : le son de conduite rendu par conduite.html, tranche montrée seulement */
for (const [id, c] of Object.entries(SP.plans || {})) {
  const pl = M.plans.find(x => x.id === id); if (!pl) throw new Error('plan inconnu dans son-plans.json : ' + id);
  if (c.conduite) { const f = path.join(L, 'ch1', 'son', c.conduite);
    if (!fs.existsSync(f)) { P.manque.push(id + ' (conduite ' + c.conduite + ')'); }
    else P.pistes.push({ fichier: f, image: pl.de, de: 0, a: pl.a - pl.de, db: c.db || 0, fonduEntree: c.fonduEntree ?? 2, fonduSortie: c.fonduSortie ?? 2, plan: id }); }
  for (const s of c.sons || []) P.sons.push({ ...s, image: pl.de + s.image });
}
/* les silences du montage (déjà dans l'essai pour le flash : pas de doublon) */
for (const s of (M.son && M.son.silences) || []) if (!P.silences.some(x => x.impact === s.a)) P.silences.push({ impact: s.a, duree: s.a - s.de, db: -40, rampe: 4, quoi: s.pourquoi });
fs.writeFileSync(path.join(ICI, 'montage', 'chapitre-son.json'), JSON.stringify(P, null, 1) + '\n');
console.log('tranches', P.studio.map(s => s.plans + '@' + s.image).join(' '), '| pistes', P.pistes.length, '| sons', P.sons.length, '| manque', P.manque.join(', ') || 'rien');
