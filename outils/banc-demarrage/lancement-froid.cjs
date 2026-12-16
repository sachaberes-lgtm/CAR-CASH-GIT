// LE BANC DU LANCEMENT (2026-11-13, demarrage-vite) — d'après outils/banc-interface/banc.cjs.
// Un lancement du vrai jeu, dans un Chrome sans fenêtre et MUET (390×844 ×2, iPhone, ?tel=1&introapres=1 = le chemin du téléphone :
// tout le travail avant le film, puis le film, puis le menu). Relève, depuis la 1re ligne de la page :
//   · les notes de la boîte noire (chargement, attente, serpent, intro) avec leur instant ;
//   · les tâches longues (PerformanceObserver longtask) et les trous entre images (rAF > 50 ms), rangés par phase :
//     AVANT « prêt » (sous le serpent), FILM (de « prêt » à l'ouverture du menu), MENU (les 10 s qui suivent) ;
//   · les étapes du chargement (dbgChargement), la liaison (dbgLier), la chauffe (dbgChauffe), la file des photos.
// Usage : node outils/banc-demarrage/lancement.cjs [--q "sans=x"] [--froid 1] [--cpu 4] [--http 9921 --cdp 9922] [--photo /chemin.png] [--menu 10]
//   --froid 1 : profil Chrome neuf (aucun programme en cache) ; sinon le profil du banc est réutilisé (cache chaud).
//   --cpu 4   : processeur ralenti ×4 (≈ un iPhone chaud) pendant tout le lancement.
//   --iphone 1 : LA PUCE D'UN IPHONE (2026-12-14, demarrage-iphone-fable, lot 0 — voir puce-iphone.cjs) : file unique à --lien ms par programme (350 par défaut), TOUTE lecture
//               de programme attend la file (COMPLETION_STATUS_KHR compris), coupure du contexte au-delà de 15 s, image présentée en retard quand la puce compile.
//               --mode pessimiste (le critère) | hasard (--proba 0.0001 --graine 161) · --uni 30 (1re lecture des uniformes) · --present 50 · --lecture file|programme · --tex <ms/Mpx>
//               La sortie gagne `iphone` (les blocages, avec leur pile) et `resume` (film, boule, menu, pire gel, i/s du film, pire appel, programmes avant la boule, coupures).
//               ⚠ AVEC --iphone, PAS de --froid : le profil Chrome doit être CHAUD (--profil <dossier>, un passage d'amorce d'abord). MESURÉ sur le PC Xeon : Chrome compile pour de bon
//               chaque programme (D3D11, des centaines de ms pour les gros), en parallèle quand le jeu les lance tous d'un coup, l'un après l'autre quand il les lance deux par deux — ce coût
//               du PC n'existe pas sur l'iPhone et faussait la comparaison. Profil chaud = programmes déjà dans le cache de Chrome : seule la puce simulée compte.
//   --reel 1 : l'adresse du VRAI jeu — l'écran titre d'aujourd'hui (la caisse dans le ciel) et le départ qui attend la chauffe. Sans elle : `attente=0&chute=0`, hérités du banc du lancement
//              (l'ancien accueil dans l'atelier, plus chargé : 55 programmes au menu au lieu de 36) ; gardés par défaut pour comparer avec les mesures d'avant.
//   --cpu N avec --iphone 1 (2026-12-15, retour-iphone-fable, lot A) : LE PROCESSEUR D'UN IPHONE CHAUD. La puce simulée attend à l'horloge (ses attentes ne s'allongent pas), le calcul du jeu, lui, est N fois plus lent
//              (Emulation.setCPUThrottlingRate). Calé contre passation/RETOUR-IPHONE-V1767.md : voir passation/RESULTATS-RETOUR-IPHONE.md. La sortie gagne `resume.vrai` : les chiffres que le vrai iPhone note lui-même
//              (étapes et lier libérés, « prêt en », programmes au « prêt », trous de plus de 120 ms sous le serpent et le pire, avec leur colonne JS / GL / fil).
//   --hz 60 : la cadence des images de la page, fixée (le défaut avec --iphone 1 ; --hz 0 = celle de l'écran du PC, 32 Hz dans une session de bureau à distance). Voir puce-iphone.cjs, CADENCE.
//   --tot "expr" : une expression évaluée dès qu'elle ne jette plus (toutes les 200 ms, depuis le chargement) — ex. "dbgPiloteSim({t:2})" avec --q "appareil=iPhone14,2" : le téléphone à l'état thermique 2.
//   --cpuprofil "a:b" : le profil du processeur de la seconde a à la seconde b depuis l'ouverture de la page (ex. "0:25" : tout le serpent) — sortie.cpuprofil : les fonctions les plus chères en temps propre,
//              et pour chaque image de plus de 250 ms dans la fenêtre, les fonctions qui y ont coûté le plus (temps propre et temps total, enfants compris).
//   --duree 170 : secondes avant d'abandonner l'attente du menu. · --eval <expression ou fichier .js> : évaluée dans la page à la fin, rendue dans sortie.eval.
// Sortie : un JSON sur la sortie standard.
const fs = require('fs'), path = require('path'), os = require('os');
const { serveur, portLibre, lanceChrome, tueChrome, CDP, dormir } = require('../banc-trainees/cdp.cjs');
const A = {}; for (let i = 2; i < process.argv.length; i += 2) A[process.argv[i].replace(/^--/, '')] = process.argv[i + 1];
const JEU = path.resolve(A.jeu || path.join(__dirname, '..', '..', 'VERSION PRINCIPALE'));
const P_HTTP = +(A.http || 9921), P_CDP = +(A.cdp || 9922);
const PROF = A.profil && A.profil !== '1' ? path.resolve(A.profil) : A.froid ? fs.mkdtempSync(path.join(os.tmpdir(), 'banc-demarrage-froid-')) : path.join(os.tmpdir(), 'banc-demarrage-profil'); /* --profil <dossier> : CE profil Chrome, gardé d'un passage à l'autre (voir --iphone) */
const W = 390, H = 844, CPU = +(A.cpu || 1), MENU_S = +(A.menu || 10);
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1';
const SAVE = { v: 2, sfx: false, mus: false, vox: false, tuto: 1, permis: 1, bank: 48500, aura: 1200, auraMax: 3000, owned: [0, 1, 2, 3], ex: { runs: 12 }, plq: { m: 'fr', x: 'CC-161-RZ', ok: 1 } };
/* la sonde du lancement : posée AVANT la 1re ligne du jeu */
const SONDE = `(function(){
  var B=window.__BD={notes:[],lt:[],trous:[],rev:0,img:0};var now=function(){return performance.now();};
  try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){B.lt.push([Math.round(e.startTime),Math.round(e.duration)]);});}).observe({entryTypes:['longtask']});}catch(e){}
  var raf=window.requestAnimationFrame.bind(window),p=0;(function c(t){B.img++;if(p&&t-p>50)B.trous.push([Math.round(p),Math.round(t-p)]);p=t;raf(c);})();
  document.addEventListener('cc:revele',function(){if(!B.rev)B.rev=Math.round(now());});
  var f=null;Object.defineProperty(window,'__ccNote',{configurable:true,get:function(){return f;},set:function(v){f=function(g,m,x){try{B.notes.push([Math.round(now()),g,String(m).slice(0,600)]);}catch(e){}return v.apply(this,arguments);};}});
})();`;

