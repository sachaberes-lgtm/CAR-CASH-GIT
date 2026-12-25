/* ====================== LA NETTETÉ EN DERNIER — l'échelle de qualité QL (2026-09-27, passe perf iPhone) ======================
   Sacha joue en NETTE (DPR 1,5 sur iPhone 13 Pro) et la voyait fondre « surtout quand on s'envole » : dès que l'image tirait (> 19 ms),
   la résolution adaptative sabrait la RÉSOLUTION d'abord — la seule chose qu'on voit sur chaque pixel — jusqu'à 0,5, pendant que les
   paliers MOYEN/BAS (ombre, bloom) attendaient 3 à 5 s puis tombaient POUR TOUTE LA SESSION. L'ordre est retourné, et tout se RÉTABLIT.
   UNE échelle, un seul curseur `QL.k` : chaque cran enlève la chose la MOINS visible qui reste, et on remonte dans l'ordre inverse
   (la netteté revient donc la PREMIÈRE). Tous les crans sont sans recompilation (tailles de cibles, uniformes, drapeaux) :
     1 · l'ombre ne se redessine qu'une image sur deux quand la caisse vole LOIN de toute dalle (> 14 m : l'ombre qu'elle jette est à des
         dizaines de mètres, le décalage d'une image ne se voit pas — et c'est EN VOL que la passe d'ombre coûte double) ;
     2 · carte d'ombre 768 (PCF doux : le bord est déjà flouté sur ~3 texels, 6,6 → 8,9 cm par texel ne se lit pas) ;
     3 · bloom à ¾ de sa résolution (c'est un flou : il a déjà perdu ses détails) ;
     4 · carte d'ombre 512 ;
     5 · plus de flou radial au boost (le champ, les filés et le tunnel sombre gardent la sensation) ;
     puis la RÉSOLUTION, par petits crans jusqu'au PLANCHER NET — en NETTE 1,25 : ~70 % des pixels de 1,5 ; sur un iPhone de 390 pt,
     un pixel 3D y fait 0,8 pt, plus fin que le plus fin des traits dessinés (liserés néon, pointillés ~2 px), et le FXAA + le grain
     masquent l'écart ; sous 1,2 la différence avec le HUD (DOM, toujours net) commence à se lire. En RAPIDE, pas de plancher net :
     l'échelle descend jusqu'à DPR_MIN comme avant — mais seulement après les cinq crans invisibles.
     Sous le plancher net, puis le bloom éteint en tout dernier : réservés à l'EFFONDREMENT (> 24 ms, 6 s d'affilée, au plancher, hors
     chargement / onglet / cadence 30 Hz). C'est l'ancien palier BAS — mais il se RELÈVE quand la marge revient.
   ANTI-YOYO (repris de la résolution v3) : on ne descend que « calme » (ni reconstruction de zone, ni retour d'onglet, ni 30 Hz
   imposé) ; on remonte d'UN cran après ~4,5 s de marge (< 17,8 ms ou cadence 30 Hz) ; un cran remonté qui retombe en < 6 s
   devient un MUR pendant 45 s. `dbgPin(true)` fige l'échelle ; `dbgQual(k)` la force (banc) ; `?perf=1` l'affiche à l'écran. */
const QLR={a:new Float32Array(60),s:new Float32Array(60),i:0,n:0,p50:16,p75:16,p90:16, // (tour 2) les 60 dernières durées d'image, et leurs centiles
  t0:0,sN:0,sA:[],vrai:0,vraiT:0,px:new Uint8Array(4),S:{pend:0},dern:null,cg:null,sync:0}; // (tour 2) LA SONDE : le vrai coût d'une image (voir qlSonde) ; sync = banc seulement (dbgSonde('sync') rejoue l'ancienne sonde bloquante)
/* LA SONDE (2026-09-28) — MESURÉ SUR L'IPHONE 13 PRO DE SACHA (banc ?banc=1, reçu par mail) : une image lui coûte 8 à 13 ms en NETTE,
   mais l'écran n'en montre que 30 par seconde, PILE, partout — même à DPR 1,0. Ce n'était pas le jeu qui ramait : c'était l'iPhone qui
   bridait Safari à 30 i/s (mode économie d'énergie, ou surchauffe). Et la règle de qualité, qui ne voyait que « 33 ms par image »,
   sacrifiait la netteté pour rien — le « mode pixel ». Désormais, avant de baisser quoi que ce soit, on MESURE le vrai coût : cinq
   images synchronisées (un `readPixels` d'un pixel oblige le processeur à attendre la puce : le temps mesuré est ce que coûte vraiment
   l'image, hors de la grille de l'écran). Sous 14,5 ms, le téléphone POURRAIT tenir 60 i/s : c'est l'écran qui bride, on ne touche à rien
   (et on remonte ce qui aurait été baissé). La sonde ne tourne que quand des images sont ratées, au plus toutes les 8 s. */
/* (2026-10-08, Léo : « le jeu rame ») LA SONDE NE FIGE PLUS L'IMAGE — là où la puce a un CHRONOMÈTRE. MESURÉ au banc (course de 40 s,
   Chrome sur Mac M2) : chaque `readPixels` de la sonde obligeait le processeur à ATTENDRE que la puce ait tout fini — 15 lectures, 510 ms
   de jeu gelé, jusqu'à 120 ms d'un coup. Et elle ne se réveille que quand des images sont déjà ratées : sur une machine chargée, elle
   aggravait l'à-coup qu'elle venait mesurer. Là où le navigateur offre `EXT_disjoint_timer_query_webgl2` (Chrome, Edge, Android), la
   puce chronomètre elle-même son travail de l'image (une requête TIME_ELAPSED autour de la boucle) et rend le résultat quelques images
   plus tard, sans que personne n'attende ; le coût de l'image = le travail du processeur (début → fin de la boucle) + celui de la puce.
   Même seuil (14,5 ms), même décision, zéro gel. Ailleurs (Safari, iPhone) : l'ancienne lecture synchrone, INCHANGÉE.
   ⚠ Essayé d'abord : une barrière (`fenceSync`) guettée entre deux tâches — plus de gel, mais le signal « fini » arrive en retard dans
   Chrome : ~21 ms lus au calme là où l'ancienne sonde lisait ~8 → la règle aurait baissé la netteté à tort. Écarté. Aucun pixel ne change. */
const QLT={ext:null,ok:undefined,q:null,rate:0};
function qlChrono(g9){ if(QLT.ok===undefined){try{QLT.ext=renderer.capabilities.isWebGL2?g9.getExtension('EXT_disjoint_timer_query_webgl2'):null;}catch(e){QLT.ext=null;}QLT.ok=!!QLT.ext;}
  return QLT.ok&&!QLR.sync;}
function qlSondeArme(){QLR.sN=5;QLR.sA.length=0;QLR.S={pend:0};} // une SÉRIE : cinq images mesurées
function qlSondeFin(){ if(QLR.sN<=0&&QLR.S.pend<=0&&QLR.sA.length){const s9=QLR.sA.slice().sort((a,c)=>a-c);QLR.dern=s9;QLR.vrai=s9[s9.length>>1];QLR.vraiT=performance.now();QLR.sA.length=0;}}
function qlSondeDebut(){ // en TÊTE de boucle, sonde armée : la puce déclenche son chrono
  try{const g9=renderer.getContext();if(!qlChrono(g9))return;
    if(QLT.q){g9.endQuery(QLT.ext.TIME_ELAPSED_EXT);g9.deleteQuery(QLT.q);QLT.q=null;} // l'image d'avant s'est interrompue (erreur avalée) : ce chrono-là ne vaut rien
    const q=g9.createQuery();if(!q)return;g9.beginQuery(QLT.ext.TIME_ELAPSED_EXT,q);QLT.q=q;}
  catch(e){QLT.ok=false;QLT.q=null;}}
function qlSonde(){ try{ const g9=renderer.getContext();
  if(QLT.q){const q=QLT.q,S=QLR.S,cpu=performance.now()-QLR.t0,t1=performance.now();QLT.q=null;g9.endQuery(QLT.ext.TIME_ELAPSED_EXT);QLR.sN--;S.pend++;
    const pas=function(){let av=false;try{av=g9.getQueryParameter(q,g9.QUERY_RESULT_AVAILABLE);}catch(e){}
      if(!av&&performance.now()-t1<1500){setTimeout(pas,8);return;} // le résultat arrive quelques images plus tard : on repasse, sans attendre
      let gpu=null;try{if(av&&!g9.getParameter(QLT.ext.GPU_DISJOINT_EXT))gpu=g9.getQueryParameter(q,g9.QUERY_RESULT)/1e6;g9.deleteQuery(q);}catch(e){}
      S.pend--;if(gpu==null){if(++QLT.rate>=5)QLT.ok=false;}else QLT.rate=0; /* (2026-12-09, passe debug Vercel) cinq échecs D'AFFILÉE : une mesure rendue remet le compte à zéro (des ratés épars sur la session ramenaient pour de bon le readPixels bloquant sur l'ordinateur) */ // une puce qui ne rend jamais son chrono : retour à l'ancienne sonde
      if(S!==QLR.S)return;if(gpu!=null){QLR.sA.push(Math.min(120,cpu+gpu));(QLR.cg||(QLR.cg=[])).push([+cpu.toFixed(1),+gpu.toFixed(1)]);if(QLR.cg.length>10)QLR.cg.shift();}qlSondeFin();};
    setTimeout(pas,8);return;}
  if(qlChrono(g9))return; // chrono pas encore lancé (la sonde vient d'être armée en cours d'image) : il partira à l'image suivante
  if(QL_BARRIERE&&g9.fenceSync){qlSondeBarriere(g9);return;}
  renderer.setRenderTarget(null);g9.readPixels(0,0,1,1,g9.RGBA,g9.UNSIGNED_BYTE,QLR.px);QLR.sN--;QLR.sA.push(performance.now()-QLR.t0);qlSondeFin();
  }catch(e){QLR.sN=0;try{if(QLT.q){renderer.getContext().endQuery(QLT.ext.TIME_ELAPSED_EXT);QLT.q=null;}}catch(e2){QLT.ok=false;}} }
/* ===== LA SONDE SANS ATTENTE SUR TÉLÉPHONE (2026-11-05, Opus : jury RND-05) =====
   Sur iPhone, EXT_disjoint_timer_query_webgl2 n'existe pas : la sonde retombait sur readPixels, qui FORCE le processeur à attendre la puce
   (mesuré sur Mac : 15 lectures = 510 ms de jeu gelé, pics de 120 ms) — justement quand les images ratent déjà. Sous ALLEGE (WebGL2) : une
   BARRIÈRE (fenceSync) posée en fin d'image, relue sans bloquer toutes les ~2 ms ; la durée = du début de l'image au moment où la puce a fini
   (un peu plus longue que la vraie, de la latence du minuteur : l'échelle QL en est un peu plus prudente). L'ordi garde l'ancienne sonde.
   `?sonde=ancien` : readPixels partout, comme avant. `dbgBarriere()` : l'état (dbgSonde existe déjà : la sonde elle-même). */
