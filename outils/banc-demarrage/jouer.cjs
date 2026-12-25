/* ===== LE BANC DU JOUER (2026-12-25, finale · chargement) ===== du clic sur JOUER à la course, plusieurs fois DANS LE MÊME navigateur, en alternant sans et avec `toiletient`
   (la toile garde la taille du menu jusqu'au voile blanc : code/moteur/charge-ordi.js, `dbgChargeOrdi({toile:0|1})`). Une page, une carte, une machine : ce qui change d'un essai à l'autre, c'est la correction.
     node outils/banc-demarrage/jouer.cjs --dir <copie publiée> --n 4 --out f.json [--atelier 1 : partir du garage] [--photos <dossier> [--plonge 900 : une photo du piqué ; elle fausse les durées]] [--q sans=…] [--profil nom] [--w 2560 --h 1350 --dsf 1.5]
   Relevé dans la page, image par image : l'écart avec l'image d'avant, l'opacité du voile À L'IMAGE D'AVANT (ce que le joueur a sous les yeux pendant l'attente), la vraie taille de la toile.
   Un gel ne compte comme VU que si le voile ne couvrait pas tout (opacité < 0,98 ; le voile chaud du garage, 0,9 au plus, est ramené à 1). Ordre des essais : sans avec avec sans, répété. Toujours muet. */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const { portLibre, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs'), SERVEUR = require('./ordi-serveur.cjs'), { prendreTour, rendreTour } = require('./tour.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const DIR = path.resolve(A.dir || path.join(__dirname, '..', '..', '.vercel-static')), OUT = path.resolve(A.out || 'jouer.json'), N = +(A.n || 4), W = +(A.w || 2560), H = +(A.h || 1350), DSF = +(A.dsf || 1.5);
const P_HTTP = +(A.http || 9871), P_CDP = +(A.cdp || 9872), WIN = process.platform === 'win32', VERROU = WIN ? 'C:/code/verrou-banc-chrome' : path.join(os.tmpdir(), 'verrou-ordi-' + P_CDP);
const CHROME = process.env.CHROME || (WIN ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
function priorite(pid) { if (!WIN || process.env.BANC_PRIORITE !== 'haute') return; const tour = () => { try { cp.exec('wmic process where "ParentProcessId=' + pid + '" get ProcessId', { windowsHide: true }, (e, out) => { for (const p of [pid].concat(String(out || '').split(/\r?\n/).map(x => +x.trim()).filter(Boolean))) { try { os.setPriority(p, os.constants.priority.PRIORITY_HIGH); } catch (x) {} } }); } catch (e) {} };
  tour(); for (const d of [700, 1500, 3000, 6000, 12000]) setTimeout(tour, d).unref(); }
const SAVE = { v: 2, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 }, sfx: false, mus: false, vox: false };
const AVANT = `(function(){try{if(!localStorage.cashcarSave)localStorage.setItem('cashcarSave',${JSON.stringify(JSON.stringify(SAVE))});}catch(e){}
  var J=window.__JR={im:null,rev:0,course:0,clic:0};document.addEventListener('cc:revele',function(){J.rev=performance.now();});
  var gw=Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype,'width').get,cv=null,der=0,op=0,opS=0;
  J.debut=function(){var m=0;document.querySelectorAll('canvas').forEach(function(c){var r=c.getBoundingClientRect(),s=r.width*r.height;if(s>m){m=s;cv=c;}});J.im=[];J.course=0;der=0;
    (function pas(){if(!J.im)return;var n=performance.now(),v=document.getElementById('chuteVoile');if(der)J.im.push([Math.round(n),Math.round(n-der),op,gw.call(cv),opS]);der=n;op=v?+(+v.style.opacity).toFixed(2):0;var f=document.getElementById('gFade');if(f&&f.classList.contains('on'))op=Math.max(op,Math.min(1,+(+getComputedStyle(f).opacity/.9).toFixed(2)));var s=document.getElementById('voileSerpent');opS=s&&s.classList.contains('on')?1:0;
      if(J.clic&&!J.course){try{var e=dbgState();if(e.started&&e.running&&!e.gameOver)J.course=n;}catch(x){}}requestAnimationFrame(pas);})();};
  J.fin=function(){var r={im:J.im,clic:J.clic,course:J.course};J.im=null;J.clic=0;return JSON.stringify(r);};})();`;
const med = L => { const s = L.filter(x => x != null && !isNaN(x)).sort((a, b) => a - b); return s.length ? (s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : null; };
(async () => {
  await prendreTour(VERROU); let ch, srv, c, prof; const libere = () => { try { c && c.close(); } catch (e) {} try { ch && tueChrome(ch); } catch (e) {} try { srv && srv.close(); } catch (e) {} rendreTour(); };
  process.on('SIGINT', () => { libere(); process.exit(1); }); setTimeout(() => { console.log('délai'); libere(); process.exit(2); }, 540000).unref();
  const R = { dir: DIR, q: A.q || '', err: [], essais: [] };
  try {
    for (const p of [P_HTTP, P_CDP]) { for (let i = 0; i < 30 && !portLibre(p); i++) await dormir(1000); if (!portLibre(p)) throw new Error('port occupé ' + p); }
    SERVEUR.prepare(path.join(DIR, 'jouer')); srv = await SERVEUR.sert(DIR, P_HTTP, {});
    prof = A.profil ? path.join(os.tmpdir(), 'cc-ordi-' + A.profil) : fs.mkdtempSync(path.join(os.tmpdir(), 'cc-ordi-')); fs.mkdirSync(prof, { recursive: true });
    ch = cp.spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + P_CDP, '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', '--disable-component-update', ...(process.env.CHROME_OPTIONS ? process.env.CHROME_OPTIONS.split(/\s+/).filter(Boolean) : []), `--window-size=${W},${H}`, '--force-device-scale-factor=' + DSF, '--mute-audio', ...(WIN ? ['--use-angle=d3d11'] : ['--use-angle=metal']), '--ignore-gpu-blocklist', '--enable-gpu-rasterization', 'about:blank'], { stdio: 'ignore', detached: !WIN }); priorite(ch.pid);
    let pg; for (let i = 0; i < 200 && !pg; i++) { await dormir(300); try { pg = (await (await fetch(`http://127.0.0.1:${P_CDP}/json`)).json()).find(x => x.type === 'page'); } catch (e) {} }
    c = new CDP(pg.webSocketDebuggerUrl); await c.ok; c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') R.err.push(((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 300)); });
    await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('Page.addScriptToEvaluateOnNewDocument', { source: AVANT });
    const J = e => c.ev(`(function(){var f=document.getElementById('colonne');var w=f?f.contentWindow:window;return w.eval(${JSON.stringify(e)});})()`, 60000).catch(() => null);
    const clic = async (x, y) => { for (const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 }); };
    const T0 = Date.now(); await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/jouer/` + (A.q ? '?' + A.q : '') });
    for (;;) { await dormir(250); if (await J('__JR.rev')) break; if (await J('!!(window.__ccIntroAuto&&__ccIntroAuto.pret())&&(__JR.tap||(__JR.tap=performance.now()))')) await clic(W / 2, H / 2); if (Date.now() - T0 > 150000) throw new Error('menu jamais ouvert'); }
    R.menu = Date.now() - T0; R.appuiMenu = Math.round(await J('__JR.rev-__JR.tap')); R.film = JSON.parse(await J('JSON.stringify(dbgChargeOrdi().menu||null)') || 'null'); console.log('menu à', (R.menu / 1000).toFixed(1), 's · de l\'appui au menu', R.appuiMenu, 'ms', JSON.stringify(R.film)); await dormir(7000);
    const vers = async m => { await J(`(function(){var b=[].slice.call(document.querySelectorAll('[data-m="${m}"]')).filter(function(e){return e.getClientRects().length;})[0]||document.querySelector('[data-m="${m}"]');if(!b)return 0;['pointerdown','pointerup','click'].forEach(function(t){b.dispatchEvent(new (t==='click'?MouseEvent:PointerEvent)(t,{bubbles:true,cancelable:true}));});return 1;})()`);
      for (let i = 0; i < 80; i++) { await dormir(150); if (await J(m === 'menu' ? 'dbgChuteDoux().ciel&&dbgChuteDoux().garage' : '!dbgChuteDoux().ciel&&dbgChuteDoux().garage')) break; } await dormir(5000); }; /* l'écran d'où l'on part, revenu et calmé */
    const DEPUIS = +(A.atelier || 0) ? 'garage' : 'menu'; if (DEPUIS === 'garage') await vers('garage');
    const ORDRE = []; for (let i = 0; i < N; i++) ORDRE.push(...(i % 2 ? [1, 0] : [0, 1]));
    for (const avec of ORDRE) {
      await J(`dbgChargeOrdi({toile:${avec}});__JR.debut();1`); await dormir(1500);
      await J('__JR.clic=performance.now();dbgJouer();1'); if (+(A.plonge || 0) && A.photos) { await dormir(+A.plonge); fs.mkdirSync(A.photos, { recursive: true }); fs.writeFileSync(path.join(A.photos, 'plonge-' + avec + '.jpg'), Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 70 })).data, 'base64')); } for (let i = 0; i < 200; i++) { await dormir(100); if (await J('__JR.course')) break; } await dormir(2500);
      const r = JSON.parse(await J('__JR.fin()') || '{}'); if (!r.course) { console.log('essai sans course'); break; }
      const D = r.im.filter(x => x[0] >= r.clic && x[0] <= r.course + 1500), avant = D.filter(x => x[2] < .98 && x[0] - x[1] < r.course), cours = D.filter(x => x[0] - x[1] >= r.course);
      const E = { avec, duree: Math.round(r.course - r.clic), pire: Math.max(0, ...avant.map(x => x[1])), sup100: avant.filter(x => x[1] > 100).length, perdu: avant.filter(x => x[1] > 100).reduce((s, x) => s + x[1], 0), images: avant.length,
        sousVoile: Math.max(0, ...D.filter(x => x[2] >= .98 && x[0] - x[1] < r.course).map(x => x[1])), course: Math.max(0, ...cours.map(x => x[1])), toiles: D.map(x => x[3]).filter((v, i, t) => !i || v !== t[i - 1]).join('>'), im: D.map(x => [x[0] - Math.round(r.clic), x[1], x[2], x[3], x[4]]) };
      R.essais.push(E); console.log(avec ? 'AVEC' : 'sans', 'JOUER→course', E.duree, 'ms · pire image vue', E.pire, '· > 100 ms :', E.sup100, '(' + E.perdu + ' ms) · images', E.images, '· sous le voile', E.sousVoile, '· début de course', E.course, '· toile', E.toiles);
      if (A.photos && R.essais.length <= 2) { fs.mkdirSync(A.photos, { recursive: true }); fs.writeFileSync(path.join(A.photos, 'course-' + avec + '.jpg'), Buffer.from((await c.send('Page.captureScreenshot', { format: 'jpeg', quality: 60 })).data, 'base64')); }
      await J('dbgQuitte();1'); await dormir(2500); await vers(DEPUIS);
    }
    const t = (k, v) => med(R.essais.filter(x => x.avec === v).map(x => x[k])); R.milieu = {}; for (const k of ['duree', 'pire', 'sup100', 'perdu', 'images', 'sousVoile', 'course']) R.milieu[k] = [t(k, 0), t(k, 1)];
    R.ordi = JSON.parse(await J('JSON.stringify(dbgChargeOrdi().toile)') || 'null'); fs.writeFileSync(OUT, JSON.stringify(R)); console.log('MILIEU (sans → avec) :', Object.keys(R.milieu).map(k => k + ' ' + R.milieu[k].join(' → ')).join(' · ')); console.log('toile', JSON.stringify(R.ordi), 'erreurs', R.err.length, R.err.slice(0, 2).join(' | '));
  } catch (e) { try { fs.writeFileSync(OUT, JSON.stringify(R)); } catch (_) {} console.log('ÉCHEC', e.message, R.err.slice(0, 2)); process.exitCode = 1; } finally { libere(); await dormir(800); if (prof && !A.profil) { try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 10, retryDelay: 400 }); } catch (e) {} } setTimeout(() => process.exit(), 300); }
})();
