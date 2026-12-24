/* ===== LE SURVIVANT SUR LA PUCE D'UN IPHONE (2026-12-14, demarrage-iphone-fable, lot 0 — passation/FABLE-GROSSE-SESSION.md) =====
   Le même parcours que la sonde du vrai iPhone (outils/banc-iphone-demarrage/sonde.js, `sdmulti=1`) : le jeu démarre comme chez le joueur (serpent, film, boule, menu), puis
   `?essai=1&bots=7&carte=…` crée une salle, la remplit de 7 bots et lance. Chrome sans fenêtre et MUET, format iPhone (390×844 ×2, tactile, `?tel=1` = ALLEGE), profil NEUF
   (ou --profil <dossier> : un profil Chrome CHAUD, gardé — c'est le protocole des mesures, voir lancement-froid.cjs --iphone), le serveur de salles lancé ici sur un port à part (JOURNAL=0) puis tué en sortant.
   La puce est celle d'outils/banc-demarrage/puce-iphone.cjs : file unique, toute lecture de programme attend, coupure à 15 s, image en retard quand la puce compile.
     node outils/multi/banc-iphone-survivant.cjs [--carte nuages|ville] [--mode pessimiste|hasard] [--lien 350] [--lecture file|programme] [--uni 30] [--present 50]
          [--q "sans=x"] [--cpu 1] [--course 30] [--duree 300] [--port 8897] [--cdp 9563] [--puce 0] [--profil dossier] [--jeu dossier]
          [--tot "expr"] [--encourse "s:expr"]
   --tot : une expression évaluée dès qu'elle ne jette plus (toutes les 200 ms, depuis le chargement) — ex. "dbgPiloteSim({t:2})" : le téléphone à l'état thermique 2 avant le départ (lot 7).
   --encourse "8:expr" : une expression évaluée 8 s après l'entrée en course — ex. "8:dbgPiloteSim({ni:10,rates:.6})" : un effondrement simulé. Le pilote de qualité ne tourne qu'avec un profil : --q "appareil=iPhone14,2".
   --course : secondes de course mesurées après le départ · --puce 0 : sans la puce simulée (le Chrome nu, pour comparer) · --cpu N : le processeur d'un iPhone chaud (2026-12-15, lot A : le calcul du jeu N fois plus lent,
   la puce simulée attend toujours à l'horloge — calage : passation/RESULTATS-RETOUR-IPHONE.md).
   Phases : serpent, film, boule, menu, salle (le Survivant ouvert, la course pas partie : c'est « l'ouverture » de l'audit), depart (le décompte et les 8 premières secondes de course), course.
   Sortie : un JSON (resume : instants, pire gel et i/s par phase, pire appel bloquant par phase, programmes ; iphone : les blocages avec leur pile). */
'use strict';
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const { portLibre, lanceChrome, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs');
const PI = require('../banc-demarrage/puce-iphone.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const RACINE = path.resolve(__dirname, '..', '..');
const PORT = +(A.port || 8897), P_CDP = +(A.cdp || 9563), W = 390, H = 844, CPU = +(A.cpu || 1), COURSE_S = +(A.course || 30), DUREE = +(A.duree || 300), CARTE = A.carte || 'nuages';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, facile: 1, bank: 48500, aura: 1200, auraMax: 3000, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'CC-161-RZ', ok: 1 } };
const SONDE = `(function(){var B=window.__BD={notes:[]};var f=null;Object.defineProperty(window,'__ccNote',{configurable:true,get:function(){return f;},set:function(v){f=function(g,m,x){try{B.notes.push([Math.round(performance.now()),g,String(m).slice(0,400)]);}catch(e){}return v.apply(this,arguments);};}});})();`;
const HZ = A.hz !== undefined ? +A.hz : 60; /* (lot A) --hz 60 : requestAnimationFrame à 60 Hz quel que soit l'écran du PC (--hz 0 : la cadence de l'écran) — voir puce-iphone.cjs, CADENCE */
const PUCE = A.puce === '0' ? '' : PI(PI.options(A)), PC_REF = PI.refPC(); /* (lot A) la vitesse du PC au moment du passage */
/* (lot 7) --cpuprofil "menu:depart" : le profil du processeur entre l'entrée dans une phase et l'entrée dans une autre (ou la fin) — les 30 fonctions les plus chères en temps propre */
function hautProfil(pr) { if (A.brut) fs.writeFileSync(A.brut, JSON.stringify(pr)); /* (24/12/2026) --brut fichier : le profil entier, pour lire ce qui tourne PENDANT un gel (outils/multi/gel-profil.py) */ const N = new Map(); for (const n of pr.nodes) N.set(n.id, n); const T = new Map(); let tot = 0; for (let i = 0; i < pr.samples.length; i++) { const d = (pr.timeDeltas[i] || 0) / 1000; tot += d; T.set(pr.samples[i], (T.get(pr.samples[i]) || 0) + d); }
  const F = new Map(); for (const [id, ms] of T) { const cf = N.get(id).callFrame, k = (cf.functionName || '(anonyme)') + (cf.lineNumber >= 0 ? ' :' + (cf.lineNumber + 1) : ''); F.set(k, (F.get(k) || 0) + ms); }
  return { total_ms: Math.round(tot), haut: [...F].sort((a, b) => b[1] - a[1]).slice(0, 30).map(x => Math.round(x[1]) + ' ms · ' + x[0]) }; }
