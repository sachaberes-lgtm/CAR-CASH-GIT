/* ===== L'AVANT EST-IL INTACT ? (2026-12-24) ===== interrupteurs coupés (?sans=…) ou sur le téléphone (ALLEGE, moins la garde des pow qui vaut partout), le fragment de la roche et la colonne des strates doivent être ceux de la référence, au
   caractère et à l'octet près. Sans navigateur, en une seconde : node outils/banc-routes/canyon-final/avant-identique.cjs [commit de référence, défaut 4e4ab2df6~1] [interrupteurs à couper]
   Depuis la réunion avec le Mac (25/12) la référence utile est le commit réuni : avant-identique.cjs cad575a6f cyraide */
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), R = path.resolve(__dirname, '..', '..', '..'), REF = process.argv[2] || '4e4ab2df6~1';
const lit = (f, ref) => (ref ? execFileSync('git', ['-C', R, 'show', ref + ':' + f], { encoding: 'utf8', maxBuffer: 1 << 26 }) : fs.readFileSync(path.join(R, f), 'utf8')).replace(/\r\n/g, '\n');
const entre = (s, a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('repère introuvable : ' + (i < 0 ? a : b)); return s.slice(i, j); };
/* la valeur écrite après « n= » : jusqu'à la virgule ou au point-virgule du même niveau (chaînes et expressions régulières sautées) */
function valeur(src, n) { const m = new RegExp('(?:const |let |,)' + n + '=(?!=)').exec(src); if (!m) return null; let k = m.index + m[0].length, d = 0; const k0 = k;
  for (; k < src.length; k++) { const c = src[k]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) { if (!d) break; d--; } else if ((c === ',' || c === ';') && !d) break;
    else if (c === "'" || c === '"' || c === '`') { for (k++; src[k] !== c; k++) if (src[k] === '\\') k++; }
    else if (c === '/' && src[k + 1] === '*') k = src.indexOf('*/', k) + 1;
    else if (c === '/' && /[=(!,&|?:;{]/.test(src.slice(k0 - 1, k).trim().slice(-1) || '=')) { let cl = false; for (k++; cl || src[k] !== '/'; k++) { if (src[k] === '\\') k++; else if (src[k] === '[') cl = true; else if (src[k] === ']') cl = false; } } }
  return src.slice(k0, k); }
/* les deux fichiers réduits à ce qui fabrique le shader et les strates ; tout le reste du jeu est imité par des valeurs neutres */
function monde(ref, tel, q) {
  const rel = lit('code/maps/canyon-relief.js', ref), rou = lit('code/maps/canyon-route.js', ref), loc = { search: q || '' };
  const morceaux = entre(rel, 'const CY_LOOKS={', '/* ===== LE CANYON FINI') + '\n' + entre(rel, 'const CY_FINI=', '\nconst CY_FINI_R') + '\n' + entre(rel.slice(rel.indexOf('const CY_FINI_R')), rel.indexOf('const CY_NUNOIR') > 0 ? 'const CY_NUNOIR' : 'function cyFS(', 'const CY_FS=cyFS(CYD0);');
  const strates = entre(rou, 'const CY_PALS=', '/* LE TIRAGE DU DÉCOR DU CANYON');
  const noms = new Set(); for (const m of morceaux.matchAll(/\bCY_[A-Z0-9]+\b/g)) noms.add(m[0]);
  const decl = n => valeur(rel, n) || valeur(rou, n);
  const connus = new Set([...morceaux.matchAll(/const (CY_[A-Z0-9]+)=/g), ...strates.matchAll(/const (CY_[A-Z0-9]+)=/g)].map(m => m[1])); for (const m of morceaux.matchAll(/,(CY_[A-Z0-9]+)=/g)) connus.add(m[1]);
  let tete = ''; const manque = []; for (const n of noms) if (!connus.has(n)) { const d = decl(n); if (d == null) manque.push(n); else tete += `let ${n};try{${n}=${d};}catch(e){${n}=undefined;}\n`; }
  const mul = lit('VERSION PRINCIPALE/index.html', null).match(/function mulberry32\([\s\S]*?\n?\}(?=\n|function|const|let|;)/)[0];
  return new Function('location', 'ALLEGE', 'TEL_NATIF', 'HLW_GLSL', 'CY_V3', 'mulberry32', tete + strates + '\n' + morceaux + '\nreturn {fs:cyFS,st:function(nm){return cyStratesDonnees(new Uint8Array(4096),CY_PALS[nm]||null);},pals:Object.keys(CY_PALS),manque:' + JSON.stringify(manque) + '};')(loc, tel, tel, '/*phares*/', { on: true }, (0, eval)('(' + mul + ')'));
}
const A = monde(REF, false), T0 = monde(REF, true), COUPE = '?sans=' + (process.argv[3] || 'cylisse,cyroche,cygris,cynunoir,cycoulee'), B = monde(null, false, COUPE), T = monde(null, true, process.argv[3] ? '' : '?sans=cynunoir'), N = monde(null, false); let faux = 0;
if (A.manque.length || B.manque.length) console.log('constantes non trouvées :', [...new Set([...A.manque, ...B.manque])].join(' '));
const dit = (nom, ok) => { if (!ok) faux++; console.log((ok ? '✔ ' : '✘ ') + nom); };
for (const d of [0, 1, 2]) { dit(`fragment niveau ${d}, interrupteurs coupés = référence`, A.fs(d) === B.fs(d)); dit(`fragment niveau ${d}, téléphone = référence`, T0.fs(d) === T.fs(d)); }
const eg = (a, b) => Buffer.compare(Buffer.from(a), Buffer.from(b)) === 0;
for (const p of A.pals) { dit(`strates ${p}, interrupteurs coupés = référence`, eg(A.st(p), B.st(p))); dit(`strates ${p}, téléphone = référence`, eg(T0.st(p), T.st(p))); }
const froid = d => { let n = 0; for (let o = 0; o < d.length; o += 4) if (d[o + 2] > d[o] * .98) n++; return n; };
console.log('témoin (tout allumé, ordinateur) : fragment différent', A.fs(2) !== N.fs(2), '· cases froides de la colonne', A.pals.map(p => p + ' ' + froid(A.st(p)) + '→' + froid(N.st(p))).join(' · '));
console.log(faux ? faux + ' ÉCART(S)' : 'TOUT EST IDENTIQUE À ' + REF); process.exit(faux ? 1 : 0);
