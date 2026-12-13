/* LA TRACE DE CHROME CONTRE LES GELS (2026-12-13) : node outils/banc-gels/trace-lire.cjs <x.json>   (sortie de gels.cjs --trace 1)
   Pour chaque gel de c.G tombé pendant la trace : les événements de 25 ms et plus qui recouvrent le trou, par fil (fil principal de la page, processus de la puce,
   compositeur ; les travailleurs sont laissés de côté), le plus PROFOND de chaque pile seulement. Le calage course ↔ horloge de la page se fait sur le portail. */
const fs = require('fs'); const J = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), T = J.trace, c = J.vol;
if (!T || !c) { console.log('pas de trace'); process.exit(0); }
const perf = ts => (ts - T.sync) / 1000 + T.syncPerf, fil = (p, t) => (T.fils[p + ':p'] || p) + '/' + (T.fils[p + ':' + t] || t);
/* le calage : la ligne c.GA qui porte « pré-bâti pris » ↔ l'événement cc:portail */
let t0 = null; const N = c.GAN || [], kPris = N.indexOf('pré-bâti pris');
for (const a of c.GA || []) for (let k = 1; k + 3 < a.length; k += 4) if (a[k] === kPris && t0 == null) { const g = c.G[a[0]]; t0 = J.portails[0].tp - (g[0] * 1000 - g[1] - g[4] + a[k + 1]); }
if (t0 == null) t0 = c.tl * 1000;
const ev = T.ev.map(e => ({ a: perf(e[0]), d: e[1] / 1000, n: e[2], cat: e[3], f: fil(e[4], e[5]), x: e[6] })).filter(e => !/Worker/.test(e.f) || /GPU/.test(e.f));
const finTrace = Math.max(...ev.map(e => e.a + e.d)), debTrace = Math.min(...ev.map(e => e.a));
console.log(`calage : course 0 s = ${Math.round(t0)} ms de page · trace de ${Math.round(debTrace - t0) / 1000} s à ${Math.round(finTrace - t0) / 1000} s de course`);
for (const g of c.G) { const fin = t0 + g[0] * 1000 - g[4], deb = fin - g[1] + g[3]; if (fin < debTrace || deb > finTrace) continue; /* le trou : de la fin de la boucle d'avant au début de celle-ci */
  const dans = g[3] >= 50 || g[4] >= 50;
  console.log(`\n${g[0]} s · intervalle ${g[1]} ms · boucle ${g[3]}→${g[4]} · hors boucle ${g[5]} · pouls ${g[37]} ${dans ? '(DANS la boucle)' : ''}`);
  const R = ev.filter(e => e.a < fin + 5 && e.a + e.d > deb - 5 && e.d >= 25);
  const parFil = {}; for (const e of R) (parFil[e.f] || (parFil[e.f] = [])).push(e);
  for (const f in parFil) { const L = parFil[f].sort((p, q) => p.a - q.a || q.d - p.d), feuilles = L.filter((e, i) => !L.some((o, j) => j !== i && o.a >= e.a - .01 && o.a + o.d <= e.a + e.d + .01 && (o.d < e.d - .01 || j > i)));
    for (const e of feuilles) console.log(`    ${f.padEnd(34)} ${String(Math.round(e.a - deb)).padStart(5)} ms après le début du trou · ${String(Math.round(e.d)).padStart(4)} ms · ${e.n}${e.x ? ' tas ' + Math.round(e.x[0] / 1048576) + '→' + Math.round(e.x[1] / 1048576) + ' Mo ' + e.x[2] : ''}`); }
  if (!R.length) console.log('    (aucun événement de 25 ms ou plus)'); }
/* le bilan : les noms les plus lourds de toute la trace sur le fil de la puce et le fil principal, feuilles seulement */
const bilan = {}; for (const f of new Set(ev.map(e => e.f))) { const L = ev.filter(e => e.f === f).sort((p, q) => p.a - q.a || q.d - p.d);
  L.forEach((e, i) => { if (L.some((o, j) => j !== i && o.a >= e.a - .01 && o.a + o.d <= e.a + e.d + .01 && (o.d < e.d - .01 || j > i))) return; const k = f + ' · ' + e.n, b = bilan[k] || (bilan[k] = [0, 0, 0]); b[0]++; b[1] += e.d; if (e.d > b[2]) b[2] = e.d; }); }
console.log('\nBILAN (événements ≥ 25 ms, feuilles) :'); for (const [k, b] of Object.entries(bilan).sort((p, q) => q[1][1] - p[1][1]).slice(0, 14)) console.log(`  ${k.padEnd(84)} ×${b[0]}  ${Math.round(b[1])} ms  pire ${Math.round(b[2])}`);
