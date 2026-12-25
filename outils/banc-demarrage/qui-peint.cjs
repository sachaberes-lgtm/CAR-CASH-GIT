/* ===== QUI PEINT, PENDANT LE CHARGEMENT ET LE FILM (2026-12-24, finale · chargement) =====
   Le banc ordi.cjs dit que la carte graphique passe des secondes à peindre la page ; ici, on nomme les coupables, sans trace :
     node outils/banc-demarrage/qui-peint.cjs --dir <copie publiée> --out x.json [--profil neuf|<nom>] [--q a=b] [--avant fichier.js] [--fin menu|film] [--apres 3]
   · les COUCHES de la page les plus repeintes, phase par phase (charge, film, presents, menu) : l'élément, sa taille, pourquoi il a sa couche (LayerTree de Chrome) ;
   · les TOILES 2D nées avant le menu : quand, leur taille, la fonction du jeu qui les a créées, leurs relectures (getImageData) et le temps qu'elles ont bloqué ;
   · les ANIMATIONS en cours, une fois par phase (document.getAnimations). */
const fs = require('fs'), path = require('path'), os = require('os'), cp = require('child_process');
const { portLibre, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs'), SERVEUR = require('./ordi-serveur.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const RAC = path.resolve(__dirname, '..', '..'), DIR = path.resolve(A.dir || path.join(RAC, '.vercel-static')), W = +(A.w || 2560), H = +(A.h || 1350), P_HTTP = +(A.http || 9871), P_CDP = +(A.cdp || 9872), WIN = process.platform === 'win32';
const CHROME = process.env.CHROME || (WIN ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'), VERROU = WIN ? 'C:/code/verrou-banc-chrome' : path.join(os.tmpdir(), 'verrou-ordi-' + P_CDP);
const { prendreTour, rendreTour } = require('./tour.cjs'); /* une place ET le verrou, jamais l'un en attendant l'autre */
const SAVE = { v: 2, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 }, sfx: false, mus: false, vox: false };
const AVANT = `(function(){try{if(!localStorage.cashcarSave)localStorage.setItem('cashcarSave',${JSON.stringify(JSON.stringify(SAVE))});}catch(e){}
  window.__QP={T:[],rev:0};document.addEventListener('cc:revele',function(){if(!__QP.rev)__QP.rev=performance.now();});
  var qui=function(){var s=(new Error().stack||'').split('\\n').slice(3,9).map(function(l){var m=/at (?:Object\\.|new )?([^ (]+)/.exec(l);return m?m[1]:'?';}).filter(function(x){return !/^https?:/.test(x);});return s.slice(0,4).join(' < ');};
  var g0=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,o){var n=!this.__qp,c=g0.apply(this,arguments);if(n&&c){this.__qp={k:k,t:Math.round(performance.now()),w:this.width,h:this.height,qui:qui(),lu:0,luMs:0,cpu:!!(o&&o.willReadFrequently),el:this};__QP.T.push(this.__qp);}return c;};
  var i0=CanvasRenderingContext2D.prototype.getImageData;CanvasRenderingContext2D.prototype.getImageData=function(){var a=performance.now(),r=i0.apply(this,arguments),q=this.canvas.__qp;if(q){q.lu++;q.luMs+=performance.now()-a;}return r;};
  window.__qpToiles=function(){return JSON.stringify(__QP.T.map(function(q){var e=q.el;return {k:q.k,t:q.t,w:e.width,h:e.height,qui:q.qui,lu:q.lu,luMs:Math.round(q.luMs),cpu:q.cpu,dom:e.isConnected?(e.id||e.className||'oui'):''};}));};
  window.__qpAnims=function(){var L={};document.getAnimations().forEach(function(a){if(a.playState!=='running')return;var e=a.effect,c=e&&e.target,n=(a.animationName||a.transitionProperty||a.id||'?')+' '+(c?(c.id?'#'+c.id:'.'+String(c.className&&c.className.baseVal!==undefined?c.className.baseVal:c.className).slice(0,40))+(e.pseudoElement||''):'?'),p={};try{e.getKeyframes().forEach(function(k){for(var q in k)if(!/^(offset|easing|composite|computedOffset)$/.test(q))p[q]=1;});}catch(x){}n+=' ['+Object.keys(p).join(',')+']';L[n]=(L[n]||0)+1;});return JSON.stringify(L);};
})();` + (A.avant ? '\n' + fs.readFileSync(A.avant, 'utf8') : '');
(async () => {
  await prendreTour(VERROU);
  let ch, srv, c; const libere = () => { try { c && c.close(); } catch (e) {} try { ch && tueChrome(ch); } catch (e) {} try { srv && srv.close(); } catch (e) {} rendreTour(); };
  process.on('SIGINT', () => { libere(); process.exit(1); }); setTimeout(() => { console.log('délai'); libere(); process.exit(2); }, 150000).unref();
  const NEUF = !A.profil || A.profil === 'neuf', prof = NEUF ? fs.mkdtempSync(path.join(os.tmpdir(), 'cc-ordi-')) : path.join(os.tmpdir(), 'cc-ordi-' + A.profil); fs.mkdirSync(prof, { recursive: true });
  try {
    for (const p of [P_HTTP, P_CDP]) { for (let i = 0; i < 30 && !portLibre(p); i++) await dormir(1000); if (!portLibre(p)) throw new Error('port occupé ' + p); }
    SERVEUR.prepare(path.join(DIR, 'jouer')); srv = await SERVEUR.sert(DIR, P_HTTP, { reseau: null });
    ch = cp.spawn(CHROME, ['--headless=new', '--remote-debugging-port=' + P_CDP, '--user-data-dir=' + prof, '--no-first-run', '--no-default-browser-check', '--disable-component-update', '--disable-features=OptimizationGuideModelDownloading,OptimizationHints,OptimizationTargetPrediction', ...(process.env.CHROME_OPTIONS ? process.env.CHROME_OPTIONS.split(/\s+/).filter(Boolean) : []), `--window-size=${W},${H}`, '--force-device-scale-factor=1.5', '--mute-audio', ...(WIN ? ['--use-angle=d3d11'] : ['--use-angle=metal']), '--ignore-gpu-blocklist', '--enable-gpu-rasterization', 'about:blank'], { stdio: 'ignore', detached: !WIN });
    let pg; for (let i = 0; i < 200 && !pg; i++) { await dormir(300); try { pg = (await (await fetch(`http://127.0.0.1:${P_CDP}/json`)).json()).find(x => x.type === 'page'); } catch (e) {} }
    c = new CDP(pg.webSocketDebuggerUrl); await c.ok; let phase = 'charge'; const C = {}, NOMS = {}, TAILLE = {}, err = [];
    const nomme = async (id, bn) => { if (NOMS[id]) return; NOMS[id] = '…'; try { const n = (await c.send('DOM.describeNode', { backendNodeId: bn })).node, a = n.attributes || [], g = k => { const i = a.indexOf(k); return i < 0 ? '' : a[i + 1]; }; NOMS[id] = n.nodeName.toLowerCase() + (g('id') ? '#' + g('id') : '') + (g('class') ? '.' + g('class').slice(0, 50) : ''); } catch (e) { NOMS[id] = '(disparu)'; } try { const r = await c.send('LayerTree.compositingReasons', { layerId: id }); NOMS[id] += ' {' + (r.compositingReasonIds || r.compositingReasons || []).slice(0, 4).join(', ') + '}'; } catch (e) {} };
    c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'LayerTree.layerTreeDidChange') { for (const l of m.params.layers || []) { TAILLE[l.layerId] = [Math.round(l.width), Math.round(l.height)]; if (l.backendNodeId && !NOMS[l.layerId]) nomme(l.layerId, l.backendNodeId); } }
      else if (m.method === 'LayerTree.layerPainted') { const o = C[phase] || (C[phase] = {}), q = o[m.params.layerId] || (o[m.params.layerId] = { n: 0, aire: 0 }); q.n++; q.aire += m.params.clip.width * m.params.clip.height; }
      else if (m.method === 'Runtime.exceptionThrown') err.push(((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 200)); });
    await c.send('Runtime.enable'); await c.send('Page.enable'); await c.send('DOM.enable'); await c.send('Page.addScriptToEvaluateOnNewDocument', { source: AVANT });
    const J = x => c.ev(`(function(){var f=document.getElementById('colonne');var w=f?f.contentWindow:window;return w.eval(${JSON.stringify(x)});})()`, 60000).catch(() => null);
    await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/jouer/` + (A.q ? '?' + A.q : '') }); await c.send('LayerTree.enable');
    const AN = {}, T = {}, T0 = Date.now(); let tMenu = 0, tapee = 0;
    for (;;) { await dormir(250); const s = JSON.parse(await J("JSON.stringify({l:!!(window.__ccIntroAuto&&__ccIntroAuto.lance()),p:!!(window.__ccIntroAuto&&__ccIntroAuto.pret()),f:!!(window.__ccIntroAuto&&__ccIntroAuto.fini()),r:__QP.rev,t:Math.round(performance.now())})") || '{}');
      const ph = s.r || s.f ? 'menu' : tapee ? 'presents' : s.l ? 'film' : 'charge'; if (ph !== phase) { phase = ph; T[ph] = s.t; } if (!AN[phase] && (phase !== 'charge' || s.t > 6000)) AN[phase] = JSON.parse(await J('__qpAnims()') || '{}');
      if (s.p && !tapee) { tapee = s.t; for (const type of ['mousePressed', 'mouseReleased']) await c.send('Input.dispatchMouseEvent', { type, x: W / 2, y: H / 2, button: 'left', clickCount: 1 }); if (A.fin === 'film') break; }
      if (phase === 'menu') { if (!tMenu) tMenu = Date.now(); if (Date.now() - tMenu > +(A.apres || 3) * 1000) break; } if (Date.now() - T0 > 110000) { console.log('menu jamais ouvert'); break; } }
    const toiles = JSON.parse(await J('__qpToiles()') || '[]'), R = { q: A.q || '', temps: T, tapee, err, couches: {}, anims: AN, toiles };
    for (const p in C) R.couches[p] = Object.entries(C[p]).map(([id, q]) => ({ n: q.n, Mpx: Math.round(q.aire / 1e4) / 100, taille: (TAILLE[id] || []).join('×'), qui: NOMS[id] || id })).sort((a, b) => b.Mpx - a.Mpx).slice(0, 25);
    fs.writeFileSync(path.resolve(A.out || 'qui-peint.json'), JSON.stringify(R, null, 1)); console.log('temps', JSON.stringify(T), 'appui', tapee, 'erreurs', err.length, err[0] || '');
    for (const p in R.couches) { console.log('\n## ' + p); for (const x of R.couches[p].slice(0, 9)) console.log('  ', x.n + ' fois', x.Mpx + ' Mpx', x.taille, x.qui); if (AN[p]) console.log('   animations : ' + Object.entries(AN[p]).map(x => x[1] + '× ' + x[0]).join(' | ').slice(0, 900)); }
    const G = {}; for (const t of toiles) { const k = t.qui.split(' < ').slice(0, 2).join(' < ') + (t.dom ? ' [page ' + t.dom + ']' : ''), g = G[k] || (G[k] = { n: 0, Mpx: 0, lu: 0, luMs: 0, t: t.t, k: t.k }); g.n++; g.Mpx += t.w * t.h / 1e6; g.lu += t.lu; g.luMs += t.luMs; }
    console.log('\n## toiles : ' + toiles.length); for (const [k, g] of Object.entries(G).sort((a, b) => b[1].Mpx - a[1].Mpx).slice(0, 34)) console.log('  ', String(Math.round(g.Mpx * 100) / 100).padStart(6) + ' Mpx', String(g.n).padStart(3) + '×', g.k, '1re à ' + g.t + ' ms', g.lu ? 'relue ' + g.lu + ' fois, ' + g.luMs + ' ms' : '', k);
  } catch (e) { console.log('ÉCHEC', e.message); process.exitCode = 1; } finally { libere(); if (NEUF) { await dormir(800); try { fs.rmSync(prof, { recursive: true, force: true, maxRetries: 10, retryDelay: 400 }); } catch (e) {} } setTimeout(() => process.exit(), 300); }
})();
