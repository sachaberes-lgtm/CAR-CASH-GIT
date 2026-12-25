// ============================================================================
// LE MÊME ⚙ POUR LE DESKTOP (2026-09-05) — « enlève la mini app, déplace tous les boutons du
// gameplay, par un petit logo réglages qui inclue tous les boutons qu'on vient de supprimer ».
// `#tGear`/`#tPanel` existaient déjà, tout FAITS, pour le mobile (bloc `if(IS_MOBILE…)` juste
// au-dessus) — mais leur câblage vit ENTIÈREMENT à l'intérieur de ce bloc, en `touchstart`, et ce
// bloc ne tourne JAMAIS sur un vrai desktop. Reprendre ce bloc tel quel l'aurait aussi fait tourner
// `bindHold`/le joystick tactile/le verrou d'écran — tout un jeu de contrôles tactiles qui n'a rien
// à faire sur un poste à clavier. Ce second bloc, MIROIR mais MINIMAL et gaté à l'INVERSE
// (`!IS_MOBILE`, hors `?touch=1`), ne reprend que ce qui sert aux DEUX : ouvrir/fermer le panneau,
// synchroniser ses libellés, et faire apparaître ⚙ pendant la course (`body.play`, déjà mis à jour
// par le MÊME tick que le mobile utilise, voir plus haut). ⚠ Zéro risque de double-câblage : les
// deux blocs s'excluent mutuellement sur la même condition inversée, jamais les deux à la fois.
if(!(IS_MOBILE||/[?&]touch=1/.test(location.search))){
  const dGear=$('tGear'),dPan=$('tPanel');
  const dClic=function(el){ if(el)el.click(); }; // même remarque que côté mobile : les interrupteurs restent la SEULE vérité
  function dPanSync(){ if(!dPan)return;
    const run=(started&&!gameOver),el=dPan.querySelectorAll('.tp,.tpH');
    for(let i=0;i<el.length;i++){ const e=el[i],a=e.getAttribute('data-a'),g=e.getAttribute('data-g');
      if(g)e.style.display=((g==='run')===run)?'':'none';
      if(a==='close')e.innerHTML=run?tpLbl('lecture','REPRENDRE'):tpLbl('croix','FERMER');
      else if(a==='snd')e.innerHTML=tpLbl(SND.sfx?'son':'muet','SON',SND.sfx?'ON':'OFF',SND.sfx);
      else if(a==='mus')e.innerHTML=tpLbl('musique','MUSIQUE',SND.music?'ON':'OFF',SND.music);
      else if(a==='q'){e.innerHTML=tpLbl('eclair','IMAGE',qLbl(),true);}
      else if(a==='volh'||a==='figg')e.style.display='none'; /* (2026-10-15 : FIGURES aussi — une touche ne glisse pas) (R7-5) au clavier ce réglage ne change rien (volSens ne touche que le pouce) : pas de ligne qui ment */
      else if(a==='surv')e.innerHTML=tpLbl('drapeau','SURVIVANT',SURV.armed?'ON':'OFF',SURV.armed); }
    const hd=dPan.querySelector('.tpH'); if(hd)hd.textContent=run?'PAUSE':'CASH CAR'; }
  function dPanOpen(o){ if(!dPan)return;
    if(o)feuilleOuvre(dPan,'open');else feuilleFerme(dPan,'open');
    if(o){ dPanSync(); if(started&&!gameOver&&!paused)togglePause(); }
    else if(started&&!gameOver&&paused)togglePause(); }
  if(dGear)dGear.addEventListener('click',function(e){ e.stopPropagation(); if(started&&!gameOver&&mode==='boom'){boomSkip();return;} /* (audit p12) comme gearOpenHandler côté mobile : pendant l'explosion, le ⏸ avance à l'écran de fin au lieu d'ouvrir une feuille sur un jeu qui ne se met plus en pause */ if(MULTI.pauseRefusee())return; /* (13/12, session DEBUG MULTI) comme le ⏸ du téléphone : en course SURVIVANT pas de vraie pause (la voiture figée finissait « inactif » ou au couperet), ABANDONNER ? à la place */ dPanOpen(true); });
  if(dPan)dPan.addEventListener('click',function(e){
    e.stopPropagation();
    const el=e.target&&e.target.closest?e.target.closest('.tp'):null;
    if(!el){dPanOpen(false);return;}
    const a=el.getAttribute('data-a');
    if(a==='close')dPanOpen(false);
    else if(a==='snd'){dClic(sndBtnEl);dPanSync();}
    else if(a==='mus'){dClic(musBtnEl);dPanSync();}
    else if(a==='q'){ SAVE.d.q=qSuivant(SAVE.d.q); SAVE.d.qChoisi=1; SAVE.flush(); applyQ9(SAVE.d.q==='fast'); dPanSync(); }
    else if(a==='surv'){ dClic(survBtnEl); dPanSync(); }
    else if(a==='resp'){ dPanOpen(false); if(started&&!gameOver&&mode==='drive')respawn(); }
    else if(a==='reset'){ dPanOpen(false); if(started){ if(!gameOver&&mode==='boom')endGame(); else { try{if(window.POUCE_JEU&&POUCE_JEU.joue())POUCE_JEU.fin(true);}catch(e){} resetGame(); } } } /* (2026-11-07, chasse SON2-N03) comme le mobile : le morceau abandonné s'éteint avant la partie neuve */ /* (2026-10-24) comme le mobile (12/10) : la caisse EXPLOSE déjà, la partie est finie — RECOMMENCER la solde (virement, aura, record, écran de fin) au lieu de la jeter */
    else if(a==='quit'){ dPanOpen(false); if(started&&!gameOver){ if(TUTO.on)tutoQuitte(); /* (2026-09-28) pas tutoFin(true) : QUITTER n'est pas PASSER */ const sb=SANDBOX;SANDBOX=false;endGame();SANDBOX=sb; } } // QUITTER pendant l'auto-école : on sort vraiment (sinon « RATÉ ! » et la caisse replacée)
  });
  // ⚠ NOM DÉDIÉ (`applyQ9`, pas `applyQ`) : `applyQ` est déclarée `const` À L'INTÉRIEUR du bloc
  // mobile — hors de portée ici (portée de bloc). Se rebrancher sur le MÊME état (`DPR_CAP`/
  // `curDPR`/`applyDPR`), pas une copie qui diverge.
  function applyQ9(fast){ DPR_CAP=dprPlafond(fast); qlReprise(); } // (2026-10-14, passe perf mobile) même plafond par palier (l'ordi = palier 2 : inchangé ; ?palier=0 au banc le suit) // mêmes crans que le téléphone (2026-09-24) : RAPIDE ne descend plus sous la résolution d'origine du desktop
  // ⚙/⏸ + le déclencheur `body.play` : le MÊME tick que le mobile (140 ms, zéro écriture DOM si
  // rien n'a changé) — mais SANS le gel « téléphone couché » ni `mGo()`, qui n'ont aucun sens ici.
  function dSyncJeu(){
    const play=(started&&!gameOver);
    if(play!==TCTL.play){ TCTL.play=play; document.body.classList.toggle('play',play);
      if(dGear)dGear.innerHTML=pxi(play?'pause':'reglages'); }
  }
  document.addEventListener('cc:jeu',dSyncJeu);
  setInterval(dSyncJeu,140);
}
/* ⚠ PAS DE SERVICE WORKER EN `file://` : il ne PEUT PAS s'y enregistrer, et la tentative laisse une
   erreur rouge en console (« unknown error when fetching the script ») chez quiconque ouvre le jeu
   par double-clic — inquiétant pour rien. On ne l'installe donc que là où il fonctionne, en http(s). */
