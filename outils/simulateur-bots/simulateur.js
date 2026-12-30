#!/usr/bin/env node
/* ===== LE SIMULATEUR DE BOTS (30/12/2026) =====
   Sacha : « un truc qui peut generer beaucoup de courses de maniere aleatoire pour aller plus vite […] apporter les nouveaux bots en temps reel ».
   · un bot = un fichier .js dans bots/ ; ajoute, remplace ou retire pendant que ca tourne : c'est vu en 2 secondes ;
   · une MANCHE = un tirage au hasard (graine, voiture) ; tous les bots courent les memes manches, donc on compare a armes egales ;
   · un fichier modifie = une nouvelle version : elle recourt d'abord les dernieres manches de l'ancienne, et la page dit si elle a progresse ;
   · une course = un programme neuf (coureur.js), dans le vrai moteur du jeu, sans image ;
   · la page : http://127.0.0.1:8161 (ce Mac seulement).
   Usage : node simulateur.js [--port 8161] [--coureurs 4] [--secondes 180] [--regime max|allege] [--exact 1 (sans les accelerations)] [--courses N (s'arrete apres N)] [--bots dossier] [--etat dossier] */
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), cp = require('child_process'), crypto = require('crypto'), zlib = require('zlib');
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const ICI = __dirname, BOTS = path.resolve(arg('bots', path.join(ICI, 'bots'))), ETAT = path.resolve(arg('etat', path.join(ICI, 'etat')));
const CFG = { port: +arg('port', 8161), coureurs: +arg('coureurs', Math.max(1, Math.min(4, Math.floor(os.cpus().length / 2)))), secondes: +arg('secondes', 180), regime: arg('regime', 'max'), limite: +arg('courses', 0), requete: arg('requete', ''), exact: arg('exact', '') === '1' };
const LIBRE_MIN = 2e9;                      /* sous 2 Go libres, plus rien n'est ecrit sur le disque (les courses continuent) */
const RATTRAPE = 6;                         /* une nouvelle version recourt les 6 dernieres manches de l'ancienne */
const MANCHES_MAX = 40;                     /* au-dela, un bot attend que d'autres manches soient tirees */
/* LA BARRE : 20 vraies parties de joueurs (ml/bot/results/etalon.json, 28/11/2026). 100 = comme un vrai joueur. */
const BARRE = { figures: [4.9, .35], vols: [7.81, .15], air: [28.5, .10], raccourcis: [2.94, .10], pieces: [432, .15], survie: [150, .15] };

fs.mkdirSync(BOTS, { recursive: true }); fs.mkdirSync(path.join(ETAT, 'traces'), { recursive: true });
const JOURNAL = path.join(ETAT, 'courses.jsonl'), sha = t => crypto.createHash('sha1').update(t).digest('hex').slice(0, 10);
const dire = t => console.log(new Date().toTimeString().slice(0, 8) + ' ' + t);
function libre() { try { const s = fs.statfsSync(ETAT); return s.bavail * s.bsize; } catch (e) { return Infinity; } }
/* deux moteurs differents ne se comparent pas : l'empreinte du moteur, du regime et de la duree entre dans chaque ligne */
const MOTEUR = sha(['VERSION PRINCIPALE/index.html', 'VERSION PRINCIPALE/figures.js', 'ml/bot/piloter.js', 'ml/bot/yeux.js', 'ml/bot/doigts.js', 'ml/reel/jeu-reel.js', 'ml/reel/sim-env-reel.js'].map(f => sha(fs.readFileSync(path.join(require('./moteur'), f)))).join() + CFG.regime + CFG.secondes + CFG.requete);
const VOITURES = JSON.parse(fs.readFileSync(path.join(ICI, 'voitures.json'), 'utf8'));

