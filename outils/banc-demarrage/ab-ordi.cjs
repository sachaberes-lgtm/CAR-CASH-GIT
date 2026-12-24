/* ===== L'AVANT/APRÈS DU CHARGEMENT À L'ORDINATEUR, EN ALTERNANCE (2026-12-24, finale · chargement) =====
   Une durée mesurée seule ne prouve rien sur un PC partagé : deux copies publiées passent l'une après l'autre (A, B, A, B…), même connexion, même puce, même écran, par ordi.cjs.
     node outils/banc-demarrage/ab-ordi.cjs --a <copie avant> --b <copie après> --sortie <dossier> [--n 2] [--visite neuf|suivante] [--qa a=b] [--qb a=b] [--reseau 20,40] [--chauffe 2] [--tag x] [--menu 5] [--course 6]
   --visite suivante : un profil gardé par bras (cc-ordi-ab<tag>-a|b), --chauffe N passages jusqu'au menu avant de mesurer (cache, service worker, bytecode, shaders).
   --debut K : numéro du premier passage (pour en ajouter) ; --attend M : minutes d'attente d'une place.
   --lire 1 : seulement le tableau des relevés déjà dans le dossier. CHROME_OPTIONS (la puce : --use-adapter-luid=…) et BANC_PRIORITE passent à ordi.cjs.
   Le tableau : la médiane de chaque bras, et chaque passage. ⚠ Deux passages sur des puces différentes ne se comparent pas : la ligne le dit. */
const fs = require('fs'), path = require('path'), cp = require('child_process');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const SOR = path.resolve(A.sortie || 'ab-ordi'), TAG = A.tag || '', N = +(A.n || 2), SUIV = A.visite === 'suivante', nom = (b, i) => path.join(SOR, `${SUIV ? 'suiv' : 'neuf'}${TAG ? '-' + TAG : ''}-${b}${i}.json`); fs.mkdirSync(SOR, { recursive: true });
const passe = (b, out, plus) => { const dir = A[b], q = A['q' + b], a = [path.join(__dirname, 'ordi.cjs'), '--dir', dir, '--leger', '1', '--menu', A.menu || '5', '--course', A.course || '6', '--reseau', A.reseau || '20,40', '--out', out, '--n', '1', ...(q ? ['--q', q] : []), ...(SUIV ? ['--profil', 'ab' + TAG + '-' + b] : []), ...(plus || [])];
  const t = Date.now(), r = cp.spawnSync(process.execPath, a, { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26, env: Object.assign({}, process.env, { TOUR_PRIS: '1' }) }); console.log(new Date().toTimeString().slice(0, 8), path.basename(out, '.json'), 'code', r.status, Math.round((Date.now() - t) / 1000) + ' s', r.status ? String(r.stdout).slice(-300) + String(r.stderr).slice(-300) : ''); return r.status === 0; };
const { prendreTour, rendreTour } = require('./tour.cjs'), VERROU = process.platform === 'win32' ? 'C:/code/verrou-banc-chrome' : path.join(require('os').tmpdir(), 'verrou-ordi-9872'), dormir = ms => new Promise(r => setTimeout(r, ms));
(async () => {
const paire = async f => { await prendreTour(VERROU, +(A.attend || 40)); try { for (const b of ['a', 'b']) f(b); } finally { rendreTour(); } await dormir(4000); }; /* un tour par paire : A et B se suivent sans que la machine change, puis la place est rendue */
if (!+(A.lire || 0)) { if (SUIV) for (let k = 0; k < +(A.chauffe || 2); k++) await paire(b => passe(b, path.join(SOR, 'chauffe-' + b + k + '.json'), ['--stop', 'menu']));
  for (let i = +(A.debut || 1); i < +(A.debut || 1) + N; i++) await paire(b => { if (!passe(b, nom(b, i))) passe(b, nom(b, i)); }); }
const lit = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }, med = l => { const s = l.filter(x => x != null && !isNaN(x)).sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
const note = (R, g, re) => { for (const n of (R.notes || [])) if (n[1] === g) { const m = re.exec(n[2]); if (m) return +m[1] * 1000; } return null; };
const L = [['poids avant le menu (Ko)', R => R.octetsMenu / 1024], ['chargement prêt (ms)', R => R.reperes['cc:pret']], ['film parti (ms)', R => note(R, 'chargement2', /film parti à ([\d.]+)/)], ['boule prête (ms)', R => note(R, 'chargement2', /boule prête ([\d.]+)/)], ['menu ouvert (ms)', R => R.reperes['cc:menu']],
  ['de l\'appui au menu (ms)', R => R.reperes['cc:menu'] - (note(R, 'chargement2', /toucher ([\d.]+)/) || NaN)], ['de JOUER à la course (ms)', R => R.reperes['cc:course'] - R.reperes['cc:jouer']],
  ...['charge', 'film', 'menu', 'depart', 'course'].flatMap(p => [[p + ' : trous > 40 ms', R => (R.phases[p] || {}).t40], [p + ' : trous > 100 ms', R => (R.phases[p] || {}).t100], [p + ' : pire (ms)', R => (R.phases[p] || {}).pire]]), ['erreurs JS + HTTP', R => R.err.length + R.http.length]];
const T = { a: [], b: [] }; for (const b of ['a', 'b']) for (let i = 1; i <= 9; i++) { const R = lit(nom(b, i)); if (R && R.reperes && R.reperes['cc:course']) T[b].push(R); }
const puces = new Set([...T.a, ...T.b].map(R => R.puce)); console.log('\npuce :', [...puces].join('  ET  '), puces.size > 1 ? '⚠ PUCES DIFFÉRENTES : ne pas comparer' : '');
const f = x => x == null || isNaN(x) ? '-' : String(Math.round(x)); console.log(['mesure'.padEnd(28), 'avant'.padStart(8), 'après'.padStart(8), ' avant : chaque passage | après : chaque passage'].join(' '));
for (const [n, g] of L) { const s = R => { try { return g(R); } catch (e) { return null; } }, a = T.a.map(s), b = T.b.map(s); console.log([n.padEnd(28), f(med(a)).padStart(8), f(med(b)).padStart(8), ' ' + a.map(f).join(' ') + ' | ' + b.map(f).join(' ')].join(' ')); }
})().catch(e => { console.log('ÉCHEC', e.message); process.exit(1); });