// ⚠ `updateViaCache:'none'` (2026-09-05) : sans lui, sw.js LUI-MÊME peut être servi depuis le cache
// HTTP du navigateur, donc une mise à jour du service worker (nouveau CACHE, nouveau no-store — voir
// sw.js) pouvait mettre jusqu'à 24 h à être détectée. En développement actif, on veut TOUJOURS le
// sw.js le plus frais pour vérifier qu'il pointe vers le bon numéro de cache.
// PWA : enregistrement du service worker (offline + installable), en http(s) uniquement et HORS Capacitor.
// Sous Capacitor (app native iOS), window.Capacitor est défini et le protocole est capacitor:// — un
// service worker n'y a pas sa place : on ne l'installe pas.
if('serviceWorker'in navigator&&!window.Capacitor&&(location.protocol==='http:'||location.protocol==='https:')){ addEventListener('load',function(){ navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(function(){}); });
  var garde9=function(){try{var c=navigator.serviceWorker.controller;if(c)c.postMessage({cc:'garde',u:performance.getEntriesByType('resource').filter(function(e){return e.initiatorType!=='audio'&&e.initiatorType!=='video';}).map(function(e){return e.name;})});}catch(_){}};
  navigator.serviceWorker.addEventListener('controllerchange',function(){setTimeout(garde9,15000);});addEventListener('load',function(){setTimeout(garde9,20000);}); /* (2026-12-09, passe debug Vercel) le cache neuf réamorcé avec ce que la page a chargé (voir sw.js, « message »), 15 s après un changement de service worker ET 20 s après le chargement (une mise à jour activée avant que la page écoute ne donne pas de controllerchange ; le service worker saute ce qu'il a déjà) : le jeu redémarre hors ligne après une mise à jour */ }
/* LA MISE À JOUR TOUTE SEULE (2026-10-01, Léo : « trouve un moyen pour qu'on joue au même jeu, juste — fais-moi ça en un coup »).
   Deux joueurs pouvaient voir deux jeux : une appli posée sur l'écran d'accueil de l'iPhone REPREND la page gardée en mémoire (aucun
   rechargement pendant des jours), un onglet resté ouvert garde l'ancienne. Le jeu connaît son commit (CC_BUILD, gravé par
   vercel-build.sh) ; au lancement, à chaque retour au premier plan et toutes les 5 min il lit `version.json` (le commit publié, jamais
   mis en cache : sw.js le laisse passer, vercel.json le sert en no-store). En retard → il se RECHARGE dès qu'on n'est pas en pleine
   course (menu, garage, écran de mort), sauvegarde écrite d'abord ; sur l'ordi, c'est la page-cadre entière qui se recharge.
   Garde-fou : 2 rechargements au plus par version et par session (si le site sert encore l'ancienne page, on n'insiste pas).
   Copie locale / file:// / appli Capacitor : rien. Le numéro se lit en bas des RÉGLAGES (et sous le jeu sur l'ordi). */
(function(){
  var e=document.getElementById('mvVer');if(e)e.textContent=TR('VERSION')+' '+CC_VER.replace(/^LOCALE/,TR('LOCALE'));
  if(/^__/.test(CC_BUILD)||window.Capacitor||!(location.protocol==='http:'||location.protocol==='https:')||BALADE||SIMU_JEU)return; // (l'atelier des nuages ne se recharge pas en plein réglage — le simulateur non plus)
  var neuf=null,vu=0,touche=Date.now();
  /* (2026-10-05, Léo : « au début, quand CASH CAR explose, une musique part très fort, puis ça relance au niveau ciel ») ⚠ LA MISE À JOUR
     TOMBAIT EN PLEINE INTRO : la 1re lecture de version.json partait 4 s après l'ouverture et « pas en course » comprenait l'intro — un
     toucher à 1-2 s, et la page se rechargeait ~2,5 s plus tard, pile sur l'explosion (reproduit au banc, version périmée simulée), puis
     tout recommençait ; le garde-fou en permettait même DEUX. Désormais : la version se lit DÈS l'ouverture (l'écran titre attend son
     toucher, rien n'a encore sonné : on recharge aussitôt, un clignement) ; JAMAIS pendant l'intro ; et au menu, au garage, à l'écran de
     mort, seulement après 45 s sans toucher (ou au retour d'arrière-plan) — plus de musique coupée sous le doigt. */
  ['pointerdown','keydown'].forEach(function(ev){addEventListener(ev,function(){touche=Date.now();},{passive:true,capture:true});});
  function sur(){
    if(document.hidden||(started&&!gameOver)||(typeof GAR!=='undefined'&&GAR.go))return false;
    var ie=window.__intro;if(ie==='attente')return true;if(ie==='joue')return false; // l'écran titre muet : oui · l'intro qui passe : non
    return Date.now()-touche>45e3;}
  function recharge(){
    if(SAVE.neuf&&window.__intro!=='attente')return; /* (2026-10-24) SANS SAUVEGARDE SUR LE SITE (SAVE.neuf), recharger = repartir d'un compte VIDE : seulement à l'écran titre, jamais derrière le dos d'un joueur qui a commencé (la nouvelle version l'attend à sa prochaine ouverture) */
    try{var t=JSON.parse(sessionStorage.getItem('ccMaj')||'{}'),n=t.v===neuf?t.n|0:0;if(n>=2)return;sessionStorage.setItem('ccMaj',JSON.stringify({v:neuf,n:n+1}));}catch(_){return;}
    try{SAVE.flush();}catch(_){}
    try{window.top.location.reload();}catch(_){location.reload();}
  }
  function verifie(){vu=Date.now();
    fetch('version.json?t='+vu,{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){
      if(j&&typeof j.v==='string'&&j.v&&j.v!==CC_BUILD){neuf=j.v;if(sur())recharge();}}).catch(function(){});}
  setTimeout(verifie,250);
  setInterval(function(){if(neuf){if(sur())recharge();}else if(!document.hidden&&Date.now()-vu>3e5)verifie();},1e4);
  document.addEventListener('visibilitychange',function(){if(document.hidden)return;if(neuf){touche=0;if(sur())recharge();}else if(Date.now()-vu>15e3){touche=0;verifie();}}); // le retour d'arrière-plan vaut un lancement neuf
})();
/* ============ fin ajout MOBILE / PWA ============ */
/* ============ LE BANC DU TÉLÉPHONE (?banc=1) — (2026-09-27, passe perf iPhone, tour 2) ============
   Sacha : « on repasse en mode pixel assez vite après avoir lancé ». Le banc du PC imite un iPhone mais la puce d'Apple (GPU à tuiles,
   Metal derrière Safari) ne réagit pas comme une carte de bureau : on ne peut plus deviner, il faut MESURER SUR LE TÉLÉPHONE. Ce module,
   éteint par défaut (charte : rien de développement à l'écran), lance une partie tout seul, fige l'image (la simulation s'arrête, le rendu
   continue) au sol puis en vol, aux NUAGES puis en VILLE, et chronomètre chaque image SYNCHRONISÉE : après le rendu, un `readPixels` d'un
   seul pixel oblige le processeur à attendre que la puce ait fini — le temps mesuré est alors le vrai coût de l'image (processeur + puce),
   sans la grille de 16,7 ms de l'écran qui arrondit tout. Puis il éteint les postes UN PAR UN (résolution, post, bloom, passe d'ombre,
   ciel, nuages, piste, caisse, transparents, ville, ombres reçues) : l'écart au témoin = ce que coûte ce poste SUR CE TÉLÉPHONE.
   Résultat : un tableau à capturer (et un bouton COPIER). Rien n'est sauvegardé, aucun son (pas de geste : le contexte audio dort). */
