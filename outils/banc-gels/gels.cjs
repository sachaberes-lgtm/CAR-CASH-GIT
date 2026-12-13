/* LE BANC DES GELS HORS BOUCLE (2026-12-13, optimisation ultime, tâche 6 — voir code/moteur/temoin-gels.js).
   node outils/banc-gels/gels.cjs --out <x.json> [--q "sans=xxx"] [--bride 4] [--suite grotte,jade,ville,canyon,grotte,jade] [--roule 14] [--port 9651]
   Chrome sans fenêtre, MUET, au format iPhone 13 Pro (390 × 844 ×3, `?tel=1&appareil=iPhone14,2&perfrec=2`), processeur bridé ×bride après le départ.
   Une course solo immortelle depuis les nuages : pour chaque map de la suite, la map d'en face est imposée, on attend son pré-bâti à 1 400 m du portail, on le franchit,
   puis on ROULE `--roule` secondes sur la map neuve (c'est là que tombent les premiers envois à la puce). À la fin : QUITTER, et l'on relève la boîte de vol de la course
   (c.G les gels > 80 ms, c.GA ce qui les précède ; --trace 1 : la trace de Chrome de toute la course, événements ≥ 25 ms, lue par trace-lire.cjs), le journal du pilote (les lignes « gel · … · avant : … » de la boîte noire) et dbgTemoinGels().
   ⚠ LE PROFIL DE CHROME EST GARDÉ d'un lancement à l'autre (dossier temporaire « banc-gels-profil-chaud », ou --profil <dossier>) : MESURÉ le 13/12, avec un profil NEUF
   (--profil neuf, ce que font les autres bancs) le cache de shaders de Chrome est vide et le PREMIER affichage de chaque effet du HUD (billet ramassé, flow qui fuit, flash,
   palier de flow) bloque le processus de la puce 130 à 380 ms — cinq faux « gels hors boucle » dans les 20 premières secondes, aux mêmes instants à chaque course, qui
   disparaissent tous au 2e lancement sur le même profil. La toute première course sur une machine est donc à jeter.
   ⚠ UN SEUL banc Chrome lourd à la fois : sous le verrou (Mac : ~/cash-car/verrou-banc.sh ; PC : le dossier C:\code\verrou-banc-chrome). Lecture : node outils/banc-gels/lire.cjs <x.json> [<y.json>…] */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const { serveur, portLibre, tueChrome, CDP, dormir, tmp } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const RACINE = path.resolve(__dirname, '..', '..'), OUT = path.resolve(A.out || path.join(__dirname, 'mesures', 'gels.json')), Q = A.q || '', BRIDE = +(A.bride || 4), ROULE = +(A.roule || 14);