const QL_BARRIERE=ALLEGE&&!(POSTE_NEUF&&POSTE.auto)/* (2026-12-24) l'ordinateur sans chronomètre (Firefox, Safari) garde readPixels à tous les régimes : cinq images, seulement quand le jeu est déjà en retard, et la valeur est juste */&&!/[?&]sonde=ancien\b/.test(location.search)&&!!(renderer.capabilities&&renderer.capabilities.isWebGL2);
function qlSondeBarriere(g9){const S=QLR.S,t0=QLR.t0;let sy=null;try{sy=g9.fenceSync(g9.SYNC_GPU_COMMANDS_COMPLETE,0);g9.flush();}catch(e){sy=null;}
  if(!sy){QLR.sN=0;return;}QLR.sN--;S.pend++;
  const pas=function(){let ok=false;try{ok=g9.getSyncParameter(sy,g9.SYNC_STATUS)===g9.SIGNALED;}catch(e){ok=true;}
    const dt=performance.now()-t0;if(!ok&&dt<500){setTimeout(pas,2);return;}
    try{g9.deleteSync(sy);}catch(e){}S.pend--;if(S!==QLR.S)return;if(ok)QLR.sA.push(Math.min(120,dt));qlSondeFin();};
  setTimeout(pas,0);}
window.dbgBarriere=function(){return {barriere:QL_BARRIERE,chrono:!!QLT.ok,vrai:QLR.vrai,dern:QLR.dern};};
const QL={k:0,mur:0,murT:0,roseT:0,up:0,efT:0,effondre:false,fr:0,N_EFF:5,ombre0:sun.shadow.mapSize.x,essai:null,plafK:0,plafT:0,
  nom:['ombre en vol ½','ombre 768','bloom ¾','ombre 512','flou radial']};
/* (2026-09-27, tour 2 — « on repasse en mode pixel assez vite après avoir lancé ») LE MODE PIXEL, C'ÉTAIT LE PLANCHER : sous l'effondrement,
   l'échelle descendait jusqu'à DPR_MIN 0,5 — un pixel 3D pour six pixels d'écran sur un iPhone. Désormais DEUX planchers par réglage :
   le NET (où l'on s'arrête en régime normal) et le BAS (qu'on ne franchit JAMAIS, même effondré) — NETTE 1,25 / 1,0 · RAPIDE 0,85 / 0,7.
   Sous 1,0 en NETTE, le joueur a choisi la netteté : on garde l'image, quitte à perdre des images par seconde. */
/* NETTE PAR PALIER (2026-10-14, passe perf mobile — GRAPHISME : « l'iPhone tourne en RAPIDE par défaut, DPR 1 : flou sur un Retina »).
   Le départ d'une course se fait AU PLAFOND (qlDepart ≤ 5 = les crans invisibles : qlDpr rend `cap`) ; pl/bas ne sont que les PLANCHERS.
   Pixels dessinés en course = largeur × hauteur (points CSS) × curDPR² ; au départ curDPR = DPR_CAP = min(densité, RAPIDE 1 · NETTE 1,5).
   NETTE d'avant sur un iPhone 7 (667×375 pt) : 1,5 → 563 000 px, 2,25 × RAPIDE, au-dessus du budget de l'ANCIEN (vhdPx 0,45 M) avant même
   la première image. Par palier [ANCIEN, MOYEN, RÉCENT] (3e colonne = avant, identique) :
     · dprNetCap : le PLAFOND en NETTE — ANCIEN 1,25 (iPhone 7 : 391 000 px · 8 Plus / X : 476 000 ≈ le budget 0,45 M) ; MOYEN 1,35
       (iPhone 11 : 676 000 px · XS : 555 000 · SE 2 : 456 000) ;
     · dprNet / dprNetBas : le plancher NET (régime normal) et le plancher BAS (effondrement) — ANCIEN 1,0 / 0,85 (iPhone 7 : 250 000 px
       = le départ RAPIDE / 181 000 = le plancher net RAPIDE) ; MOYEN 1,15 / 0,9 (iPhone 11 : 491 000 / 300 000) ;
     · qNetDefaut : 1 = une sauvegarde qui n'a JAMAIS choisi (SAVE.d.qChoisi absent ou 0) part en NETTE sur ce palier. Tout à 0 tant que
       Sacha n'a pas tranché : RAPIDE reste le défaut partout. RAPIDE n'est touché par AUCUNE de ces lignes. `dbgNette()` décrit. */
PAL.B.dprNetCap=[1.25,1.35,1.5];PAL.B.dprNet=[1,1.15,1.25];PAL.B.dprNetBas=[.85,.9,1];/* (2026-10-14 11 h 30, passe perf mobile) NETTE PAR DÉFAUT sur le palier RÉCENT seulement (sauvegarde neuve ou jamais choisie) : mesuré (perf/mesures/v10.log, iPhone émulé) — au palier 2 NETTE = 2,25× les pixels, la puce tient (le contrôle QL redescend de lui-même s il faut) ; paliers 0-1 restent RAPIDE (vieux iPhone fluides), NETTE au choix. */PAL.B.qNetDefaut=[0,0,1];
/* (2026-10-14, passe perf mobile) ⚠ `typeof SAVE` NE PROTÈGE PAS d'un `const` encore en zone morte : au chargement, le départ au bon cran
   (`qlPose(qlDepart)`, plus bas) levait « Cannot access 'SAVE' before initialization », avalé par son try — les paliers 0-1 ne partaient
   jamais à leur cran (MOYEN au cran 0 au lieu de 2, ANCIEN au 4 de qlMin au lieu de 5). Avant la sauvegarde = RAPIDE. Palier 2 : inchangé. */
function qlNet(){try{return !!(SAVE.d&&(SAVE.d.q==='net'||SAVE.d.q==='haute'));}catch(e){return false;}}
/* L'IMAGE EN AUTOMATIQUE, SUR TÉLÉPHONE SEULEMENT (2026-10-14, session OPTIMISATION — Sacha, relayé par PILOTAGE : « oui, en automatique » :
   sur TÉLÉPHONE et seulement quand ça rame, le jeu baisse un peu le rendu pour rester fluide ; sur PC, et quand tout va bien, rien ne change ;
   le réglage IMAGE garde la main, et si le joueur choisit HAUTE, on ne baisse jamais). L'échelle QL faisait déjà le travail (crans les moins
   visibles d'abord — ombre, halo, puis la résolution EN DERNIER : verdict du 27/09 contre le « mode pixel » —, sonde contre la bride à 30 i/s,
   remontée sans yoyo). Elle ne décide plus que : sur un VRAI téléphone (TEL_NATIF : l'ordi, colonne comprise, ne bouge plus), en COURSE
   (ni menus, ni atelier, ni photos), et pas en HAUTE. IMAGE : RAPIDE → NETTE → HAUTE (RAPIDE et NETTE restent automatiques ; HAUTE = la
   résolution NETTE, tout au plus haut, jamais baissé). */
function qHaute(){try{return !!(SAVE.d&&SAVE.d.q==='haute');}catch(e){return false;}}
PAL.B.imgQlP75=[24,24,19]; /* (2026-11-07, P2 · levier f) le seuil p75 (ms) au-delà duquel l'échelle QL baisse d'un cran sur téléphone récent ; colonnes ancien/moyen non lues (24 comme avant) */
/* (2026-11-07, passe perf 3, P2) LA COUCHE DYNAMIQUE DE L'IMAGE : `imgRegle({halo,mips,ombre,dpr,ciel,stries})` pose à CHAUD, sans recompiler un seul programme, les mêmes leviers que les budgets statiques a-e — pour le gouverneur thermique
   (session vitesse-fluide : la puce du 13 Pro est bridée ~3× après quelques minutes de course). Toutes les clés sont facultatives ; `imgRegle()` lit l'état ; `imgRegle('reset')` rend les valeurs du départ.
     halo   : 'demi' (entrée du halo en ½ résolution) · 'tout' (pleine, comme l'ordi) · un nombre (part de résolution) · 'off' (halo coupé : le cran kMax de l'échelle QL le fait aussi)
     mips   : 3 à 5, les étages de flou du halo
     ombre  : 512 · 768 · 1024 (une carte d'ombre refaite : un à-coup, zéro programme) — le filtre PCF ne change pas (il est dans les programmes)
     dpr    : le plafond de résolution de course (1,25 · 1 · 0,8 …) — `qlPose` recalcule les crans dessus
     ciel   : la passe lisse du ciel une image sur N (plancher ; le budget `cielImg` du gouverneur reste plus fort s'il est plus haut)
     stries : la densité (0 à 1) des traits d'air et de l'émission des traînées, à toute vitesse (`null` = le régime des budgets)
   Rend l'état courant : {halo,mips,ombre,dpr,ciel,stries}. Ne fait rien de plus que poser ces valeurs : la décision (quand, de combien) reste à l'appelant. */
const IMG_REGLE0={};
/* (2026-11-07, P2, bascules gratuites) `reset` ne repose plus l'échelle tout de suite : il la remet à la microtâche, et un `imgRegle({...})` qui le suit dans la même tâche la pose UNE fois (avant : reset puis réglage = deux réallocations de la toile et des cibles à chaque bascule du gouverneur). qlPose ne force plus la toile : elle ne se redimensionne que si la résolution calculée change. */
let IMG_PEND=false;function imgDiffere(){if(IMG_PEND)return;IMG_PEND=true;Promise.resolve().then(function(){IMG_PEND=false;try{qlPose(QL.k);}catch(e){}});}
function imgRegle(o){
  if(o==='reset'){if(IMG_REGLE0.ok){BLOOM_BASE=IMG_REGLE0.bb;if(bloomPass)bloomPass._nM=IMG_REGLE0.nM;QL.ombre0=IMG_REGLE0.om;DPR_CAP=IMG_REGLE0.cap;IMG_DYN.ciel=0;PAL.B.bloomOff[PAL.n]=IMG_REGLE0.boff;IMG_DYN.dens=null;IMG_REGLE0.ok=false;imgDiffere();}return imgRegle();}
  if(o&&typeof o==='object'){
    if(!IMG_REGLE0.ok){IMG_REGLE0.ok=true;IMG_REGLE0.bb=BLOOM_BASE;IMG_REGLE0.nM=bloomPass?bloomPass._nM:5;IMG_REGLE0.om=QL.ombre0;IMG_REGLE0.cap=DPR_CAP;IMG_REGLE0.boff=PAL.B.bloomOff[PAL.n];}
    if('halo' in o){const h=o.halo;if(h==='off')PAL.B.bloomOff[PAL.n]=1;else{PAL.B.bloomOff[PAL.n]=IMG_REGLE0.boff;BLOOM_BASE=h==='demi'?.5:h==='tout'?1:Math.max(.2,Math.min(1,+h||1));}}
    if('mips' in o&&bloomPass)bloomPass._nM=Math.max(1,Math.min(5,o.mips|0));
    if('ombre' in o)QL.ombre0=Math.max(256,Math.min(2048,o.ombre|0));
    if('dpr' in o)DPR_CAP=Math.max(DPR_MIN,Math.min(+o.dpr||1,devicePixelRatio));
    if('ciel' in o)IMG_DYN.ciel=Math.max(0,o.ciel|0);
    if('stries' in o)IMG_DYN.dens=o.stries==null?null:Math.max(0,Math.min(1,+o.stries)),IMG_DYN.vmin=0;
    qlPose(QL.k);}
  return {halo:bloomPass?(bloomPass.enabled?BLOOM_RES:0):null,mips:bloomPass?bloomPass._nM:null,ombre:sun.shadow.mapSize.x,dpr:+curDPR.toFixed(2),cap:+DPR_CAP.toFixed(2),ciel:IMG_DYN.ciel,stries:IMG_DYN.dens,ql:QL.k};}