let BANC_FIGE=false,BANC_CB=null,BANC_T0=0;const BANC_ON=/[?&]banc=1/.test(location.search);
/* ===== LA RADIO EN PAUSE (2026-11-13, ios-ultime, session de fond) ===== La radio du banc (`?banc=1`, plus bas) demande 6 minutes sans toucher au téléphone : Sacha préfère jouer.
   Celle-ci se fait toute seule pendant qu'il joue, dans un build de mesure (`perfrec`, BV.on) sur vrai téléphone : à chaque PAUSE (1,2 s après l'ouverture de la feuille) et à chaque
   ÉCRAN DE MORT (4,5 s après son arrivée) — deux moments où la scène est figée derrière un écran et où personne ne conduit — la MÊME image est rendue quelques fois de suite, HORS de
   l'écran (`composer.renderToScreen=false` : la toile n'est jamais touchée, rien ne clignote), chaque rendu chronométré jusqu'à ce que la puce ait fini (un `readPixels` d'un pixel) :
   · témoin : l'image entière ;   · sans pixels : un ciseau d'UN pixel (tous les appels, tous les sommets, presque aucun pixel ombré) ;
   · appels seuls : le même ciseau ET chaque dessin réduit à un triangle, une instance ;   · témoin de nouveau (la dérive).
   Quatre étapes, une par image dessinée (4 rendus chacune : 40 à 130 ms), puis UNE ligne dans la boîte noire, genre « radio » :
   « pause · ville · th 1 · DPR 1.25 QL 3 · témoin 9.8/10.1 ms · sans pixels 7.2 · appels seuls 4.1 · 131 appels 512k tri ». Lue par `lire-banc.sh`, comme le reste.
   Une fois par pause, une fois par mort. Rien hors d'un build de mesure ; `?sans=radiopause` l'éteint. `dbgRadioPause()` : l'état et la dernière ligne (au banc : dbgRadioPause(1) l'allume). */
const RADP={ok:false,cle:'',t:0,et:0,fait:false,R:null,n:0,der:'',px:new Uint8Array(4)};
try{RADP.ok=BV.on&&TEL_NATIF&&!/[?&]sans=[^&]*radiopause/.test(location.search);}catch(e){}
function radCiseau(g){const b=g.getParameter(g.SCISSOR_BOX);g.enable(g.SCISSOR_TEST);g.scissor(0,0,1,1);g.scissor=function(){}; /* three croit le test éteint et rappelle gl.scissor à chaque changement de cible : neutralisé le temps de la mesure */
  return function(){delete g.scissor;g.disable(g.SCISSOR_TEST);g.scissor(b[0],b[1],b[2],b[3]);};}
function radUnTri(g){const G=Object.getPrototypeOf(g);
  g.drawElements=function(m,c,t,o){G.drawElements.call(g,m,Math.min(c,3),t,o);};g.drawArrays=function(m,f,c){G.drawArrays.call(g,m,f,Math.min(c,3));};
  if(G.drawElementsInstanced){g.drawElementsInstanced=function(m,c,t,o,n){G.drawElementsInstanced.call(g,m,Math.min(c,3),t,o,Math.min(n,1));};g.drawArraysInstanced=function(m,f,c,n){G.drawArraysInstanced.call(g,m,f,Math.min(c,3),Math.min(n,1));};}
  return function(){delete g.drawElements;delete g.drawArrays;delete g.drawElementsInstanced;delete g.drawArraysInstanced;};}
function radpPas(now){
  if(!RADP.ok||!POST_ON||!composer||BANC_ON)return;
  const e=!started?'':(paused&&!gameOver)?'pause':(gameOver&&overlay.style.display!=='none'&&overlay.getAttribute('data-ecran')==='dead')?'mort':'';
  if(e!==RADP.cle){RADP.cle=e;RADP.t=now;RADP.et=0;RADP.fait=false;RADP.R=null;return;}
  if(!e||RADP.fait||now-RADP.t<(e==='pause'?1200:4500))return;
  const g=renderer.getContext(),rs=composer.renderToScreen,inf=renderer.info;let off=null;
  /* (2026-11-13, corrigé après la 1re lecture du téléphone : « témoin 1-4 ms, pareil dans les trois modes ») LIRE LÀ OÙ L'ON A DESSINÉ. Le `readPixels` se faisait sur la TOILE, où ce rendu
     hors écran n'écrit rien : WebKit rendait le pixel sans attendre la puce — on ne chronométrait que l'émission des appels. On lit désormais un pixel de CHACUN des deux tampons du composer
     (le dernier écrit est l'un des deux) : la lecture attend que tout ce qui les a dessinés soit fini. `lect` : 0 = lecture acceptée, sinon le code d'erreur WebGL (alors les chiffres ne valent rien). */
  const lis=function(rt){if(!rt)return;renderer.setRenderTarget(rt);const oct=rt.texture.type===THREE.UnsignedByteType;g.readPixels(0,0,1,1,g.RGBA,oct?g.UNSIGNED_BYTE:g.FLOAT,oct?RADP.px:(RADP.pf||(RADP.pf=new Float32Array(4))));};
  const mes=function(){const T=[];for(let k=0;k<4;k++){const t0=performance.now();composer.render();lis(composer.readBuffer);lis(composer.writeBuffer);renderer.setRenderTarget(null);if(k)T.push(performance.now()-t0);} /* 1 de chauffe, 3 mesurés : la médiane */
    T.sort(function(a,b){return a-b;});return T[1];};
  composer.renderToScreen=false;
  try{
    if(RADP.et===0){inf.autoReset=false;inf.reset();composer.render();g.getError();RADP.R={ap:inf.render.calls,tri:inf.render.triangles,th:(function(){try{return MOB_S.capteur?MOB_S.thermo:'?';}catch(x){return '?';}})()};inf.autoReset=true;RADP.R.a=mes();RADP.R.lect=g.getError();}
    else if(RADP.et===1){off=radCiseau(g);RADP.R.px=mes();}
    else if(RADP.et===2){const a9=radCiseau(g),b9=radUnTri(g);off=function(){b9();a9();};RADP.R.as=mes();}
    else{const R=RADP.R;R.z=mes();RADP.fait=true;RADP.n++;
      RADP.der=e+' · '+((LVL.cur&&LVL.cur.id)||'?')+' · th '+R.th+' · DPR '+(+curDPR).toFixed(2)+' QL '+QL.k+' · témoin '+R.a.toFixed(1)+'/'+R.z.toFixed(1)+' ms · sans pixels '+R.px.toFixed(1)+' · appels seuls '+R.as.toFixed(1)+' · '+R.ap+' appels '+Math.round(R.tri/1000)+'k tri · lect '+R.lect;
      try{window.__ccNote&&window.__ccNote('radio',RADP.der);}catch(x){}}
  }catch(x){RADP.fait=true;try{inf.autoReset=true;window.__ccNote&&window.__ccNote('radio','panne : '+(x&&x.message));}catch(y){}}
  finally{if(off)try{off();}catch(x){}composer.renderToScreen=rs;}
  RADP.et++;}
window.dbgRadioPause=function(v){if(v!=null)RADP.ok=!!v;return {ok:RADP.ok,etat:RADP.cle,etape:RADP.et,fait:RADP.fait,n:RADP.n,derniere:RADP.der};};
/* ===== LE BANC DE LA PUCE, IMAGE FIGÉE (2026-11-13, gpu-base : « ce que coûte une image ordinaire, map par map ») =====
   `dbgGpu(o)` (banc seulement, Chrome : EXT_disjoint_timer_query_webgl2) : la simulation s'arrête (BANC_FIGE, la boucle continue de dessiner),
   puis LA MÊME image est rendue `o.n` fois (`o.k` rendus d'affilée par chronomètre : la puce garde son horloge haute ; le temps rendu est PAR image) (composer, ou la scène seule sans post), chacune chronométrée à la puce. Rend une PROMESSE :
   {p50, p25, min (ms de puce), appels, tri}. `o.sans` : une fonction qui coupe quelque chose et rend celle qui le remet — la mesure est
   ENCADRÉE (témoin avant, coupé, témoin après) et rend aussi `d` = coupé − moyenne des témoins. `o.garde` : laisser la simulation figée après.
   `window.__gpuObj` (posé au premier appel) : scene, camera, renderer, composer — pour les coupures écrites au banc. Jamais appelé = rien. */