/* (lot 0) LES PHASES (serpent → film → boule → menu, i/s et pire trou de chacune, la boule touchée seule) : puce-iphone.cjs, partagé avec le banc du Survivant */
const PHASES = require('./puce-iphone.cjs').phases({});
/* --lien <ms> : LE TÉLÉPHONE À FROID simulé — chaque programme WebGL met <ms> à se lier, l'un après l'autre (file de la puce) ; COMPLETION_STATUS_KHR dit « pas encore » sans attendre, toute autre question sur un programme pas lié ATTEND (fil bloqué), comme sur un iPhone dont Metal n'a rien en cache */
const HZ = A.hz !== undefined ? +A.hz : (A.iphone ? 60 : 0), HZ_JS = require('./puce-iphone.cjs').cadence(HZ); /* (lot A) --hz 60 (le défaut avec --iphone 1) : requestAnimationFrame à 60 Hz quel que soit l'écran du PC ; --hz 0 : la cadence de l'écran */
const IPHONE = !!A.iphone, DUREE = +(A.duree || 170), PC_REF = require('./puce-iphone.cjs').refPC(); /* (lot A) la vitesse du PC au moment du passage */
const LIEN = IPHONE ? 0 : +(A.lien || 0);
const PUCE = IPHONE ? require('./puce-iphone.cjs')(require('./puce-iphone.cjs').options(A)) : '';
const FROID = LIEN ? `(function(){var D=${LIEN},fin=0,F=new WeakMap(),S=window.__LF={n:0,bloc:0,blocMs:0,pire:0,blocs:[]};
  [window.WebGL2RenderingContext,window.WebGLRenderingContext].forEach(function(C){if(!C)return;var P=C.prototype,l0=P.linkProgram,g0=P.getProgramParameter;
    P.linkProgram=function(p){var r=l0.apply(this,arguments);var n=performance.now();fin=Math.max(n,fin)+D;F.set(p,fin);S.n++;return r;};
    var att=function(p,quoi){var f=F.get(p);if(!f)return;var n=performance.now();if(n<f){while(performance.now()<f){}var d=performance.now()-n;S.bloc++;S.blocMs+=d;if(d>S.pire)S.pire=d;if(S.blocs.length<40){var st='';try{Error.stackTraceLimit=60;st=new Error().stack.split('\\n').slice(6,60).map(function(l){var m=/at (\\S+) .*?:(\\d+):\\d+\\)?$/.exec(l.trim());return m?m[1]+':'+m[2]:l.trim().slice(0,60);}).join(' < ');}catch(e){}S.blocs.push([Math.round(n),Math.round(d),quoi,st]);}}};
    P.getProgramParameter=function(p,k){if(k===0x91B1){var f=F.get(p);if(f&&performance.now()<f)return false;return g0.apply(this,arguments);}att(p,'getProgramParameter');return g0.apply(this,arguments);};
    ['getProgramInfoLog','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation','useProgram','getActiveUniformBlockName','getUniformBlockIndex'].forEach(function(m){var o=P[m];if(!o)return;P[m]=function(p){if(p)att(p,m);return o.apply(this,arguments);};});});})();` : '';