/* ---------- les bots ---------- */
const bots = new Map();                     /* nom de fichier -> { fichier, versions:[{sha,source,depuis,etat,raison,nom}], present } */
const vus = new Map();
function lireBots() {
  let F = []; try { F = fs.readdirSync(BOTS).filter(f => /\.c?js$/.test(f) && f[0] !== '.'); } catch (e) { return; }
  for (const f of F) {
    let st; try { st = fs.statSync(path.join(BOTS, f)); } catch (e) { continue; }
    /* la fiche <bot>.json (facultative) : { id, classe, origine, date, main:{type,decision,appui}, mesures } */
    const FI = path.join(BOTS, f.replace(/\.c?js$/, '.json')); let sf = null; try { sf = fs.statSync(FI); } catch (e) {}
    const cle = st.mtimeMs + '|' + st.size + '|' + (sf ? sf.mtimeMs + '|' + sf.size : ''), v = vus.get(f);
    if (v && v.cle === cle && v.lu) continue;
    /* le fichier doit etre reste le meme entre deux regards : un entrainement est peut-etre en train de l'ecrire */
    if (!v || v.cle !== cle) { vus.set(f, { cle, lu: false }); continue; }
    if (st.size > 60e6) { dire('IGNORE ' + f + ' (plus de 60 Mo)'); v.lu = true; continue; }
    let src; try { src = fs.readFileSync(path.join(BOTS, f), 'utf8'); } catch (e) { continue; }
    let fiche = null, raison = null;
    if (sf) { try { fiche = JSON.parse(fs.readFileSync(FI, 'utf8')); } catch (e) { raison = 'fiche illisible : ' + e.message; } }
    const M = fiche && fiche.main && fiche.main.type !== 'humain' && typeof fiche.main === 'object' ? { decision: +fiche.main.decision, appui: +fiche.main.appui } : null;
    if (M && !(M.decision >= 1 && M.appui >= 1)) raison = 'fiche : main.decision et main.appui doivent etre des nombres';
    v.lu = true;
    const s = sha(src + (M ? '|main ' + M.decision + ',' + M.appui : '')), B = bots.get(f) || { fichier: f, versions: [], present: true };
    B.present = true; bots.set(f, B);
    const act = B.versions[B.versions.length - 1];
    const lu = { source: src, etat: raison ? 'refuse' : 'ok', raison, main: M, fiche: fiche && { id: fiche.id, classe: fiche.classe, origine: fiche.origine, date: fiche.date } };
    /* meme version : apres un redemarrage elle vient de l'histoire, sans son texte ni sa main ; apres une fiche corrigee, la fiche change seule */
    if (act && act.sha === s) { const neuf = !act.source; Object.assign(act, lu); if (neuf) dire('RETROUVE ' + f + ' ' + s); continue; }
    if (act) act.source = null;
    const deja = B.versions.findIndex(x => x.sha === s); if (deja >= 0) B.versions.splice(deja, 1);
    B.versions.push(Object.assign({ sha: s, depuis: Date.now(), nom: f.replace(/\.c?js$/, ''), pannes: 0 }, lu));
    dire((act ? 'NOUVELLE VERSION ' : 'NOUVEAU BOT ') + f + ' ' + s);
  }
  for (const B of bots.values()) if (B.present && !F.includes(B.fichier)) { B.present = false; vus.delete(B.fichier); dire('RETIRE ' + B.fichier); }
}
const actuelle = B => B.versions[B.versions.length - 1];