const SUITE = A.suite === 'aucune' ? [] : (A.suite || 'grotte,jade,ville,canyon,grotte,jade').split(',').filter(Boolean); /* --suite aucune : la première map seulement */
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const R = { q: Q, bride: BRIDE, suite: SUITE, roule: ROULE, portails: [], exc: [], con: [], debut: new Date().toISOString() };
const ecrit = () => fs.writeFileSync(OUT, JSON.stringify(R));
let ferme = null; /* (une erreur ferme aussi Chrome et le serveur) */
async function lance(port, prof) { /* comme banc-trainees/cdp.cjs, plus le tas précis (la chute du tas = le ramasse-miettes) */
  const ch = cp.spawn(CHROME, ['--headless=new', ...(process.platform === 'win32' ? ['--use-angle=d3d11'] : []), '--mute-audio', '--autoplay-policy=no-user-gesture-required', '--no-first-run', '--enable-precise-memory-info',
    '--remote-debugging-port=' + port, '--user-data-dir=' + prof, '--window-size=390,844', 'about:blank'], { stdio: 'ignore', detached: true });
  for (let i = 0; i < 240; i++) { await dormir(500);
    try { const t = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); const pg = t.find(x => x.type === 'page'); if (pg) return { ch, pg }; } catch (e) {} }
  throw new Error('Chrome ne répond pas');
}
(async () => {
  let P_HTTP = +(A.port || 9651), P_CDP = P_HTTP + 1; while (!portLibre(P_HTTP) || P_HTTP === 8787) P_HTTP += 2; while (!portLibre(P_CDP) || P_CDP === P_HTTP || P_CDP === 8787) P_CDP += 2;
  const srv = await serveur(path.join(RACINE, 'VERSION PRINCIPALE'), P_HTTP), NEUF = A.profil === 'neuf', prof = NEUF ? tmp() : path.resolve(A.profil || path.join(os.tmpdir(), 'banc-gels-profil-chaud'));
  if (!NEUF) fs.mkdirSync(prof, { recursive: true });
  const { ch, pg } = await lance(P_CDP, prof);
  const c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  const fin = (code) => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); if (NEUF) try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} ecrit(); process.exit(code || 0); };
  ferme = fin;
  setTimeout(() => { R.delai = 1; console.log('délai'); fin(2); }, (+A.max || 9) * 60 * 1000);
  c.ws.addEventListener('message', e => { try { const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; R.exc.push(((d.exception && d.exception.description) || d.text || '').slice(0, 400)); }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') R.con.push(m.params.args.map(a => a.value !== undefined ? String(a.value) : (a.description || a.type)).join(' ').slice(0, 300));
  } catch (x) {} });
  await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('Network.enable');
  await c.send('Network.setBypassServiceWorker', { bypass: true });
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source:
    "try{localStorage.setItem('cashcarSave',JSON.stringify({v:2,tuto:1,permis:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3},sfx:false,mus:false,vox:false}));}catch(e){}" +
    "window.__ev=[];document.addEventListener('cc:portail',function(){window.__ev.push(['portail',Math.round(performance.now())]);});" });
  await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/index.html?intro=ancien&chute=0&tel=1&appareil=iPhone14,2&carte=nuages&pistegraine=7&perfrec=2&bvlev=0${Q ? '&' + Q : ''}` });
  const ev = (x, ms) => c.ev(x, ms || 120000);
  /* --trace 1 : la trace de Chrome (tous les processus) pendant l'approche des portails — seuls les événements de 25 ms et plus sont gardés (tâches du fil, ramasse-miettes, puce) */
  const TR = { ev: [], fils: {}, sync: null };
  if (A.trace) { c.ws.addEventListener('message', e => { try { const m = JSON.parse(e.data); if (m.method !== 'Tracing.dataCollected') return;
      for (const x of m.params.value) { if (x.ph === 'M' && (x.name === 'thread_name' || x.name === 'process_name')) { TR.fils[x.pid + ':' + (x.name === 'process_name' ? 'p' : x.tid)] = x.args && x.args.name; continue; }
        if (x.name === 'banc-sync') { TR.sync = x.ts; continue; }
        if (x.ph === 'X' && x.dur >= 25000) TR.ev.push([x.ts, x.dur, x.name, x.cat, x.pid, x.tid, x.args && x.args.usedHeapSizeBefore ? [x.args.usedHeapSizeBefore, x.args.usedHeapSizeAfter, x.args.type || ''] : 0]); } } catch (z) {} }); }
  const traceDebut = async () => { if (!A.trace) return; await c.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordUntilFull', traceBufferSizeInKb: 600000, includedCategories: ['devtools.timeline', 'v8', 'blink.user_timing', 'gpu', 'gpu.angle', 'disabled-by-default-v8.gc'] } });
    TR.syncPerf = await ev("(function(){performance.mark('banc-sync');return performance.now();})()"); };
  const traceFin = async () => { if (!A.trace) return; const fini = new Promise(r => c.ws.addEventListener('message', function f(e) { if (e.data.indexOf('Tracing.tracingComplete') >= 0) { c.ws.removeEventListener('message', f); r(); } }));
    await c.send('Tracing.end'); await Promise.race([fini, dormir(90000)]); };
  for (let i = 0; i < 200; i++) { await dormir(1500); try { if (await ev('!!window.__gameReady')) break; } catch (e) {} }
  await dormir(3000); await ev("(function(){const e=document.getElementById('splash');try{e&&e.click();}catch(x){}return 1;})()");
  for (let i = 0; i < 60; i++) { if (await ev('!!(window.dbgJouer&&window.dbgClassique&&window.dbgPortvCas&&window.dbgTemoinGels)')) break; await dormir(500); }
  await dormir(6000);
  R.temoin0 = await ev('JSON.stringify(dbgTemoinGels())').then(JSON.parse).catch(e => String(e));
  await ev("try{dbgBoiteVol('vide');}catch(e){}try{dbgClassique('nuages');}catch(e){}dbgJouer();1");
  for (let i = 0; i < 80; i++) { await dormir(500); if (await ev('!!(dbgState().started&&dbgState().running&&!dbgState().gameOver)')) break; }
  await ev('dbgImmortel(true);1');
  if (A.inject) { await dormir(+(A.injectms || 300)); R.inject = await ev(fs.readFileSync(A.inject, 'utf8')).catch(e => String(e)); console.log('injecté', R.inject); } /* (essai) un script évalué dans la page juste après le départ */
  await dormir(1500);
  if (BRIDE > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: BRIDE });
  await traceDebut();
  await dormir(ROULE * 1000);
  const attendPret = async (cible, max) => { for (let i = 0; i < (max || 240); i++) { await dormir(250);
      const e = await ev('(function(){const p=dbgPrebati();return {e:p.etat,c:String(p.carte||"")};})()'); if (e.e === 'pret' && e.c.indexOf(cible) === 0) return true; } return false; };
  const attendPortail = async () => { for (let i = 0; i < 300; i++) { await dormir(200); const p = await ev("(window.__ev.find(function(x){return x[0]==='portail';})||[0])[1]||0"); if (p) return p; } return 0; };
  for (const cible of SUITE) {
    const I = { cible, t: await ev('Math.round(performance.now())') };
    await ev(`window.__ev.length=0;try{dbgClassique('${cible}');}catch(e){}dbgPortail(1400);1`);
    I.pret = await attendPret(cible); I.tPret = await ev('Math.round(performance.now())');
    await dormir(2500); /* le temps de la liaison d'avance du décor (prebLieDecor), comme en vraie course où le pré-bâti finit loin du portail */
    await ev('dbgPortail(250);1'); I.tp = await attendPortail();
    await dormir(ROULE * 1000);
    I.etat = await ev('JSON.stringify(dbgPortvCas())').then(JSON.parse).catch(() => null);
    I.prelie = await ev('JSON.stringify(dbgPrelie())').then(JSON.parse).catch(() => null);
    R.portails.push(I); console.log(JSON.stringify({ cible, pret: I.pret, tp: !!I.tp, lieu: I.etat && I.etat.lieu })); ecrit();
  }
  if (A.trace) { await traceFin(); R.trace = { sync: TR.sync, syncPerf: TR.syncPerf, fils: TR.fils, ev: TR.ev }; ecrit(); }
  /* ⚠ window.dbgPilote du pilote de qualité est recouvert par celui de multi/multi-recompenses.js : le journal du pilote se lit dans la boîte noire (R.noire) */
  R.temoin = await ev('JSON.stringify(dbgTemoinGels())').then(JSON.parse).catch(e => String(e));
  R.portv = await ev('JSON.stringify(dbgPortv())').then(JSON.parse).catch(() => null);
  R.lier = await ev('JSON.stringify((function(){const l=dbgLier();return {ext:l.ext,garde:l.garde,lances:l.lances,lies:l.lies};})())').then(JSON.parse).catch(e => String(e));
  if (BRIDE > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  R.quitte = await ev('dbgQuitte()'); await dormir(3000);
  const vols = await ev("JSON.stringify(dbgBoiteVol('tout'))").then(JSON.parse).catch(() => []);
  R.vol = vols[vols.length - 1] || null;
  R.noire = await ev("JSON.stringify((window.dbgErreurs?dbgErreurs():[]).filter(function(e){return e.g==='pilote';}).map(function(e){return e.m;}))").then(JSON.parse).catch(() => null);
  R.fin = new Date().toISOString(); ecrit(); console.log('fin', OUT, 'gels', R.vol && R.vol.G ? R.vol.G.length : '?'); fin(0);
})().catch(e => { console.error(e); R.err = String(e && e.stack || e); if (ferme) ferme(3); else { ecrit(); process.exit(3); } });
