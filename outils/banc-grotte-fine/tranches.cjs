// LES PAS LONGS DU PRÉ-BÂTI DE LA GROTTE (2026-12-13, opti-grotte) — où le pré-bâti tient le fil plus de N ms sans regarder l'horloge.
// Copie de outils/banc-vitesse/prebati.cjs (même mise en route, ?tel=1, format iPhone), mais au lieu du profileur : performance.now est enveloppé
// pendant les passages ; entre deux lectures de l'horloge SOUS prebTravaille, un écart de plus de --min ms (8) est un morceau sans rendez-vous JF.lim :
// on note la pile d'avant et celle d'après (fonction:ligne d'index.html). Sans --piles 1 : seulement les pas longs du jeu (dbgPrebati().pasLongs, > 20 ms)
// et le plus long écart, sans le coût des piles.
//   node outils/banc-grotte-fine/tranches.cjs [--n 3] [--carte grotte] [--min 8] [--piles 1] [--q "sans=grottefine"] [--http 9931 --cdp 9932]
// Sous le verrou : ~/cash-car/verrou-banc.sh prendre "<nom>" … rendre-qui "<nom>". Muet (sauvegarde sfx/mus/vox faux, Chrome --mute-audio de cdp.cjs).
const fs = require('fs'), path = require('path');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(A.jeu || path.join(__dirname, '..', '..', 'VERSION PRINCIPALE'));
const P_HTTP = +(A.http || 9931), P_CDP = +(A.cdp || 9932), N = +(A.n || 3), CARTE = A.carte || 'grotte', MIN = +(A.min || 8), PILES = A.piles === '1';
const W = 390, H = 844, UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, aura: 1200, auraMax: 3000, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'CC-161-RZ', ok: 1 } };
/* l'horloge enveloppée : actif seulement quand window.__ecOn ; la pile n'est lue (formatée) que sur un écart */
const HORLOGE = `(function(){const P=performance,n0=P.now.bind(P);let der=0,derE=null;window.__ec=[];window.__ecOn=false;window.__ecMax=0;Error.stackTraceLimit=40;
  const pile=s=>s.split('\\n').slice(2,9).map(x=>x.trim().replace(/^at /,'').replace(/\\(?https?:\\/\\/[^\\s)]*\\/([^/?\\s)]+)(\\?[^\\s)]*)?:(\\d+):\\d+\\)?/,'$1:$3')).join(' < ');
  P.now=function(){const t=n0();if(window.__ecOn){const d=t-der;if(d>${MIN}&&derE){const s=new Error().stack,s0=derE.stack;
      if(/prebTravaille/.test(s)&&/prebTravaille/.test(s0)){if(d>window.__ecMax)window.__ecMax=d;window.__ec.push({d:+d.toFixed(1),de:pile(s0),a:pile(s)});}}
    derE=new Error();}der=t;return t;};})();`;

