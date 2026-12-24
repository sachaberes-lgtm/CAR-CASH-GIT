/* ===== LE PARCOURS DE L'ORDI, DU CLIC SUR LE LIEN À LA COURSE (2026-12-14, Sacha : « il y a plein de petits lags, notamment au démarrage ») =====
   La copie PUBLIÉE (.vercel-static, faite par `sh vercel-build.sh` : même empreinte que le site) ou le site lui-même, dans un Chrome sans fenêtre et MUET,
   à la taille de l'écran de Sacha (2560×1350 à 150 %), page-cadre comprise, sans AUCUN paramètre d'adresse : la vraie intro, le vrai menu, une vraie course.
     node outils/banc-demarrage/ordi.cjs --out x.json [--profil neuf|<nom>] [--url https://…/jouer/] [--dir .vercel-static] [--menu 8] [--course 30] [--q a=b] [--w 2560 --h 1350 --dsf 1.5] [--cpu 1] [--photos dossier]
   --profil neuf (défaut) : 1re visite (ni cache HTTP, ni bytecode, ni shaders). Un nom : le profil est gardé, la 2e fois = un joueur qui revient.
   --source 1 : sert VERSION PRINCIPALE (avec les crochets dbg) au lieu de la copie publiée ; --suivi "<js>" : une expression du jeu relevée deux fois par seconde jusqu'au menu.
   Relevé par UNE trace de Chrome (même horloge pour tout) : les trous entre deux images (> 40 ms), rangés par phase (charge, film, menu, depart, course),
   et pour chacun ce qui occupait le fil principal (profil CPU, fonctions du jeu, temps compris) ou la puce si le fil était libre.
   ⚠ Un seul banc Chrome à la fois (verrou C:\code\verrou-banc-chrome, posé et retiré ici). */
