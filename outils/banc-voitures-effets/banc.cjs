/* ===== LE BANC DES VOITURES ET DES EFFETS (25/12/2026) ===== UN Chrome sans fenêtre et MUET reste ouvert en course à 1920×1080 ; chaque film s'y branche en quelques secondes.
     node outils/banc-voitures-effets/banc.cjs ouvre --cdp 9741 --http 8741 [--poste 3 --carte nuages --meteo midi --graine 7 --q "sans=x" --w 1920 --h 1080 --dsf 1 --vie 3000]
     node outils/banc-voitures-effets/banc.cjs recharge --cdp 9741 [--carte ville --meteo nuit --poste 2 --q …]   (relit index.html : la modification qu'on vient d'assembler)
     node outils/banc-voitures-effets/banc.cjs film --cdp 9741 --out dossier --tag x --cars 1,11 --scen sol,nitro,vol,pose [--clip x,y,l,h] [--avant "expression"]
     node outils/banc-voitures-effets/banc.cjs js --cdp 9741 --e "expression" | --f fichier.js   (`__ev('…')` lit l'intérieur du jeu)
     node outils/banc-voitures-effets/banc.cjs ferme --cdp 9741
   La boucle est menée à la main, 16,8 ms de jeu par image (à 16, le jeu saute une image sur deux), horloge comprise : deux films du même tag jouent la même course à peu près. L'image sort de la toile du jeu, donc sans le HUD. */
const fs = require('fs'), path = require('path'), http = require('http');
const { portLibre, lanceChrome, tueChrome, CDP, dormir, tmp } = require('../banc-trainees/cdp.cjs');
const cmd = process.argv[2], A = {}; for (let i = 3; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(A.dir || path.join(__dirname, '..', '..', 'VERSION PRINCIPALE')), HTTP = +(A.http || 8741), P = +(A.cdp || 9741), W = +(A.w || 1920), H = +(A.h || 1080), D = +(A.dsf || 1);
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'BANC', ok: 1 } };
const adresse = (h, O) => `http://127.0.0.1:${h}/index.html?intro=ancien&attente=0&prebati=0&colonne=0&poste=${O.poste || 3}&carte=${O.carte || 'nuages'}&meteo=${O.meteo || 'midi'}&pistegraine=${O.graine || 7}` + (O.q ? '&' + O.q : '');
function serveur() { const s = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(JEU, p); if (!f.startsWith(JEU)) { rs.writeHead(403); return rs.end(); }
    fs.readFile(f, (e, b) => { if (e) { rs.writeHead(404); return rs.end(); } if (p === '/index.html') { const t = b.toString('utf8'), k = 'window.__gameReady=true; // la boucle part'; if (t.indexOf(k) < 0) console.log('ERREUR : point d\'injection introuvable'); b = Buffer.from(t.replace(k, 'window.__ev=function(__c9){return eval(__c9);};' + k)); }
      rs.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); rs.end(b); }); }); return new Promise(ok => s.listen(HTTP, '127.0.0.1', () => ok(s))); }
const PRISE = `if(!window.__film){const vrai=performance.now.bind(performance);let vt=vrai();window.requestAnimationFrame=function(){return 0;};performance.now=function(){vt+=.0004;return vt;};
  const cv=dbgScene().rdr.domElement;window.__film={pas:function(n){for(let i=0;i<n;i++){vt+=16.8;dbgStep(1,16.8);}},rend:function(){const I=dbgScene().rdr.info.render,f=I.frame;let k=0;do this.pas(1);while(I.frame===f&&++k<5);},img:function(q,c){this.rend();if(!c)return cv.toDataURL('image/jpeg',q||.9);const k=document.createElement('canvas');k.width=c[2];k.height=c[3];k.getContext('2d').drawImage(cv,c[0],c[1],c[2],c[3],0,0,c[2],c[3]);return k.toDataURL('image/png');},
  lache:async function(n){for(let i=0;i<n;i++){this.pas(1);await new Promise(r=>setTimeout(r,0));}}};}`;
const ecrit = (f, u) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.from(u.split(',')[1], 'base64')); };
async function branche() { const t = await (await fetch(`http://127.0.0.1:${P}/json`)).json(), pg = t.find(x => x.type === 'page' && /127\.0\.0\.1/.test(x.url)) || t.find(x => x.type === 'page'), c = new CDP(pg.webSocketDebuggerUrl); await c.ok; c.url = pg.url; return c; }
async function prepare(c, url) {
  const t0 = Date.now(); await c.send('Page.navigate', { url }); const attend = async (e, ms) => { const t = Date.now(); while (Date.now() - t < ms) { try { if (await c.ev(e, 20000)) return true; } catch (x) {} await dormir(300); } return false; };
  if (!await attend("window.__gameReady&&typeof dbgJouer==='function'&&(!window.__ccCharge||__ccCharge())", 150000)) throw new Error('jeu pas prêt'); await c.ev("document.getElementById('splash')&&document.getElementById('splash').click()"); await attend("document.body.classList.contains('titreCiel')&&!document.body.classList.contains('voletSort')", 20000); await dormir(700);
  let ok = false; for (let k = 0; k < 3 && !ok; k++) { await c.ev('dbgJouer()'); ok = await attend('dbgState().started&&dbgState().running', 80000); } if (!ok) throw new Error('course pas partie');
  await c.ev('try{dbgImmortel(true)}catch(e){};dbgAuto(1,0,{nit:0});1'); await dormir(4000); await c.ev(PRISE + ';__film.lache(20)', 90000);
  c.lieu = await c.ev("(dbgNiveau()||{}).lieu+' / '+(dbgNiveau()||{}).ciel+', '+Math.round(dbgRoute().L)+' m, toile '+dbgScene().rdr.domElement.width+'x'+dbgScene().rdr.domElement.height+', poste '+JSON.stringify(dbgPoste()).slice(0,160)") + ', ' + Math.round((Date.now() - t0) / 1000) + ' s'; }