window.dbgGpu=function(o){o=o||{};const g9=renderer.getContext(),ext=g9.getExtension('EXT_disjoint_timer_query_webgl2');
  window.__gpuObj={scene,camera,renderer,composer,sun,bloomPass,acesPass,trackMeshes,skyDome,CLOUDS,carGroup,post:function(v){if(v!=null)POST_ON=!!v;return POST_ON;}};
  if(!ext)return Promise.resolve({erreur:'pas de chronomètre'});
  const N=o.n||24,K=Math.max(1,o.k|0||1),Z=ms=>new Promise(r=>setTimeout(r,ms)),f0=BANC_FIGE;BANC_FIGE=true;
  const une=function(){const q=g9.createQuery();g9.beginQuery(ext.TIME_ELAPSED_EXT,q);const r=renderer.info;r.autoReset=false;r.reset();
    for(let j=0;j<K;j++)try{if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);}catch(e){}
    g9.endQuery(ext.TIME_ELAPSED_EXT);const c={calls:r.render.calls,tris:r.render.triangles};r.autoReset=true;g9.flush();return {q,c:{calls:c.calls/K,tris:c.tris/K}};};
  const serie=async function(n){const L=[];let c=null;for(let k=0;k<n+3;k++){const x=une();c=x.c;if(k>=3)L.push(x.q);else g9.deleteQuery(x.q);await Z(4);}
    const ms=[];for(let t=0;t<200&&L.length;t++){await Z(10);for(let i=L.length-1;i>=0;i--){if(g9.getQueryParameter(L[i],g9.QUERY_RESULT_AVAILABLE)){
      if(!g9.getParameter(ext.GPU_DISJOINT_EXT))ms.push(g9.getQueryParameter(L[i],g9.QUERY_RESULT)/1e6/K);g9.deleteQuery(L[i]);L.splice(i,1);}}}
    ms.sort((a,b)=>a-b);const at=f=>+(ms[Math.min(ms.length-1,(ms.length*f)|0)]||0).toFixed(2);return {p50:at(.5),p25:at(.25),min:+(ms[0]||0).toFixed(2),n:ms.length,appels:c.calls,tri:c.tris};};
  return (async function(){try{
    if(!o.sans)return await serie(N);
    const a=await serie(N),re=o.sans();await Z(60);const m=await serie(N);if(typeof re==='function')re();await Z(60);const z=await serie(N);
    return {temoin:+((a.p50+z.p50)/2).toFixed(2),coupe:m.p50,d:+(m.p50-(a.p50+z.p50)/2).toFixed(2),derive:+(z.p50-a.p50).toFixed(2),appels:[a.appels,m.appels],tri:[a.tri,m.tri]};
  }finally{if(!o.garde)BANC_FIGE=f0;}})();};
