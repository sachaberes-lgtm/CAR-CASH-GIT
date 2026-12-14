// L'ORDINATEUR N'EST PAS TOUCHÉ (2026-12-14, demarrage-iphone-fable) — d'après lancement-froid.cjs.
// Un lancement du vrai jeu en édition ORDINATEUR (1280×720, pas de ?tel, pas d'émulation de téléphone ; `?colonne=0` : plein écran, sans la page-cadre et son iframe), Chrome sans fenêtre et MUET :
// l'intro, le menu, puis une course de quelques secondes (dbgJouer). Rend : l'instant du menu, la course partie ou non, les exceptions, les pannes de la boîte noire,
// et l'état des dispositifs réservés au téléphone (le guichet de la puce doit être ÉTEINT, CTX_RELANCE faux).
// Sert de garde à chaque lot : « ce qui pourrait casser un ordinateur ».
//   node outils/banc-demarrage/ordi-sain.cjs [--q "x=y"] [--course 6] [--http 9951 --cdp 9952] [--jeu dossier] [--photo fichier.png]
// Sortie : un JSON ; code de sortie 1 s'il y a une exception, une panne, pas de menu ou pas de course.
const fs = require('fs'), path = require('path'), os = require('os');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(A.jeu || path.join(__dirname, '..', '..', 'VERSION PRINCIPALE'));
const P_HTTP = +(A.http || 9951), P_CDP = +(A.cdp || 9952), COURSE_S = +(A.course || 6);
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, aura: 1200, auraMax: 3000, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'CC-161-RZ', ok: 1 } };
(async () => {
  for (const p of [P_HTTP, P_CDP]) if (!portLibre(p)) { console.error('port occupé :', p); process.exit(2); }
  const PROF = fs.mkdtempSync(path.join(os.tmpdir(), 'banc-ordi-sain-'));
  const srv = await serveur(JEU, P_HTTP);
  const { ch, pg } = await lanceChrome(P_CDP, PROF, 1280, 720);
  const c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  const erreurs = [], consoles = [];
  c.ws.addEventListener('message', e => { try { const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; erreurs.push(String((d.exception && d.exception.description) || d.text).split('\n').slice(0, 3).join(' | ').slice(0, 400)); }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') consoles.push(m.params.args.map(a => a.value !== undefined ? String(a.value) : (a.description || a.type)).join(' ').slice(0, 300)); } catch (x) {} });
  const S = { edition: 'ordinateur' };
  try {
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable');
    await c.send('Network.setBypassServiceWorker', { bypass: true }); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    await c.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ');localStorage.removeItem("cashcarErr");}catch(e){}\nwindow.__OS={rev:0};document.addEventListener("cc:revele",function(){if(!__OS.rev)__OS.rev=Math.round(performance.now());});' });
    await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/index.html?colonne=0&garde=1` + (A.q ? '&' + A.q : '') });
    const T0 = Date.now(); let rev = 0;
    while (Date.now() - T0 < 90000) { await dormir(700);
      try { rev = await c.ev('(window.__OS&&__OS.rev)|0', 8000); if (rev) break;
        await c.ev("(function(){var I=window.__ccIntroAuto;if(I&&I.pret()&&!I.fini()){I.tapBoule();return 1;}var s=document.getElementById('splash');if(s&&I&&!I.lance()){try{s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));s.click();}catch(e){}}return 0;})()", 8000);
      } catch (e) {} }
    S.menu_s = rev ? +(rev / 1000).toFixed(1) : null;
    await dormir(4000);
    S.etat = await c.ev("(function(){var o={};try{o.guichet=window.dbgGuichet?dbgGuichet().on:null;}catch(e){o.guichet=String(e);}try{o.ctx=window.dbgCtx?dbgCtx():null;}catch(e){}try{var l=dbgLier();o.lier={ext:l.ext,guichet:l.guichet,lances:l.lances,lies:l.lies,rates:l.rates};}catch(e){}try{o.programmes=dbgProgs().length;}catch(e){}try{o.poste=window.dbgPoste?dbgPoste():null;}catch(e){}return o;})()", 20000);
    for (let i = 0; i < 40; i++) { if (i % 8 === 0) { try { await c.ev('dbgJouer()'); } catch (e) {} } await dormir(1000); try { if (await c.ev("(function(){var s=dbgState();return !!(s.started&&s.running&&!s.gameOver)})()")) { S.course = 'partie après ' + (i + 1) + ' s'; break; } } catch (e) {} }
    try { await c.ev('window.dbgImmortel&&dbgImmortel(true);window.dbgAuto&&dbgAuto(true,0,{vol:true})'); } catch (e) {}
    await dormir(COURSE_S * 1000);
    S.courseEtat = await c.ev("(function(){var s=dbgState();return {started:s.started,running:s.running,gameOver:s.gameOver,kmh:Math.round(s.speedKmh||s.kmh||0),images:window.__imagesJeu|0,programmes:dbgProgs().length};})()").catch(e => String(e));
    S.pannes = await c.ev("(function(){try{return JSON.parse(localStorage.getItem('cashcarErr')||'[]').filter(function(x){return /panne|erreur|promesse|boucle|contexte/.test(x.g);}).map(function(x){return x.g+' '+x.m;}).slice(-10);}catch(e){return [String(e)];}})()");
    if (A.photo) { const sh = await c.send('Page.captureScreenshot', { format: 'png' }, 30000); fs.writeFileSync(A.photo, Buffer.from(sh.data, 'base64')); }
  } catch (e) { S.echec = String(e && e.message || e); }
  S.erreurs = erreurs; S.consoleErreurs = consoles.slice(0, 12);
  const ok = !S.echec && !!S.menu_s && !!S.course && !erreurs.length && !(S.pannes || []).length && !(S.etat && S.etat.guichet === true);
  S.verdict = ok ? 'SAIN' : 'À REGARDER';
  console.log(JSON.stringify(S, null, 1));
  c.close(); tueChrome(ch); srv.close();
  try { fs.rmSync(PROF, { recursive: true, force: true }); } catch (e) {}
  process.exit(ok ? 0 : 1);
})().catch(e => { console.error(e); process.exit(1); });