/* ---------- les manches (tirees au hasard) et les courses ---------- */
const manches = [], courses = [], enCours = new Map(); let nCourse = 0, faites = 0, arret = false;
const FM = path.join(ETAT, 'manches-' + MOTEUR + '.json');
try { manches.push(...JSON.parse(fs.readFileSync(FM, 'utf8'))); } catch (e) {}
try { for (const l of fs.readFileSync(JOURNAL, 'utf8').split('\n')) { if (!l) continue; let o; try { o = JSON.parse(l); } catch (e) { continue; } if (o.moteur === MOTEUR) courses.push(o); } } catch (e) {}
nCourse = courses.reduce((a, c) => Math.max(a, c.id), 0);
/* les versions deja jugees reviennent dans l'histoire de chaque bot (sans leur texte) */
for (const c of courses) { let B = bots.get(c.fichier); if (!B) bots.set(c.fichier, B = { fichier: c.fichier, versions: [], present: false }); if (!B.versions.some(v => v.sha === c.version)) B.versions.push({ sha: c.version, source: null, depuis: c.fini, etat: 'ok', raison: null, nom: c.fichier.replace(/\.c?js$/, ''), pannes: 0 }); }
function tirer() {
  const m = { n: manches.length, graine: 20000000 + crypto.randomInt(9000000), voiture: VOITURES[crypto.randomInt(VOITURES.length)].i };
  manches.push(m); if (libre() > LIBRE_MIN) { fs.writeFileSync(FM + '.tmp', JSON.stringify(manches)); fs.renameSync(FM + '.tmp', FM); }
  return m;
}
const jouees = (B, v) => new Set(courses.filter(c => c.fichier === B.fichier && c.version === v.sha).map(c => c.manche));
function prochaine() {
  /* la moins servie d'abord : une version toute neuve passe donc devant */
  const P = [...bots.values()].filter(B => B.present && B.versions.length && actuelle(B).etat === 'ok' && actuelle(B).source).map(B => {
    const v = actuelle(B), J = jouees(B, v); for (const e of enCours.values()) if (e.B === B && e.v === v) J.add(e.m.n);
    return { B, v, J };
  }).sort((a, b) => a.J.size - b.J.size || a.v.depuis - b.v.depuis);
  for (const p of P) {
    const anc = p.B.versions[p.B.versions.length - 2];
    let L = [];
    if (anc) { const JA = [...jouees(p.B, anc)].sort((a, b) => b - a).slice(0, RATTRAPE); L = JA.filter(n => !p.J.has(n)); }
    if (!L.length) { const debut = Math.max(0, manches.length - MANCHES_MAX); for (let n = debut; n < manches.length; n++) if (!p.J.has(n)) { L.push(n); break; } }
    if (L.length) return { B: p.B, v: p.v, m: manches[L[0]] };
  }
  if (!P.length) return null;
  return { B: P[0].B, v: P[0].v, m: tirer() };
}
/* la charge du Mac : s'il est deja plein, le simulateur se fait petit */
function placeMax() { const c = os.loadavg()[0] / os.cpus().length; return c > 4 ? 1 : c > 2 ? Math.min(2, CFG.coureurs) : CFG.coureurs; }

function note(b) {
  const min = Math.max(1 / 60, b.minutes), R = { figures: b.figures / min, vols: b.vols / min, air: b.air, raccourcis: b.raccourcis / min, pieces: b.pieces / min, survie: b.survie };
  let s = 0; for (const k in BARRE) s += BARRE[k][1] * Math.min(1.5, Math.max(0, R[k] / BARRE[k][0]));
  return Math.round(100 * s);
}
function resume(L) {
  if (!L.length) return null;
  const S = k => L.reduce((a, c) => a + (c[k] || 0), 0), minutes = S('duree') / 60, min = Math.max(1 / 60, minutes);
  const o = { courses: L.length, minutes, figures: S('figures'), vols: S('vols'), raccourcis: S('raccourcis'), pieces: S('pieces'), air: L.reduce((a, c) => a + c.air * c.duree, 0) / Math.max(1, S('duree')), survie: S('duree') / L.length };
  return { courses: o.courses, minutes: +minutes.toFixed(1), note: note(o), figures: +(o.figures / min).toFixed(2), vols: +(o.vols / min).toFixed(2), air: +o.air.toFixed(1), raccourcis: +(o.raccourcis / min).toFixed(2), pieces: Math.round(o.pieces / min), survie: Math.round(o.survie), kmh: Math.round(L.reduce((a, c) => a + c.kmh * c.duree, 0) / Math.max(1, S('duree'))), palier: +(S('palier') / L.length).toFixed(1) };
}

