/* ===== LE BANC DU VENT (14/12/2026, ventleger, AUDIT-PERF-SOLO piste 6) =====
   node outils/banc-vent/vent.cjs --out <x.json> [--q "sans=ventleger"] [--bride 4] [--roule 10] [--photos <dossier>] [--port 9671]
   Chrome sans fenêtre, MUET, format iPhone 13 Pro (`?tel=1&appareil=iPhone14,2`), course solo immortelle sur les nuages, pilote auto. Processeur bridé ×bride :
   pendant `--roule` s, le script et les tâches par image (Performance.getMetrics) et, sur 3 s, la trace de Chrome (peinture, raster, composition, puce).
   Puis, bride levée, DEUX CAPTURES AU MÊME INSTANT : dbgVentAB(false) (la toile 2D) et dbgVentAB(true) (la passe WebGL), la boucle figée entre les deux.
   Sous le verrou commun (~/cash-car/verrou-banc.sh). Comparer les captures : outils/banc-vent/ecart.py */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const { serveur, portLibre, tueChrome, CDP, dormir, tmp } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const RACINE = path.resolve(__dirname, '..', '..'), OUT = path.resolve(A.out || path.join(__dirname, 'mesures', 'vent.json')), Q = A.q || '', BRIDE = +(A.bride || 4), ROULE = +(A.roule || 10);