window.imgRegle=imgRegle;
function qlAuto(){return (TEL_NATIF||(POSTE.auto&&!POSTE_NEUF))&&(PRF.on||!qHaute())&&started&&!gameOver;} /* (2026-12-24) l'ordinateur : c'est LE PILOTE DE L'ORDINATEUR (PCP, moteur/poste-juge.js) qui décide des crans ; `?sans=detectpc` = cette règle */ /* (2026-11-14, PROFIL) HAUTE profilée : l'échelle joue, bornée à PRF.T.hauteK crans (voir qlPose) */ /* (2026-11-10, Sacha : « ça doit s'adapter à chaque ordi ») l'ordinateur aussi : voir POSTE (soleil-planete.js) ; `?poste=max` = l'ordi jamais baissé, comme avant */
function qSuivant(q){if(PRF.on)return prfQ(q)==='haute'?'fast':'haute'; /* (2026-11-14, PROFIL) deux choix sur téléphone profilé : BASSE ⇄ HAUTE (l'ancienne MOYENNE vaut le défaut de la classe) */return q==='fast'?'net':q==='net'?'haute':'fast';}
function qLbl(){const q=SAVE.d.q;if(PRF.on)return prfQ(q)==='haute'?'HAUTE':'RAPIDE'; /* RAPIDE s'affiche BASSE (I18N_FR) */return q==='haute'?'HAUTE':q==='net'?(POSTE_NEUF?'AUTO':'NETTE'):'RAPIDE';} /* (2026-12-25) l'ordinateur : le cran du milieu est le mode automatique, qui vise le maximum que la machine tient (moteur/poste-juge.js) ; « MOYENNE » se lisait « image bridée ». BASSE = un pixel par point, HAUTE = tous les pixels du régime, jamais baissés */
function qlBornes(){ // les crans de résolution se recalculent (RAPIDE/NETTE, écran)
  /* (2026-12-24, LE PILOTE DE L'ORDINATEUR, moteur/poste-juge.js) il va DROIT au cran qui tient : la descente ne passe plus par tous les paliers, donc des pas plus fins (100 · 91 · 82 · 73 · 64 %, puis 50 %) rendent une image plus nette sans
     une réallocation de plus (deux ou trois par course, au lieu d'une par cran). `?sans=detectpc` : 100 · 86 · 72 %, puis 50 % */
  if(PRF.on&&PRF.n>=2)return qlBornesPrf();
  /* (2026-11-10, POSTE) l'ORDINATEUR (tous régimes, voir dprPlafond) dessine dans un budget de pixels réels de l'écran (plafond 1 à 4 selon le zoom du cadre) : ses planchers sont des PARTS du plafond — net 72 % (la moitié des pixels), bas 50 % (le quart) — et non les 1,25 / 1,0 du téléphone */
  const cap=DPR_CAP,net=PRF.on||qlNet() /* (2026-11-14, PROFIL) BASSE au niveau N1 = la NETTE d'aujourd'hui (planchers 1,25 / 1) */,pcMax=POSTE.auto&&PC_PX>0,pl=pcMax?(POSTE.fixe?cap:Math.min(cap,Math.max(DPR_MIN,cap*(POSTE_NEUF?.64:.72)))):Math.min(cap,net?PAL.b('dprNet',1.25):.85),bas=pcMax?(POSTE.fixe?cap:Math.min(pl,Math.max(DPR_MIN,cap*.5))):Math.min(pl,Math.max(DPR_MIN,net?PAL.b('dprNetBas',1):.7)), // (2026-10-14, passe perf mobile) planchers NETTE par palier — voir NETTE PAR PALIER
        nA=pcMax?(cap-pl>.01?(POSTE_NEUF?4:2):0):Math.max(0,Math.ceil((cap-pl)/.08-1e-6)),nB=pcMax?(pl-bas>.01?1:0):Math.max(0,Math.ceil((pl-bas)/.08-1e-6)), /* (2026-11-11, Sacha : « mon Mac a eu 15 Go de RAM utilisés par Vercel, ça a crashé ») sur l'ORDINATEUR chaque cran de résolution réalloue la toile et les cibles du compositeur (3,2 Mpx en demi-flottant sur un Retina : des centaines de Mo) — les crans de 0,08 du téléphone y donnaient jusqu'à 20 réallocations par descente. Désormais TROIS paliers seulement (100 %, 86 %, 72 %, puis 50 % effondré) ; et sur MAC (POSTE.fixe) AUCUN : la résolution ne bouge plus en course, elle se règle au chargement par le régime */kNet=QL.N_EFF+nA,kBas=kNet+nB;
  return {cap,pl,bas,nA,nB,kNet,kBas,kMax:kBas+1};}
/* (2026-11-14, LE PROFIL) les bornes d'un niveau N2-N4 (table PRF.T.n) : plafond = DPR_CAP (le niveau, ou ce que le gouverneur en a fait), planchers du niveau ; aux niveaux « gros » 2 + 1 crans
   de résolution seulement (chaque cran réalloue la toile et les cibles : à DPR 2-3 ce sont des dizaines de Mo), au N2 les pas de 0,08 du téléphone. */
function qlBornesPrf(){const t=PRF.T.n[PRF.n],cap=DPR_CAP,pl=Math.min(cap,Math.max(DPR_MIN,t.pl!=null?t.pl:Math.max(t.bas0||0,cap*t.plK))),bas=Math.min(pl,Math.max(DPR_MIN,t.bas!=null?t.bas:Math.max(t.bas0||0,cap*t.basK))),
  nA=t.gros?(cap-pl>.01?2:0):Math.max(0,Math.ceil((cap-pl)/.08-1e-6)),nB=t.gros?(pl-bas>.01?1:0):Math.max(0,Math.ceil((pl-bas)/.08-1e-6)),kNet=QL.N_EFF+nA,kBas=kNet+nB;
  return {cap,pl,bas,nA,nB,kNet,kBas,kMax:kBas+1};}
/* ===== LA VOITURE D'ABORD (2026-11-18, Sacha : « je préférais que ça soit la map qui baisse en qualité en priorité et que la voiture soit toujours le plus nette,
   dans la meilleure définition possible ; d'abord les textures, ensuite la voiture ») =====
   MESURÉ (vol du build 121, 18/11, 851 s à serious, branché + économie) : l'échelle QL est tombée du cran 5 au cran 10 — DPR 1,25 → 1,0, halo coupé — et son effondrement a
   retiré la loupe de la caisse dès la 6e course ; vrai coût 24 ms contre 21, 23,2 contre 23,1 i/s, gels pas moins nombreux : la voiture a perdu sa netteté pour rien.
   Désormais, sur téléphone profilé sous le gouverneur doux (`gdxOn()`), à SERIOUS (capteur 2, ou palier 2 de la dose) et tant qu'on n'est pas critical :
     · la RÉSOLUTION ne bouge plus : les crans au-delà du 5 (`qlDpr`) valent le plafond — ni réallocation de la toile, ni essai de résolution ;
     · ces crans retirent du DÉCOR à la place, dans cet ordre (VDA_DECOR) : ciel lisse 1 image sur 8 (cran 6) · halo un étage de moins (cran 7) ; les crans suivants
       n'ajoutent rien, le dernier (kMax) coupe le halo, comme avant. Rien n'est réalloué ni recompilé (un compteur d'images, un nombre de passes) ;
       (2nd tour, 18/11, contrôle) les « traits d'air ×0,7 / ×0,5 » sont RETIRÉS : `emiVit` ne tourne que sous `?traits=0` (TRAITS_NEUFS), ils ne changeaient aucun pixel ;
       les filets de vitesse du shader final non plus (éteints dès le cran 5 : FLOU_OK faux → uSpeed 0) ; la taille du halo ou de l'ombre réalloue ; l'ombre porte la caisse ;
     · un cran de décor au plus toutes les `QL_DOUX.res` ms (10 s) dans la descente (`qlDoux`), comme un cran de résolution sous le doux ;
     · si l'état thermique change sans pas de l'échelle, `vdaVeille` (boucle-1, une fois par seconde) repose le cran : résolution et décor suivent l'état ;
     · l'effondrement ne retire plus la loupe de la caisse (rendu/loupe-caisse.js `loupeChaud`) : elle ne part qu'à critical.
   Critical, nominal, fair, hors profil, ordinateur : l'échelle d'avant. Exception : `gdxLourd()` (N2+ seulement, la mesure a vu une image trop chère à serious : l'échelle
   d'avant). `?sans=voituredabord` = tout comme avant, au bit près. `dbgVoitureDabord()` : l'état ; `dbgVoitureDabord({effondre:1})` pose l'effondrement (banc). */
const VDA_ON=!/[?&]sans=[^&]*\bvoituredabord\b/.test(location.search);
const VDA_DECOR=['ciel 1/8','halo un étage de moins'];
const VDA={d:0,tient:false,bascules:0,pT:-1e9,vT:0};
function vdaTient(){if(!VDA_ON)return false;
  try{if(!gdxOn())return false;const th=MOB_S.thermo|0,t=MOB_P.t|0,cr=gdxCrit();if(th>=3||t>=cr||(th<2&&t<2))return false;if(gdxLourd())return false;return true;}catch(e){return false;}}
function vdaDecor(k,b){ /* le décor que vaut le cran k sous LA VOITURE D'ABORD (0 : rien) — appelé par qlPose */
  const t=vdaTient();if(t!==VDA.tient){VDA.tient=t;VDA.bascules++;}
  const d=t&&k>QL.N_EFF?Math.max(0,Math.min(VDA_DECOR.length,k-QL.N_EFF,b.kMax-QL.N_EFF-1)):0;VDA.d=d;
  IMG_DYN.vdaCiel=d>=1?8:0;IMG_DYN.vdaMips=d>=2?1:0;return d;}
function vdaVeille(now){if(!VDA_ON||now-VDA.vT<1000)return;VDA.vT=now;if(vdaTient()!==VDA.tient)qlPose(QL.k);} /* l'état a changé sans pas de l'échelle : on repose le cran (boucle-1) */
window.dbgVoitureDabord=function(o){if(o&&o.effondre!=null)QL.effondre=!!o.effondre;
  let L=null;try{L={on:LOUPE.on,ok:LOUPE.ok,chaud:loupeChaud(),bw:LOUPE.bw,bh:LOUPE.bh};}catch(e){}
  return {on:VDA_ON,tient:vdaTient(),d:VDA.d,decor:VDA_DECOR.slice(0,VDA.d),bascules:VDA.bascules,k:QL.k,effondre:QL.effondre,dpr:+curDPR.toFixed(3),
    ciel:IMG_DYN.vdaCiel,mips:IMG_DYN.vdaMips,halo:!!(bloomPass&&bloomPass.enabled),loupe:L};};
function qlDpr(k,b){ // la résolution que vaut le cran k
  if(k<=QL.N_EFF||vdaTient())return b.cap; /* (LA VOITURE D'ABORD) à serious la résolution reste au plafond */
  if(k<=b.kNet)return b.cap-(b.cap-b.pl)*(k-QL.N_EFF)/Math.max(1,b.nA);
  return Math.max(b.bas,b.pl-(b.pl-b.bas)*(k-b.kNet)/Math.max(1,b.nB));}