/* --pipe <ms> (2026-12-13, opti-demarrage-froid) : L'ÉTAT DE PIPELINE simulé — sur un iPhone dont Metal n'a rien en cache, le PREMIER DESSIN de chaque programme fabrique le vrai programme de la puce
   (10 à 50 ms, voir « LA CHAUFFE DE LA PUCE », interface/vignette-moteur.js) : ici le 1er appel de dessin de chaque programme bloque <ms>. window.__PF : n, ms, et par image longue combien de premiers dessins.
   --gl 1 : dans chaque image de plus de 80 ms, les appels WebGL les plus longs (nom, ms, nombre) — window.__GLF. */
const PIPE = +(A.pipe || 0), GLF = !!A.gl;
/* --profil 1 : le profil du processeur, du départ du film à l'ouverture du menu ; rend, pour les 3 plus longs trous du film, les fonctions qui y ont coûté le plus (temps propre) — sortie.profil */
const CPUP = /^([\d.]+):([\d.]+)$/.exec(A.cpuprofil || ''); let cpupEtat = 0, CPUP_R = null;
const PROFIL = A.profil === '1' && !CPUP; let PROF_T0 = 0, PROF_ON = false; /* (2026-12-15, lot A) ⚠ `--profil <dossier>` (le profil Chrome gardé) allumait AUSSI ce profil du processeur pendant tout le film (`!!A.profil`) : toutes les mesures du 14/12 ont été faites avec lui. Désormais `--profil 1` seulement. */
/* (2026-12-15, retour-iphone-fable, lots A et B) --cpuprofil "a:b" : LE PROFIL DU PROCESSEUR d'une fenêtre du lancement. Les instants des échantillons sont ramenés à l'horloge de la page
   (performance.now) par Performance.getMetrics (NavigationStart, même horloge que le profil). Rend les fonctions les plus chères de la fenêtre, et pour chaque image de plus de 250 ms
   (les trous entre deux images, __BD.trous) celles qui y ont coûté le plus : temps PROPRE, et temps TOTAL (la fonction et tout ce qu'elle appelle). */