/* les boosts, lus sur la trace (10 releves par seconde) : combien de fois la nitro s'allume, et quelle part de la course elle reste allumee. Ils ne comptent pas dans la note. */
function boosts(P) { let n = 0, on = 0; for (let i = 0; i < P.length; i++) if (P[i][13]) { on++; if (!i || !P[i - 1][13]) n++; } return { boosts: n, boost_pct: +(100 * on / Math.max(1, P.length)).toFixed(1) }; }

const traces = new Map();                   /* id -> { route:[], poses:[], fini } : ce que la page rejoue */
function garderTraces() {
  const vieux = [...traces.keys()].filter(id => !enCours.has(id)), MEIL = new Set(courses.slice().sort((a, b) => b.note - a.note).slice(0, 8).map(c => c.id));
  const jeter = vieux.filter(id => !MEIL.has(id)); while (jeter.length > 16) traces.delete(jeter.shift());
}
function lancer(p) {
  const id = ++nCourse, V = VOITURES.find(v => v.i === p.m.voiture) || { i: p.m.voiture, nom: '?' };
  const h = cp.fork(path.join(ICI, 'coureur.js'), [], { silent: true, execArgv: ['--max-old-space-size=1800'], env: process.env });
  try { os.setPriority(h.pid, 12); } catch (e) {}
  const e = { id, B: p.B, v: p.v, m: p.m, voiture: V.nom, h, debut: Date.now(), t: 0 }, tr = { id, fichier: p.B.fichier, version: p.v.sha, nom: p.v.nom, voiture: V.nom, routes: [], poses: [], fini: null };
  enCours.set(id, e); traces.set(id, tr);
  let rendu = false, err = '';
  h.stderr.on('data', d => { err = (err + d).slice(-400); }); h.stdout.on('data', () => {});
  /* coupee seulement si elle ne donne plus de nouvelles : sur une machine chargee, une course saine peut etre tres longue */
  let montre; const guetter = () => { clearTimeout(montre); montre = setTimeout(() => { err = 'aucune nouvelle depuis 15 min'; h.kill('SIGKILL'); }, 15 * 60e3); }; guetter();
  const clore = () => { if (rendu) return false; rendu = true; clearTimeout(montre); enCours.delete(id); garderTraces(); return true; };
  h.on('message', m => { if (!rendu) guetter();
    if (m.k === 'route') tr.routes.push({ carte: m.carte, demi: m.demi, pts: m.pts });
    else if (m.k === 'poses') { tr.poses.push(...m.p); e.t = tr.poses[tr.poses.length - 1][0]; }
    else if (m.k === 'refus') { if (clore()) { p.v.etat = 'refuse'; p.v.raison = m.raison; traces.delete(id); dire('REFUSE ' + p.B.fichier + ' : ' + m.raison); suite(); } }
    else if (m.k === 'panne') { err = m.raison; }
    else if (m.k === 'fin') {
      if (!clore()) return;
      const b = m.bilan;   /* le nom affiche reste celui du fichier : beaucoup de bots portent le meme nom interieur (« evolution ») */
      if (b.cause === 'panne') { p.v.etat = 'refuse'; p.v.raison = 'le bot met trop de temps a decider (boucle sans fin ?)'; dire('REFUSE ' + p.B.fichier + ' : ' + p.v.raison); suite(); return; }
      const c = { id, moteur: MOTEUR, fichier: p.B.fichier, version: p.v.sha, nom: p.v.nom, manche: p.m.n, graine: p.m.graine, voiture: V.nom, vi: V.i, duree: b.duree_s, cause: b.cause, figures: b.figures_payees, vols: b.vols, air: b.air_pct, raccourcis: b.raccourcis, pieces: b.pieces_ramassees, palier: b.palier, kmh: b.kmh_moyen, vmax: b.vmax, cartes: b.cartes, erreurs: b.erreurs, erreur: b.derniereErreur || undefined, calcul: m.calcul, chargement: m.chargement, cpu: m.cpu, memoire: m.memoire, fini: Date.now() };
      Object.assign(c, boosts(tr.poses));
      c.note = note({ minutes: c.duree / 60, figures: c.figures, vols: c.vols, air: c.air, raccourcis: c.raccourcis, pieces: c.pieces, survie: c.duree });
      courses.push(c); tr.fini = { cause: c.cause, note: c.note, duree: c.duree }; faites++;
      if (libre() > LIBRE_MIN) {
        fs.appendFileSync(JOURNAL, JSON.stringify(c) + '\n');
        /* les 8 meilleures courses restent sur le disque : la page peut les rejouer apres un redemarrage */
        const M = courses.slice().sort((a, b) => b.note - a.note).slice(0, 8).map(x => x.id);
        if (M.includes(id)) fs.writeFileSync(path.join(ETAT, 'traces', id + '-' + MOTEUR + '.json.gz'), zlib.gzipSync(JSON.stringify(tr)));
        for (const f of fs.readdirSync(path.join(ETAT, 'traces'))) { const q = /^(\d+)-(\w+)\.json\.gz$/.exec(f); if (q && q[2] === MOTEUR && !M.includes(+q[1])) fs.unlinkSync(path.join(ETAT, 'traces', f)); }
      }
      dire('course ' + id + ' ' + c.nom + ' note ' + c.note + ' · ' + c.figures + ' figures, ' + c.vols + ' vols, ' + c.duree + ' s, ' + c.cause + ' · calcul ' + Math.round((c.calcul + c.chargement) / 1000) + ' s');
      suite();
    }
  });
  h.on('exit', () => {
    if (!clore()) return; traces.delete(id); if (arret) return;
    p.v.pannes++; dire('PANNE ' + p.B.fichier + ' : ' + (err || 'le programme s\'est arrete').split('\n').slice(0, 2).join(' '));
    if (p.v.pannes >= 3) { p.v.etat = 'refuse'; p.v.raison = 'trois pannes : ' + err.slice(0, 200); }
    suite();
  });
  h.on('error', () => {});
  h.send({ main: p.v.main, exact: CFG.exact, source: p.v.source, fichier: path.join(BOTS, p.B.fichier), graine: p.m.graine, voiture: V.i, carte: null, tmax: CFG.secondes, regime: CFG.regime, requete: CFG.requete });
}
let dernierDepart = 0;
function suite() {
  if (arret) return;
  if (CFG.limite && faites >= CFG.limite) { if (!enCours.size) finir(); return; }
  if (CFG.limite && faites + enCours.size >= CFG.limite) return;
  if (enCours.size >= placeMax() || Date.now() - dernierDepart < 400) return;
  const p = prochaine(); if (!p) return;
  dernierDepart = Date.now(); lancer(p);
}