if(BANC_ON)(function(){
  const px4=new Uint8Array(4),gl9=renderer.getContext(),Z=ms=>new Promise(r=>setTimeout(r,ms));
  const box=document.createElement('div');box.id='bancBox';
  box.style.cssText='position:fixed;left:calc(var(--sL) + 6px);right:calc(var(--sR) + 6px);top:calc(var(--sT) + 4px);z-index:2147483001;'+
    'font:8px/1.6 var(--pix);color:var(--tx);background:var(--k1);padding:4px 6px;white-space:pre;overflow:auto;max-height:92vh;pointer-events:auto';
  box.textContent='BANC : ne touche à rien (~3 min)…';document.body.appendChild(box);
  const etat=t=>{box.textContent='BANC en cours — ne touche à rien\n'+t;};
  window.__bancSync=function(){ // appelé en fin d'image par la boucle : la puce finit, on relève
    const t1=performance.now();renderer.setRenderTarget(null);gl9.readPixels(0,0,1,1,gl9.RGBA,gl9.UNSIGNED_BYTE,px4);BANC_CB(performance.now()-BANC_T0,t1-BANC_T0);};
  const med=a=>{const s=a.slice().sort((x,y)=>x-y);return s[s.length>>1];};
  const ECH=Math.max(.05,Math.min(1,+((location.search.match(/[?&]ech=([\d.]+)/)||[])[1])||1)); // `&ech=0.2` : échantillons réduits (banc logiciel du PC, où une image prend une seconde)
  const mesure=(n,chauffe)=>new Promise(res=>{let k=0;const T=[],J=[];n=Math.max(3,Math.round(n*ECH));chauffe=Math.max(2,Math.round((chauffe||8)*ECH));BANC_CB=(ts,tj)=>{if(k++<chauffe)return;T.push(ts);J.push(tj);
    if(T.length>=n){BANC_CB=null;res({t:med(T),j:med(J)});}};});
  const reel=ms=>new Promise(res=>{let n=0;const t0=performance.now();BANC_CB=null;
    const f=()=>{n++;if(performance.now()-t0<ms)requestAnimationFrame(f);else res({ips:n/((performance.now()-t0)/1000),ms:loop._ms||0});};requestAnimationFrame(f);});
  const setDPR=d=>{curDPR=Math.min(d,devicePixelRatio);applyDPR();};
  const cache=L=>{const v=[];for(const o of L)if(o&&o.visible){o.visible=false;v.push(o);}return ()=>{for(const o of v)o.visible=true;};};
  /* ===== LA RADIO (2026-11-13, ios-ultime, Sacha : « aller dans les fondamentaux », « d'où vient la chaleur ») =====
     Jamais mesuré sur le téléphone : une image coûte-t-elle des PIXELS, de la GÉOMÉTRIE ou des APPELS (chaque appel WebGL traverse le processus GPU de WebKit) ?
     Trois lignes de plus, encadrées comme les autres (témoin avant et après), qui ne coupent rien du jeu mais retirent une couche du travail de la puce :
     · « pixels à zéro » : un ciseau d'UN pixel sur tout le rendu (scène, ombre, halo, ACES) — tous les appels et tous les sommets passent, presque aucun pixel n'est ombré.
       L'écart au témoin = ce que coûtent les pixels (résolution, shaders de fragment, transparences, passes plein écran).
     · « appels seuls » : le même ciseau ET chaque dessin réduit à UN triangle, UNE instance — restent les appels, les états, les uniformes, les envois de tampons.
       L'écart entre les deux = la géométrie (sommets, triangles). Ce qui reste du témoin = le prix fixe des appels + le script.
     · « scène vide » : plus rien dans la scène, la chaîne de passes seule (effacements, halo, ACES).
     Le ciseau est posé derrière le dos de three (qui croit le test éteint et ne le rallume jamais) ; `gl.scissor` est neutralisé le temps de la mesure
     (three le rappelle à chaque changement de cible). Rien ne reste après : les fonctions d'origine reviennent. `lire-radio.sh` lit le tableau par le câble. */
  const ciseau=()=>{const b=gl9.getParameter(gl9.SCISSOR_BOX);gl9.enable(gl9.SCISSOR_TEST);gl9.scissor(0,0,1,1);gl9.scissor=function(){};
    return ()=>{delete gl9.scissor;gl9.disable(gl9.SCISSOR_TEST);gl9.scissor(b[0],b[1],b[2],b[3]);};};
  const unTri=()=>{const G=Object.getPrototypeOf(gl9);
    gl9.drawElements=function(m,c,t,o){G.drawElements.call(gl9,m,Math.min(c,3),t,o);};gl9.drawArrays=function(m,f,c){G.drawArrays.call(gl9,m,f,Math.min(c,3));};
    if(G.drawElementsInstanced){gl9.drawElementsInstanced=function(m,c,t,o,n){G.drawElementsInstanced.call(gl9,m,Math.min(c,3),t,o,Math.min(n,1));};gl9.drawArraysInstanced=function(m,f,c,n){G.drawArraysInstanced.call(gl9,m,f,Math.min(c,3),Math.min(n,1));};}
    return ()=>{delete gl9.drawElements;delete gl9.drawArrays;delete gl9.drawElementsInstanced;delete gl9.drawArraysInstanced;};};
  const P=[ // [étiquette, éteindre → rallumer, images de chauffe]
    ['RADIO pixels à zéro',()=>ciseau()],
    ['RADIO appels seuls',()=>{const a=ciseau(),b=unTri();return ()=>{b();a();};}],
    ['RADIO scène vide',()=>cache(scene.children.slice())],
    ['DPR 1,25',()=>{setDPR(1.25);return ()=>setDPR(1.5);}],
    ['DPR 1,0',()=>{setDPR(1);return ()=>setDPR(1.5);}],
    ['DPR 0,75',()=>{setDPR(.75);return ()=>setDPR(1.5);}],
    ['DPR 0,5',()=>{setDPR(.5);return ()=>setDPR(1.5);}],
    ['sans post',()=>{POST_ON=false;return ()=>{POST_ON=true;};}],
    ['sans bloom',()=>{if(bloomPass)bloomPass.enabled=false;return ()=>{if(bloomPass)bloomPass.enabled=true;};}],
    ['sans calcul ombre',()=>{renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;return ()=>{renderer.shadowMap.autoUpdate=true;};}],
    ['sans ciel',()=>cache([skyDome])],
    ['sans nuages',()=>cache(CLOUDS.map(c=>c.g))],
    ['sans piste',()=>cache(trackMeshes.concat([PAD_IM]))],
    ['sans caisse',()=>cache([carGroup])],
    ['sans transparents',()=>{const L=[];scene.traverse(o=>{const m=o.material;if(m&&!Array.isArray(m)&&m.transparent&&o!==skyDome)L.push(o);});return cache(L);}],
    ['sans ville',()=>cache([CITY.root])],
    // (2026-10-14, passe mobile) LE SOLEIL DE JADE — le niveau du JOUER depuis le 12/10 : ses postes à lui (sans effet ailleurs)
    ['jade : sans mer',()=>{if(JADE.root)dbgJadePoste('mer',0);return ()=>{if(JADE.root)dbgJadePoste('mer',1);};}],
    ['jade : sans montagnes',()=>{if(JADE.root)dbgJadePoste('piliers',0);return ()=>{if(JADE.root)dbgJadePoste('piliers',1);};}],
    ['jade : sans verre',()=>{if(JADE.root)dbgJadePoste('verre',0);return ()=>{if(JADE.root)dbgJadePoste('verre',1);};}],
    ['jade : sans nuages',()=>{if(JADE.root)dbgJadePoste('nuages',0);return ()=>{if(JADE.root)dbgJadePoste('nuages',1);};}],
    ['jade : sans brume',()=>{if(JADE.root)dbgJadePoste('brume',0);return ()=>{if(JADE.root)dbgJadePoste('brume',1);};}],
    ['jade : sans rayons',()=>{if(JADE.root)dbgJadePoste('rayons',0);return ()=>{if(JADE.root)dbgJadePoste('rayons',1);};}],
    ['jade : sans chutes',()=>{if(JADE.root)dbgJadePoste('chutes',0);return ()=>{if(JADE.root)dbgJadePoste('chutes',1);};}],
    ['jade : sans lucioles',()=>{if(JADE.root)dbgJadePoste('esprits',0);return ()=>{if(JADE.root)dbgJadePoste('esprits',1);};}],
    ['sans ombre (recompile)',()=>{sun.castShadow=false;return ()=>{sun.castShadow=true;};},40],
    ['sans feux ponctuels (recompile)',()=>{const L=[];scene.traverse(o=>{if((o.isPointLight||o.isSpotLight)&&o.visible)L.push(o);});return cache(L);},40], /* (LA RADIO) les 4 PointLight + le SpotLight de la caisse entrent dans chaque programme éclairé */
  ];
  // L'AFFICHAGE RÉEL, image figée : le tempo de l'écran (arrondi à 16,7 / 33,3 ms, mais sa MOYENNE sur 2 s dit la part d'images
  // ratées), avec et sans le HUD — Safari peint et compose le DOM hors de notre chrono synchronisé : c'est ici qu'il se voit.
  const nuSt=document.createElement('style');nuSt.textContent='body.bancNu>*:not(canvas):not(#bancBox){visibility:hidden!important}';document.head.appendChild(nuSt);
  const R={},COLS=[],LIG=['thermique 0-3','appels de dessin','triangles (k)','réel i/s','réel ms','figé : écran ms','figé : sans HUD','figé : DPR 1,0','JS ms (figé)','TÉMOIN ms'].concat(P.map(p=>p[0]));
  const therm=()=>{try{return (typeof MOB_S!=='undefined'&&MOB_S.capteur)?String(MOB_S.thermo):'?';}catch(e){return '?';}}; /* (LA RADIO) l'état thermique d'iOS au début et à la fin de la vue : un témoin à 12 ms et un à 30 ms ne se comparent pas */
  const compte=async C=>{const a=dbgAppels();C['appels de dessin']=String(a.appels);C['triangles (k)']=String(a.triangles).replace('k','');}; /* (LA RADIO) le compte d'UNE image de la scène (dbgAppels, jade-vol.js) : à lire à côté de « appels seuls » */
  const vue=async (col)=>{COLS.push(col);const C=R[col]={};
    const th0=therm();const r=await reel(2500);C['réel i/s']=r.ips.toFixed(0);C['réel ms']=r.ms.toFixed(1);
    BANC_FIGE=true;await Z(300);try{await compte(C);}catch(e){}
    C['figé : écran ms']=(1000/(await reel(2000)).ips).toFixed(1);
    document.body.classList.add('bancNu');await Z(200);C['figé : sans HUD']=(1000/(await reel(2000)).ips).toFixed(1);document.body.classList.remove('bancNu');
    setDPR(1);await Z(200);C['figé : DPR 1,0']=(1000/(await reel(2000)).ips).toFixed(1);setDPR(1.5);await Z(200);
    const ref=await mesure(30);C['JS ms (figé)']=ref.j.toFixed(1);C['TÉMOIN ms']=ref.t.toFixed(1);
    for(let i=0;i<P.length;i++){if(/^jade /.test(P[i][0])&&!JADE.root)continue; /* (LA RADIO) les postes de la jade ne se mesurent qu'à la jade : 8 lignes de moins ailleurs */
      etat(col+' — '+P[i][0]+' ('+(i+1)+'/'+P.length+')'); // ENCADRÉ : témoin juste avant ET juste après — la dérive (chauffe, thermique) s'annule
      const a=await mesure(16,4);const off=P[i][1]();const m=await mesure(20,P[i][2]);off();const z=await mesure(16,P[i][2]?30:4);
      const d=m.t-(a.t+z.t)/2;C[P[i][0]]=(d>=0?'+':'')+d.toFixed(1);garde(false);}
    C['thermique 0-3']=th0+'→'+therm();
    BANC_FIGE=false;garde(false);};
  /* (2026-09-28) LE TABLEAU SURVIT : Sacha a quitté la page avant d'envoyer la capture — tout était perdu, et le banc repartait de zéro.
     Chaque vue terminée est gardée sur le téléphone (clé à part `ccBancDernier`, outil de mesure : hors de la sauvegarde du jeu) ;
     rouvrir `?banc=1` montre le DERNIER tableau (même partiel) avec RELANCER et COPIER. `&refaire=1` relance directement. */
  const MEMO='ccBancDernier';
  const garde=fin=>{try{localStorage.setItem(MEMO,JSON.stringify({t:rendu(),d:new Date().toLocaleString('fr-FR'),fin:!!fin,err:R.err||null}));}catch(e){}};
  const vivant=async ()=>{ if(gameOver){const b=document.querySelector('#mDead.on [data-m="replay"]');if(b)b.click();for(let i=0;i<24&&(!started||gameOver);i++)await Z(250);for(let i=0;i<20&&(!started||gameOver);i++){try{dbgJouer();}catch(e){}await Z(1500);}await Z(2500);}
    dbgAuto(true,0);};
  const image=()=>new Promise(r=>requestAnimationFrame(()=>r()));
  const vol=async ()=>{await vivant();for(let i=0;i<20&&mode!=='drive';i++)await Z(200);try{dbgDauphin(70,60,0,0);}catch(e){}
    const t0=performance.now();for(let i=0;i<90;i++){await image();const s9=dbgState();if(s9.mode!=='fall'||(Math.abs(s9.hOff)>18&&performance.now()-t0>650))break;}}; // en l'air pour de vrai (en images, pas en ms : le banc logiciel rame)
  const rendu=()=>{let gpu='?';try{const x=gl9.getExtension('WEBGL_debug_renderer_info');gpu=x?gl9.getParameter(x.UNMASKED_RENDERER_WEBGL):gl9.getParameter(gl9.RENDERER);}catch(e){}
    let t='BANC CASH CAR — '+gpu+' — écran '+VP.w+'×'+VP.h+' ×'+devicePixelRatio+' — rendu 1,5\n'+
      'ms = coût d\'une image synchronisée (processeur + puce).\nLignes « sans … » : écart au TÉMOIN (−3.0 = ce poste coûte 3 ms)\n\n';
    const w=23,cw=11;t+=''.padEnd(w)+COLS.map(c=>c.padStart(cw)).join('')+'\n';
    for(const l of LIG)t+=l.padEnd(w)+COLS.map(c=>String(R[c][l]==null?'':R[c][l]).padStart(cw)).join('')+'\n';
    return t;};
  const bouton=(txt,fn)=>{const k=document.createElement('button');k.textContent=txt;
    k.style.cssText='font:10px/1 var(--pix);min-height:44px;padding:0 16px;margin:8px 8px 0 0;border:0;background:var(--or);color:var(--k1);border-radius:0';
    k.onclick=function(e){e.stopPropagation();fn(k);};box.appendChild(k);return k;};
  const copier=(txt,k)=>{const non=()=>{k.textContent='FAIS UNE CAPTURE';};try{navigator.clipboard.writeText(txt).then(()=>{k.textContent='COPIÉ !';},non);}catch(e){non();}};
  (async ()=>{
    let ancien=null;try{ancien=JSON.parse(localStorage.getItem(MEMO)||'null');}catch(e){}
    if(ancien&&ancien.t&&!/[?&]refaire=1/.test(location.search)){ // le dernier tableau d'abord : on ne relance que sur demande
      const t0=ancien.t+(ancien.err?'\nERREUR : '+ancien.err:'');
      box.textContent='DERNIER BANC — '+ancien.d+(ancien.fin?'':' — INCOMPLET (page quittée avant la fin)')+'\n\n'+t0;
      bouton('COPIER',k=>copier(t0,k));
      await new Promise(r=>bouton('RELANCER LE BANC',()=>r()));
      box.textContent='BANC : ne touche à rien (~3 min)…';}
    for(let i=0;i<200&&!window.__gameReady;i++)await Z(100);await Z(1500);
    try{const sp=document.getElementById('splash');if(sp){sp.click();await Z(900);sp.remove();}}catch(e){}
    try{document.querySelector('#mHome [data-m=play]').click();}catch(e){}await Z(2500);
    try{document.getElementById('gPlayMain').click();}catch(e){}
    for(let i=0;i<12&&!started;i++)await Z(250);
    /* (2026-11-13, LA RADIO) le chemin des boutons date de septembre : depuis, l'intro du studio couvre l'écran dans l'app et JOUER passe par d'autres gardes. On attend la fin
       de l'intro et du chargement (90 s au plus), puis le même départ que le bouton (dbgJouer), redemandé tant que la course n'est pas partie. */
    for(let i=0;i<360&&(window.__introCouvre||!CHARGEMENT.fini);i++)await Z(250);
    for(let i=0;i<40&&!started;i++){etat('départ… ('+i+')');try{dbgJouer();}catch(e){}await Z(1500);}
    try{dbgTuto('permis');}catch(e){}try{dbgImmortel(true);}catch(e){}
    RESPIN=true;DPR_CAP=Math.min(devicePixelRatio,1.5);qlPose(0);setDPR(1.5);dbgAuto(true,0);
    const lieu=()=>((LVL.cur&&LVL.cur.id)||'?').toUpperCase().slice(0,7); // (2026-10-14) les colonnes portent le VRAI niveau (le JOUER lance le Soleil de jade : « NUAGES » mentait)
    /* (2026-10-24, passe perf iPhone — Sacha : « après quelques maps passées on arrive presque à 1 image/seconde ») LE BANC AU NIVEAU N :
       `&bancniv=9` franchit 8 portails (dbgSaut) avant de mesurer, `&bancmap=jade` impose la map de chaque passage (dbgClassique) — la même
       map au niveau 1 et au niveau 9 dit ce qui gonfle avec le niveau. Sans ces paramètres : rien ne change. */
    {const niv9=+((/[?&]bancniv=(\d+)/.exec(location.search)||[])[1])||1,map9=(/[?&]bancmap=(\w+)/.exec(location.search)||[])[1];
      for(let k=1;k<niv9;k++){etat('niveau '+(k+1)+' / '+niv9);await vivant();if(map9)try{dbgClassique(map9);}catch(e){}dbgSaut();dbgAuto(true,0);await Z(2500);}}
    try{await Z(3500);const L1=lieu();await vue(L1+' sol');await vol();await vue(L1+' vol');
      await vivant();dbgSaut();dbgAuto(true,0);await Z(4000);const L2=lieu();if(L2!==L1){await vue(L2+' sol');await vol();await vue(L2+' vol');}}
    catch(e){R.err=String(e&&e.message);}
    BANC_FIGE=true;garde(true);const txt=rendu()+(R.err?'\nERREUR : '+R.err:'');
    box.textContent=txt+'\nFINI — fais une capture d\'écran, ou COPIER puis colle le texte. (Gardé : rouvrir ce lien le remontre.)\n';
    bouton('COPIER',k=>copier(txt,k));
  })();
})();
/* ===== LE CHRONO DE L'IMAGE FIGÉE (2026-11-13, la chasse aux millisecondes de l'ordi ; Sacha : « lance une grosse session d'optimisation sur la version vercel pc ») =====
   Banc seulement (publie-allege retire les crochets dbg en ligne). `dbgChrono(n,sans)` : en pause, la vue de la course re-rendue n fois de suite, chaque rendu
   suivi d'une lecture d'un pixel (la puce a fini) : le vrai prix d'une image, processeur + puce, à la résolution EN COURS, sans la grille de 16,7 ms de l'écran.
   `sans` éteint un poste le temps de la mesure (ombre, bloom, post, ciel, nuages, piste, caisse, transparents, opaques, decor) : l'écart au témoin = son prix.
   Rend {ms (médiane), p10, p90, toile}. Rien n'est gardé : chaque poste est rallumé tel qu'il était. */
