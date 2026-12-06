#!/usr/bin/env node
/* ===== CHAPITRE 6 : LA VITESSE DE ROULIS DE L'IMAGE (6/12/2026, session ch6 ; chef : « verifie a l'image que la transition autour de 437 ne
   fait pas tourner l'image plus vite que ~3 degres par image (mal de mer) ») =====
   Lit camera.json d'un film du studio (par image : pos3, visee3, haut3, fov, roulis) et mesure de combien l'image tourne autour de l'axe de
   visee d'une image a la suivante : le haut effectif (haut rendu perpendiculaire a la visee, puis tourne du roulis) de l'image n, projete sur le
   plan de l'image n+1, contre le haut effectif de n+1. Les coupes (camera.json « quel ») ne comptent pas.
   usage : node vitesse-roulis.cjs <dossier du film> [--max 3] [--de 0] [--a 860]   → le maximum, ses images, et les images au-dessus du seuil */
'use strict';
const fs = require('fs'), path = require('path');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i >= 0 ? +A[i + 1] : d; };
const C = JSON.parse(fs.readFileSync(path.join(A[0], 'camera.json'), 'utf8')), cam = C.cam, quel = C.quel || [];
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], mul = (a, s) => a.map(v => v * s),
  nor = a => mul(a, 1 / Math.hypot(...a)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function repere(c) {
  const f = nor(sub(c.slice(3, 6), c.slice(0, 3))), h = c.slice(6, 9), u0 = nor(sub(h, mul(f, dot(h, f)))), r = cross(f, u0), a = (c[10] || 0) * Math.PI / 180;
  return { f, u: nor([0, 1, 2].map(i => u0[i] * Math.cos(a) + r[i] * Math.sin(a))) };
}
const MAX = opt('max', 3), DE = opt('de', 0), JUSQUA = Math.min(opt('a', cam.length - 1), cam.length - 1), v = [];
for (let n = DE; n < JUSQUA; n++) {
  if (quel[n] && quel[n + 1] && quel[n].k !== quel[n + 1].k) { v.push(null); continue; }
  const a = repere(cam[n]), b = repere(cam[n + 1]), p = nor(sub(a.u, mul(b.f, dot(a.u, b.f))));
  v.push(Math.acos(Math.max(-1, Math.min(1, dot(p, b.u)))) * 180 / Math.PI);
}
let m = 0, im = -1; v.forEach((x, i) => { if (x != null && x > m) { m = x; im = DE + i; } });
const trop = []; v.forEach((x, i) => { if (x != null && x > MAX) trop.push(DE + i); });
const tranches = []; for (const i of trop) { const t = tranches[tranches.length - 1]; if (t && t[1] === i - 1) t[1] = i; else tranches.push([i, i]); }
console.log(JSON.stringify({ film: path.basename(A[0]), max: +m.toFixed(2), image: im, seuil: MAX, auDessus: trop.length, tranches,
  autour: im >= 0 ? v.slice(Math.max(0, im - DE - 6), im - DE + 7).map(x => x == null ? null : +x.toFixed(2)) : [] }));