const fs = require('fs'), path = require('path'), os = require('os'), http = require('http'), zlib = require('zlib'), cp = require('child_process');
const { portLibre, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const RAC = path.resolve(__dirname, '..', '..'), DIR = path.resolve(A.dir || path.join(RAC, '.vercel-static')), OUT = path.resolve(A.out || 'ordi.json');
const W = +(A.w || 2560), H = +(A.h || 1350), DSF = +(A.dsf || 1.5), MENU = +(A.menu || 8), COURSE = +(A.course || 30), CPU = +(A.cpu || 1), SEUIL = +(A.seuil || 40);
const P_HTTP = +(A.http || 9871), P_CDP = +(A.cdp || 9872), WIN = process.platform === 'win32', VERROU = WIN ? 'C:/code/verrou-banc-chrome' : path.join(os.tmpdir(), 'verrou-ordi-' + P_CDP); /* (2026-12-24) Mac : le verrou commun est ~/cash-car/verrou-banc.sh, pris par l'appelant */
const CHROME = process.env.CHROME || (WIN ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
const RESEAU = A.reseau ? A.reseau.split(',').map(Number) : null; /* (2026-12-24) --reseau Mbit/s,latence ms : la connexion du joueur, simulée (sans : le disque local) */
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
/* servi comme Vercel : mêmes en-têtes de cache (vercel.json), ETag et 304, compressé */
const gz = {};
function sert(dir, port) { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(dir, A.source ? p.replace(/^\/jouer\//, '/VERSION PRINCIPALE/') : p);
    fs.stat(f, (e, st) => { if (e || !st.isFile()) { rs.writeHead(404); return rs.end(); }
      const et = '"' + st.size + '-' + (st.mtimeMs | 0) + '"', im = /^\/jouer\/((vendor|assets)\/|jeu\.[0-9a-f]+\.js)/.test(p);
      const h = { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', ETag: et, 'Cache-Control': im ? 'public, max-age=31536000, immutable' : 'public, max-age=0, must-revalidate' };
      if (rq.headers['if-none-match'] === et) { rs.writeHead(304, h); return rs.end(); }
      if (/\.(html|js|json|css|svg)$/.test(f)) { h['Content-Encoding'] = 'gzip'; if (!gz[f]) gz[f] = zlib.gzipSync(fs.readFileSync(f), { level: 5 }); rs.writeHead(200, h); return rs.end(gz[f]); }
      rs.writeHead(200, h); fs.createReadStream(f).pipe(rs); }); }); return new Promise(ok => s.listen(port, '127.0.0.1', () => ok(s))); }
const SAVE = { v: 2, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 }, sfx: false, mus: false, vox: false };
/* posé avant la 1re ligne du jeu, dans le cadre ET dans la page : la sauvegarde, les notes de la boîte noire, la révélation du menu */
const AVANT = `(function(){try{if(!localStorage.cashcarSave)localStorage.setItem('cashcarSave',${JSON.stringify(JSON.stringify(SAVE))});}catch(e){}
  var B=window.__BD={notes:[],rev:0};document.addEventListener('cc:revele',function(){if(!B.rev){B.rev=performance.now();performance.mark('cc:menu');}});
  var f=null;try{Object.defineProperty(window,'__ccNote',{configurable:true,get:function(){return f;},set:function(v){f=function(g,m){try{B.notes.push([Math.round(performance.now()),g,String(m).slice(0,300)]);if(/prêt en/.test(m))performance.mark('cc:pret');}catch(e){}return v.apply(this,arguments);};}});}catch(e){}})();`;
(async () => {
  for (let i = 0; fs.existsSync(VERROU); i++) { if (i > 240) throw new Error('verrou pris'); await dormir(5000); } fs.mkdirSync(VERROU, { recursive: true }); await require('../banc-clignote/places.cjs').prendre();
  let ch, srv, c; const libere = () => { try { c && c.close(); } catch (e) {} try { ch && tueChrome(ch); } catch (e) {} try { srv && srv.close(); } catch (e) {} try { fs.rmdirSync(VERROU); } catch (e) {} };
  process.on('SIGINT', () => { libere(); process.exit(1); }); setTimeout(() => { console.log('délai'); libere(); process.exit(2); }, 360000).unref();
  const R = { url: A.url || 'copie locale', profil: A.profil || 'neuf', q: A.q || '', err: [], http: [] }, RES = {};
  try {
    for (const p of [P_HTTP, P_CDP]) { for (let i = 0; i < 30 && !portLibre(p); i++) await dormir(1000); if (!portLibre(p)) throw new Error('port occupé ' + p); }
    if (!A.url) srv = await sert(A.source ? RAC : DIR, P_HTTP);
    const NEUF = !A.profil || A.profil === 'neuf', prof = NEUF ? fs.mkdtempSync(path.join(os.tmpdir(), 'cc-ordi-')) : path.join(os.tmpdir(), 'cc-ordi-' + A.profil); fs.mkdirSync(prof, { recursive: true });
    ch = cp.spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + P_CDP, '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', `--window-size=${W},${H}`, '--force-device-scale-factor=' + DSF, '--mute-audio', '--enable-precise-memory-info', ...(WIN ? ['--use-angle=d3d11'] : ['--use-angle=metal']), '--ignore-gpu-blocklist', '--enable-gpu-rasterization', 'about:blank'], { stdio: 'ignore', detached: !WIN });
    let pg; for (let i = 0; i < 200 && !pg; i++) { await dormir(300); try { pg = (await (await fetch(`http://127.0.0.1:${P_CDP}/json`)).json()).find(x => x.type === 'page'); } catch (e) {} }
    c = new CDP(pg.webSocketDebuggerUrl); await c.ok; const ev = []; let fini;
    c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Tracing.dataCollected') { for (const x of m.params.value) ev.push(x); } else if (m.method === 'Tracing.tracingComplete') fini && fini();
      else if (m.method === 'Runtime.exceptionThrown') R.err.push(((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 300));
      else if (m.method === 'Network.requestWillBeSent') RES[m.params.requestId] = { u: m.params.request.url.split('/').pop().slice(0, 60), t: m.params.timestamp };
      else if (m.method === 'Network.loadingFinished' && RES[m.params.requestId]) { const x = RES[m.params.requestId]; x.fin = m.params.timestamp; x.o = m.params.encodedDataLength; }
      else if (m.method === 'Network.responseReceived' && m.params.response.status >= 400) R.http.push(m.params.response.status + ' ' + m.params.response.url); });
    await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('Network.enable'); if (RESEAU) await c.send('Network.emulateNetworkConditions', { offline: false, latency: RESEAU[1] || 0, downloadThroughput: RESEAU[0] * 125000, uploadThroughput: RESEAU[0] * 125000 }); if (CPU > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: AVANT });
    const J = e => c.ev(`(function(){var f=document.getElementById('colonne');var w=f?f.contentWindow:window;return w.eval(${JSON.stringify(e)});})()`, 60000).catch(() => null);
    const clic = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
    const photo = async n => { if (A.photos) { fs.mkdirSync(A.photos, { recursive: true }); fs.writeFileSync(path.join(A.photos, n + '.jpg'), Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).data, 'base64')); } };
    await c.send('Tracing.start', { transferMode: 'ReportEvents', bufferUsageReportingInterval: 0, traceConfig: { recordMode: 'recordAsMuchAsPossible', traceBufferSizeInKb: 900000, includedCategories: ['devtools.timeline', 'blink.user_timing', 'v8', 'disabled-by-default-v8.compile', 'disabled-by-default-v8.cpu_profiler', 'gpu', 'disabled-by-default-devtools.timeline', 'loading'], excludedCategories: ['*'] } });
    const T0 = Date.now(), url = (A.url || `http://127.0.0.1:${P_HTTP}/jouer/`) + (A.q ? '?' + A.q : ''); await c.send('Page.navigate', { url });
    let pret = 0; for (let i = 0; i < 1500; i++) { await dormir(150); const e = await J("if(!__BD.rev&&window.__ccIntroAuto&&__ccIntroAuto.fini()){__BD.rev=performance.now();performance.mark('cc:menu');}JSON.stringify({rev:__BD.rev,pret:(__BD.notes.filter(function(n){return /prêt en/.test(n[2]);})[0]||[0])[0],now:performance.now()})"); if (!e) continue; const o = JSON.parse(e);
      if (o.rev) break; if (A.suivi && i % (+A.pas || 3) === 0) (R.suivi = R.suivi || []).push([Math.round(o.now), await J(A.suivi)]);
      /* le joueur touche quand la boule l'invite (par défaut), ou --clic tot : dès 6 s, plusieurs fois (le toucher lance aussi le film) */
      if (A.clic === 'tot' ? o.now > 6000 && i % 6 === 0 : await J('!!(window.__ccIntroAuto&&__ccIntroAuto.pret())')) { if (!R.touche) R.touche = Math.round(o.now); await clic(W / 2, H / 2); } if (Date.now() - T0 > 150000) throw new Error('menu jamais ouvert : ' + e); }
    R.notes = JSON.parse(await J('JSON.stringify(__BD.notes)') || '[]'); await photo('menu0');
    await dormir(MENU * 1000); await photo('menu'); await J("performance.mark('cc:jouer');dbgJouer()");
    for (let i = 0; i < 300; i++) { await dormir(100); if (await J('!!(dbgState().started&&dbgState().running)')) break; } await J("performance.mark('cc:course');try{dbgImmortel(true)}catch(e){};try{dbgAuto(true,0)}catch(e){}");
    await dormir(COURSE * 1000); await photo('course'); R.etat = await J('(function(){var s=dbgState();return {started:s.started,running:s.running,gameOver:s.gameOver,km:s.kmh,tas:Math.round(performance.memory.usedJSHeapSize/1048576)}})()'); R.notesFin = JSON.parse(await J('JSON.stringify(__BD.notes)') || '[]').slice(R.notes.length);
    const ok = new Promise(r => fini = r); await c.send('Tracing.end'); await Promise.race([ok, dormir(90000)]);
    if (A.trace) fs.writeFileSync(A.trace, JSON.stringify(ev)); Object.assign(R, analyse(ev)); { const l = Object.values(RES).filter(x => x.fin), t9 = Math.min(...Object.values(RES).map(x => x.t)); R.reseau = l.map(x => [Math.round((x.t - t9) * 1000), Math.round((x.fin - t9) * 1000), Math.round(x.o / 1024), x.u]).sort((a, b) => a[0] - b[0]); R.ko = Math.round(l.reduce((s, x) => s + x.o, 0) / 1024); } fs.writeFileSync(OUT, JSON.stringify(R, null, 1)); affiche(R);
    if (NEUF) { tueChrome(ch); ch = null; await dormir(800); try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {} }
  } catch (e) { try { fs.writeFileSync(OUT.replace(/\.json$/, '-echec.json'), JSON.stringify(R)); } catch (_) {} console.log('ÉCHEC', e.message, R.err.slice(0, 3)); process.exitCode = 1; } finally { libere(); setTimeout(() => process.exit(), 300); }
})();
/* la trace → les trous, leur phase, leur cause */
function analyse(ev) {
  const nom = {}; for (const e of ev) if (e.ph === 'M' && e.name === 'thread_name') nom[e.pid + ':' + e.tid] = e.args.name;
  const raf = {}; for (const e of ev) if (e.name === 'FireAnimationFrame') raf[e.pid + ':' + e.tid] = (raf[e.pid + ':' + e.tid] || 0) + 1;
  const fil = Object.keys(raf).sort((a, b) => raf[b] - raf[a])[0], pid = fil.split(':')[0];
  const nav = ev.filter(e => e.name === 'navigationStart' && e.pid == pid).map(e => e.ts).sort((a, b) => a - b), t0 = nav[0] || Math.min(...ev.filter(e => e.pid + ':' + e.tid === fil && e.ts).map(e => e.ts));
  const mq = {}; for (const e of ev) if (/^cc:/.test(e.name) && !(e.name in mq)) mq[e.name] = (e.ts - t0) / 1000;
  const ph = t => t >= (mq['cc:course'] || 1e12) ? 'course' : t >= (mq['cc:jouer'] || 1e12) ? 'depart' : t >= (mq['cc:menu'] || 1e12) ? 'menu' : t >= (mq['cc:pret'] || 1e12) ? 'film' : 'charge';
  const L = ev.filter(e => e.pid + ':' + e.tid === fil && e.ph === 'X').sort((a, b) => a.ts - b.ts);
  const imgs = [...new Set(L.filter(e => e.name === 'FireAnimationFrame').map(e => e.ts))].sort((a, b) => a - b), im = []; for (const t of imgs) if (!im.length || t - im[im.length - 1] > 3000) im.push(t);
  /* le profil CPU de la trace */
  const N = {}, S = []; let t = 0; const PR = {}; for (const e of ev) if (e.name === 'Profile' && e.pid == pid) PR[e.id] = { t: e.args.data.startTime, tid: e.tid };
  const part = ev.filter(e => e.name === 'ProfileChunk' && e.pid == pid).sort((a, b) => a.ts - b.ts); const ids = {}; for (const e of part) ids[e.id] = (ids[e.id] || 0) + 1;
  const prin = Object.keys(PR).find(i => PR[i].tid == fil.split(':')[1]) || Object.keys(ids).sort((a, b) => ids[b] - ids[a])[0]; t = (PR[prin] || {}).t || 0;
  for (const e of part) { if (String(e.id) !== String(prin)) continue; const d = e.args.data, cpf = d.cpuProfile || {}; for (const n of cpf.nodes || []) N[n.id] = n; (cpf.samples || []).forEach((s, i) => { t += (d.timeDeltas || [])[i] || 0; S.push([t, s]); }); }
  const f = n => { const c = n.callFrame, u = (c.url || '').split('/').pop().split('?')[0]; return c.functionName + (u && !/^jeu\./.test(u) ? ' [' + u.slice(0, 22) + ']' : u ? ' :' + (c.lineNumber + 1) : ''); };
  let k = 0; S.sort((a, b) => a[0] - b[0]);
  const qui = (a, b) => { let lo = 0, hi = S.length; while (lo < hi) { const m = (lo + hi) >> 1; S[m][0] < a ? lo = m + 1 : hi = m; } const inc = {}, pr = {}; let tot = 0;
    for (let i = lo; i < S.length && S[i][0] < b; i++) { const d = Math.min(b, (S[i + 1] || [b])[0]) - S[i][0]; let n = N[S[i][1]]; if (!n) continue; tot += d; const p = f(n); pr[p] = (pr[p] || 0) + d; const vu = {}; while (n) { const q = f(n); if (!vu[q]) { vu[q] = 1; inc[q] = (inc[q] || 0) + d; } n = N[n.parent]; } }
    const top = (o, n) => Object.entries(o).filter(x => !/^\((root)\)/.test(x[0])).sort((x, y) => y[1] - x[1]).slice(0, n).map(x => Math.round(x[1] / 1000) + ' ' + x[0]); return { inc: top(inc, 14), propre: top(pr, 6) }; };
  const gros = L.filter(e => e.dur > 8000 && !/RunTask|FireAnimationFrame|FunctionCall/.test(e.name));
  const gpu = ev.filter(e => e.ph === 'X' && e.dur > 15000 && e.pid != pid && /gpu|Gpu|Crgpu/i.test(nom[e.pid + ':' + e.tid] || ''));
  const trous = []; for (let i = 1; i < im.length; i++) { const a = im[i - 1], b = im[i]; if (b - a < SEUIL * 1000) continue;
    const tri = {}; for (const e of gros) if (e.ts < b && e.ts + e.dur > a) { const q = e.name + ((e.args.data || {}).url ? ' ' + e.args.data.url.split('/').pop().slice(0, 24) : ''); tri[q] = Math.max(tri[q] || 0, Math.round(e.dur / 1000)); }
    const g = {}; for (const e of gpu) if (e.ts < b && e.ts + e.dur > a) g[e.name] = Math.max(g[e.name] || 0, Math.round(e.dur / 1000));
    const occ = L.filter(e => /RunTask/.test(e.name) && e.ts < b && e.ts + e.dur > a).reduce((s, e) => s + Math.min(b, e.ts + e.dur) - Math.max(a, e.ts), 0);
    const q = qui(a, b); trous.push({ t: Math.round((a - t0) / 1000), ms: Math.round((b - a) / 1000), phase: ph((b - t0) / 1000), occupe: Math.round(occ / 1000), evts: tri, gpu: g, inc: q.inc, propre: q.propre }); }
  const par = {}; for (let i = 1; i < im.length; i++) { const p = ph((im[i] - t0) / 1000), d = (im[i] - im[i - 1]) / 1000, o = par[p] || (par[p] = { images: 0, ms: 0, t20: 0, t40: 0, t100: 0, pire: 0, perdu: 0 }); o.images++; o.ms += d; if (d > 20.5) o.t20++; if (d > 40) o.t40++; if (d > 100) o.t100++; if (d > o.pire) o.pire = Math.round(d); if (d > 34) o.perdu += d - 16.7; }
  for (const p in par) { par[p].ms = Math.round(par[p].ms); par[p].perdu = Math.round(par[p].perdu); }
  const premiere = im.length ? Math.round((im[0] - t0) / 1000) : 0;
  return { reperes: Object.fromEntries(Object.entries(mq).map(([a, b]) => [a, Math.round(b)])), premiere, phases: par, longues: L.filter(e => /RunTask/.test(e.name) && e.dur > 100000).map(e => [Math.round((e.ts - t0) / 1000), Math.round(e.dur / 1000), ph((e.ts - t0) / 1000), qui(e.ts, e.ts + e.dur).inc.slice(0, 8)]), trous };
}
function affiche(R) { console.log(JSON.stringify(R.reperes), 'erreurs', R.err.length, R.http.length, JSON.stringify(R.etat)); for (const p in R.phases) console.log(p.padEnd(7), JSON.stringify(R.phases[p]));
  for (const x of R.trous.slice().sort((a, b) => b.ms - a.ms).slice(0, +(A.n || 14)).sort((a, b) => a.t - b.t)) console.log(`\n${x.phase} à ${x.t} ms : ${x.ms} ms (fil occupé ${x.occupe}) ${JSON.stringify(x.evts)} puce ${JSON.stringify(x.gpu)}\n   ` + x.inc.slice(0, 11).join(' | ') + '\n   propre: ' + x.propre.slice(0, 5).join(' | ')); }