/* ---------- ce que la page lit ---------- */
function tableau() {
  const L = [];
  for (const B of bots.values()) {
    if (!B.versions.length) continue;
    const v = actuelle(B), VS = B.versions.map(x => ({ sha: x.sha, r: resume(courses.filter(c => c.fichier === B.fichier && c.version === x.sha)) }));
    if (!B.present && !VS.some(x => x.r)) continue;
    /* le progres : seulement sur les manches courues par les DEUX versions */
    let progres = null; const anc = B.versions[B.versions.length - 2];
    if (anc) { const A = courses.filter(c => c.fichier === B.fichier && c.version === anc.sha), N = courses.filter(c => c.fichier === B.fichier && c.version === v.sha), com = new Set(A.map(c => c.manche).filter(n => N.some(c => c.manche === n))); if (com.size) { const f = X => resume(X.filter(c => com.has(c.manche))), a = f(A), n = f(N); progres = { manches: com.size, note: n.note - a.note, figures: +(n.figures - a.figures).toFixed(2) }; } }
    const mine = courses.filter(c => c.fichier === B.fichier && c.version === v.sha), er = mine.reduce((a, c) => a + (c.erreurs || 0), 0);
    L.push({ fichier: B.fichier, nom: v.nom, version: v.sha, numero: B.versions.length, present: B.present, etat: v.etat, raison: v.raison, depuis: v.depuis, fiche: v.fiche || null, main: v.main || null, r: resume(mine), progres, histoire: VS.filter(x => x.r).map(x => ({ sha: x.sha, note: x.r.note, figures: x.r.figures, courses: x.r.courses })), erreurs: er, erreur: er ? (mine.find(c => c.erreur) || {}).erreur : null });
  }
  L.sort((a, b) => (b.present - a.present) || ((b.r ? b.r.note : -1) - (a.r ? a.r.note : -1)));
  const min = Date.now() - 10 * 60e3, R = courses.filter(c => c.fini > min);
  return { moteur: MOTEUR, regime: CFG.regime, secondes: CFG.secondes, dossier: BOTS, barre: Object.fromEntries(Object.entries(BARRE).map(([k, v]) => [k, v[0]])), bots: L, total: courses.length, manches: manches.length, cadence: { courses: R.length, minutes: +(R.reduce((a, c) => a + c.duree, 0) / 60).toFixed(1) }, places: placeMax(), coureurs: CFG.coureurs, disque: +(libre() / 1e9).toFixed(1),
    enCours: [...enCours.values()].map(e => ({ id: e.id, nom: e.v.nom, voiture: e.voiture, t: e.t, manche: e.m.n })),
    recentes: courses.slice(-14).reverse().map(court), meilleures: courses.slice().sort((a, b) => b.note - a.note).slice(0, 8).map(court) };
}
const court = c => ({ id: c.id, nom: c.fichier.replace(/\.c?js$/, ''), voiture: c.voiture, note: c.note, figures: c.figures, vols: c.vols, duree: c.duree, cause: c.cause, cartes: c.cartes, trace: traces.has(c.id) || fs.existsSync(path.join(ETAT, 'traces', c.id + '-' + MOTEUR + '.json.gz')) });
function trace(id, dp, dr) {
  let t = traces.get(id);
  if (!t) { try { t = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(ETAT, 'traces', id + '-' + MOTEUR + '.json.gz')))); traces.set(id, t); garderTraces(); } catch (e) { return null; } }
  return { id, nom: t.nom, voiture: t.voiture, routes: t.routes.slice(dr), poses: t.poses.slice(dp), fini: t.fini };
}
const serveur = http.createServer((q, r) => {
  /* seulement ce Mac, et seulement en lecture */
  const hote = String(q.headers.host || '').replace(/:\d+$/, ''); if (!['127.0.0.1', 'localhost'].includes(hote) || q.method !== 'GET') { r.writeHead(403); r.end(); return; }
  const u = new URL(q.url, 'http://127.0.0.1'), js = o => { const t = JSON.stringify(o); r.writeHead(o ? 200 : 404, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); r.end(t); };
  if (u.pathname === '/') { r.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' }); r.end(fs.readFileSync(path.join(ICI, 'page.html'))); }
  else if (u.pathname === '/tableau') js(tableau());
  else if (u.pathname === '/trace') js(trace(+u.searchParams.get('id'), +u.searchParams.get('p') | 0, +u.searchParams.get('r') | 0));
  else { r.writeHead(404); r.end(); }
});
serveur.on('error', e => { console.error(e.code === 'EADDRINUSE' ? 'Le simulateur tourne deja (port ' + CFG.port + ').' : e.message); process.exit(2); });
function finir() { if (arret) return; arret = true; for (const e of enCours.values()) e.h.kill('SIGKILL'); dire('arrete, ' + faites + ' courses faites'); setTimeout(() => process.exit(0), 200); }
process.on('SIGINT', finir); process.on('SIGTERM', finir);
serveur.listen(CFG.port, '127.0.0.1', () => {
  dire('simulateur pret : http://127.0.0.1:' + CFG.port + ' · bots : ' + BOTS + ' · moteur ' + MOTEUR);
  lireBots(); setInterval(lireBots, 1000); setInterval(suite, 500);
});
