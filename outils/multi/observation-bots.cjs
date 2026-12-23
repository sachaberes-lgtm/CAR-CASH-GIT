/* OBSERVATION DES BOTS DU SURVIVANT (2026-12-16) — on REGARDE, on ne change pas leur conduite.
   Une partie publique de la classe demandée, dans Chrome avec fenêtre (muet), filmée.
   L'écran des règles (cashcarMultiRegles) est accepté par le bouton J'ACCEPTE, comme un joueur.
   Après le GO on roule quelques secondes avec les autres, puis on abandonne pour les suivre
   (caméra spectateur). Le serveur de CETTE observation seule laisse la course aller jusqu'au
   bout après la mort de l'humain (finApresHumainMs) : les bots, le couperet et le relais
   restent ceux du jeu. Rien n'est écrit dans leur cerveau.
     node outils/multi/observation-bots.cjs --classe=E
   Vidéo, photos et bilan : /opt/cursor/artifacts/ (ou OBS_DIR). */
'use strict';
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path'), http = require('http');
const RACINE = path.resolve(__dirname, '..', '..');
const opt = {};
for (const a of process.argv.slice(2)) { const m = /^--([a-zA-Z0-9]+)=(.*)$/.exec(a); if (m) opt[m[1]] = m[2]; }
const CLASSE = (opt.classe || 'E').toUpperCase();
const PORT = +(opt.port || 8821), CDP_PORT = +(opt.cdp || 9333);
const W = +(opt.w || 1440), H = +(opt.h || 900);
const DIR = opt.dir || process.env.OBS_DIR || '/opt/cursor/artifacts';
const TAG = 'classe-' + CLASSE.toLowerCase();
const PH = path.join(DIR, TAG + '-photos');
fs.mkdirSync(PH, { recursive: true });
const CHROME = process.env.CHROME || 'google-chrome';
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, facile: 1, bank: 48500, aura: 1200, auraMax: 3000, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'CC-161-OE', ok: 1 } };
const dort = ms => new Promise(r => setTimeout(r, ms));
const enfants = [];
function tue(sig) {
  for (const c of enfants) {
    try { process.kill(-c.pid, sig || 'SIGKILL'); } catch (e) { try { c.kill(sig || 'SIGKILL'); } catch (e2) {} }
  }
}
process.on('SIGINT', () => { tue(); process.exit(2); });
const journal = [];
function note(k, v) { const s = typeof v === 'string' ? v : JSON.stringify(v); journal.push([k, s]); console.log('·', k, s); }

function scanTraces() {
  /* ce que les courses ENREGISTRÉES de la classe contiennent déjà (vitesse, vol), avant le relais */
  const table = JSON.parse(fs.readFileSync(path.join(RACINE, 'serveur-multi', 'classes-bots.json'), 'utf8')).classes;
  const pref = Object.keys(table).filter(k => table[k] === CLASSE).sort((a, b) => b.length - a.length);
  const dossier = path.join(RACINE, 'serveur-multi', 'bots');
  const fichiers = fs.readdirSync(dossier).filter(n => /\.json$/i.test(n) && !/-p\d+\.json$/i.test(n));
  const bots = [];
  for (const n of fichiers) {
    let d; try { d = JSON.parse(fs.readFileSync(path.join(dossier, n), 'utf8')); } catch (e) { continue; }
    if (!d || !Array.isArray(d.bots)) continue;
    for (const b of d.bots) {
      const nom = String(b.nom || '');
      const pk = pref.find(k => nom.indexOf(k) === 0);
      if (!pk) continue;
      const T = b.t, E = b.e; if (!T || !E || T.length < 5) continue;
      let arret = 0, arretS = 0, plusLong = 0, vol = 0, volS = 0, volPlus = 0, yMax = -1e9, yMin = 1e9;
      let i = 0;
      while (i < E.length) {
        const v = E[i][9] || 0, y = E[i][3] || 0; if (y > yMax) yMax = y; if (y < yMin) yMin = y;
        if (v < 2.5) {
          const i0 = i; while (i < E.length && (E[i][9] || 0) < 2.5) i++;
          const ds = (T[Math.min(i, T.length - 1)] - T[i0]) / 1000;
          if (ds >= 2 && T[i0] > 7000) { arret++; arretS += ds; if (ds > plusLong) plusLong = ds; }
        } else i++;
      }
      i = 0;
      while (i < E.length) {
        if (E[i][10]) {
          const i0 = i; let ym = E[i][3] || 0, y0 = ym;
          while (i < E.length && E[i][10]) { const y = E[i][3] || 0; if (y > ym) ym = y; i++; }
          const ds = (T[Math.min(i, T.length - 1)] - T[i0]) / 1000;
          if (ds >= 1.2) { vol++; volS += ds; const g = ym - y0; if (g > volPlus) volPlus = g; }
        } else i++;
      }
      bots.push({ fichier: n, carte: d.carte, nom, duree: Math.round((b.duree || 0) / 100) / 10, dist: Math.round(b.dist || 0), mort: b.mort, arret, arretS: Math.round(arretS * 10) / 10, plusLong: Math.round(plusLong * 10) / 10, vol, volS: Math.round(volS * 10) / 10, gainVol: Math.round(volPlus * 10) / 10, y: [Math.round(yMin), Math.round(yMax)] });
    }
  }
  return bots;
}

