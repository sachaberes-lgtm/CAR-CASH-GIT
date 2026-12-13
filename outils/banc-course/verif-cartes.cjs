/* LA VÉRIF DE TOUTES LES CARTES (2026-12-13, tâche 17, avant le build « optimisation ultime ») : Chrome headless format iPhone (?tel=1), MUET,
   une course de N s par carte (dbgClassique + dbgJouer + pilote auto), i/s mesurés par rAF, deux photos (noire ? figée ?), cashcarErr + console + exceptions ;
   puis le garage, la boutique, les missions et l'écran de fin. Sous le verrou commun C:\code\verrou-banc-chrome (lâché toutes les 3 courses : 5 min au plus).
     node outils/banc-course/verif-cartes.cjs --http 18401 --cdp 18402 --prof <profil chaud> --cartes nuages:matin,ville:nuit --duree 60 --menus 1 --out <dossier> */
const fs = require('fs'), path = require('path'), zlib = require('zlib');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(path.join(__dirname, '..', '..', 'VERSION PRINCIPALE')), P_HTTP = +(A.http || 18401), P_CDP = +(A.cdp || 18402), W = 390, H = 844;
const DUREE = +(A.duree || 60) * 1000, OUT = A.out || path.join(__dirname, 'verif-out'), VERROU = 'C:/code/verrou-banc-chrome', PAR_LOT = +(A.lot || 3);
fs.mkdirSync(OUT, { recursive: true });
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, aura: 1200, auraMax: 3000, owned: [0, 1, 2, 3], plq: { ok: 1 } };
const CARTES = (A.cartes || 'nuages:matin').split(',');
function lumPng(b) { let o = 8, w = 0, h = 0, ct = 0; const idat = [];
  while (o < b.length) { const l = b.readUInt32BE(o), t = b.toString('ascii', o + 4, o + 8), d = b.slice(o + 8, o + 8 + l); if (t === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; } else if (t === 'IDAT') idat.push(d); else if (t === 'IEND') break; o += 12 + l; }
  const bpp = ct === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), st = w * bpp, px = Buffer.alloc(w * h * bpp);
  for (let y = 0; y < h; y++) { const ft = raw[y * (st + 1)], src = y * (st + 1) + 1, dst = y * st;
    for (let x = 0; x < st; x++) { const a = x >= bpp ? px[dst + x - bpp] : 0, up = y ? px[dst - st + x] : 0, c = (x >= bpp && y) ? px[dst - st + x - bpp] : 0, v = raw[src + x]; let r = v;
      if (ft === 1) r = v + a; else if (ft === 2) r = v + up; else if (ft === 3) r = v + ((a + up) >> 1); else if (ft === 4) { const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up), pc = Math.abs(p - c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? up : c); } px[dst + x] = r & 255; } }
  let s = 0, noirs = 0, n = 0; for (let i = 0; i < w * h; i += 3) { const L = .2126 * px[i * bpp] + .7152 * px[i * bpp + 1] + .0722 * px[i * bpp + 2]; s += L; if (L < 10) noirs++; n++; }
  return { moy: +(s / n).toFixed(1), noirs: +(100 * noirs / n).toFixed(1), px }; }