window.dbgChrono=function(n,sans){n=Math.max(5,n|0||40);
  if(started&&!gameOver&&!paused)togglePause();
  const gl=renderer.getContext(),px=new Uint8Array(4),T=[];let off=null;
  const cache=L=>{const v=[];for(const o of L)if(o&&o.visible){o.visible=false;v.push(o);}return ()=>{for(const o of v)o.visible=true;};};
  const P={
    ombre:()=>{const a=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;return ()=>{renderer.shadowMap.autoUpdate=a;};},
    bloom:()=>{const e=!!(bloomPass&&bloomPass.enabled);if(bloomPass)bloomPass.enabled=false;return ()=>{if(bloomPass)bloomPass.enabled=e;};},
    post:()=>{const p=POST_ON;POST_ON=false;return ()=>{POST_ON=p;};},
    ciel:()=>cache([skyDome]),
    nuages:()=>cache(CLOUDS.map(c=>c.g)),
    piste:()=>cache(trackMeshes.concat([PAD_IM])),
    caisse:()=>cache([carGroup]),
    transparents:()=>{const L=[];scene.traverse(o=>{const m=o.material;if(o.isMesh||o.isPoints||o.isLine){if(m&&!Array.isArray(m)&&m.transparent&&o!==skyDome)L.push(o);}});return cache(L);},
    opaques:()=>{const L=[];scene.traverse(o=>{const m=o.material;if(o.isMesh&&m&&!Array.isArray(m)&&!m.transparent&&o!==skyDome)L.push(o);});return cache(L);},
    decor:()=>{const keep=new Set([skyDome,carGroup]);const L=[];for(const o of scene.children)if(!keep.has(o)&&!o.isLight&&!o.isCamera&&trackMeshes.indexOf(o)<0)L.push(o);return cache(L);}
  };
  if(sans){if(!P[sans])return {erreur:'poste inconnu : '+sans,postes:Object.keys(P)};off=P[sans]();}
  const un=()=>{if(POST_ON&&composer)composer.render();else renderer.render(scene,camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);};
  try{for(let i=0;i<6;i++)un();for(let i=0;i<n;i++){const t0=performance.now();un();T.push(performance.now()-t0);}}finally{if(off)off();}
  T.sort((a,b)=>a-b);const c=renderer.domElement;
  return {ms:+T[n>>1].toFixed(2),p10:+T[(n*.1)|0].toFixed(2),p90:+T[Math.min(n-1,(n*.9)|0)].toFixed(2),toile:[c.width,c.height]};};