async function main() {
  note('traces ' + CLASSE, 'lecture…');
  const traces = scanTraces();
  fs.writeFileSync(path.join(DIR, TAG + '-traces.json'), JSON.stringify(traces, null, 1));
  const totA = traces.reduce((s, b) => s + b.arret, 0), totV = traces.reduce((s, b) => s + b.vol, 0);
  note('traces ' + CLASSE, traces.length + ' courses · arrêts ≥2 s (hors 7 premières s) : ' + totA + ' · vols ≥1,2 s : ' + totV);

  const srv = cp.spawn(process.execPath, ['-e', `
    const {demarrer}=require(${JSON.stringify(path.join(RACINE, 'serveur-multi', 'serveur.cjs'))});
    demarrer({port:${PORT}, journal:null, finApresHumainMs:420000, silence:false}).then(function(s){ console.log('OBS_PRET '+s.port); });
  `], { cwd: RACINE, detached: true, stdio: ['ignore', 'pipe', 'pipe'] });
  enfants.push(srv);
  srv.stdout.on('data', d => { for (const l of String(d).split(/\n/)) if (l.trim()) { if (/OBS_PRET|classe |élimin|fin \(|chargement|ERREUR|départ/.test(l)) note('serveur', l.trim().slice(0, 240)); } });
  srv.stderr.on('data', d => note('serveur-err', String(d).trim().slice(0, 240)));
  let sante = false;
  for (let i = 0; i < 80 && !sante; i++) { try { await new Promise((ok, ko) => http.get('http://127.0.0.1:' + PORT + '/sante', r => { r.resume(); r.statusCode === 200 ? ok() : ko(new Error('sante ' + r.statusCode)); }).on('error', ko)); sante = true; } catch (e) { await dort(200); } }
  if (!sante) throw new Error('le serveur de salles ne répond pas (ws installé ?)');

  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'obs-bots-'));
  const chrome = cp.spawn(CHROME, [
    '--ozone-platform=x11', '--disable-gpu-sandbox', '--ignore-gpu-blocklist',
    '--app=about:blank', '--window-position=0,0', '--window-size=' + W + ',' + H,
    '--force-device-scale-factor=1', '--mute-audio', '--autoplay-policy=no-user-gesture-required',
    '--no-first-run', '--no-default-browser-check', '--disable-infobars',
    '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--remote-debugging-port=' + CDP_PORT, '--user-data-dir=' + prof
  ], { detached: true, stdio: 'ignore', env: Object.assign({}, process.env, { DISPLAY: process.env.DISPLAY || ':1' }) });
  enfants.push(chrome);
  let wsUrl = '';
  for (let i = 0; i < 80; i++) {
    try {
      const pages = await new Promise((ok, ko) => http.get('http://127.0.0.1:' + CDP_PORT + '/json', r => { let b = ''; r.on('data', d => b += d); r.on('end', () => ok(JSON.parse(b))); }).on('error', ko));
      const pg = pages.find(p => p.type === 'page' && p.webSocketDebuggerUrl); if (pg) { wsUrl = pg.webSocketDebuggerUrl; break; }
    } catch (e) {}
    await dort(250);
  }
  if (!wsUrl) throw new Error('Chrome muet');
  try { cp.execSync('xdotool search --onlyvisible --class chrome windowmove 0 0 windowsize ' + W + ' ' + H, { stdio: 'ignore' }); } catch (e) {}

  const video = path.join(DIR, TAG + '-survivant.mp4');
  const ff = cp.spawn('ffmpeg', ['-y', '-f', 'x11grab', '-draw_mouse', '0', '-framerate', '15', '-video_size', W + 'x' + H, '-i', (process.env.DISPLAY || ':1') + '+0,0', '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', video], { detached: true, stdio: 'ignore' });
  enfants.push(ff);
  const videoT0 = Date.now();

  const ws = new WebSocket(wsUrl);
  await new Promise((ok, ko) => { ws.onopen = ok; ws.onerror = ko; });
  let n = 0; const att = {};
  const erreurs = [];
  ws.onmessage = m => {
    const r = JSON.parse(m.data);
    if (r.id && att[r.id]) { const a = att[r.id]; delete att[r.id]; r.error ? a.ko(new Error(JSON.stringify(r.error))) : a.ok(r.result); }
    else if (r.method === 'Runtime.exceptionThrown') { const d = r.params.exceptionDetails; erreurs.push(String((d.exception && d.exception.description) || d.text).split('\n')[0].slice(0, 220)); }
  };
  const call = (method, params, ms) => new Promise((ok, ko) => {
    const id = ++n; const to = setTimeout(() => { if (att[id]) { delete att[id]; ko(new Error('délai ' + method)); } }, ms || 60000);
    att[id] = { ok: x => { clearTimeout(to); ok(x); }, ko: e => { clearTimeout(to); ko(e); } };
    ws.send(JSON.stringify({ id, method, params: params || {} }));
  });
  const ev = async expr => {
    const r = await call('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(String((r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text).slice(0, 300));
    return r.result.value;
  };
  let nPh = 0;
  const photo = async nom => {
    const r = await call('Page.captureScreenshot', { format: 'jpeg', quality: 60 });
    const f = path.join(PH, String(++nPh).padStart(2, '0') + '-' + nom.replace(/[^\w.-]+/g, '_') + '.jpg');
    fs.writeFileSync(f, Buffer.from(r.data, 'base64'));
    return f;
  };
  const clic = async (x, y) => {
    await call('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
    await dort(40);
    await call('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
  };

  await call('Page.enable'); await call('Runtime.enable');
  await call('Network.enable'); await call('Network.setBypassServiceWorker', { bypass: true }); await call('Network.setCacheDisabled', { cacheDisabled: true });
  await call('Page.addScriptToEvaluateOnNewDocument', { source:
    'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ');localStorage.setItem("cashcarMultiPseudo","OEIL");localStorage.removeItem("cashcarErr");}catch(e){}'
  });
  const url = 'http://127.0.0.1:' + PORT + '/?dev=1&lecon=non&plaque=0&colonne=0&survivant=1&classe=' + CLASSE;
  await call('Page.navigate', { url });
  note('page', url);
  const pret = async (expr, ms, pas) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await ev(expr)) return true; } catch (e) {} await dort(pas || 400); } return false; };
  if (!await pret('!!window.__gameReady', 150000, 500)) { await photo('pas-pret'); throw new Error('le jeu ne démarre pas'); }
  const muet = await ev("(function(){var s=JSON.parse(localStorage.cashcarSave||'{}');return {sfx:s.sfx,mus:s.mus,vox:s.vox,regles:localStorage.getItem('cashcarMultiRegles')};})()");
  note('son', muet);
  if (muet.sfx !== false || muet.mus !== false || muet.vox !== false) throw new Error('son pas coupé');
  for (let i = 0; i < 8; i++) {
    const sp = await ev("(function(){var s=document.getElementById('splash');if(!s)return false;var c=getComputedStyle(s);return c.display!=='none'&&+c.opacity>0.05;})()");
    if (!sp) break; await clic(W / 2, H * 0.62); await dort(600);
  }
  if (!await pret("(function(){var p=document.querySelector('#multi .muP.on');return p&&p.id==='muEntree';})()", 40000, 400)) {
    note('entree', 'pas ouverte seule : ' + await ev("(function(){var p=document.querySelector('#multi .muP.on');return (p&&p.id)||document.body.className;})()"));
    await photo('avant-jouer');
    await ev("(function(){var b=document.querySelector('[data-m=\"play\"]');if(b)b.click();})()");
    await dort(1200);
    await ev("(function(){var b=document.getElementById('muSurv');if(b)b.click();})()");
    await dort(1000);
  }
  await ev("(function(){var c=document.getElementById('muPseudo');if(c&&!c.value)c.value='OEIL';})()");
  await photo('entree');
  await ev("(function(){var b=document.getElementById('muJouerClasse');if(b)b.click();return !!(b);})()");
  note('jouer', 'clic JOUER classée');
  let regles = false;
  for (let i = 0; i < 25; i++) {
    const st = await ev("(function(){var m=document.getElementById('modale');if(!m||!m.classList.contains('on'))return '';var t=(document.getElementById('modT')||{}).textContent||'';var bs=[].slice.call(m.querySelectorAll('.modB .pbtn')).map(function(b){return b.textContent.replace(/\\s+/g,' ').trim();});return t+'|'+bs.join(' / ');})()");
    if (st && /REGLE|ACCEPTE|RULES|AGREE/i.test(st)) {
      await photo('regles');
      const ok = await ev("(function(){var bs=[].slice.call(document.querySelectorAll('#modale .modB .pbtn'));var a=bs.find(function(b){return /ACCEPTE|AGREE/i.test(b.textContent);});if(!a)return false;a.click();return true;})()");
      regles = !!ok; note('regles', ok ? 'J\'ACCEPTE cliqué (' + st.slice(0, 80) + ')' : 'bouton absent ' + st.slice(0, 120));
      await dort(600); await photo('apres-regles'); break;
    }
    if (await ev("(function(){var p=document.querySelector('#multi .muP.on');return p&&p.id==='muRecherche';})()")) { note('regles', 'déjà acceptées, recherche directe'); regles = true; break; }
    await dort(300);
  }
  if (!regles) { await photo('pas-de-regles'); note('regles', 'écran non vu'); }

  const echantillons = [];
  const fd = fs.createWriteStream(path.join(DIR, TAG + '-echantillons.jsonl'));
  let goVideo = null, abandonne = false, spectateur = false, dernierSuivi = 0, photosDefaut = 0;
  const etatBots = {};
  const defauts = [];
  function pousseDefaut(d) {
    defauts.push(d);
    note('défaut', d.type + ' ' + d.pseudo + ' t=' + d.t0 + 's → ' + d.t1 + 's ' + (d.detail || ''));
  }
  function analyser(sample, prev) {
    if (!prev) return;
    const dt = sample.t - prev.t; if (!(dt > 0.05 && dt < 2.2)) return;
    const parId = {}; for (const b of prev.bots) parId[b.id] = b;
    for (const b of sample.bots) {
      const a = parId[b.id]; if (!a || !b.vu || !a.vu || !b.aff || !a.aff) { if (etatBots[b.id]) etatBots[b.id].bas = null; continue; }
      const dx = b.aff[0] - a.aff[0], dy = b.aff[1] - a.aff[1], dz = b.aff[2] - a.aff[2];
      const dist = Math.hypot(dx, dy, dz), vit = dist / dt, vz = dy / dt;
      const S = etatBots[b.id] || (etatBots[b.id] = { bas: null, saute: null });
      if (vit > 700) { pousseDefaut({ type: 'saut de place', pseudo: b.pseudo, t0: +prev.t.toFixed(1), t1: +sample.t.toFixed(1), detail: Math.round(dist) + ' m en ' + dt.toFixed(2) + ' s' }); S.bas = null; continue; }
      if (b.vivant && sample.t > 7 && vit < 2.2) {
        if (!S.bas) S.bas = { t: prev.t, x: a.aff[0], y: a.aff[1], z: a.aff[2] };
      } else if (S.bas) {
        const ds = prev.t - S.bas.t;
        if (ds >= 2) {
          const bouge = Math.hypot(a.aff[0] - S.bas.x, a.aff[1] - S.bas.y, a.aff[2] - S.bas.z);
          const type = (ds >= 2.6 && ds <= 3.7 && bouge < 2) ? 'arrêt ~3 s (portail ?)' : (bouge < 2 ? 'arrêt figé' : 'arrêt');
          pousseDefaut({ type, pseudo: b.pseudo, t0: +S.bas.t.toFixed(1), t1: +prev.t.toFixed(1), detail: ds.toFixed(1) + ' s, ' + bouge.toFixed(1) + ' m' });
        }
        S.bas = null;
      }
      if (b.vivant && vz > 14 && vit < 40) {
        if (!S.saute) S.saute = { t: prev.t, y: a.aff[1] };
      } else if (S.saute && !(vz > 8)) {
        const ds = prev.t - S.saute.t, g = a.aff[1] - S.saute.y;
        if (ds >= 0.6 && g >= 6) pousseDefaut({ type: 'montée abrupte', pseudo: b.pseudo, t0: +S.saute.t.toFixed(1), t1: +prev.t.toFixed(1), detail: '+' + g.toFixed(1) + ' m en ' + ds.toFixed(1) + ' s' });
        S.saute = null;
      }
    }
  }

  const EXPR = `(function(){var m=window.dbgMulti();if(!m)return null;var bots=[];var A=m.autres||{};for(var id in A){var b=A[id];bots.push({id:id,pseudo:b.pseudo,vivant:!!b.vivant,vu:!!b.vu,aff:b.aff||null});}var p=document.querySelector('#multi .muP.on');var nom=document.getElementById('muSpectNom');return {t:performance.now(),phase:m.phase,carte:m.carte,graine:m.graine,retenue:m.retenue,parti:!!(m.jeu&&m.jeu.parti),fini:!!(m.jeu&&m.jeu.fini),pause:!!(m.jeu&&m.jeu.pause),kmh:m.jeu&&m.jeu.kmh,spect:m.spect,ecran:p?p.id:'',nom:nom?nom.textContent:'',bots:bots};})()`;
  note('attente du GO', 'recherche, piste, décompte');
  const tAtt = Date.now();
  let dernier = null, goMs = null, goMur = 0;
  while (Date.now() < (goMur ? goMur + 480000 : tAtt + 200000)) {
    let s = null; try { s = await ev(EXPR); } catch (e) { note('eval', String(e.message || e).slice(0, 160)); await dort(500); continue; }
    if (!s) { await dort(400); continue; }
    if (!goMs && s.parti && s.retenue === false) {
      goMs = s.t; goMur = Date.now(); goVideo = (Date.now() - videoT0) / 1000;
      note('GO', 'vidéo ' + goVideo.toFixed(1) + ' s · carte ' + s.carte + ' · graine ' + s.graine + ' · ' + s.bots.length + ' autres');
      await photo('go');
      try { await ev('window.dbgAuto&&window.dbgAuto(true,0,{vol:true})'); } catch (e) {}
      try { await ev('window.dbgBotsTrace&&window.dbgBotsTrace(24000)'); } catch (e) {}
    }
    if (goMs) {
      let haut = null;
      try { haut = await ev("(function(){return window.dbgHautRoute?dbgHautRoute():null;})()"); } catch (e) { haut = null; }
      const row = { t: (s.t - goMs) / 1000, carte: s.carte, ecran: s.ecran, nom: s.nom, spect: s.spect && s.spect.id, kmh: s.kmh, bots: s.bots, haut: haut };
      fd.write(JSON.stringify(row) + '\n');
      analyser(row, dernier); dernier = row; echantillons.push(row);
      if (!abandonne && row.t > 8) {
        const r = await ev("(function(){var b=document.getElementById('muAbandOui');if(!b)return 'pas de bouton';b.click();return 'abandon';})()");
        abandonne = true; note('abandon', r + ' à ' + row.t.toFixed(1) + ' s'); await photo('abandon');
      }
      if (abandonne && !spectateur && s.spect && s.spect.id) { spectateur = true; note('spectateur', (s.nom || s.spect.id) + ' à ' + row.t.toFixed(1) + ' s'); await photo('spectateur'); dernierSuivi = row.t; }
      if (spectateur && row.t - dernierSuivi > 18) {
        await ev("(function(){var b=document.getElementById('muSpectD');if(b)b.click();})()");
        dernierSuivi = row.t; await photo('suivi-' + Math.round(row.t));
      }
      if (photosDefaut < 16 && defauts.length > photosDefaut) { photosDefaut = defauts.length; await photo('defaut-' + Math.round(row.t) + '-' + (defauts[defauts.length - 1].type || 'x').slice(0, 18)); }
      if (s.ecran === 'muFin' || (s.fini && s.phase === 'fin')) { note('fin écran', s.ecran + ' t=' + row.t.toFixed(1)); await dort(1500); await photo('fin'); break; }
      if (row.t > 450) { note('plafond', '7 min 30 de course'); await photo('plafond'); break; }
      if (Math.round(row.t) % 20 === 0 && Math.abs(row.t - Math.round(row.t)) < 0.3) {
        const viv = s.bots.filter(b => b.vivant).map(b => b.pseudo + (b.vu ? '' : '?')).join(', ');
        note('course', row.t.toFixed(0) + ' s · ' + (s.nom || s.ecran) + ' · ' + viv);
      }
    } else if (Date.now() - tAtt > 20000 && (Date.now() - tAtt) % 15000 < 500) {
      note('toujours pas parti', (s.ecran || s.phase || '?') + ' retenue=' + s.retenue);
    }
    await dort(200);
  }
  if (!goMs) { await photo('pas-de-go'); note('échec', 'la course n\'a pas démarré'); }
  for (const id in etatBots) {
    const S = etatBots[id]; if (!S.bas || !dernier) continue;
    const ds = dernier.t - S.bas.t; if (ds < 2) continue;
    const b = dernier.bots.find(x => x.id === id); const pseudo = b ? b.pseudo : id;
    pousseDefaut({ type: 'arrêt encore ouvert', pseudo, t0: +S.bas.t.toFixed(1), t1: +dernier.t.toFixed(1), detail: ds.toFixed(1) + ' s à la fin du relevé' });
  }
  let traceX = null;
  try { traceX = await ev("(function(){var x=window.dbgBotsTrace&&dbgBotsTrace('x');if(!x)return null;var n=0,vol=0,par={};for(var i=0;i<x.length;i++){var r=x[i];n++;if(r[6]){vol++;par[r[1]]=(par[r[1]]||0)+1;}}return {n:n,vol:vol,par:par};})()"); } catch (e) { traceX = String(e.message || e); }
  note('relevé vol (images visibles)', traceX);
  fd.end();
  const hauts = { moi: [], bots: {} };
  for (const row of echantillons) {
    const H = row.haut; if (!H || !H.moi) continue;
    if (H.moi.h != null && H.moi.mode === 'drive') hauts.moi.push(H.moi.h);
    for (const b of H.bots || []) {
      if (!b.vivant || b.h == null) continue;
      const o = hauts.bots[b.pseudo] || (hauts.bots[b.pseudo] = []);
      o.push({ h: b.h, air: b.air });
    }
  }
  const q = function (a, p) { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y); return +s[Math.min(s.length - 1, Math.floor(s.length * p))].toFixed(2); };
  const parBot = {};
  for (const nom in hauts.bots) {
    const L = hauts.bots[nom], hs = L.map(x => x.h);
    parBot[nom] = { n: L.length, med: q(hs, .5), p90: q(hs, .9), max: q(hs, 1), auDessus2m: L.filter(x => x.h > 2).length, auDessus8m: L.filter(x => x.h > 8).length, air: L.filter(x => x.air).length };
  }
  const bilan = {
    classe: CLASSE, goVideo: goVideo, nEchantillons: echantillons.length, spectateur, abandonne, regles,
    hauteur: { moiMed: q(hauts.moi, .5), moiP90: q(hauts.moi, .9), moiMax: q(hauts.moi, 1), nMoi: hauts.moi.length, bots: parBot },
    defauts, tracesEnregistreurs: { n: traces.length, arrets: totA, vols: totV },
    erreurs: erreurs.slice(0, 12), video, photos: PH
  };
  fs.writeFileSync(path.join(DIR, TAG + '-bilan.json'), JSON.stringify(bilan, null, 1));
  note('bilan', path.join(DIR, TAG + '-bilan.json'));
  try { process.kill(-ff.pid, 'SIGINT'); } catch (e) {}
  await dort(1200);
  try { ws.close(); } catch (e) {}
  tue();
  await dort(400);
  try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) {}
  process.exit(goMs ? 0 : 1);
}
main().catch(e => { console.error(e); tue(); process.exit(1); });