function ecart(a, b) { if (!a || !b || a.length !== b.length) return 999; let s = 0; for (let i = 0; i < a.length; i += 7) s += Math.abs(a[i] - b[i]); return +(s / (a.length / 7)).toFixed(2); }
let tenu = false, tPris = 0;
async function prend() { for (;;) { try { fs.mkdirSync(VERROU); fs.writeFileSync(VERROU + '/qui.txt', 'verif-toutes-cartes'); tenu = true; tPris = Date.now(); console.log('[verrou pris]'); return; } catch (e) { await dormir(20000); } } }
function lache() { if (!tenu) return; try { fs.rmSync(VERROU, { recursive: true, force: true }); } catch (e) {} tenu = false; console.log('[verrou lâché après ' + Math.round((Date.now() - tPris) / 1000) + ' s]'); }
process.on('exit', lache); process.on('SIGINT', () => { lache(); process.exit(2); });
(async () => {
  for (const p of [P_HTTP, P_CDP]) if (!portLibre(p)) { console.error('port occupé :', p); process.exit(2); }
  const srv = await serveur(JEU, P_HTTP), prof = A.prof;
  await prend();
  const { ch, pg } = await lanceChrome(P_CDP, prof, W, H);
  const c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  let err = [], con = [];
  c.ws.addEventListener('message', e => { try { const m = JSON.parse(e.data);
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; err.push(((d.exception && d.exception.description) || d.text || '').slice(0, 400)); }
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') con.push('log: ' + String(m.params.entry.text || '').slice(0, 200) + ' ' + (m.params.entry.url || '').replace(/^http:\/\/127\.0\.0\.1:\d+/, ''));
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) con.push(m.params.type + ': ' + m.params.args.map(a => a.value !== undefined ? String(a.value) : (a.description || a.type)).join(' ').slice(0, 300));
  } catch (x) {} });
  const attend = async (expr, ms, pas) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await c.ev(expr, 8000)) return true; } catch (e) {} await dormir(pas || 500); } return false; };
  const photo = async (nom) => { const r = await c.send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: W, height: H, scale: 0.5 } }, 30000); const b = Buffer.from(r.data, 'base64'); fs.writeFileSync(path.join(OUT, nom + '.png'), b); return lumPng(b); };
  const fps = async (ms) => c.ev(`new Promise(r=>{let n=0,t0=performance.now(),mx=0,tp=t0;function f(t){n++;mx=Math.max(mx,t-tp);tp=t;if(t-t0<${ms})requestAnimationFrame(f);else r({ips:+(n*1000/(t-t0)).toFixed(1),pire:Math.round(mx)});}requestAnimationFrame(f);})`, ms + 15000);
  const tapTexte = async (re) => { const r = await c.ev(`(function(){const R=new RegExp(${JSON.stringify(re)},'i');for(const e of document.querySelectorAll('button,.pbtn,[role=button],.mbtn,div[onclick]')){const b=e.getBoundingClientRect();if(b.width<1||b.height<1)continue;if(R.test(e.textContent||''))return [b.left+b.width/2,b.top+b.height/2,(e.textContent||'').trim().slice(0,30)];}return null;})()`);
    if (!r) return 'introuvable : ' + re;
    await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r[0], y: r[1] }] }); await dormir(60);
    await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); return r[2]; };
  const ecrans = () => c.ev("JSON.stringify({ecran:[...document.querySelectorAll('.mscr.on,.on[id^=m]')].map(e=>e.id).slice(0,8),boutons:[...document.querySelectorAll('button,.pbtn')].filter(e=>{const b=e.getBoundingClientRect();return b.width>1&&b.height>1;}).map(e=>(e.textContent||'').trim().replace(/\\s+/g,' ').slice(0,18)).slice(0,16)})");
  const journalErr = async () => { try { return await c.ev("(function(){var s=localStorage.getItem('cashcarErr')||'';try{localStorage.removeItem('cashcarErr');}catch(e){}return s.slice(0,4000);})()"); } catch (e) { return '?'; } };
  const R = [];
  await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable'); await c.send('Log.enable');
  await c.send('Network.setBypassServiceWorker', { bypass: true });
  await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true, screenWidth: W, screenHeight: H });
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  await c.send('Emulation.setUserAgentOverride', { userAgent: UA, platform: 'iPhone' });
  await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{if(!sessionStorage.getItem("vcOk")){localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ');sessionStorage.setItem("vcOk","1");}}catch(e){}' });
  const charge = async () => { await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/index.html?colonne=0&tel=1&simu=1&garde=1&intro=ancien&attente=0` });
    const t0 = Date.now(); const ok = await attend("!!window.__gameReady&&typeof dbgState==='function'&&document.getElementById('mHome').classList.contains('on')", 240000, 1000);
    try { await c.ev("(function(){var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');return [s.sfx,s.mus,s.vox].join(',');})()").then(x => console.log('  son (sfx,mus,vox) =', x)); } catch (e) {}
    return { ok, s: Math.round((Date.now() - t0) / 1000) }; };
  let nLot = 0;
  try {
    /* ---- les menus : garage, boutique, missions ---- */
    if (A.menus === '1') { err = []; con = []; const o = { cas: 'MENUS' }; o.charge = await charge(); await dormir(2500); await journalErr();
      o.accueil = { ...(await fps(3000)), lum: (await photo('menu-accueil')).moy, e: await ecrans() };
      for (const [nom, re] of [['garage', '^\\s*GARAGE'], ['boutique', 'BOUTIQUE|SHOP'], ['missions', 'MISSIONS|DÉFIS']]) {
        const t = await tapTexte(re); await dormir(3000); const ph = await photo('menu-' + nom); o[nom] = { tape: t, ...(await fps(3000)), lum: ph.moy, noirs: ph.noirs, e: await ecrans() };
        await tapTexte('^\\s*(←|‹|✕|×|RETOUR|BACK|FERMER|OK)\\s*$'); await dormir(1500); }
      o.cashcarErr = await journalErr(); o.err = [...new Set(err)]; o.con = [...new Set(con)].slice(0, 20); R.push(o); console.log(JSON.stringify(o).slice(0, 3000)); }
    /* ---- une course par carte ---- */
    for (let i = 0; i < CARTES.length; i++) {
      if (i && i % PAR_LOT === 0) { await c.send('Page.navigate', { url: 'about:blank' }); lache(); await dormir(25000); await prend(); }
      const [carte, meteo] = CARTES[i].split(':'); err = []; con = []; const o = { cas: carte + ':' + (meteo || '-') };
      o.charge = await charge(); await dormir(2000); await journalErr();
      try { o.force = JSON.stringify(await c.ev(`dbgClassique('${carte}',${meteo ? "'" + meteo + "'" : 'null'})`)).slice(0, 120); } catch (e) { o.force = 'ERR ' + e.message.slice(0, 120); }
      try { await c.ev("(function(){const s=document.getElementById('splash');if(s){s.dispatchEvent(new Event('touchstart'));s.click();}return 1;})()"); } catch (e) {}
      await dormir(600); try { o.jouer = JSON.stringify(await c.ev('dbgJouer()')).slice(0, 100); } catch (e) { o.jouer = 'ERR ' + e.message.slice(0, 100); }
      o.partie = await attend("(function(){const s=dbgState();return s.started&&!s.gameOver&&s.mode==='drive';})()", 60000, 500);
      await c.ev("window.dbgAuto&&dbgAuto(1,0,{nit:0});1");
      const t0 = Date.now(); o.ips = []; o.photos = []; let prec = null;
      while (Date.now() - t0 < DUREE) {
        const f = await fps(4000); const s = JSON.parse(await c.ev('JSON.stringify(dbgState())'));
        const ph = await photo(carte + '-' + (meteo || 'x') + '-' + Math.round((Date.now() - t0) / 1000));
        o.ips.push(f.ips + '/' + f.pire + 'ms'); o.photos.push({ t: Math.round((Date.now() - t0) / 1000), lum: ph.moy, noirs: ph.noirs, bouge: ecart(prec, ph.px), mode: s.mode, over: s.gameOver, kmh: s.kmh != null ? Math.round(s.kmh) : (s.speed != null ? +(+s.speed).toFixed(1) : null) });
        prec = ph.px;
        if (s.gameOver) { o.mortAvant = Math.round((Date.now() - t0) / 1000); try { await tapTexte('^\\s*CONTINUER|^\\s*CONTINUE'); } catch (e) {} await dormir(2000); try { await c.ev("window.dbgAuto&&dbgAuto(1,0,{nit:0});1"); } catch (e) {} }
        await dormir(4000); }
      try { o.carteReelle = await c.ev("(function(){try{return JSON.stringify({sf:SF.force,carte:(SF.cur&&SF.cur.carte)||SF.carte||null}).slice(0,160);}catch(e){return 'SF ? '+e.message;}})()"); } catch (e) {}
      try { o.etat = (await c.ev('JSON.stringify(dbgState())')).slice(0, 300); } catch (e) {}
      if (A.fin === carte + ':' + meteo || (A.fin === '1' && i === 0)) { await c.ev("dbgDauphin('boom');1"); await attend('dbgState().gameOver', 15000, 300); await dormir(2500);
        o.mort = await ecrans(); await tapTexte('NON MERCI|NO THANKS|PASSER|SKIP|^\\s*✕'); await dormir(2500);
        for (const sel of ['#mvW .mvBt', '#serieW .swBt', '#serieW .swBt', '#mvW .mvBt']) { try { await c.ev(`(function(){const e=document.querySelector('${sel}');if(e&&e.getBoundingClientRect().width>1)e.click();return 1;})()`); } catch (e) {} await dormir(1500); }
        const ph = await photo('ecran-fin'); o.fin = { e: await ecrans(), lum: ph.moy, ...(await fps(3000)) }; }
      o.cashcarErr = await journalErr(); o.err = [...new Set(err)]; o.con = [...new Set(con)].slice(0, 20);
      R.push(o); console.log(JSON.stringify(o).slice(0, 2500)); fs.writeFileSync(path.join(OUT, 'bilan.json'), JSON.stringify(R, null, 1));
    }
  } catch (e) { console.log('ÉCHEC :', String(e).slice(0, 300)); R.push({ echec: String(e).slice(0, 300) }); }
  fs.writeFileSync(path.join(OUT, 'bilan.json'), JSON.stringify(R, null, 1));
  try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); lache(); process.exit(0);
})().catch(e => { console.error(e); lache(); process.exit(1); });