async function cpuFin(c) {
  const P = (await c.send('Profiler.stop', {}, 240000)).profile; let nav = 0;
  try { const M = (await c.send('Performance.getMetrics')).metrics; nav = (M.find(x => x.name === 'NavigationStart') || {}).value || 0; } catch (e) {}
  const N = new Map(), PAR = new Map(); for (const n of P.nodes) { N.set(n.id, n); for (const k of n.children || []) PAR.set(k, n.id); }
  const nom = n => { const cf = n.callFrame; return (cf.functionName || '(anonyme)') + (cf.lineNumber >= 0 ? ':' + (cf.lineNumber + 1) : ''); };
  const T = []; let t = P.startTime; for (let i = 0; i < P.samples.length; i++) { t += P.timeDeltas[i]; T.push(t / 1000 - nav * 1000); }
  const fen = (a, b, k9) => { const S = {}, I = {}; let tot = 0;
    for (let i = 0; i < T.length; i++) { if (T[i] < a || T[i] > b) continue; const d = (P.timeDeltas[i + 1] || 1000) / 1000; let n = N.get(P.samples[i]); const k0 = nom(n); if (/^\(idle\)/.test(k0)) continue;
      tot += d; S[k0] = (S[k0] || 0) + d; const vus = new Set(); while (n) { const k = nom(n); if (!vus.has(k) && !/^\(root\)/.test(k)) { vus.add(k); I[k] = (I[k] || 0) + d; } n = N.get(PAR.get(n.id)); } }
    const haut = O => Object.keys(O).sort((x, y) => O[y] - O[x]).slice(0, k9).map(k => Math.round(O[k]) + ' ms · ' + k);
    return { de_s: +(a / 1000).toFixed(2), a_s: +(b / 1000).toFixed(2), calcul_ms: Math.round(tot), propre: haut(S), total: haut(I) }; };
  const a0 = T.length ? T[0] : 0, b0 = T.length ? T[T.length - 1] : 0; let trous = [];
  try { trous = await c.ev('__BD.trous.filter(function(x){return x[1]>250&&x[0]+x[1]>' + Math.round(a0) + '&&x[0]<' + Math.round(b0) + ';}).sort(function(a,b){return b[1]-a[1];}).slice(0,20)', 20000) || []; } catch (e) {}
  return { echantillons: T.length, fenetre: fen(a0, b0, 40), trous: trous.map(x => Object.assign({ trou_ms: x[1] }, fen(x[0], x[0] + x[1], 14))) };
}
const PIPE_JS = PIPE ? `(function(){var D=${PIPE},V=new WeakSet(),S=window.__PF={n:0,ms:0,img:0,L:[]},cur=new WeakMap();
  var raf=window.requestAnimationFrame.bind(window);(function c(t){if(S.img>=3&&S.L.length<60)S.L.push([Math.round(performance.now()),S.img]);S.img=0;raf(c);})();
  [window.WebGL2RenderingContext,window.WebGLRenderingContext].forEach(function(C){if(!C)return;var P=C.prototype,u0=P.useProgram;
    P.useProgram=function(p){cur.set(this,p);return u0.apply(this,arguments);};
    ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','drawRangeElements'].forEach(function(m){var o=P[m];if(!o)return;P[m]=function(){var p=cur.get(this);if(p&&!V.has(p)){V.add(p);var f=performance.now()+D;while(performance.now()<f){}S.n++;S.ms+=D;S.img++;}return o.apply(this,arguments);};});});})();` : '';
const GL_JS = GLF ? `(function(){var T={},N={},S=window.__GLF={L:[]};var raf=window.requestAnimationFrame.bind(window),p=0;
  (function c(t){var n=performance.now();if(p&&n-p>80&&S.L.length<80){var K=Object.keys(T).sort(function(a,b){return T[b]-T[a];}).slice(0,5).map(function(k){return k+' '+Math.round(T[k])+' ms ×'+N[k];});var tot=0,nb=0;for(var k in T){tot+=T[k];nb+=N[k];}S.L.push([Math.round(p),Math.round(n-p),Math.round(tot),nb,K.join(' · ')]);}
    p=n;T={};N={};raf(c);})();
  [window.WebGL2RenderingContext,window.WebGLRenderingContext].forEach(function(C){if(!C)return;var P=C.prototype;Object.getOwnPropertyNames(P).forEach(function(m){var d=Object.getOwnPropertyDescriptor(P,m);if(!d||typeof d.value!=='function'||m==='constructor')return;var o=d.value;
    P[m]=function(){var a=performance.now();try{return o.apply(this,arguments);}finally{var e=performance.now()-a;T[m]=(T[m]||0)+e;N[m]=(N[m]||0)+1;}};});});})();` : '';