const PH = A.photos ? path.resolve(A.photos) : null; if (PH) fs.mkdirSync(PH, { recursive: true }); fs.mkdirSync(path.dirname(OUT), { recursive: true });
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const R = { q: Q, bride: BRIDE, exc: [] };
(async () => {
  let P_HTTP = +(A.port || 9671), P_CDP = P_HTTP + 1; while (!portLibre(P_HTTP)) P_HTTP += 2; while (!portLibre(P_CDP) || P_CDP === P_HTTP) P_CDP += 2;
  const srv = await serveur(path.join(RACINE, 'VERSION PRINCIPALE'), P_HTTP), prof = tmp();
  const ch = cp.spawn(CHROME, ['--headless=new', '--mute-audio', '--no-first-run', '--remote-debugging-port=' + P_CDP, '--user-data-dir=' + prof, '--window-size=390,844', 'about:blank'], { stdio: 'ignore', detached: true });
  let pg = null; for (let i = 0; i < 240 && !pg; i++) { await dormir(500); try { pg = (await (await fetch(`http://127.0.0.1:${P_CDP}/json`)).json()).find(x => x.type === 'page'); } catch (e) {} }
  const c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  const fin = (code) => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); process.exit(code || 0); };
  setTimeout(() => { R.delai = 1; fin(2); }, 6 * 60 * 1000);
  const TR = { ev: [] };
  c.ws.addEventListener('message', e => { try { const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; R.exc.push(((d.exception && d.exception.description) || d.text || '').slice(0, 300)); }
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) (R.con = R.con || []).push(m.params.args.map(a => a.value !== undefined ? String(a.value) : (a.description || a.type)).join(' ').slice(0, 400));
    if (m.method === 'Tracing.dataCollected') for (const x of m.params.value) if (x.ph === 'X' && x.dur) TR.ev.push([x.name, x.dur]);
  } catch (z) {} });
  await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('Performance.enable');
  await c.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true }); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: "try{localStorage.setItem('cashcarSave',JSON.stringify({v:2,tuto:1,permis:1,plq:{m:'fr',x:'BANC',ok:1},bank:50000,ex:{runs:3},sfx:false,mus:false,vox:false}));}catch(e){}" });
  await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/index.html?intro=ancien&chute=0&tel=1&appareil=iPhone14,2&carte=nuages&pistegraine=7${Q ? '&' + Q : ''}` });
  const ev = (x) => c.ev(x, 120000);
  for (let i = 0; i < 200; i++) { await dormir(1500); try { if (await ev('!!window.__gameReady')) break; } catch (e) {} }
  await dormir(3000); await ev("(function(){const e=document.getElementById('splash');try{e&&e.click();}catch(x){}return 1;})()");
  for (let i = 0; i < 60; i++) { if (await ev('!!(window.dbgJouer&&window.dbgClassique)')) break; await dormir(500); }
  await dormir(4000);
  await ev("try{dbgClassique('nuages');}catch(e){}dbgJouer();1");
  for (let i = 0; i < 80; i++) { await dormir(500); if (await ev('!!(dbgState().started&&dbgState().running&&!dbgState().gameOver)')) break; }
  await ev('dbgImmortel(true);dbgAuto(true,0,{vol:true});1');
  await dormir(7000);
  if (BRIDE > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: BRIDE });
  await dormir(1500);
  const met = async () => { const m = (await c.send('Performance.getMetrics')).metrics, o = {}; for (const x of m) o[x.name] = x.value; o.img = await ev('window.__imagesJeu|0'); return o; };
  const m0 = await met(); await dormir(ROULE * 1000); const m1 = await met();
  const n = Math.max(1, m1.img - m0.img);
  R.images = n; R.ips = +(n / ROULE).toFixed(1);
  for (const k of ['ScriptDuration', 'TaskDuration', 'LayoutDuration', 'RecalcStyleDuration']) R[k + '_msParImage'] = +((m1[k] - m0[k]) * 1000 / n).toFixed(3);
  R.etat = await ev('JSON.stringify(dbgVentAB())').then(JSON.parse).catch(e => String(e));
  /* 3 s de trace : la peinture et la composition (fil principal, compositeur, puce) */
  await c.send('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { includedCategories: ['devtools.timeline', 'disabled-by-default-devtools.timeline', 'cc', 'gpu', 'viz', 'blink'] } });
  const i0 = await ev('window.__imagesJeu|0'); await dormir(3000); const i1 = await ev('window.__imagesJeu|0');
  const fini = new Promise(r => c.ws.addEventListener('message', function f(e) { if (e.data.indexOf('Tracing.tracingComplete') >= 0) { c.ws.removeEventListener('message', f); r(); } }));
  await c.send('Tracing.end'); await Promise.race([fini, dormir(30000)]);
  const som = {}; for (const [nm, d] of TR.ev) som[nm] = (som[nm] || 0) + d;
  const ni = Math.max(1, i1 - i0); R.traceImages = ni; R.trace_msParImage = {};
  for (const k of ['Paint', 'PaintImage', 'RasterTask', 'CompositeLayers', 'UpdateLayerTree', 'Layerize', 'Commit', 'DrawFrame', 'Display::DrawAndSwap', 'GPUTask', 'CommandBufferStub::OnAsyncFlush', 'ProxyMain::BeginMainFrame', 'Graphics.Pipeline.DrawAndSwap', 'SkiaOutputSurfaceImplOnGpu::SwapBuffers'])
    if (som[k]) R.trace_msParImage[k] = +(som[k] / 1000 / ni).toFixed(3);
  if (BRIDE > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  /* les deux captures au même instant */
  if (PH) { await dormir(500);
    for (const gl of [false, true]) { R['ab_' + gl] = await ev(`JSON.stringify(dbgVentAB(${gl}))`).then(JSON.parse).catch(e => String(e)); await dormir(400);
      R['fige_' + gl] = await ev('window.__imagesJeu|0');
      const sh = await c.send('Page.captureScreenshot', { format: 'png' });
      R['fige2_' + gl] = await ev('window.__imagesJeu|0'); fs.writeFileSync(path.join(PH, (A.tag || 'vent') + '-' + (gl ? 'gl' : 'toile') + '.png'), Buffer.from(sh.data, 'base64')); } }
  console.log(JSON.stringify(R)); fin(0);
})().catch(e => { console.error(e); R.err = String(e && e.stack || e); fs.writeFileSync(OUT, JSON.stringify(R)); process.exit(3); });