const enfants = [];
const tue = () => { for (const c of enfants) { try { if (process.platform === 'win32') cp.execSync('taskkill /pid ' + c.pid + ' /T /F', { stdio: 'ignore' }); else process.kill(-c.pid, 'SIGKILL'); } catch (e) {} } enfants.length = 0; };
process.on('exit', tue);
(async () => {
  for (const p of [PORT, P_CDP]) if (!portLibre(p)) { console.error('port occupé :', p); process.exit(2); }
  const srv = cp.spawn(process.execPath, [path.join(RACINE, 'serveur-multi', 'serveur.cjs')], { env: Object.assign({}, process.env, { PORT: String(PORT), JOURNAL: '0' }, A.jeu ? { JEU: path.resolve(A.jeu) } : {}), stdio: 'ignore', detached: true }); enfants.push(srv);
  for (let i = 0; i < 60; i++) { try { await (await fetch('http://127.0.0.1:' + PORT + '/sante')).text(); break; } catch (e) { await dormir(200); } }
  const PROF = A.profil ? path.resolve(A.profil) : fs.mkdtempSync(path.join(os.tmpdir(), 'banc-iphone-survivant-')); fs.mkdirSync(PROF, { recursive: true });
  const { ch, pg } = await lanceChrome(P_CDP, PROF, W, H); enfants.push(ch);
  const c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  const erreurs = [];
  c.ws.addEventListener('message', e => { try { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') erreurs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); } catch (x) {} });
  let sortie = {};
  try {
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable');
    await c.send('Network.setBypassServiceWorker', { bypass: true }); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true, screenWidth: W, screenHeight: H });
    await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await c.send('Emulation.setUserAgentOverride', { userAgent: UA, platform: 'iPhone' });
    await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
    if (A.tot) await c.send('Page.addScriptToEvaluateOnNewDocument', { source: '(function(){var n=0,t=setInterval(function(){try{(0,eval)(' + JSON.stringify(A.tot) + ');clearInterval(t);window.__bancTot=n;}catch(e){if(++n>900)clearInterval(t);}},200);})();' });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ');localStorage.removeItem("cashcarErr");localStorage.setItem("cashcarMultiRegles","1");}catch(e){}\n' + PI.cadence(HZ) + '\n' + SONDE + '\n' + PI.phases({ multi: 1 }) + '\n' + PUCE });
    if (CPU > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    const url = `http://localhost:${PORT}/?tel=1&palier=2&colonne=0&garde=1&introapres=1&lecon=non&plaque=0&essai=1&bots=7&carte=${CARTE}` + (A.q ? '&' + A.q : '');
    await c.send('Page.navigate', { url });
    const T0 = Date.now(), ETATS = []; let tCourse = 0, tDepart = 0, encFait = false, cpuEtat = 0; const CPUP = /^(\w+):(\w+)$/.exec(A.cpuprofil || ''), ENC =/^(\d+(?:\.\d+)?):(.*)$/.exec(A.encourse || '');
    const ETAT = `(function(){try{var P=window.__BP,m=window.dbgMulti&&window.dbgMulti();return (window.__BPph||'?')+' · page '+P.pages+(m&&m.on?' · multi '+(m.phase||'')+(m.jeu.parti?' PARTI':''):'')+' · progs '+((window.__PI&&__PI.n)|0)+' · pire appel '+Math.round((window.__PI&&__PI.pire)||0);}catch(e){return 'x '+e.message;}})()`;
    for (;;) { await dormir(1000); let e = ''; try { e = await c.ev(ETAT, 20000); } catch (x) { e = '(fil bloqué)'; }
      const s = Math.round((Date.now() - T0) / 1000); if (s % 5 === 0) ETATS.push(s + ' s · ' + e);
      if (CPUP && cpuEtat === 0 && e.startsWith(CPUP[1])) { cpuEtat = 1; try { await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 500 }); await c.send('Profiler.start'); } catch (x) { cpuEtat = 3; } }
      else if (CPUP && cpuEtat === 1 && e.startsWith(CPUP[2])) { cpuEtat = 2; try { sortie.cpuprofil = hautProfil((await c.send('Profiler.stop', {}, 120000)).profile); } catch (x) { sortie.cpuprofil = 'x ' + x.message; } }
      if (/^(depart|course)/.test(e) && !tDepart) tDepart = Date.now();
      if (/^course/.test(e) && !tCourse) tCourse = Date.now();
      if (ENC && !encFait && tDepart && Date.now() - tDepart > +ENC[1] * 1000) { encFait = true; try { sortie.encourse = String(await c.ev('(function(){try{return JSON.stringify(' + ENC[2] + ');}catch(e){return "x "+e.message;}})()', 20000)).slice(0, 300); } catch (x) { sortie.encourse = 'x ' + x.message; } }
      if (tCourse && Date.now() - tCourse > COURSE_S * 1000) break;
      if (/^fin/.test(e)) break;
      if (Date.now() - T0 > DUREE * 1000) { sortie.abandon = 'durée dépassée : ' + e; break; } }
    if (cpuEtat === 1) { try { sortie.cpuprofil = hautProfil((await c.send('Profiler.stop', {}, 120000)).profile); } catch (x) { sortie.cpuprofil = 'x ' + x.message; } }
    const P = await c.ev('JSON.parse(JSON.stringify(window.__BP))', 30000), pertes = await c.ev("+sessionStorage.getItem('bancPertes')||0");
    let I = { pire: 0, pireQuoi: '', nb: 0, ms: 0, par: {}, enVolMax: 0, n: 0, blocs: [] }; if (PUCE) I = await c.ev('JSON.parse(JSON.stringify(window.__PI))', 30000);
    let AV = []; try { AV = JSON.parse(await c.ev("sessionStorage.getItem('bancPuces')||'[]'")); } catch (e) {}
    sortie.resume = PI.resume(I, P, AV, pertes); sortie.iphone = I; sortie.phases = P; sortie.pagesPerdues = AV; sortie.etats = ETATS;
    try { sortie.notes = await c.ev("__BD.notes.filter(function(x){return /chargement|attente|intro|panne|erreur|contexte|pilote|multi|serpent|gel|paquets|guichet|lancement/.test(x[1]);}).map(function(x){return (x[0]/1000).toFixed(1)+' '+x[1]+' | '+x[2];}).slice(-90)"); } catch (e) {}
    try { sortie.serpent = await c.ev('window.dbgSerpent?JSON.parse(JSON.stringify(dbgSerpent())):null', 30000); } catch (e) {} sortie.resume.vrai = PI.vrai(sortie.notes, sortie.serpent); sortie.resume.cpu = CPU; /* (2026-12-15, retour-iphone-fable, lot A) les chiffres que le vrai iPhone note lui-même : étapes libérées, « prêt », trous sous le serpent, programmes au « prêt », gels */
    try { sortie.multi = await c.ev("(function(){var m=window.dbgMulti();return {on:m.on,phase:m.phase,carte:m.carte,parti:m.jeu.parti,fini:m.jeu.fini,kmh:m.jeu.kmh,autres:Object.keys(m.autres).length};})()"); } catch (e) { sortie.multi = String(e.message || e); }
    try { sortie.pilote = await c.ev("(function(){try{var f=window.dbgPiloteQualite;if(!f)return null;var p=JSON.parse(JSON.stringify(f()));return {on:p.on,K:p.K,vise:p.vise,niveau:p.niveau,multi:p.multi,cle:p.cle,nEff:p.nEff,gpOff:p.gpOff,urgence:p.urgence,zone:p.zone,journal:p.journal};}catch(e){return String(e);}})()"); } catch (e) {} /* (lot 7) le pilote de QUALITÉ (window.dbgPilote est, depuis le 12/12, celui du classement) */
    try { sortie.graphplus = await c.ev("(function(){try{var g=window.dbgGraphPlus&&dbgGraphPlus();return g?{n1:g.n1,on:g.on,n:g.n,dpr:g.curDPR,dprCap:g.dprCap,ombre:g.ombre,halo:g.halo,cran:g.cran}:null;}catch(e){return String(e);}})()"); } catch (e) {}
    try { sortie.lier = await c.ev('window.dbgLier?JSON.parse(JSON.stringify(dbgLier().passesCourse||null)):null'); } catch (e) {} /* (lot 8) les images tenues ou forcées en course pendant qu'une passe se lie */
    try { sortie.guichet = await c.ev('window.dbgGuichet?JSON.parse(JSON.stringify(dbgGuichet())):null'); } catch (e) {} /* (lot 1) l'état du guichet de la puce, s'il existe dans cette version */
    try { sortie.programmes = await c.ev("(window.dbgProgs?window.dbgProgs().length:null)"); } catch (e) {}
  } catch (e) { sortie.echec = String(e && e.message || e); }
  sortie.erreurs = erreurs; sortie.hz = HZ; if (sortie.resume) sortie.resume.hz = HZ; sortie.cpu = CPU; sortie.pcRef_ms = PC_REF; if (sortie.resume) sortie.resume.pcRef_ms = PC_REF; sortie.carte = CARTE; sortie.q = A.q || ''; sortie.puce = PUCE ? PI.options(A) : 'sans';
  console.log(JSON.stringify(sortie, null, 1));
  c.close(); tue();
  if (!A.profil) try { fs.rmSync(PROF, { recursive: true, force: true }); } catch (e) {}
  process.exit(0);
})().catch(e => { console.error(e); tue(); process.exit(1); });