const QL_OMB_REL=!/[?&]sans=[^&]*qlombre/.test(location.search); /* `?sans=qlombre` = l'ombre absolue d'avant (768 / 512) à tous les niveaux */
function qlOmbreBas(om,n){const L=[512,768,1024,1280];let i=L.length-1;while(i>0&&L[i]>om)i--;return L[Math.max(0,i-n)];} /* n crans d'ombre sous `om` (les tailles que QL.ombres garde : rien ne se réalloue) */
/* ===== LE GOUVERNEUR DOUX (2026-11-14, Sacha : « les graphismes ne sont pas au maximum » ; mesuré build 116) — la part de l'échelle QL (voir moteur/gouverneur-paliers.js) =====
   Sur téléphone profilé (`gdxOn()`), en course, l'état thermique ne force plus l'échelle : c'est elle qui baisse la résolution, sur la MESURE. Pour qu'elle le fasse sans à-coups :
     · un pas de la règle (moteur/boucle-1.js) ne change la résolution que d'UN cran (vers le bas comme vers le haut) ; les crans d'effets (0 à N_EFF) restent libres ;
     · la résolution ne change pas plus d'une fois toutes les `QL_DOUX.res` ms (10 s) — un pas refusé garde ses crans d'effets et oublie son essai (sinon l'essai raté
       poserait un plafond de 45 s) ; le RETOUR d'un essai qui n'a rien rapporté (le cran d'avant rendu) et le choix du joueur (qlReprise) passent toujours ;
     · la remontée attend `QL_DOUX.tenu` (20 s) d'image tenue depuis le dernier changement de cran (le gel, moteur/cadence.js `gdxGel`).
   Ombre du N1 à serious et plus : jamais au-dessus de ce que le gouverneur a posé (le cran 2 de l'échelle posait 768 sur un 512). HAUTE : la borne de deux crans tient jusqu'à critical — SAUF quand la mesure a vu, à serious, une image trop chère (`prfLourd`, 2026-11-14 : L'IMAGE LOURDE À SERIOUS, gouverneur-paliers.js).
   `?sans=gouvdoux` = l'échelle d'avant. */
const QL_DOUX={res:10000,tenu:20000};
function prfDoux(){try{return gdxOn();}catch(e){return false;}}
function prfCrit(){try{return gdxCrit();}catch(e){return 2;}}
function prfLourd(){try{return gdxLourd();}catch(e){return false;}} /* (2026-11-14, L'IMAGE LOURDE À SERIOUS, moteur/gouverneur-paliers.js) vrai : à serious la mesure a vu une image trop chère, la borne HAUTE (hauteK) ne tient plus — l'échelle peut retirer de la résolution */
function qlDoux(k,b){if(k===QL.k||VHD.on||QL.force||!(curDPR>0)||!prfDoux())return k;
  let en=false;try{en=started&&!gameOver;}catch(e){}if(!en)return k;
  const N=QL.N_EFF,r0=qlDpr(QL.k,b),tot=performance.now()-(QL.dT||-1e9)<QL_DOUX.res;
  if(k>QL.k){k=Math.min(k,Math.max(QL.k,N)+1);if(tot&&qlDpr(k,b)<r0-.001)k=Math.max(QL.k,Math.min(k,N)); /* la descente : un cran de résolution, pas avant 10 s */
    if(vdaTient()&&k>Math.max(QL.k,N)){if(performance.now()-VDA.pT<QL_DOUX.res)k=Math.max(QL.k,N);else VDA.pT=performance.now();} /* (LA VOITURE D'ABORD) un cran de décor au plus toutes les 10 s */
    if(QL.essai&&QL.essai.k0===QL.k&&!(qlDpr(k,b)<r0-.001))QL.essai=null;return k;}
  if((QL.plafT||0)>(QL.roseT||0))return k; /* le retour d'un essai raté (boucle-1 : plafT posé à cette image) : le cran d'avant, tout de suite */
  if(QL.k>N){k=Math.max(k,QL.k-1);if(tot&&qlDpr(k,b)>r0+.001){k=QL.k;if(PRF.T.n9)QL.roseT=Math.max(QL.plafT||0,performance.now()-6001);}} /* la remontée : un cran de résolution, pas avant 10 s — (2026-11-15, relecture n9) une remontée REFUSÉE n'arme plus la détection « remonté puis retombé » (boucle-1 vient de poser QL.roseT : il passe à plus de 6 s, jamais sous QL.plafT, pour que le retour d'un essai raté ne passe pas outre le doux ; `?sans=roset` = sans) */
  return k;}
function qlOmbN1(k){const g9=gpN1()&&PAL.imgOn('b'),a=g9?(k>=4?768:QL.ombre0):k>=4?512:k>=2?768:QL.ombre0; /* (2026-12-14, GRAPHPLUS) N1 de la classe 1 : 1024 aux crans 0-3, 768 au-delà */let p9=false;try{p9=pilOn();}catch(e){}return (prfDoux()&&prfGouv()>=2)||p9?Math.min(QL.ombre0,a):a;} /* (2026-11-17, LE PILOTE, vu au banc) sous le pilote aussi : au N1 le cran 8 (ombre 512, plancher QL 2) remontait l'ombre à 768 */ /* N1 et hors profil : 768 / 512 absolus ; sous le gouverneur doux à serious+, bornés par ce qu'il a posé */
function qlPose(k){ const b=qlBornes();k=Math.max((VHD.on||QL.force)?0:PAL.b('qlMin',0),Math.min(b.kMax,k|0));k=qlDoux(k,b); /* (2026-11-14, LE GOUVERNEUR DOUX) voir qlDoux */if(PRF.on){if(PRF.q==='haute'&&!VHD.on&&!QL.force&&prfGouv()<(prfDoux()?prfCrit():2)&&!prfLourd())k=Math.min(k,PRF.T.hauteK);} /* (2026-11-14, PROFIL) HAUTE : deux crans au plus (accrocs acceptés) ; dès que le gouverneur de chaleur est au palier « sérieux » ou plus, son plancher (qlMin) garde la main */else if(qHaute())k=0;if(k!==QL.k)QL.kT=performance.now();QL.k=k; /* (OPTIMISATION) HAUTE : jamais baissé */ if(POSTE_NEUF&&(!VHD.on||qHaute())&&pcLissePeut())LISSE.coupe=pcLisse(k)?0:1; /* (2026-12-25) le lissage temporel suit LE CRAN, d'où qu'il vienne : un cran posé au chargement le coupe, IMAGE = HAUTE le rend. La vitrine du menu n'y touche pas : l'allumer ou l'éteindre réalloue la cible de la 3D */ // (2026-10-14, passe perf mobile) le cran sous lequel ce palier ne remonte pas — voir LE DÉPART AU BON CRAN
  const om=VHD.on?VHD.ombre:POSTE.fixe?QL.ombre0:(PRF.on&&PRF.n>=2&&QL_OMB_REL)?(k>=2?Math.min(QL.ombre0,qlOmbreBas(PRF.T.n[PRF.n].ombre,k>=4?2:1)):QL.ombre0):qlOmbN1(k); /* (2026-11-14, lot juge) sous profil N2-N4 l'échelle retire des crans d'ombre AU NIVEAU (cran 2 : un de moins, cran 4 : deux), sans jamais remonter au-dessus de ce que le gouverneur a posé ; N1 et hors profil : 768 / 512 absolus, comme avant */ /* (2026-11-11) Mac (POSTE.fixe) : ni carte d'ombre ni cibles du halo refaites en course — zéro allocation graphique à chaud */ // (2026-09-28) l'ACCUEIL en haute définition a sa carte d'ombre à lui (voir VHD)
  if(sun.shadow.mapSize.x!==om){const a9=sun.shadow.mapSize.x,C9=QL.ombres||(QL.ombres={});if(sun.shadow.map){if(a9<=1280||(OMBC.fine&&a9===QL.ombre0))C9[a9]=sun.shadow.map; /* (25/12/2026) l'ombre fine de l'ordinateur (2048) se garde aussi : revenir du cran 2 ne la réalloue pas en course */else sun.shadow.map.dispose();} /* (P2, bascules gratuites) les cartes ≤ 1280 se GARDENT par taille : revenir à 768/512/1024 ne réalloue plus rien (les grandes de la vitrine, elles, sont libérées) */if(!C9[om])try{if(pilOn()){const o9=pilOu();PILO.nOmb[o9]=(PILO.nOmb[o9]|0)+1;}}catch(e){} /* (2026-11-17, LE PILOTE) une carte d'ombre jamais vue : comptée avec son moment (préchauffées, il n'y en a plus en course) */sun.shadow.map=C9[om]||null;sun.shadow.mapSize.set(om,om);renderer.shadowMap.needsUpdate=true;} // zéro recompilation
  let vr9=0;try{vr9=pilVerrouV();}catch(e){} /* (2026-11-17, LE PILOTE DE QUALITÉ, étape 2) LE VERROU DE LA RÉSOLUTION : en course (2), ni la toile ni les cibles du halo ne se refont ; au portail (1), le halo oui, la toile non. Ce qui est refusé devient une DETTE, payée au prochain moment sous voile (départ, mort, pause, menu). Une toile à refaire d'office (curDPR < 0 : sortie de la vitrine, reprise) passe toujours. `?sans=pilverrou` = sans */
  const gb9=k<3&&!VHD.on&&!IMG_REGLE0.ok&&BLOOM_BASE===.5&&gpN1()&&PAL.imgOn('a')?2:1 /* (2026-12-14, GRAPHPLUS vague 2) le halo du N1 de la classe 1 en pleine résolution aux crans 0-2 */,br=gb9*(k>=3&&!POSTE.fixe?.75:1)*BLOOM_BASE*(VHD.on?mchHalo():1); /* (2026-11-18, LE MENU AU CHAUD) la vitrine au chaud : halo en ½ résolution */if(br!==BLOOM_RES){if(vr9===2&&curDPR>0){try{PILO.dBloom=1;}catch(e){}}else{BLOOM_RES=br;if(bloomPass&&bloomPass._W){bloomPass.setSize(bloomPass._W,bloomPass._H);try{if(pilOn()){const o9=pilOu();PILO.nBloom[o9]=(PILO.nBloom[o9]|0)+1;}}catch(e){}}}}
  FLOU_OK=k<5;vdaDecor(k,b); /* (LA VOITURE D'ABORD) les crans du décor */
  if(bloomPass)bloomPass.enabled=!REDUCED_MOTION&&k<b.kMax&&!PAL.b('bloomOff',0); /* (2026-10-24, allègement mobile) palier 0 : plus de bloom du tout (une passe plein écran de moins) — `?bloom=1` le rend */
  if(k<1&&renderer.shadowMap.autoUpdate===false)renderer.shadowMap.autoUpdate=true;
  const d=VHD.on?VHD.dpr:Math.min(qlDpr(k,b),devicePixelRatio);if(Math.abs(d-curDPR)>.001&&vr9&&curDPR>0){try{PILO.dDpr=1;}catch(e){}}else if(Math.abs(d-curDPR)>.001){curDPR=d;QL.dT=performance.now(); /* (2026-11-14, LE GOUVERNEUR DOUX) l'heure du dernier changement de résolution */applyDPR();}
  QUAL_MED=k>0;QUAL_LOW=!!bloomPass&&!bloomPass.enabled&&!REDUCED_MOTION;return k;}
function qlReprise(){ // RAPIDE⇄NETTE : le choix du joueur rend la pleine résolution tout de suite (les crans invisibles restent, l'échelle redescendra si besoin)
  PRF.repr=0; /* (2026-11-14, intégration) la reprise que prfSuit attendait est faite */QL.mur=0;QL.murT=0;QL.roseT=0;QL.up=0;QL.efT=0;QL.effondre=false;QL.essai=null;QL.plafT=0;curDPR=-1;qlPose(Math.min(QL.k,QL.N_EFF));}