/* ====================== LE CONTOUR D'ENCRE SANS FILTRE — `?contour=v2` (2026-10-17, perf-devtools ; Sacha : « prépare le contour d'encre sans filtre derrière un paramètre d'adresse, avec une planche avant/après pour que je valide ») ======================
   MESURÉ (Chrome DevTools, iPhone couché émulé, palier 2) : à grande vitesse le HUD tombe à 27-52 i/s, 60 sans les `filter` CSS — les contours
   d'encre (`--contourH`/`--contourP` : 5 drop-shadow enchaînés + un halo) sont refiltrés à chaque chiffre qui change. Sur l'iPhone (session iPhone,
   16/10, économie d'énergie) : sans eux, les images ratées ÷2 et les gros à-coups ÷3,5. ICI, LE MÊME DESSIN SANS FILTRE, à l'essai (rien ne change sans) :
   · on LIT les règles du jeu (CSSOM) : chaque règle dont le `filter` est une chaîne d'encre (drop-shadow nets d'une même couleur, puis des halos
     flous) reçoit sa JUMELLE — même sélecteur préfixé `html.contourV2 … [data-ct]`, même ordre, même écart de spécificité : les états (feu,
     record, couleurs par palier, `var(--xc)`…) restent ceux d'avant. Une règle de filtre d'un autre genre est recopiée telle quelle et efface la copie ;
   · l'encre = toutes les sommes des décalages (des drop-shadow ENCHAÎNÉS : chacun ombre aussi les précédents ; pour --contourH x ∈ {−2,0,2} ×
     y ∈ {−2,0,2,4,6}) en `text-shadow` sur une COPIE du texte (`::before`, derrière, z-index −1) ; le dégradé du chiffre est REDESSINÉ par-dessus
     (`::after`, `background:inherit` + `background-clip:text`) : l'encre reste sous le dégradé même quand l'élément fait son propre plan (animé) ;
     un halo (flou d'après l'encre) = quatre text-shadow aux coins de l'encre, à 55 % (le plus proche mesuré au pixel, planche du 17/10) ;
   · le texte de la copie : l'attribut `data-ct`, tenu à jour par un MutationObserver posé sur les seuls éléments convertis ;
   · ne sont convertis que les éléments VUS EN COURSE (body.play), sans enfant élément, sans ::before/::after à eux, et dont le fond ne se voit
     pas hors du texte (le drop-shadow d'origine ombrait aussi la boîte) : le reste garde son filtre (icônes masquées, logo, plaques) ;
   · `--contourH`/`--contourP` neutralisés (brightness(1)) sur les éléments convertis : les PULSATIONS animées (hmFeu, hmChronoRec, fx3Bat)
     gardent leur halo et leur éclat, l'encre vient de la copie.
   À chaud : la classe `contourV2` sur <html> (le banc iPhone la bascule toutes les 5 s ; la 1re fois, les jumelles se fabriquent) ;
   `dbgContour(1|0)` la pose / l'ôte et dit l'état. */
