/* LIRE LE BANC DES GELS (2026-12-13) : node outils/banc-gels/lire.cjs <x.json> [<y.json>…] [--detail]
   Accepte la sortie de gels.cjs (clé `vol`) ou une course de la boîte de vol toute seule (une clé `ccBV<n>` relue par câble : un objet avec G et GA).
   Pour chaque fichier : les gels (c.G : intervalle > 80 ms entre deux images calculées), classés en « dans la boucle » (la boucle d'avant ou celle-ci ≥ 50 ms) et
   « hors boucle » ; pour les hors-boucle, le fil était-il PRIS ou LIBRE (le pouls, G[37]) ; puis la table des ACTIONS du témoin : avant combien de gels chaque action
   était dans la fenêtre (le trou + 300 ms avant), contre son taux de base sur la course (c.GAT / durée). */
const fs = require('fs');
const F = process.argv.slice(2).filter(a => !a.startsWith('--')), DETAIL = process.argv.includes('--detail');
const pc = (a, b) => b ? Math.round(a / b * 100) + ' %' : '-';
for (const f of F) {
  const J = JSON.parse(fs.readFileSync(f, 'utf8')), c = J.vol || J;
  console.log('\n=== ' + f + (J.q ? '  [' + J.q + ']' : '') + ' ===');
  if (!c || !c.G) { console.log('  pas de boîte de vol avec gels (c.G)'); continue; }
  const G = c.G, GA = c.GA || [], N = c.GAN || [], Y = c.GAY || [], dur = c.dur || 0, parG = new Map(); for (const r of GA) parG.set(r[0], r);
  let dans = 0, hors = 0, pris = 0, libre = 0, sommeH = 0, maxH = 0, sommeD = 0; const avant = {}, rien = { n: 0, ms: 0 }, lignes = [];
  G.forEach((g, i) => { const dw = g[1], lAv = g[3], lCet = g[4], h = g[5], pouls = g[37], estDans = lAv >= 50 || lCet >= 50;
    const a = parG.get(i), act = []; if (a) for (let k = 1; k + 3 < a.length + 0; k += 4) act.push({ nom: N[a[k]] || '?' + a[k], dt: a[k + 1], v: a[k + 2] / 10, x: a[k + 3], gl: N[a[k]] === 'appel GL lent' ? Y[a[k + 3]] : N[a[k]] === 'classe posée' ? (c.GAC || [])[a[k + 3]] || '?' : '' });
    if (estDans) { dans++; sommeD += dw; } else { hors++; sommeH += dw; if (dw > maxH) maxH = dw; if (pouls >= 0 && pouls >= .6 * h) pris++; else libre++;
      const vus = new Set(act.map(x => x.gl ? x.nom + ' ' + x.gl : x.nom)); if (!vus.size) { rien.n++; rien.ms += dw; } for (const n of vus) { const o = avant[n] || (avant[n] = { n: 0, ms: 0 }); o.n++; o.ms += dw; } }
    lignes.push({ anims: ((c.GH || []).find(h => h[0] === i) || [0, ''])[1], t: g[0], dw, lAv, lCet, h, pouls, estDans, rappel: g[8] >= 0 ? (c.GN || [])[g[8]] + ' ' + g[9] + ' ms' : '', pb: g[26], tr: g.slice(10, 18).join('/'), act }); });
  console.log(`  course ${dur} s · ${c.n} images · cartes ${(c.cartes || []).join(' → ')}`);
  console.log(`  gels > 80 ms : ${G.length}  = ${dans} DANS la boucle (${sommeD} ms) + ${hors} HORS boucle (${sommeH} ms, pire ${maxH} ms ; fil pris ${pris}, fil libre ${libre})`);
  const T = Object.keys(avant).map(n => [n, avant[n]]).sort((a, b) => b[1].ms - a[1].ms);
  console.log('  HORS BOUCLE — ce qui précède (le trou + 300 ms avant) :           gels   part    ms de gel   actions sur la course');
  for (const [n, o] of T) { const k = N.indexOf(n.replace(/ (gl|envoi|2d) .*$/, '').replace(/^(classe posée) .*$/, '$1')); console.log('    ' + n.padEnd(58) + String(o.n).padStart(5) + pc(o.n, hors).padStart(7) + String(o.ms).padStart(10) + '      ' + (k >= 0 && c.GAT ? c.GAT[k] + (dur ? ' (' + (c.GAT[k] / dur).toFixed(1) + '/s)' : '') : '')); }
  console.log('    ' + 'rien de noté'.padEnd(58) + String(rien.n).padStart(5) + pc(rien.n, hors).padStart(7) + String(rien.ms).padStart(10));
  if (c.Q) { const q = Object.entries(c.Q).sort((a, b) => b[1][1] - a[1][1]).slice(0, 6); if (q.length) console.log('  rappels > 8 ms hors boucle : ' + q.map(e => e[0].slice(0, 50) + ' ×' + e[1][0] + ' (' + e[1][1] + ' ms, pire ' + e[1][2] + ')').join(' · ')); }
  if (J.noire && J.noire.length) { console.log('  boîte noire (pilote) :'); for (const m of J.noire) if (/^gel /.test(m) || DETAIL) console.log('    ' + m); }
  if (DETAIL) for (const l of lignes) console.log(`  ${String(l.t).padStart(6)} s  ${String(l.dw).padStart(4)} ms  ${l.estDans ? 'DANS' : 'HORS'}  boucle ${l.lAv}→${l.lCet}  hors ${l.h}  pouls ${l.pouls}  préb ${l.pb}  tr ${l.tr}  ${l.rappel}\n            ${l.act.map(a => a.nom + (a.gl ? ' ' + a.gl : a.nom === 'ramasse-miettes' ? (a.x === 1 ? ' tas −Mo' : ' appât âgé ms') : '') + ' @' + a.dt + ' (' + a.v + ')').join(' · ') || '—'}${l.anims ? '\n            animations neuves : ' + l.anims : ''}`);
}