window.dbgNette=function(){ const b=qlBornes(),pt=innerWidth*innerHeight,S9=(typeof SAVE!=='undefined'&&SAVE.d)||{}; // (2026-10-14, passe perf mobile) banc : la définition et ce qu'elle coûte en pixels — voir NETTE PAR PALIER
  return {palier:PAL.n,q:S9.q,choisi:S9.qChoisi|0,netDefaut:PAL.b('qNetDefaut',0),dpr:+devicePixelRatio.toFixed(2),cap:+DPR_CAP.toFixed(2),pl:+b.pl.toFixed(2),bas:+b.bas.toFixed(2),
    curDPR:+curDPR.toFixed(2),cran:QL.k,kNet:b.kNet,kBas:b.kBas,vhd:VHD.on,px:Math.round(pt*curDPR*curDPR),pxCap:Math.round(pt*b.cap*b.cap),pxPl:Math.round(pt*b.pl*b.pl),pxBas:Math.round(pt*b.bas*b.bas),
    budgets:{dprNetCap:PAL.B.dprNetCap,dprNet:PAL.B.dprNet,dprNetBas:PAL.B.dprNetBas,qNetDefaut:PAL.B.qNetDefaut}};};
/* L'ACCUEIL EN HAUTE DÉFINITION — VHD (2026-09-28, Sacha : « est-ce que tu peux pousser les graphismes au max, juste pour l'écran
   d'accueil »). Toute l'échelle QL est taillée pour la COURSE (60 i/s sous la pluie de particules, à 1 400 km/h) ; la vitrine, elle,
   c'est une caisse arrêtée sur une route, sous un ciel — une AFFICHE. Tant que l'accueil est à l'écran (vitrine qui tourne : ni
   garage, ni course), on y met tout ce que la machine a :
     · la RÉSOLUTION PLEINE de l'écran — et au-delà sur l'ordi : sur-échantillonnée ×1,5 (anticrénelage par le haut), sous un
       budget de pixels (8,3 M = la 4K sur l'ordi, 3,2 M = un iPhone plein sur téléphone, où l'on s'arrête à la densité de l'écran).
       ⚠ Dans la COLONNE de l'ordi, `devicePixelRatio` = le zoom du cadre (2,3 sur 1 920 px) : le jeu d'ordinaire calculait sa 3D à
       1 ou 1,5 et l'ÉTIRAIT — c'est le gros du flou que l'on voyait sur PC ;
     · l'OMBRE en carte 4096 (2048 sur téléphone) au lieu de 1024-1280 : la caisse pose sur le bitume avec une ombre au trait ;
     · le FILTRAGE de la route et de sa peinture au maximum de la carte (×16) — on la regarde rasante, c'est là qu'elle se lit ;
     · l'échelle QL au cran 0 (bloom plein, flou, ombre pleine) et MISE EN VEILLE : c'est VHD qui tient la résolution.
   FILET : si la machine ne suit pas (plus d'un quart des images au-delà de 22 ms, hors cadence 30 Hz imposée), la résolution de
   la vitrine descend d'un cran (×0,8) toutes les 1,5 s, jamais sous le plafond ordinaire. En sortant (garage, départ de course),
   tout revient À L'IDENTIQUE : l'échelle reprend le cran qu'elle avait, sa carte d'ombre et sa résolution. Les bascules tombent
   sous le volet (ecranWipe) : la réallocation des cibles ne se voit pas. `?hd=0` coupe le mode (comparer) ; `dbgVHD()` le décrit. */
const VHD={on:false,dpr:1,max:1,ombre:2048,t:0,k0:0,lT:0,bT:0,sT:0,mur:0,murT:0,monteT:0,bride:0,log:[],bas:0,haut:0,off:/[?&]hd=0/.test(location.search)}; // (2026-10-13) max = la pleine définition de cet écran ; lT/bT = lenteur/marge TENUES ; sT = sonde en cours ; mur = le cran qui vient d'échouer (voir LE FILET v2)
/* ===== LA VITRINE À LA MESURE DE L'ÉCRAN (2026-10-24, passe perf PC : « la carte graphique sature au menu et à l'écran de fin ») =====
   MESURÉ par le chef (Mac M4, Chrome, colonne 844×390 zoomée ×1,536 → devicePixelRatio 3,07 DANS le jeu, l'écran en montre 2592×1198) :
   le sur-échantillonnage ×1,5 de l'ordi (voir VHD : l'anticrénelage par le haut) bute sur le plafond 4 → toile 3376×1560 = 5,27 M de
   pixels, 1,69× ce que l'écran affiche (la page les réduit ensuite en bilinéaire), ombre 4096 → GPU 22 ms/image au menu (p90 42) et
   49,5 ms à l'écran de fin (p90 62), où la lecture de la carte moteur attend la puce (34 % du fil principal).
   `?vhdecran=1` (ORDI seulement, TEL_NATIF faux) : la vitrine jamais au-delà des pixels RÉELS de l'écran — plafond = devicePixelRatio du
   document du jeu, zoom du cadre compris → 2591×1197 = 3,10 M de pixels (−41 %, halo compris : sa base est taillée sur la toile) ;
   `?vhdecran=2` : pareil + ombre de la vitrine 2048 au lieu de 4096 (4× moins de texels de profondeur remplis et écrits à chaque image).
   C'est un changement d'image (anticrénelage, bord de l'ombre) : Sacha l'a regardé en ligne et l'a gardé — `=2` par défaut (voir VHE_MODE). Le téléphone
   (TEL_NATIF) et les tables PAL ne changent pas d'un bit. `dbgVhdEcran()` chiffre la toile d'avant/après sur l'écran du banc. */
/* (2026-10-24, Sacha, après avoir regardé ?vhdecran=2 sur le site : « c'est bon, active-le par défaut sur ordi ») LA VARIANTE 2 PAR DÉFAUT sur l'ordi :
   les pixels de l'écran + ombre 2048 (menu : GPU 16 → 6,4 ms, 53 → 59 i/s). `?vhdecran=0` = l'ancienne vitrine (×1,5, ombre 4096), `?vhdecran=1` = sans l'ombre 2048. */
const VHE_MODE=TEL_NATIF?0:(function(){const m=/[?&]vhdecran=([012])\b/.exec(location.search);return m?+m[1]:2;})();
window.dbgVhdEcran=function(){ const px=Math.max(1,innerWidth*innerHeight),bud=TEL_NATIF?PAL.b('vhdPx',3.2e6):VHD_PX_PC,f9=function(d){return Math.max(DPR_CAP,Math.min(d,Math.sqrt(bud/px),4));},a9=f9(devicePixelRatio*(TEL_NATIF?1:1.5)),b9=f9(devicePixelRatio);
  return {mode:VHE_MODE,tel:TEL_NATIF,pc4k:PC_4K,ecran:ECRAN,retina:RETINA_OK,pcMin:PC_MIN,pcPx:PC_PX,vhdPx:VHD_PX_PC,vhd:VHD.on,dprEcran:+devicePixelRatio.toFixed(3),dprAvant:+a9.toFixed(3),dprApres:+b9.toFixed(3),pxEcran:Math.round(px*devicePixelRatio*devicePixelRatio),pxAvant:Math.round(px*a9*a9),pxApres:Math.round(px*b9*b9),
    toile:[renderer.domElement.width,renderer.domElement.height],ombre:sun.shadow.mapSize.x,bloom:bloomPass&&bloomPass.renderTargetsHorizontal?[bloomPass.renderTargetsHorizontal[0].width,bloomPass.renderTargetsHorizontal[0].height]:null};};
/* ===== L'ÉCRAN DE FIN DE L'ORDI À LA RÉSOLUTION DE LA COURSE (2026-10-24, passe perf PC : « la carte graphique sature à l'écran de fin ») =====
   MESURÉ (Mac M4, cadre bureau, `dbgCout`) : à la mort la vitrine HD s'allume (`vhdMort` RÉCENT) — toile 3376×1560 (5,27 M de pixels), ombre 4096,
   halo 1418×655 — et la carte graphique passe de 4 ms (course) à 49,5 ms par image (p90 62) ; la lecture de la carte moteur attend derrière
   (34 % du fil principal, 48 images > 50 ms en 13 s). Or dans la colonne le voile de l'écran de fin (`body.touch #overlay[data-ecran="dead"]::before`,
   opacité .9, charte-2-ecrans.css) couvre la scène à 90 % : on payait la haute définition d'une image qu'on voit à 10 %. Sur l'ORDI (TEL_NATIF faux),
   l'écran de fin garde la toile, l'ombre et le halo de la course (×7 moins de pixels), et ni la mort ni le REJOUER ne réallouent plus les cibles.
   Le téléphone et les tables PAL ne changent pas. `?pcmort=0` = la haute définition à la mort, comme avant. */
/* ===== LE TÉLÉPHONE AU FRAIS (2026-10-24, passe perf, Sacha : « trouve un moyen de ne plus le faire chauffer » — et, pour le menu à 30 i/s : « oui, 30 i/s hors course ») =====
   Sa partie enregistrée sur l'iPhone 13 Pro (enregistreur, 164 s) : 30-40 i/s dès la 1re minute, 17-22 à la fin, la qualité qui descend au cran 9 — un téléphone qui chauffe
   se bride, et tout ce qu'il calcule pour rien hors course le chauffe pour la partie suivante. Sur un VRAI téléphone (TEL_NATIF), tous paliers : l'accueil, le garage et la
   boutique à 30 i/s (le `hors30` des vieux paliers, voir HC dans cadence.js) ; l'écran de fin à la résolution de la course (PCM_ON, ci-dessous : la vitrine HD ne s'y allume
   plus sous le voile à 90 %) ; la scène derrière l'écran de fin une image sur deux au moins (`mortImg`). La COURSE n'est pas touchée. L'ordi ne change pas.
   `?frais=0` = comme avant. */
const PFR_ON=TEL_NATIF&&!/[?&]frais=0\b/.test(location.search);
const PCM_ON=(!TEL_NATIF||PFR_ON)&&!/[?&]pcmort=0\b/.test(location.search); /* (2026-10-24) le téléphone aussi, par le mode frais */
/* (2026-11-07, Perf 3 — P5, Sacha : « pousse l'opti au max ») LA VITRINE PLAFONNÉE SUR UN VRAI TÉLÉPHONE : accueil, garage, inventaire et boutique rendent la 3D en continu ; sur TEL_NATIF, tous paliers, la toile de la vitrine ne dépasse plus la densité 2 (`PAL.B.vhdDprTel`) et sa carte d'ombre 1024 (`PAL.B.vhdOmbreTel`) — le téléphone chauffait déjà au menu. L'ORDINATEUR ne change pas. `?menu=max` rend toute la passe menus d'avant (vitrine, 30 i/s en repos, photos). */
const MENU_MAX=/[?&]menu=max\b/.test(location.search);
PAL.B.vhdDprTel=[2,2,2];PAL.B.vhdOmbreTel=[1024,1024,1024];
/* (2026-12-24) LA VITRINE D'UN ORDINATEUR MODESTE : l'accueil partait à 4,2 Mpx et une ombre 2048 sur toutes les machines, puis perdait 20 % toutes les 1,5 s. Une carte qui ne tient pas tous les pixels en course (mesurée ou apprise :
   POSTE.mpx0, voir postePrevoit) y part à 1,6 fois ce qu'elle tient ; les autres : inchangé. Le filet reste par-dessus, dans les deux sens. */