(async () => {
  if (cmd === 'ouvre') { for (const p of [HTTP, P]) if (!portLibre(p)) { console.error('port occupé', p); process.exit(2); }
    const prof = tmp(), srv = await serveur(), { ch, pg } = await lanceChrome(P, prof, W, H), c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
    const fin = code => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); setTimeout(() => process.exit(code), 700); };
    process.on('SIGINT', () => fin(0)); process.on('SIGTERM', () => fin(0)); c.ws.addEventListener('close', () => fin(0)); setTimeout(() => { console.log('DÉLAI du banc'); fin(3); }, +(A.vie || 3000) * 1000).unref();
    c.ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') console.log('ERREUR PAGE', ((m.params.exceptionDetails.exception || {}).description || m.params.exceptionDetails.text).slice(0, 300));
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error' || m.method === 'Log.entryAdded' && m.params.entry.level === 'error') console.log('CONSOLE', JSON.stringify(m.params.entry ? m.params.entry.text : m.params.args.map(a => a.value || a.description)).slice(0, 300)); });
    for (const d of ['Page', 'Runtime', 'Log']) await c.send(d + '.enable'); await c.send('Network.enable'); await c.send('Network.setBypassServiceWorker', { bypass: true });
    await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: D, mobile: false });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ')}catch(e){}' });
    try { await prepare(c, adresse(HTTP, A)); console.log('PRÊT', P, c.lieu); } catch (e) { console.log('ÉCHEC', e.message); fin(1); } return; }
  const c = await branche(), sort = k => { c.close(); process.exit(k); };
  try {
    if (cmd === 'ferme') { await c.send('Browser.close').catch(() => {}); return sort(0); }
    if (cmd === 'recharge') { const u = new URL(c.url), O = Object.assign({ poste: u.searchParams.get('poste'), carte: u.searchParams.get('carte'), meteo: u.searchParams.get('meteo'), graine: u.searchParams.get('pistegraine') }, A); await prepare(c, adresse(+u.port, O)); console.log('PRÊT', P, c.lieu); return sort(0); }
    if (cmd === 'js') { if (A.avant) await c.ev(A.avant); const r = await c.ev(A.f ? fs.readFileSync(A.f, 'utf8') : A.e, +(A.delai || 90000)); if (A.sortie) { ecrit(A.sortie, r); console.log('→', A.sortie); return sort(0); } console.log(typeof r === 'string' ? r : JSON.stringify(r, null, 1)); return sort(0); }
    if (cmd === 'film') { const clip = A.clip ? A.clip.split(',').map(Number) : null, ext = clip ? 'png' : 'jpg', t0 = Date.now();
      const photo = async n => ecrit(path.join(A.out, `${A.tag || 'x'}-${n}.${ext}`), await c.ev(`__film.img(.92,${JSON.stringify(clip)})`, 60000));
      const etat = () => c.ev("JSON.stringify({m:__ev('mode'),n:dbgNitro().on,s:Math.round(__ev('s')),k:Math.round(Math.abs(__ev('vA'))*3.6),go:dbgState().gameOver})").then(JSON.parse);
      if (A.avant) console.log('avant →', JSON.stringify(await c.ev(A.avant)));
      for (const car of (A.cars || '1').split(',')) { const nom = await c.ev(`(function(){__ev('level=${car};buildCar(CARS[${car}])');return __ev('CARS[level].name')})()`);
        for (const sc of (A.scen || 'sol').split(',')) { let e;
          if (sc === 'sol') { await c.ev('dbgNitro(0,0);dbgAuto(1,0,{nit:0});__film.lache(24)'); await photo(`c${car}-sol`); }
          if (sc === 'nitro') { await c.ev('dbgNitro(9,0);dbgAuto(1,0,{nit:1});__film.lache(8)'); await photo(`c${car}-nitro0`); await c.ev('dbgNitro(9,0);__film.lache(26)'); await photo(`c${car}-nitro1`); }
          if (sc === 'vol') { await c.ev("dbgAuto(1,0,{nit:0,vol:1});dbgTakeoff();__film.lache(14)"); await photo(`c${car}-vol0`); await c.ev('dbgNitro(9,0);dbgAuto(1,0,{nit:1,vol:1});__film.lache(18)'); await photo(`c${car}-vol1`); }
          if (sc === 'pose') { for (let k = 0; k < 80; k++) { e = await etat(); if (e.m === 'drive') break; await c.ev('__film.lache(3)'); } for (let k = 0; k < 4; k++) { await photo(`c${car}-pose${k}`); await c.ev('__film.lache(3)'); } }
          e = await etat(); console.log(`c${car} ${nom} ${sc}`, JSON.stringify(e)); } }
      console.log('fait en', Math.round((Date.now() - t0) / 1000), 's'); sort(0); }
    sort(0);
  } catch (e) { console.log('ÉCHEC', e.message.slice(0, 500)); sort(1); }
})();