(async () => {
  for (const p of [P_HTTP, P_CDP]) if (!portLibre(p)) { console.error('port occupé :', p); process.exit(2); }
  fs.mkdirSync(PROF, { recursive: true });
  const srv = await serveur(JEU, P_HTTP);
  const { ch, pg } = await lanceChrome(P_CDP, PROF, W, H);
  const c = new CDP(pg.webSocketDebuggerUrl); await c.ok;
  const erreurs = [];
  c.ws.addEventListener('message', e => { try { const m = JSON.parse(e.data); if (m.method === 'Runtime.exceptionThrown') erreurs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); } catch (x) {} });
  let sortie = {};
  try {
    await c.send('Page.enable'); await c.send('Runtime.enable'); await c.send('Network.enable');
    await c.send('Network.setBypassServiceWorker', { bypass: true }); await c.send('Network.setCacheDisabled', { cacheDisabled: true });
    await c.send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 2, mobile: true, screenWidth: W, screenHeight: H });
    await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await c.send('Emulation.setUserAgentOverride', { userAgent: UA, platform: 'iPhone' });
    await c.send('Emulation.setEmulatedMedia', { features: [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }] });
    if (A.tot) await c.send('Page.addScriptToEvaluateOnNewDocument', { source: '(function(){var n=0,t=setInterval(function(){try{(0,eval)(' + JSON.stringify(A.tot) + ');clearInterval(t);window.__bancTot=n;}catch(e){if(++n>900)clearInterval(t);}},200);})();' });
    await c.send('Page.addScriptToEvaluateOnNewDocument', { source: 'try{localStorage.setItem("cashcarSave",' + JSON.stringify(JSON.stringify(SAVE)) + ');if(!sessionStorage.getItem("bancPhases"))localStorage.removeItem("cashcarErr");}catch(e){}\n' + HZ_JS + '\n' + SONDE + '\n' + (IPHONE ? PHASES + '\n' + PUCE : '') + '\n' + FROID + '\n' + PIPE_JS + '\n' + GL_JS });
    if (CPU > 1) await c.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    if (CPUP) { try { await c.send('Performance.enable'); await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 1000 }); if (+CPUP[1] <= 0) { await c.send('Profiler.start'); cpupEtat = 1; } } catch (e) { cpupEtat = 3; } }
    const url = `http://127.0.0.1:${P_HTTP}/index.html?tel=1&palier=2&colonne=0&garde=1${A.reel ? '' : '&attente=0&chute=0'}&introapres=1` + (A.q ? '&' + A.q : '');
    await c.send('Page.navigate', { url });
    let rev = 0; const T0 = Date.now(), ETATS = [];
    /* chaque seconde : où en est le chargement (ce que la boule attend) ; le film fini, le logo attend un toucher : on touche */
    const ETAT = `(function(){try{var c=dbgChargement(),l=dbgLier(),h=dbgChauffe(),p=dbgPrebati();return Math.round(performance.now()/100)/10+' s · étapes '+(c.fini?'ok':c.reste.length)+' · lier '+l.demarrage+'/'+l.enCours+' · atelier '+(h.atelier?1:0)+' divers '+h.divers+' moteurs '+h.moteurs+'/'+h.sur+' rendu '+(h.rendu?1:0)+' tôles '+h.apres+' · préb '+(p.etat||'-')+' '+p.ms+' ms'+(p.dep?' dep':'')+' · photos '+dbgPhotoFile().file+(window.__introPause?' · PAUSE':'')+(window.dbgFroid&&dbgFroid().on?' · '+JSON.stringify(dbgFroid().depart):'');}catch(e){return 'x '+e.message;}})()`;
    for (let i = 0; i < 400; i++) { await dormir(1000);
      if (CPUP && cpupEtat === 0 && Date.now() - T0 >= +CPUP[1] * 1000) { cpupEtat = 1; try { await c.send('Profiler.start'); } catch (e) { cpupEtat = 3; } }
      else if (CPUP && cpupEtat === 1 && Date.now() - T0 >= +CPUP[2] * 1000) { cpupEtat = 2; try { CPUP_R = await cpuFin(c); } catch (e) { CPUP_R = 'x ' + (e && e.message || e); } }
      try { rev = await c.ev('(window.__BD&&__BD.rev)|0', 8000); if (rev) break; ETATS.push(await c.ev(ETAT, 8000));
        if (PROFIL && !PROF_ON && await c.ev("!!(window.__BD&&__BD.notes.some(function(n){return /prêt en/.test(n[2]);}))", 8000)) { PROF_ON = true; await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', { interval: 1000 }); const a9 = await c.ev('performance.now()'); await c.send('Profiler.start'); PROF_T0 = (a9 + await c.ev('performance.now()')) / 2; }
        if (await c.ev("!!(window.__BD&&__BD.notes.some(function(n){return /prêt en/.test(n[2]);}))&&!!window.__ccIntroAuto&&__ccIntroAuto.lance()&&performance.now()-__BD.notes.filter(function(n){return /prêt en/.test(n[2]);})[0][0]>9000", 8000))
          await c.ev("(function(){var s=document.getElementById('splash');if(!s)return 0;try{s.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));s.dispatchEvent(new PointerEvent('pointerup',{bubbles:true}));s.click();}catch(e){}return 1})()");
      } catch (e) {} if (Date.now() - T0 > DUREE * 1000) break; }
    if (cpupEtat === 1) { cpupEtat = 2; try { CPUP_R = await cpuFin(c); } catch (e) { CPUP_R = 'x ' + (e && e.message || e); } }
    let PROFIL_R = null;
    if (PROF_ON) { try { const P = (await c.send('Profiler.stop', {}, 120000)).profile, N = new Map(); P.nodes.forEach(n => N.set(n.id, n));
        const T = []; let t = P.startTime; for (let i = 0; i < P.samples.length; i++) { t += P.timeDeltas[i]; T.push((t - P.startTime) / 1000 + PROF_T0); }
        const trous = (await c.ev('__BD.trous.filter(function(x){return x[0]>' + Math.round(PROF_T0) + ';}).sort(function(a,b){return b[1]-a[1];}).slice(0,3)', 8000)) || [];
        PROFIL_R = trous.map(tr => { const S = {}; let tot = 0; for (let i = 0; i < T.length; i++) if (T[i] >= tr[0] && T[i] <= tr[0] + tr[1]) { const n = N.get(P.samples[i]), cf = n.callFrame, k = (cf.functionName || '(anonyme)') + ':' + (cf.lineNumber + 1), d = (P.timeDeltas[i + 1] || 1000) / 1000; S[k] = (S[k] || 0) + d; tot += d; }
          return { trou: tr, ms: Math.round(tot), top: Object.keys(S).sort((a, b) => S[b] - S[a]).slice(0, 22).map(k => k + ' ' + Math.round(S[k])) }; });
      } catch (e) { PROFIL_R = String(e && e.message || e); } }
    await dormir(MENU_S * 1000);
    const B = await c.ev(`(function(){var B=__BD,pret=0,n=B.notes;for(var i=0;i<n.length;i++)if(n[i][1]==='chargement'&&/prêt en/.test(n[i][2])){pret=n[i][0];break;}
      var rev=B.rev||1e9,ph=function(t){return t<pret?'avant':t<rev?'film':'menu';},L={avant:[],film:[],menu:[]},TR={avant:[],film:[],menu:[]};
      B.lt.forEach(function(x){if(pret)L[ph(x[0])].push(x);});B.trous.forEach(function(x){if(pret)TR[ph(x[0])].push(x);});
      var som=function(a){var s=0;a.forEach(function(x){s+=x[1];});return s;};
      var r={pret:pret,menu:B.rev,images:B.img,
        longues:{avant:{n:L.avant.length,ms:som(L.avant),pire:Math.max.apply(0,[0].concat(L.avant.map(function(x){return x[1];})))},film:{n:L.film.length,ms:som(L.film),liste:L.film},menu:{n:L.menu.length,ms:som(L.menu),liste:L.menu}},
        trous:{avant:{n:TR.avant.length,pire:Math.max.apply(0,[0].concat(TR.avant.map(function(x){return x[1];}))),liste:TR.avant.filter(function(x){return x[1]>120;})}, /* (retour iPhone, lot G) la liste complète des trous de plus de 120 ms avant le « prêt » : la sonde du jeu ne garde que ses 60 derniers, et n'écrit en note que ses 20 premiers */ film:{n:TR.film.length,liste:TR.film},menu:{n:TR.menu.length,liste:TR.menu}},
        notes:n.filter(function(x){return /chargement|attente|intro|serpent|panne|erreur|gel|paquets|filmtot|guichet|programmes|pilote|profil|lancement|contexte/.test(x[1]);}).map(function(x){return (x[0]/1000).toFixed(1)+' '+x[1]+' | '+x[2];})};
      try{r.chargement=dbgChargement().ms;}catch(e){}try{r.dense=dbgDense();}catch(e){}try{var p9=dbgPrebati();r.preb={carte:p9.carte,ms:p9.ms,cpu:p9.cpu,images:p9.images,pasLongs:p9.pasLongs,prisAuDepart:p9.prisAuDepart};}catch(e){}try{r.lier=dbgLier();delete r.lier.attendus;}catch(e){}try{r.chauffe=dbgChauffe();}catch(e){}try{r.photos=dbgPhotoFile();}catch(e){}
      try{r.cartes=[].slice.call(document.querySelectorAll('img')).filter(function(i){return /^blob:|^data:/.test(i.src)&&i.getBoundingClientRect().width>0;}).length;}catch(e){}
      return r;})()`, 30000);
    sortie = B; sortie.etats = ETATS; if (PROFIL_R) sortie.profil = PROFIL_R; if (CPUP_R) sortie.cpuprofil = CPUP_R;
    /* --suite 1 : après le menu, ouvrir le GARAGE (la bande et ses photos), puis une COURSE (dbgJouer) */
    if (A.suite) { const S = {};
      await c.ev("(function(){var b=document.querySelector('#mDuo .mvGar')||document.querySelector('[data-m=garage]');if(b)b.click();return !!b;})()");
      await dormir(7000);
      S.garage = await c.ev("(function(){var st=document.getElementById('gStrip');if(!st)return 'pas de bande';var T=[].slice.call(st.querySelectorAll('.gT')),vu=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;};var V=T.filter(vu);return {cartes:T.length,enVue:V.length,photosEnVue:V.filter(function(e){return !!e.querySelector('img');}).length,photosHorsVue:T.filter(function(e){return !vu(e)&&!!e.querySelector('img');}).length,file:dbgPhotoFile().file,garageOn:!!document.querySelector('#garage')};})()");
      if (A.photo) { const sh = await c.send('Page.captureScreenshot', { format: 'png' }, 30000); fs.writeFileSync(A.photo.replace(/\.png$/, '-garage.png'), Buffer.from(sh.data, 'base64')); }
      /* l'INVENTAIRE : la bande en grand — ses photos arrivent-elles, en vue, une à une ? (relevé toutes les secondes) */
      await c.ev("(function(){var L=[].slice.call(document.querySelectorAll('#garage button,#garage [role=button]')).filter(function(e){return /INVENTAIRE/.test(e.textContent)&&e.getBoundingClientRect().width>0;});if(L[0])L[0].click();return L.length;})()");
      await dormir(1500); await c.ev("(function(){var b=[].slice.call(document.querySelectorAll('[data-tab=voiture],[data-cat=voiture]')).filter(function(e){return e.getBoundingClientRect().width>0;})[0];if(b)b.click();return !!b;})()");
      const lt9 = await c.ev('__BD.lt.length'); S.inventaire = [];
      for (let i = 0; i < +(A.inventaire || 8); i++) { await dormir(1000); S.inventaire.push(await c.ev("(function(){var T=[].slice.call(document.querySelectorAll('#gStrip .gT')),vu=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;};var V=T.filter(vu);return V.filter(function(e){return !!e.querySelector('img');}).length+'/'+V.length+' en vue'+(window.dbgGuichet?' (guichet '+dbgGuichet().file+'+'+dbgGuichet().vol+')':'');})()")); } /* --inventaire N : N secondes d'observation (8 par défaut) */
      S.longuesInventaire = await c.ev('__BD.lt.slice(' + lt9 + ')');
      if (A.photo) { const sh = await c.send('Page.captureScreenshot', { format: 'png' }, 30000); fs.writeFileSync(A.photo.replace(/\.png$/, '-inventaire.png'), Buffer.from(sh.data, 'base64')); }
      /* (lot 8) LA BOUTIQUE : le bouton du bas du garage, 4 s, puis ce qu'on y voit */
      try { const ltB = await c.ev('__BD.lt.length'); const clic = await c.ev("(function(){var b=document.getElementById('gShopBas');if(b)b.click();return !!b;})()"); S.boutiqueSuivi = []; for (let i = 0; i < +(A.boutique || 10); i++) { await dormir(1000); S.boutiqueSuivi.push(await c.ev("(function(){var K=[].slice.call(document.querySelectorAll('.bqK')),vu=function(e){var r=e.getBoundingClientRect();return r.width>0&&r.right>0&&r.left<innerWidth&&r.bottom>0&&r.top<innerHeight;},V=K.filter(vu);return V.filter(function(e){return !!e.querySelector('.vtI:not(.vtV)');}).length+'/'+V.length+' vitrines en vue'+(window.dbgGuichet?' (guichet '+dbgGuichet().file+'+'+dbgGuichet().vol+', forcées '+dbgGuichet().forcees+')':'');})()")); } /* --boutique N : N secondes d'observation (10 par défaut) : les photos de vitrine des cartes en vue */
        S.boutique = await c.ev("(function(){var e=document.getElementById('garShop'),r=e?e.getBoundingClientRect():null;return {panneau:!!r&&r.width>0&&r.height>0,images:e?e.querySelectorAll('img').length:0,guichet:window.dbgGuichet?dbgGuichet().file+'+'+dbgGuichet().vol:null};})()"); S.boutique.clic = clic; S.boutique.longues = await c.ev('__BD.lt.slice(' + ltB + ')'); } catch (e) { S.boutique = 'ERREUR ' + (e && e.message || e); }
      const lt0 = await c.ev('__BD.lt.length');
      for (let i = 0; i < 60; i++) { if (i % 10 === 0) { try { await c.ev('dbgJouer()'); } catch (e) {} } await dormir(1000); try { if (await c.ev("(function(){var s=dbgState();return !!(s.started&&s.running&&!s.gameOver)})()")) { S.course = 'en course après ' + (i + 1) + ' s'; break; } } catch (e) {} }
      await dormir(5000);
      S.courseEtat = await c.ev("(function(){var s=dbgState();return {started:s.started,running:s.running,gameOver:s.gameOver,kmh:Math.round(s.speedKmh||s.kmh||0)};})()").catch(e => String(e));
      S.longuesCourse = await c.ev('__BD.lt.slice(' + lt0 + ')');
      S.pannes = await c.ev("(function(){try{return JSON.parse(localStorage.getItem('cashcarErr')||'[]').filter(function(x){return /panne|erreur|promesse|boucle/.test(x.g);}).map(function(x){return x.g+' '+x.m;}).slice(-8);}catch(e){return String(e);}})()");
      sortie.suite = S; }
    if (A.photo) { const sh = await c.send('Page.captureScreenshot', { format: 'png' }, 30000); fs.writeFileSync(A.photo, Buffer.from(sh.data, 'base64')); }
    if (A.eval) { try { sortie.eval = await c.ev(fs.existsSync(A.eval) ? fs.readFileSync(A.eval, 'utf8') : A.eval, 60000); } catch (e) { sortie.eval = 'ERREUR ' + (e && e.message || e); } } /* --eval <expression ou fichier .js> : évaluée dans la page à la fin (après le menu, ou après --suite), rendue dans sortie.eval */
  } catch (e) { sortie.echec = String(e && e.message || e); }
  try { if (LIEN) sortie.lien = await c.ev('JSON.parse(JSON.stringify(window.__LF))'); } catch (e) {}
  if (IPHONE) { try { const I = await c.ev('JSON.parse(JSON.stringify(window.__PI))', 30000), P = await c.ev('JSON.parse(JSON.stringify(window.__BP))', 30000), pertes = await c.ev("+sessionStorage.getItem('bancPertes')||0");
      let AV = []; try { AV = JSON.parse(await c.ev("sessionStorage.getItem('bancPuces')||'[]'")); } catch (e) {}
      sortie.iphone = I; sortie.phases = P; sortie.pagesPerdues = AV; /* les pages d'avant une coupure : leurs blocages */
      sortie.resume = require('./puce-iphone.cjs').resume(I, P, AV, pertes);
      try { sortie.serpent = await c.ev('window.dbgSerpent?JSON.parse(JSON.stringify(dbgSerpent())):null', 30000); } catch (e) {} sortie.resume.vrai = require('./puce-iphone.cjs').vrai(sortie.notes, sortie.serpent); sortie.resume.cpu = CPU; /* (lot A) les chiffres que le vrai iPhone note lui-même */
      if (I.tex) { const a = x => Math.round(x * 100) / 100; sortie.resume.textures = { envois: I.tex.n, megapixels: a(I.tex.mpx), parPhase: I.tex.phase }; sortie.resume.toiles2D = { put: I.d2.put, putMpx: a(I.d2.putMpx), putMs: Math.round(I.d2.putMs), get: I.d2.get, getMpx: a(I.d2.getMpx), getMs: Math.round(I.d2.getMs), parPhase: I.d2.phase }; } /* (lot 5) les envois de textures et les toiles 2D : comptés (le PC ne les chronomètre pas comme l'iPhone) */
      try { sortie.resume.contextesRefuses = await c.ev("+sessionStorage.getItem('bancRefus')||0"); sortie.resume.ctx = await c.ev("(function(){try{return {perdu:+sessionStorage.ccCtxPerdu||0,essais:+sessionStorage.ccRendEssai||0,relance:window.dbgCtx?dbgCtx():null,cale:!!document.getElementById('ccCrash')||/a calé|stalled/i.test(document.body.innerText.slice(0,4000)),notes:JSON.parse(localStorage.getItem('cashcarErr')||'[]').filter(function(x){return x.g==='contexte';}).map(function(x){return x.m;}).slice(-12)};}catch(e){return String(e);}})()"); } catch (e) {} /* (lot 2) après une coupure : contextes refusés, compteurs du jeu, l'écran « a calé » */
    } catch (e) { sortie.iphoneEchec = String(e && e.message || e); } }
  try { sortie.lier = await c.ev('window.dbgLier?JSON.parse(JSON.stringify(dbgLier().passesCourse||null)):null'); } catch (e) {} /* (lot 8) les images tenues ou forcées en course pendant qu'une passe se lie */
  try { sortie.guichet = await c.ev('window.dbgGuichet?JSON.parse(JSON.stringify(dbgGuichet())):null'); } catch (e) {}
  try { sortie.introErr = await c.ev('window.__introErr||null'); } catch (e) {} try { sortie.lancement = await c.ev('window.dbgLancement?JSON.parse(JSON.stringify(dbgLancement())):null', 8000); } catch (e) {} /* (lot E) le résumé du dernier lancement, tel que l'iPhone l'écrit (localStorage.cashcarLancement) */ /* (retour-iphone-fable, lot B) une image du film qui a planté (le film s'ouvre alors sur le menu, sans erreur en console) */ /* (lot 1) l'état du guichet de la puce, s'il existe dans cette version */
  try { if (PIPE) sortie.pipe = await c.ev('JSON.parse(JSON.stringify(window.__PF))'); } catch (e) {} try { if (GLF) sortie.gl = await c.ev('JSON.parse(JSON.stringify(window.__GLF))'); } catch (e) {} try { sortie.froid9 = await c.ev('JSON.parse(JSON.stringify(dbgFroid()))'); } catch (e) {} sortie.erreurs = erreurs; sortie.hz = HZ; if (sortie.resume) sortie.resume.hz = HZ; sortie.cpu = CPU; sortie.pcRef_ms = PC_REF; if (sortie.resume) sortie.resume.pcRef_ms = PC_REF; sortie.froid = !!A.froid; sortie.q = A.q || '';
  console.log(JSON.stringify(sortie, null, 1));
  c.close(); tueChrome(ch); srv.close();
  if (A.froid) try { fs.rmSync(PROF, { recursive: true, force: true }); } catch (e) {}
  process.exit(0);
})().catch(e => { console.error(e); process.exit(1); });