function posteVitrine(){const m=POSTE_NEUF&&POSTE.auto?POSTE.mpx0||[.9,1.2,1.6,0][POSTE.r]:0;return m>0?Math.min(VHD_PX_PC,Math.max(.6e6,m*1.6e6)):VHD_PX_PC;}
function vhdDpr(){ const px=Math.max(1,innerWidth*innerHeight),v9=PRF.on&&PRF.pc?PRF.T.vhd[PRF.nMax]:null /* (2026-11-14, PROFIL) image PC : la vitrine dans le budget de la classe */,bud=v9?v9.px:TEL_NATIF?PAL.b('vhdPx',3.2e6):posteVitrine(); // (2026-10-14) le budget du téléphone se taille sur son palier (voir LE DÉPART AU BON CRAN)
  return Math.max(DPR_CAP,Math.min(devicePixelRatio*(TEL_NATIF||VHE_MODE||(window.CC_DPR_CADRE&&/[?&]vhd15=0\b/.test(location.search))?1:1.5),Math.sqrt(bud/px),(TEL_NATIF&&!MENU_MAX)?(v9?v9.dpr:PAL.b('vhdDprTel',2)):4));} /* (2026-10-24, passe perf PC) `?vhdecran=1|2` : sans le ×1,5 sur l'ordi (voir LA VITRINE À LA MESURE DE L'ÉCRAN) */
function vhdAniso(on){ const m=renderer.capabilities.getMaxAnisotropy(),n=on?m:Math.min(IMG_TEL?4:8,m); /* (2026-11-14) IMG_TEL : l'image PC du profil a l'anisotropie de l'ordi */
  for(const t of [ASPH_TEX,LIGNE_TEX])if(t&&t.anisotropy!==n){t.anisotropy=n;t.needsUpdate=true;}}
function vhdBascule(on){ if(VHD.off||on===VHD.on)return;
  if(on){VHD.k0=QL.k;VHD.dpr=VHD.max=vhdDpr();VHD.lT=VHD.bT=VHD.sT=0;MCH.on=mchVoulu();VHD.ombre=mchOmbre(Math.min(TEL_NATIF?(MENU_MAX?PAL.b('vhdOmbre',2048):(PRF.on&&PRF.pc)?PRF.T.vhd[PRF.nMax].ombre:Math.min(PAL.b('vhdOmbre',2048),PAL.b('vhdOmbreTel',1024))):VHE_MODE===2?2048:4096,renderer.capabilities.maxTextureSize));VHD.t=0;VHD.on=true;mchMips();curDPR=-1;qlPose(0);} /* (LE MENU AU CHAUD) à l'entrée de la vitrine, l'état du téléphone décide de l'ombre et du halo */
  else{VHD.on=false;mchMips();curDPR=-1;qlPose(VHD.k0);}
  vhdAniso(on);}
/* ===== LE MENU AU CHAUD — MCH (2026-11-18, lot menuchaud, Sacha : « sur l'interface, le jeu, tout ça, il y a encore pas mal de freeze » ; « je préférais que ça soit la map
   qui baisse en qualité en priorité et que la voiture soit toujours le plus nette ») =====
   LU (plan chaleur du 18/11) : au menu, au garage et à la boutique la vitrine rend 1,32 M de pixels (2,6 fois une course) avec une ombre 1024 et 30 i/s même à SERIOUS
   (L'ACCUEIL FLUIDE, cadence.js) : le téléphone chauffe entre deux courses au lieu de refroidir. Désormais, sur un VRAI téléphone (TEL_NATIF), état thermique SERIOUS ou plus
   (`window.__ccThermique` ≥ 2, ou le capteur lu par le gouverneur) :
     · la vitrine GARDE sa résolution (VHD.dpr, densité 2) : la voiture reste aussi nette ;
     · le DÉCOR baisse : carte d'ombre 768 au lieu de 1024 (une taille que QL.ombres garde : rien ne se réalloue au retour), halo en ½ résolution (sa taille à l'écran est
       normée : HALO_LOG, triptyque-bloom.js) et 2 étages au plus ;
     · la bascule de l'ombre et du halo tombe SOUS LE VOLET (ecranWipe couvre l'écran) ou à l'entrée de la vitrine : jamais sous les yeux ;
     · au repos (aucun geste depuis 10 s), le menu tourne à 15 i/s réguliers (66,7 ms, cadence.js hcRepos) ; le premier toucher rend les 60 i/s (HC GESTE), puis 30.
       Un doigt sur la caisse (garageDrag, le donut BURN, la boutique GBQ) compte toujours comme un geste : jamais 15 i/s sous le doigt.
   Nominal, fair, ordinateur, `?menu=max` : rien ne change. `?sans=menuchaud` = comme avant. `dbgMenuChaud()` : l'état ; `dbgMenuChaud(1|0)` force l'état chaud / froid et
   le pose tout de suite (banc) ; `dbgMenuChaud(null)` rend la main au capteur. */
const MCH_ON=TEL_NATIF&&!MENU_MAX&&!/[?&]sans=[^&]*\bmenuchaud\b/.test(location.search);
const MCH={on:false,force:null,n:0,repos:10000,ombre:768,halo:.5,mips:2};
function mchVoulu(){if(!MCH_ON)return false;if(MCH.force!=null)return !!MCH.force;
  let th=+window.__ccThermique||0;try{if(MOB_S.capteur)th=Math.max(th,MOB_S.thermo|0);}catch(e){}return th>=2;}
function mchOmbre(om){return MCH_ON&&MCH.on?Math.min(om,MCH.ombre):om;}
function mchMips(){IMG_DYN.mchMips=MCH_ON&&MCH.on&&VHD.on?MCH.mips:0;}
function mchHalo(){return MCH_ON&&MCH.on&&VHD.on?MCH.halo:1;} /* qlPose : la part du halo de la vitrine au chaud */
function mchPose(v){if(!MCH_ON||v===MCH.on)return;MCH.on=v;MCH.n++;if(!VHD.on)return; /* hors vitrine : l'entrée de la vitrine posera l'état */
  VHD.ombre=v?Math.min(VHD.ombre,MCH.ombre):Math.min(TEL_NATIF?(PRF.on&&PRF.pc)?PRF.T.vhd[PRF.nMax].ombre:Math.min(PAL.b('vhdOmbre',2048),PAL.b('vhdOmbreTel',1024)):VHE_MODE===2?2048:4096,renderer.capabilities.maxTextureSize);
  mchMips();qlPose(0);} /* VHD.dpr ne bouge pas : la toile n'est pas réallouée, seuls l'ombre et le halo changent */
function mchVolet(){if(MCH_ON)mchPose(mchVoulu());} /* appelé par ecranWipe quand le volet couvre l'écran */
window.dbgMenuChaud=function(f){if(f!==undefined){MCH.force=f==null?null:!!f;mchPose(mchVoulu());}
  let H=null;try{H={per:HC.per,on:HC.on,calme:Math.round(performance.now()-HC.gT)};}catch(e){}
  return {actif:MCH_ON,voulu:mchVoulu(),on:MCH.on,force:MCH.force,poses:MCH.n,vhd:VHD.on,dpr:+curDPR.toFixed(3),vhdDpr:+VHD.dpr.toFixed(3),ombre:sun.shadow.mapSize.x,halo:bloomPass&&bloomPass.enabled?BLOOM_RES:0,
    etages:bloomPass?Math.min(bloomPass.nMips,bloomPass._nM||bloomPass.nMips,IMG_DYN.mchMips||9):null,toile:[renderer.domElement.width,renderer.domElement.height],cadence:H};};
function vhdMonte(now,vrai){ // (2026-10-13, LE FILET v2) un cran de netteté qui revient (×1,25), jamais au-delà de l'écran ni vers le cran qui vient d'échouer ;
  // vrai = le coût mesuré par la sonde (ms) : on ne monte que si l'image agrandie (coût ∝ pixels, pessimiste) tient encore sous 14 ms
  const d9=Math.min(VHD.max,VHD.dpr*1.25);if(VHD.murT&&now-VHD.murT<45000&&d9>VHD.mur-.02)return false;
  if(d9<VHD.dpr+.02||(vrai&&vrai*(d9/VHD.dpr)*(d9/VHD.dpr)>14))return false;VHD.dpr=d9;VHD.haut++;VHD.monteT=now;vhdNote(now,'monte');curDPR=-1;qlPose(0);return true;}
function vhdNote(now,quoi){VHD.log.push([Math.round(now/100)/10,quoi,+VHD.dpr.toFixed(2),+QLR.vrai.toFixed(1),+QLR.p75.toFixed(1),+QLR.p90.toFixed(1)]);if(VHD.log.length>12)VHD.log.shift();} // (banc) dbgVHD().journal
let VHD_RZ=0;addEventListener('resize',function(){if(!VHD.on)return;const f9=function(){if(!VHD.on)return;const d9=vhdDpr();VHD.dpr=VHD.max=d9;VHD.murT=0;if(TEL_NATIF||Math.abs(d9-curDPR)>.001){curDPR=-1;qlPose(0);}};if(TEL_NATIF){f9();return;}clearTimeout(VHD_RZ);VHD_RZ=setTimeout(f9,150);}); /* (2026-12-10, passe debug Vercel) L'ORDI QUI RETAILLE SA FENÊTRE AU MENU : chaque resize (et la page-cadre en renvoie un de plus à chacun des siens) réallouait d'un coup la toile 3D et toutes les cibles du halo (curDPR=-1 → setPixelRatio), en plus de la retaille regroupée de la même image. Sur l'ordi : une seule relecture 150 ms après le dernier resize, et rien n'est réalloué si la densité de la vitrine n'a pas bougé (la taille suit déjà par la retaille regroupée de palier-appareil.js). Le vrai téléphone : inchangé. */ // téléphone tourné, fenêtre retaillée : le budget de pixels se recalcule
/* LE DÉPART AU BON CRAN, PAR PALIER (2026-10-14, passe perf mobile — voir PAL). MESURÉ (iPhone 7 émulé 667×375, avant) : l'accueil était
   calculé en 1067×600 avec une carte d'ombre 2048 (le budget VHD « téléphone » = 3,2 M de pixels, celui d'un iPhone 15 Pro), l'écran de fin
   de partie pareil — avec le niveau entier derrière (~1 M de triangles) —, puis chaque course repartait du cran 0 (ombre 1024, halo plein,
   flou radial) et l'échelle QL mettait des dizaines de secondes de saccades à redescendre, un cran toutes les 1,1 s. À CHAQUE partie.
   Un vieux téléphone commence désormais LÀ OÙ IL FINISSAIT :
     · qlDepart : le cran posé au démarrage — ANCIEN : les 5 allègements « invisibles » d'emblée (ombre 512, halo ¾, plus de flou radial) ;
       MOYEN : ombre ½ en vol + ombre 768 ; RÉCENT : cran 0, comme avant. L'échelle descend toujours plus bas si besoin ;
     · qlMin : le cran sous lequel l'échelle ne REMONTE pas. Sur l'ANCIEN, 4 (ombre 512 + halo ¾ tenus) : chaque remontée réalloue une carte
       d'ombre et des cibles — un à-coup — pour les reperdre dix secondes plus tard au premier envol. Le flou radial, lui, peut revenir ;
     · vhdPx / vhdOmbre : l'accueil haute définition garde sa belle caisse (Léo, 10/10) mais à la mesure de la puce — ANCIEN : 0,45 M de
       pixels (≈ densité 1,3 sur un iPhone 7) et ombre 1024 ; MOYEN et RÉCENT : 1,4 M et 2048 (3,2 M jusqu'au 20/10 : accrocs au garage sur iPhone 15). Le FILET de VHD
       (baisse ×0,8 si l'image traîne) reste par-dessus ;
     · vhdMort : l'écran de fin de partie en haute définition ? RÉCENT seulement — sur les deux autres il garde la résolution et les crans
       de la course (plus de réallocation des cibles et de la carte d'ombre à chaque mort ET à chaque REJOUER).
   `dbgQual(k)` (banc) passe outre qlMin. `?palier=2` rend exactement le comportement d'avant. */