(async () => {
  for (const p of [P_HTTP, P_CDP]) if (!portLibre(p)) { console.error('port occupé :', p); process.exit(2); }
  const PROF = fs.mkdtempSync(path.join(require('os').tmpdir(), 'banc-grfine-'));
  const srv = await serveur(JEU, P_HTTP);
  const { ch, pg } = await lanceChrome(P_CDP, PROF, W, H);
  const c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  const fin = async code => { try { c.close(); } catch (e) {} tueChrome(ch); srv.close(); await dormir(800); try { fs.rmSync(PROF, { recursive: true, force: true }); } catch (e) {} process.exit(code); };
  try {
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable');
    await c.send('Network.setBypassServiceWorker', { bypass: true }); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 3, mobile: true, screenWidth: W, screenHeight: H });
    await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await c.send('Emulation.setUserAgentOverride', { userAgent: UA, platform: 'iPhone' });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ')}catch(e){}\n' + (PILES ? HORLOGE : '') });
    await c.send('Page.navigate', { url: `http://127.0.0.1:${P_HTTP}/index.html?tel=1&palier=1&colonne=0&garde=1&intro=ancien&attente=0&chute=0&carte=nuages&meteo=midi&pistegraine=777` + (A.q ? '&' + A.q : '') });
    for (let i = 0; i < 400; i++) { await dormir(500); try { if (await c.ev("!!window.__gameReady&&typeof dbgJouer==='function'", 8000)) break; } catch (e) {} }
    await dormir(2500);
    for (let i = 0; i < 6; i++) { const la = await c.ev("(function(){var s=document.getElementById('splash');if(!s)return 0;try{s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));s.click();}catch(e){}return 1;})()", 8000).catch(() => 0); if (!la) break; await dormir(3000); }
    await c.ev(`(async()=>{dbgImmortel(true);dbgJouer();await new Promise(r=>setTimeout(r,5000));for(let k=0;k<6;k++){dbgMoteur();await new Promise(r=>setTimeout(r,300));}dbgAuto(true,0,{vol:true,nit:2});await new Promise(r=>setTimeout(r,3000));return 1;})()`, 90000);
    /* un passage : la grotte imposée en suivante (bâtie d'avance en tranches, comme en course), on attend d'y entrer, puis on ressort vers les nuages */
    const passe = mesure => `(async()=>{const l0=dbgNiveau().lieu;window.__ec=[];window.__ecMax=0;window.__ecOn=${mesure};dbgPrebati().pasLongs.length=0;dbgPortv(1);dbgClassique('${CARTE}');dbgAuto(true,0,{vol:true,nit:2});for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,500));if(dbgNiveau().lieu!==l0)break;}
      window.__ecOn=false;const p=dbgPrebati(),pv=dbgPortv();const ec=window.__ec;dbgClassique('nuages');for(let i=0;i<90;i++){await new Promise(r=>setTimeout(r,500));if(dbgNiveau().lieu!=='${CARTE}')break;}
      return {cpu:p.cpuMaps['${CARTE}']|0,img:p.images,fin:p.finisAuPassage,msFin:p.msFin,pas:p.pasLongs.filter(x=>x[1].indexOf('${CARTE}')===0).map(x=>x[0]),ecMax:+(window.__ecMax||0).toFixed(1),ec:ec||[],trMx:pv.trMx,fine:window.dbgGrotteFine?dbgGrotteFine().rabotees:'-',voile:p.tenusSousVoile+'/'+p.msSousVoile,trL:pv.trL.map(x=>x[1]+(x[3]?x[3][0]:'')),err:p.err};})()`;
    if (A.prof === '1') { await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 200 }); await c.send('Profiler.start'); }
    const R = [await c.ev(passe(PILES), 150000)];
    if (A.prof === '1') { /* --prof 1 : les suites d'échantillons SOUS prebTravaille de plus de 15 ms (une tranche longue), et ce qui les remplit (temps propre par fonction:ligne) */
      const { profile: p } = await c.send('Profiler.stop', {}, 120000); const par = new Map(); for (const n of p.nodes) par.set(n.id, n); const pere = new Map(); for (const n of p.nodes) for (const k of n.children || []) pere.set(k, n.id);
      const sous = new Map(), nom = n => (n.callFrame.functionName || '(anonyme)') + ':' + (n.callFrame.lineNumber + 1);
      const dans = id => { if (sous.has(id)) return sous.get(id); let v = false; for (let q = id; q != null; q = pere.get(q)) if (par.get(q).callFrame.functionName === 'prebTravaille') { v = true; break; } sous.set(id, v); return v; };
      const dt = p.timeDeltas; let run = null; const runs = [];
      for (let i = 0; i < p.samples.length; i++) { const id = p.samples[i], d = (dt[i + 1] || 0) / 1000; if (dans(id)) { if (!run) run = { t: 0, f: new Map(), g: new Map() }; run.t += d; const n = par.get(id); run.f.set(nom(n), (run.f.get(nom(n)) || 0) + d);
          let gq = null; for (let q = id; q != null; q = pere.get(q)) { const fn = par.get(q).callFrame.functionName; if (/G$|^grw|^grt|^build/.test(fn)) { gq = nom(par.get(q)); break; } } if (gq) run.g.set(gq, (run.g.get(gq) || 0) + d); }
        else if (run) { if (run.t > +(A.seuil || 15)) runs.push(run); run = null; } }
      for (const r of runs.sort((a, b) => b.t - a.t).slice(0, +(A.top || 6))) console.log('tranche ' + r.t.toFixed(1) + ' ms · propre : ' + [...r.f.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6).map(e => e[0] + ' ' + e[1].toFixed(1)).join(', ') + '\n      dans : ' + [...r.g.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0] + ' ' + e[1].toFixed(1)).join(', '));
    } /* le 1er : à froid (le code n'a jamais bâti de grotte), comme la 1re grotte d'une partie */
    for (let k = 0; k < N; k++) R.push(await c.ev(passe(PILES), 150000));
    const err = await c.ev("(window.__ccErrs||[]).length+'/'+(window.__prebErr?String(window.__prebErr).slice(0,120):'')", 5000).catch(() => '?');
    for (const r of R) console.log('passage : cpu ' + r.cpu + ' ms en ' + r.img + ' images · fini au passage ' + r.fin + ' (' + r.msFin + ' ms) · pas > 20 ms : [' + r.pas.join(' ') + '] · rabotées (cumul) ' + r.fine + ' · pire tranche ' + r.trMx + ' ms, > 30 ms : [' + r.trL.join(' ') + ']' + (PILES ? ' · écarts > ' + MIN + ' ms : ' + r.ec.length + ', max ' + r.ecMax : '') + (r.err ? ' · ERR ' + r.err : ''));
    if (PILES) {
      const G = new Map(); for (const r of R) for (const e of r.ec) { const k = e.de.split(' < ')[0] + '  →  ' + e.a.split(' < ')[0]; const g = G.get(k) || { n: 0, max: 0, som: 0, ex: e }; g.n++; g.som += e.d; if (e.d > g.max) { g.max = e.d; g.ex = e; } G.set(k, g); }
      console.log('écarts groupés (de → à : nombre, max, total ms) :');
      for (const [k, g] of [...G.entries()].sort((a, b) => b[1].max - a[1].max).slice(0, +(A.top || 25))) console.log('  ', g.n, g.max.toFixed(1), g.som.toFixed(0), ' ', k, '\n        de: ' + g.ex.de + '\n        à : ' + g.ex.a);
    }
    console.log('erreurs :', err);
    await fin(0);
  } catch (e) { console.error('ERREUR', e.message); await fin(1); }
})();