const CONTOUR2=(function(){
  const C={pret:false,st:null,regles:[],sels:[],tag:new WeakSet(),refus:new WeakSet(),n:0,refuses:0,mo:null,iv:0};
  const decoupe=s=>{const L=[];let d=0,a=0;for(let i=0;i<s.length;i++){const c=s[i];if(c==='('||c==='[')d++;else if(c===')'||c===']')d--;else if(c===','&&!d){L.push(s.slice(a,i).trim());a=i+1;}}L.push(s.slice(a).trim());return L.filter(Boolean);};
  const prefixe=s=>/^html(?![\w-])/.test(s)?'html.contourV2'+s.slice(4):/^:root(?![\w-])/.test(s)?':root.contourV2'+s.slice(5):'.contourV2 '+s; // toujours UNE classe de plus (+ [data-ct]) : l'écart de spécificité entre deux règles reste celui d'avant
  const jetons=s=>{const L=[];let d=0,a=0;s=s.trim();for(let i=0;i<=s.length;i++){const c=s[i];if(c==='(')d++;else if(c===')')d--;if((i===s.length||/\s/.test(c))&&!d){if(i>a)L.push(s.slice(a,i));a=i+1;}}return L;};
  // une valeur de `filter` DÉCLARÉE (var() comprises) → {encre, ombres}, ou null : pas une chaîne d'encre, on n'y touche pas
  const chaine=(f,V)=>{f=f.replace(/var\(\s*(--contour[HP])\s*\)/g,(m,v)=>V[v]||m);if(/var\(\s*--contour/.test(f))return null;
    const fn=jetons(f);if(!fn.length)return null;let encre=null,S=[[0,0]];const halos=[];
    for(const t of fn){const m=/^drop-shadow\((.*)\)$/.exec(t);if(!m)return null;const n=[],col=[];
      for(const x of jetons(m[1])){if(/^-?(\d*\.)?\d+(px)?$/.test(x))n.push(parseFloat(x));else if(/^-?(\d*\.)?\d+[a-z%]+$/i.test(x))return null;else col.push(x);}
      if(n.length<2||col.length!==1)return null;const dx=n[0],dy=n[1],b=n[2]||0,c=col[0];
      if(!b){if(halos.length)return null;if(encre===null)encre=c;else if(c!==encre)return null;
        const N=S.slice();for(const p of S){const x=p[0]+dx,y=p[1]+dy;if(!N.some(r=>r[0]===x&&r[1]===y))N.push([x,y]);}S=N;}
      else halos.push([dx,dy,b,c]);}
    if(encre===null)return null;
    const o=[];for(const p of S)if(p[0]||p[1])o.push(p[0]+'px '+p[1]+'px 0 '+encre);
    const xs=S.map(p=>p[0]),ys=S.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    for(const h of halos){const c='color-mix(in srgb,'+h[3]+' 55%,transparent)';for(const p of [[x0,y0],[x1,y0],[x0,y1],[x1,y1]])o.push((p[0]+h[0])+'px '+(p[1]+h[1])+'px '+h[2]+'px '+c);}
    return {encre,ombres:o.join(',')};};
  const genere=()=>{const cs=getComputedStyle(document.documentElement),V={'--contourH':cs.getPropertyValue('--contourH').trim(),'--contourP':cs.getPropertyValue('--contourP').trim()};
    const out=['html.contourV2 [data-ct]{--contourH:brightness(1);--contourP:brightness(1)}html.contourV2 [data-ct][data-ctp]{position:relative}'],sels=[];
    const R='content:attr(data-ct);position:absolute;inset:0;padding:inherit;margin:0;pointer-events:none;filter:none;';
    const regle=(r,cond)=>{const f=r.style.getPropertyValue('filter');if(!f||/::?(before|after)\b/.test(r.selectorText))return;
      const imp=r.style.getPropertyPriority('filter')?'!important':'',k=chaine(f,V),L=decoupe(r.selectorText).map(s=>prefixe(s)+'[data-ct]');
      const av=L.map(s=>s+'::before').join(','),ap=L.map(s=>s+'[data-ctg]::after').join(',');let t;
      if(k){sels.push(r.selectorText);t=L.join(',')+'{filter:none'+imp+'}'+av+'{'+R+'z-index:-1;background:none;color:'+k.encre+';-webkit-text-fill-color:'+k.encre+';text-shadow:'+k.ombres+'}'+
        ap+'{'+R+'background:inherit;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;text-shadow:none}';}
      else t=L.join(',')+'{filter:'+f+imp+'}'+av+','+ap+'{content:none'+imp+'}'; // un filtre d'un autre genre qui l'emporte : il reste, et la copie s'efface avec l'encre
      out.push(cond?cond+'{'+t+'}':t);};
    const parcours=(L,cond)=>{for(const r of L){if(r instanceof CSSStyleRule)regle(r,cond);else if(r instanceof CSSMediaRule)parcours(r.cssRules,'@media '+r.conditionText);
      else if(typeof CSSSupportsRule!=='undefined'&&r instanceof CSSSupportsRule)parcours(r.cssRules,'@supports '+r.conditionText);}};
    for(const sh of document.styleSheets){let L=null;try{L=sh.cssRules;}catch(e){}if(L)parcours(L,'');}
    C.sels=sels;C.regles=out;C.st=document.createElement('style');C.st.id='contourV2';C.st.textContent=out.join('\n');document.head.appendChild(C.st);};
  const elig=el=>{if(el.children.length)return null;const pris=p=>{const c=getComputedStyle(el,p).content;return c&&c!=='none'&&c!=='normal';};if(pris('::before')||pris('::after'))return null;
    const cs=getComputedStyle(el),deg=(cs.webkitBackgroundClip||cs.backgroundClip)==='text';
    if(!deg&&(cs.backgroundImage!=='none'||!/^(transparent|rgba\(0, 0, 0, 0\))$/.test(cs.backgroundColor)||parseFloat(cs.borderTopWidth)||parseFloat(cs.borderBottomWidth)||cs.boxShadow!=='none'))return null;
    return {deg,stat:cs.position==='static'};};
  const scan=()=>{if(!document.body||!document.body.classList.contains('play'))return;
    for(const s of C.sels){let L;try{L=document.querySelectorAll(s);}catch(e){continue;}
      for(const el of L){if(C.tag.has(el)||C.refus.has(el))continue;const r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue; // pas encore vu : on repassera
        const e=elig(el);if(!e){C.refus.add(el);C.refuses++;continue;}
        C.tag.add(el);C.n++;if(e.deg)el.dataset.ctg='';if(e.stat)el.dataset.ctp='';el.dataset.ct=el.textContent;C.mo.observe(el,{characterData:true,childList:true,subtree:true});}}};
  const suit=L=>{for(const m of L){let e=m.target.nodeType===1?m.target:m.target.parentNode;while(e&&e.nodeType===1&&!C.tag.has(e))e=e.parentNode;if(!e||e.nodeType!==1)continue;
    if(e.children.length){C.tag.delete(e);C.refus.add(e);delete e.dataset.ct;delete e.dataset.ctg;delete e.dataset.ctp;continue;} // un enfant élément est né dedans : il reprend son filtre
    const t=e.textContent;if(e.dataset.ct!==t)e.dataset.ct=t;}};
  const prepare=()=>{if(C.pret)return;C.pret=true;C.mo=new MutationObserver(suit);genere();scan();C.iv=setInterval(scan,1000);};
  C.allume=on=>{on=!!on;if(on)prepare();document.documentElement.classList.toggle('contourV2',on);return on;};
  new MutationObserver(()=>{if(!C.pret&&document.documentElement.classList.contains('contourV2'))prepare();}).observe(document.documentElement,{attributes:true,attributeFilter:['class']}); // la classe posée de dehors (le banc iPhone) suffit
  if(/[?&]contour=v2\b/.test(location.search))C.allume(true);
  return C;})();
window.dbgContour=function(on){if(on!=null)CONTOUR2.allume(on);return {on:document.documentElement.classList.contains('contourV2'),regles:CONTOUR2.regles.length,selecteurs:CONTOUR2.sels.length,convertis:CONTOUR2.n,refuses:CONTOUR2.refuses};}; // (2026-10-17) le contour d'encre sans filtre — voir CONTOUR2
/* (banc, 2026-11-05, repris de jury/fable) dbgJouer() : l'état des gardes du JOUER, puis le même départ que le bouton — pour un banc headless (le bouton par toucher n'y marche pas) */
window.dbgJouer=function(){const et={pendingScore:pendingScore,started:started,gameOver:gameOver,garageOn:garageOn,go:!!GAR.go,chute:!!CHUTE.on,chuteGo:!!CHUTE.go,wipe:!!ecranWipe._on,tuto:!!SAVE.d.tuto,sf:sfPlayOk()};
  let r='';try{r=sfPlayOk()?String(classiqueJouer()):(playViaGarage(true),'playViaGarage');}catch(e){r='erreur '+(e&&e.message);}
  return Object.assign(et,{appel:r,goApres:!!GAR.go,chuteGoApres:!!CHUTE.go});};
window.__gameReady=true; // la boucle part : le chien de garde du mouchard se tait
try{plqDemarre();}catch(e){console.warn('plaque',e);} // (2026-10-17) LA PLAQUE : ses écrans, l'horloge du compte, et l'atelier au premier accueil (voir PLQ)
try{bienvGuette();}catch(e){} // (2026-10-16) LA QUESTION DE BIENVENUE guette l'accueil (voir bienvMontre)
try{achatsDemarre();}catch(e){} // (2026-11-07, achats App Store) dans l'app : les achats reçus, les prix d'Apple, la synchro des achats déjà faits (voir achatsDemarre) ; sur le web : rien
addEventListener('dragstart',function(e){if(e.target&&e.target.tagName==='IMG')e.preventDefault();}); /* (2026-11-07, finition) sous Firefox sur l'ordi, `-webkit-user-drag:none` est ignoré : les photos de vitrine se laissaient glisser en fantôme à la souris */
requestAnimationFrame(loop);
if(CHARGE_ORDI){try{denseCharge();toilesCharge();vifCharge();carteCharge();}catch(e){console.warn('charge-ordi',e);}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){sonVeille();voileFige();pompe();});else{sonVeille();voileFige();pompe();}} /* (2026-12-24) l'ordinateur : les tranches du chargement s'enchaînent sans attendre l'image — voir moteur/charge-ordi.js */
})();