PAL.B.bloomOff=[/[?&]bloom=1/.test(location.search)?0:1,0,0];PAL.B.qlDepart=[5,2,0];PAL.B.qlMin=[4,0,0];PAL.B.vhdPx=[.45e6,1.4e6,1.4e6]; /* (2026-10-20, Léo) MOYEN et RÉCENT plafonnés à 1,4 M (densité ~2 sur iPhone 15) : à 3,2 M (densité 3) le garage et la boutique tombaient à 41-58 i/s avec des accrocs de 200-700 ms, mesuré sur l'iPhone 15 de Léo le 16/10 ; c'est le réglage de son appli */PAL.B.vhdOmbre=[1024,2048,2048];PAL.B.vhdMort=[0,0,1];
/* (2026-12-24) le cran d'où part l'ordinateur : le premier dont l'image tient dans les pixels que sa carte tient (POSTE.mpx0 : mesurés au chargement, ou appris en course) ; 0 = rien à retirer */
function posteCran(mpx){const b=qlBornes(),pt=innerWidth*innerHeight/1e6;for(let k=0;k<b.kMax;k++){const d=Math.min(qlDpr(k,b),devicePixelRatio);if(d*d*pt<=mpx*1.04)return k?Math.max(k,QL.N_EFF):0;}return b.kBas;}
if(POSTE_NEUF&&POSTE.auto&&POSTE.mpx0>0)try{POSTE.k0=Math.max(POSTE.k0,posteCran(POSTE.mpx0));}catch(e){}
{const qd9=Math.max(PAL.bT('imgQlDepart',PAL.b('qlDepart',0),'c'),POSTE.k0|0) /* (2026-11-10) l'ordi repart du cran appris à sa dernière course — voir POSTE */;if(qd9>0){try{qlPose(qd9);}catch(e){}}} /* (2026-11-07, passe perf 3, P2 · levier c) téléphone récent : départ au cran 1 (voir `imgQlDepart`), avant 0 */
/* ===== LE PROFIL À CHAUD — prfRegle (2026-11-14, Sacha : « passer de BASSE à HAUTE s'applique tout de suite ») =====
   `prfRegle(q)` ('fast' = BASSE, 'haute' = HAUTE, autre = le défaut de la classe) change le niveau SANS recharger : plafond de résolution (DPR_CAP puis qlReprise, une réallocation),
   résolution et étages du halo, taille de la carte d'ombre, et — par les leviers que PAL.imgOn relit à chaque image — ciel lissé et traits d'air. Le filtre d'ombre, l'anisotropie, les livrées,
   les photos du ciel et les maps restent ceux de la classe (statique). Rend le niveau. Les boutons d'IMAGE n'ont rien à appeler de plus : applyQ → dprPlafond → prfSuit le rattrape.
   Pièges tenus : le gouverneur de chaleur a pu poser son réglage (IMG_REGLE0) → on change la BASE qu'il rendra à son `reset` sans défaire ce qu'il a posé (il garde la main) ; à l'accueil la
   vitrine retient le cran de la course (VHD.k0) → il repart du départ du nouveau niveau ; MOB_P0 (gouverneur-paliers.js) est une vue du départ du niveau courant : rien à y recopier.
   (2026-11-14, lot juge) le niveau est borné par le plafond appris (`PRF.plaf`, voir PRF) : HAUTE sous un plafond N3 donne N3. */
function prfGouv(){try{return MOB_P.t|0;}catch(e){return 0;}}
function prfDepart(){return Math.max(PAL.bT('imgQlDepart',PAL.b('qlDepart',0),'c'),POSTE.k0|0);}
function prfRegle(q,sansReprise,pq){ /* pq (2026-11-14, LE JUGE DE CHALEUR) : la raison écrite au journal quand ce n'est pas le joueur qui change le réglage */
  if(!PRF.on)return 0;
  const q0=PRF.q;PRF.q=prfQ(q);let n=prfNivT(PRF.T,PRF.c,PRF.q,PRF.plaf,PRF.modele);try{if(pilOn())n=pilNivRegle(n);}catch(e){} /* (2026-11-17, LE PILOTE DE QUALITÉ, moteur/pilote-qualite.js) le réglage est un plafond : le pilote garde son cran */
  return prfPoseNiv(n,sansReprise,pq,q0);}
function prfPoseNiv(n,sansReprise,pq,q0){ /* (2026-11-17, LE PILOTE) pose le niveau n tel quel (le corps de prfRegle d'avant, au bit près) */
  if(!PRF.on)return 0;if(q0===undefined)q0=PRF.q;
  const n0=PRF.n;PRF.n=n;PRF.fps=prfFpsT(PRF.T,PRF.c,PRF.q,PRF.n);PRF.dpr=prfDprDe(PRF.n);
  const bb=PAL.bT('imgBloomRes',1,'a'),nm=bloomNM(),om=ombreTel();
  if(IMG_REGLE0.ok){IMG_REGLE0.bb=bb;IMG_REGLE0.nM=nm;IMG_REGLE0.om=om;IMG_REGLE0.cap=PRF.dpr;if(DPR_CAP>PRF.dpr)DPR_CAP=PRF.dpr;}
  else{BLOOM_BASE=bb;if(bloomPass)bloomPass._nM=nm;QL.ombre0=om;DPR_CAP=PRF.dpr;}
  if(VHD.on){VHD.k0=prfDepart();VHD.dpr=VHD.max=vhdDpr();VHD.murT=0;}
  if(n0!==PRF.n||q0!==PRF.q)prfNote(pq||('réglage '+(q0==='haute'?'HAUTE':'BASSE')+' → '+(PRF.q==='haute'?'HAUTE':'BASSE')));
  if(!sansReprise)qlReprise();
  return PRF.n;}
/* `dbgPrf()` décrit le profil ET ce qui est vraiment posé (toile, ombre, halo, échelle) ; `dbgPrf('haute'|'fast')` change le réglage à chaud (comme le bouton, sauvegarde en mémoire non écrite) ;
   `dbgPrf('oubli')` efface la classe apprise. Dans l'app, sans crochets : la ligne `profil` de la boîte noire.
   ⚠ (2026-11-14, intégration) le crochet du profil d'appareil s'appelle `window.dbgPrf` PARTOUT : `window.dbgProfil` reste celui de voitures/plaque.js (l'écran PROFIL du joueur), sur toutes les plateformes. */
window.dbgPrf=function(o){
  if(o==='oubli'){try{localStorage.removeItem('cashcarProfil');}catch(e){}try{const Pr=pjgPrefs();if(Pr){const p9=Pr.remove({key:'cashcarProfil'});if(p9&&p9.catch)p9.catch(function(){});}}catch(e){}} /* (2026-11-15, contrôle 8) le miroir natif aussi (sinon il rend l'enregistrement deux lancements plus tard) */
  else if(o==='haute'||o==='fast'){try{SAVE.d.q=o;SAVE.d.qChoisi=1;}catch(e){}prfRegle(o);}
  const cv=renderer.domElement,b=qlBornes();let lev=null;try{lev=window.dbgImg().leviers;}catch(e){}
  return {on:PRF.on,classe:PRF.c,classeModele:PRF.c0,modele:PRF.modele,src:PRF.src,appris:PRF.appris,plafNiveau:PRF.plaf,essai:PRF.essai,chaudK:PRF.T.chaudK||0,reglage:PRF.q,haute:PRF.haute(),niveau:PRF.n,niveauMax:PRF.nMax,imagePC:PRF.pc,fps:PRF.fps,plafond:PRF.dpr?+PRF.dpr.toFixed(3):PRF.dpr,
    famille:PRF.fam||null,budgetPx:(function(){try{const x=PRF.T.pxForce||(PRF.T.fam&&PRF.fam&&PRF.T.px[PRF.fam][PRF.n])||0;return x?+x.toFixed(3):null;}catch(e){return null;}})(),scenePx:Math.round(innerWidth*innerHeight*(PRF.dpr||0)*(PRF.dpr||0)),soixante:{merite:PRF.f60n||0,essai:PRF.e60n||0},temoin:PRF.temoin?{n:PRF.temoin.n,garde:PRF.temoin.garde}:null, /* (2026-11-15, LA TABLE DES PROFILS RECALÉE) */
    force:{dpr:PRF.T.dprForce||null,niveau:PRF.T.nivForce||null,fps:PRF.T.fpsForce||null,px:PRF.T.pxForce||null},imgTel:IMG_TEL,allege:ALLEGE,palier:PAL.n,sobres:mapsSobres(),
    toile:{w:cv.width,h:cv.height,px:cv.width*cv.height,css:innerWidth+'x'+innerHeight,dprEcran:+devicePixelRatio.toFixed(2),cur:+curDPR.toFixed(3),cap:+DPR_CAP.toFixed(3)},
    ombre:{taille:sun.shadow.mapSize.x,base:QL.ombre0,pcf9:ombreFiltre(),filtre:renderer.shadowMap.type===THREE.PCFSoftShadowMap?'PCFSoft':renderer.shadowMap.type===THREE.PCFShadowMap?'PCF':String(renderer.shadowMap.type)},
    halo:bloomPass?{on:bloomPass.enabled,base:BLOOM_BASE,res:BLOOM_RES,etages:bloomPass._nM,cible:bloomPass.renderTargetBright?bloomPass.renderTargetBright.width+'x'+bloomPass.renderTargetBright.height:null}:null,
    ql:{k:QL.k,auto:qlAuto(),kNet:b.kNet,kMax:b.kMax,pl:+b.pl.toFixed(3),bas:+b.bas.toFixed(3),hauteK:PRF.T.hauteK},gouverneur:prfGouv(),vitrine:{on:VHD.on,dpr:+VHD.dpr.toFixed(2),ombre:VHD.ombre},
    mobP0:(function(){try{return Object.assign({},MOB_P0);}catch(e){return null;}})(),leviers:lev};};
window.dbgVHD=function(){return {on:VHD.on,dpr:+curDPR.toFixed(2),max:+VHD.max.toFixed(2),baisses:VHD.bas,remontees:VHD.haut,bride:VHD.bride?Math.round((performance.now()-VHD.bride)/1000)+' s':null,mur:(VHD.murT&&performance.now()-VHD.murT<45000)?+VHD.mur.toFixed(2):null,vrai:QLR.vraiT?+QLR.vrai.toFixed(1):null,journal:VHD.log,dprEcran:+devicePixelRatio.toFixed(2),plafondCourse:+DPR_CAP.toFixed(2),
  px:Math.round(innerWidth*innerHeight*curDPR*curDPR),ombre:sun.shadow.mapSize.x,aniso:ASPH_TEX?ASPH_TEX.anisotropy:null,bloom:bloomPass?(bloomPass.enabled?BLOOM_RES:0):null,crans:QL.k};};
window.dbgDPR=function(d,sansPique){RESPIN=true;curDPR=+d;applyDPR();if(sansPique&&acesPass&&acesPass.uniforms.uSharp)acesPass.uniforms.uSharp.value=0;return {dpr:curDPR,pique:acesPass&&acesPass.uniforms.uSharp?+acesPass.uniforms.uSharp.value.toFixed(3):null};}; // (tour 2) banc : une résolution, sans rien d'autre (fige l'échelle)
/* (2026-09-28, passe graphismes mobile) BANC : chaque petite technique s'éteint et se rallume À CHAUD (des uniformes : zéro recompilation),
   pour comparer la même image avec et sans. `dbgGfx({coeur:0,trame:0,pique:0})` = le rendu d'avant ; `dbgGfx()` décrit. */
window.dbgGfx=function(o){
  if(o){if(o.coeur!=null)GFX_U.uCoeur.value=o.coeur===true?1.16:(+o.coeur||1);if(o.glace!=null)GLACE.k=o.glace===true?1:+o.glace;
    if(o.cotonOpaque!=null&&COTON.mat){COTON.mat.transparent=!o.cotonOpaque;COTON.mat.depthWrite=true;}
    if(o.trame!=null&&acesPass)acesPass.uniforms.uTrame.value=o.trame?1/255:0;
    if(o.pivot!=null)POST_PIVOT=+o.pivot; // (2026-10-14, chaîne de couleur) le pivot du contraste, à chaud (.5 = l'image d'avant)
    if(o.haloNorme!=null&&bloomPass)bloomPass.norme=!!o.haloNorme; // (2026-10-14, chaîne de couleur) le halo à largeur d'écran constante, à chaud
    if(o.pique!=null&&acesPass){RESPIN=true;acesPass.uniforms.uSharp.value=+o.pique;}}
  return {ombreFiltre:ombreFiltre(),coeur:GFX_U.uCoeur.value,glace:+ROAD_U.uGlace.value.toFixed(3),trame:acesPass?+(acesPass.uniforms.uTrame.value*255).toFixed(2):null,pique:acesPass?+acesPass.uniforms.uSharp.value.toFixed(3):null,dpr:curDPR,natif:devicePixelRatio,daSat:+DA.sat.toFixed(4)};};
window.dbgSonde=function(go){if(go){QLR.sync=go==='sync'?1:0;qlSondeArme();}return {vrai:+QLR.vrai.toFixed(2),age:QLR.vraiT?Math.round(performance.now()-QLR.vraiT):null,mesures:QLR.dern&&QLR.dern.map(function(x){return +x.toFixed(1);}),cpuGpu:QLR.cg,chrono:!!QLT.ok,sN:QLR.sN,enRoute:QLR.S.pend};}; // (banc) dbgSonde(1) lance la sonde, dbgSonde() la lit
window.dbgQual=function(k){ if(k!=null){QL.force=true;qlPose(k);RESPIN=true;} const b=qlBornes(); // dbgQual(k) force le cran k ET fige (dbgPin(false) relâche)
  const al=[];for(let i=0;i<QL.N_EFF&&i<QL.k;i++)al.push(QL.nom[i]);
  return {k:QL.k,kNet:b.kNet,kMax:b.kMax,plancher:+b.pl.toFixed(2),dpr:+curDPR.toFixed(3),effondre:QL.effondre,mur:(QL.murT&&performance.now()-QL.murT<45000)?QL.mur:0,
    ombre:sun.shadow.mapSize.x,ombreFiltre:ombreFiltre(),ombreVolDemi:renderer.shadowMap.autoUpdate===false,bloom:bloomPass?(bloomPass.enabled?BLOOM_RES:0):null,flou:FLOU_OK,allege:al};};
/* LE MONITEUR (?perf=1 dans l'adresse) — une ligne de texte en haut à gauche, rien d'autre : ms/image (moyenne lissée + pire de la
   dernière seconde), images/s, résolution (actuelle/plafond), cran de l'échelle et ce qui est allégé. Éteint par défaut (charte :
   rien de développement à l'écran). Réécrit 4 fois par seconde, et seulement si le texte change. */
const PERF_MON=/[?&]perf=1/.test(location.search)?(function(){const e=document.createElement('div');e.id='perfMon';
  e.style.cssText='position:fixed;left:calc(var(--sL) + 6px);top:calc(var(--sT) + 4px);z-index:2147483000;pointer-events:none;'+
    'font:var(--f0)/1.6 var(--pix);color:var(--tx);background:var(--k1);padding:2px 5px;white-space:pre;max-width:70vw';
  document.body.appendChild(e);return {el:e,t:0,pire:0,txt:''};})():null;
/* (2026-10-14, session OPTIMISATION — Sacha : « la version mobile saccade, juste de quoi tester en bonne condition ») LE RELEVÉ DES À-COUPS :
   le moniteur ne disait que la dernière seconde. Il garde maintenant chaque image de plus de 50 ms depuis l'ouverture : combien (> 50,
   > 100, > 250 ms), et les 5 dernières avec ce qui se passait — l'écran (menu, atelier, course, fin), le niveau, une construction de
   niveau (newTrack il y a < 1 s), les PROGRAMMES compilés et les TEXTURES envoyées pendant l'image. Une capture d'écran suffit. */
function perfAcoup(now,rawMs){const M=PERF_MON,I=renderer.info,np=(I.programs||[]).length,nt=I.memory.textures,dp=np-(M.np|0),dt9=nt-(M.nt|0);M.np=np;M.nt=nt;
  if(!M.t0)M.t0=now;if(rawMs<=50||!M.vu){M.vu=1;return;}
  M.n50=(M.n50|0)+1;if(rawMs>100)M.n100=(M.n100|0)+1;if(rawMs>250)M.n250=(M.n250|0)+1;if(rawMs>(M.max|0))M.max=rawMs;
  const ou=started&&!gameOver?'course':gameOver?'fin':(typeof garageOn!=='undefined'&&garageOn)?'atelier':'menu';
  const cs=[];if(loop._rebuildT&&now-loop._rebuildT<1000)cs.push('construction');if(dp>0)cs.push('+'+dp+' prog');if(dt9>0)cs.push('+'+dt9+' tex');
  (M.L||(M.L=[])).push(Math.round((now-M.t0)/1000)+' s · '+Math.round(rawMs)+' ms · '+ou+(LVL.cur?' '+LVL.cur.id:'')+(cs.length?' · '+cs.join(' '):''));if(M.L.length>5)M.L.shift();}
function perfMonTick(now,rawMs){const M=PERF_MON;if(rawMs>M.pire)M.pire=rawMs;try{perfAcoup(now,loop._brut||rawMs);}catch(e){}if(now-M.t<250)return;M.t=now;
  const ms=loop._ms||16,al=[];for(let i=0;i<QL.N_EFF&&i<QL.k;i++)al.push(QL.nom[i]);const b=qlBornes();
  if(QL.k>b.kNet)al.push(QL.k>=b.kMax?'SOUS LE PLANCHER + BLOOM OFF':'SOUS LE PLANCHER');
  const tx=ms.toFixed(1)+' ms  pire '+M.pire.toFixed(0)+'  '+Math.round(1000/Math.max(1,ms))+' i/s'+(loop._r30?'  (30 Hz)':'')+(CAD.on?'  30 i/s CALÉ':'')+(QLR.vraiT?'  vrai '+QLR.vrai.toFixed(1):'')+(QL.bride&&now-QL.bride<3000?'  ÉCRAN BRIDÉ':'')+'  p50/75/90 '+QLR.p50.toFixed(0)+'/'+QLR.p75.toFixed(0)+'/'+QLR.p90.toFixed(0)+(QL.essai?'  essai':'')+
    '\nPALIER '+PAL.n+' ('+PAL.src+')  DPR '+curDPR.toFixed(2)+'/'+DPR_CAP.toFixed(2)+'  cran '+QL.k+'/'+b.kMax+(RESPIN?'  FIGE':'')+(bloomPass&&!bloomPass.fuse?'  bloom ancien':'')+'\n'+(al.length?al.join(' · '):'plein')
    +'\nÀ-COUPS en '+Math.round((now-(M.t0||now))/1000)+' s : '+(M.n50|0)+' > 50 ms · '+(M.n100|0)+' > 100 · '+(M.n250|0)+' > 250 · pire '+Math.round(M.max|0)+' ms'+(M.L&&M.L.length?'\n'+M.L.join('\n'):'');
  if(now-(M.p0||0)>1000){M.p0=now;M.pire=0;}
  if(tx!==M.txt){M.txt=tx;M.el.textContent=tx;}}
/* ===== LA SONDE « FLUIDE » (2026-11-06, Sacha sur son 13 Pro : « des soucis de fluidité à grande vitesse, à partir du palier 16 » ; OPTI ULTIME) =====
   Thermique ou contenu ? EN COURSE, toutes les 4 s, si la médiane des images dépasse 22 ms ou si une image atteint 100 ms, la boîte noire note UNE ligne (genre « fluide », 40 au plus) :
   l'instant de la session, la carte, le palier du moteur, les km/h, p50 / p90 / pire, la cadence, le cran de qualité QL, le tas JS (si le navigateur le dit). Lecture : si le p50 se dégrade avec
   le TEMPS quel que soit le palier, c'est la chaleur (le gouverneur thermique de la branche mobile-perf du 26/10) ; s'il suit la VITESSE, c'est un coût de contenu (décor diffusé, traînées, pré-bâti).
   `dbgFluide()` rend la liste. `?sonde=0` coupe (comme la sonde du serpent). Coût : un tableau de durées déjà connues, trié une fois toutes les 4 s. */
const FLU={on:!/[?&]sonde=0\b/.test(location.search),a:new Float32Array(300),n:0,t0:0,R:[]};
function sondeFluide(now,ms){
  if(!FLU.on)return;
  if(!started||!running||paused||gameOver||garageOn||document.hidden){FLU.n=0;FLU.t0=0;return;}
  if(!FLU.t0)FLU.t0=now;
  if(FLU.n<300)FLU.a[FLU.n++]=ms;
  if(now-FLU.t0<4000)return;
  const n=FLU.n,v=Array.prototype.slice.call(FLU.a,0,n).sort(function(x,y){return x-y;});
  FLU.n=0;FLU.t0=now;if(n<20)return;
  const p50=v[n>>1],p90=v[Math.min(n-1,(n*.9)|0)],mx=v[n-1];
  if(!(p50>(CAD.on?38:22)||mx>=99))return; /* (2026-11-06, vitesse-fluide) calé sur 30, l'image dure ~33 ms : seuil à 38 pour ne noter que ce qui dépasse le 30 tenu */
  const pm=window.performance&&performance.memory,mem=pm&&pm.usedJSHeapSize?Math.round(pm.usedJSHeapSize/1048576)+' Mo':'-';
  const msg=(Math.round(now/100)/10)+' s · '+(LVL.cur&&LVL.cur.id||'?')+' · palier moteur '+engTier+' · '+Math.round(Math.abs(vA)*3.6*SPD)+' km/h · p50 '+p50.toFixed(1)+' p90 '+p90.toFixed(1)+' pire '+Math.round(mx)+' · cadence '+(CAD.on?30:60)+' · cran QL '+QL.k+' · tas '+mem+(function(){try{return ' · dose '+Math.round(MOB_S.D)+(mobChaud()?' chaud':' froid')+' pal='+MOB_P.t+' basc='+MOB_P.n;}catch(e9){return '';}})(); /* (2026-11-07) le palier du gouverneur et ses bascules cumulées : les gels > 1 s tombent-ils dessus ? */ /* (vitesse-fluide) la dose du gouverneur : le p50 suit-il la chaleur ? */
  FLU.R.push(msg);if(FLU.R.length>40)FLU.R.shift();
  try{window.__ccNote('fluide',msg);}catch(_){}
}
window.dbgFluide=function(){return FLU.R.slice();};
