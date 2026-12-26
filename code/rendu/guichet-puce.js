/* ===== LE GUICHET DE LA PUCE (2026-12-14, demarrage-iphone-fable, lot 1 — Sacha : « le premier lancement et l'entrée dans le Survivant gèlent pendant des dizaines de secondes sur l'iPhone ») =====
   MESURÉ sur l'iPhone 13 Pro (19 passages par câble, passation/AUDIT-DEMARRAGE-IPHONE.md) : le jeu gèle parce qu'il INTERROGE la puce pendant qu'elle compile. Chaque question
   (getProgramParameter, getProgramInfoLog) attend que la puce ait fini ce qu'elle a en file — « as-tu fini ? » (COMPLETION_STATUS_KHR) COMPRIS, alors que tout le démarrage supposait
   l'inverse : un seul appel a duré 12,9 s, une image 35 s, et au-delà de 15 s dans un appel iOS coupe la 3D (le jeu repart de zéro). Même « fini », la première lecture des uniformes
   attend encore (15 s d'un coup). Le jeu lançait 93 à 134 programmes d'un trait, puis posait la question pour CHACUN, à chaque image, depuis quatre endroits.
   REPRODUIT au banc (outils/banc-demarrage/lancement-froid.cjs --iphone 1 : file unique à 350 ms par programme, toute lecture attend) : une image de 33,7 s sous le serpent.
   Désormais, au téléphone, UN SEUL endroit parle à la puce, et il ne lui donne jamais plus de GUI.K programmes à la fois :
   · `linkProgram` n'est plus envoyé tout de suite : le programme entre dans une FILE D'ATTENTE (GUI.file). Le guichet en envoie GUI.K (2) au plus ; la pire attente possible d'une
     question est donc GUI.K fois la durée d'un programme, plus jamais la file entière — et la coupure des 15 s est hors d'atteinte ;
   · UNE question à la fois, sur le plus ancien programme en vol, pas avant la durée attendue (GUI.ms, apprise sur les précédents : une question qui a attendu la remonte, une réponse
     immédiate la redescend) ; on s'arrête au premier « non » ;
   · les programmes en vol finis, et RIEN d'autre en vol, le guichet fait lui-même la PREMIÈRE LECTURE de chacun (ses uniformes, ses attributs, son état : c'est three.js qui les garde),
     un par passage : le coût que la puce fait payer à la première lecture tombe là, seul, et plus au premier dessin pendant qu'elle compile autre chose. Puis il envoie les suivants ;
   · tout le reste du jeu LIT le résultat gardé : `gl.getProgramParameter(p, COMPLETION_STATUS_KHR)` répond depuis le guichet sans rien demander à la puce (lierPret0, froidReste,
     lierPassesPretes, chauffeRendu passent par là), et `guichetPret(p)` dit si un programme est prêt (lié ET lu) ;
   · une lecture FORCÉE (un chemin qui lit un programme pas prêt : une photo d'avant, une passe née dans son dessin…) reste juste : le programme passe devant la file et la lecture
     attend, GUI.K + 1 programmes au pire. Elle est comptée avec sa pile (`dbgGuichet().forces`) : c'est l'inventaire des chemins qui échappent encore à la liaison douce.
   Le second contexte (le moteur vif) et celui du podium passent par le même guichet : c'est la même puce.
   L'ordinateur n'est pas touché, même lent (ni l'enveloppe, ni la file : GUI.on est faux, les fonctions du contexte restent celles du navigateur ; voir TEL_PUCE). Sans KHR_parallel_shader_compile : rien non plus.
   `?sans=guichet` : comme avant. `?guichet=N` : N programmes en vol (1 à 8). `dbgGuichet()` : l'état. La boîte noire : ligne « guichet ». */
/* (TEL_PUCE : le vrai téléphone, ou l'ordinateur qui le joue pour un banc — défini dans rendu/palier-appareil.js, avec la relance douce) */
const GUI={on:TEL_PUCE&&!/[?&]sans=[^&]*guichet/.test(location.search)&&!/[?&]lier=(0|t)\b/.test(location.search),
  K:(function(){const m=/[?&]guichet=(\d)\b/.exec(location.search);return m?Math.max(1,Math.min(8,+m[1])):CTX_RELANCE?1:2;})(), /* (lot 2) relancé après une coupure de la 3D : un seul programme en vol (CTX_RELANCE, rendu/palier-appareil.js) */
  E:new WeakMap(),file:[],vol:[],lire:[],ctx:[],ms:320,msMin:1e9,appris:false,calme:0,pause:0,rang:0,ouvert:true,suite:false,tient:false,nRang:[0,0,0],L:[],qui:/[?&]guichetqui=1\b/.test(location.search)?{}:null,tTouche:-1e9,tQ:0,tTic:-1e9,qDu:false,qLongs:0,qLentes:0,tFin:0,minuteur:0,dedans:false,dem:'',parQui:{},essD:false,
  img:0,nRecul:0,n:0,lies:0,lus:0,rates:0,questions:0,non:0,qMax:0,qMs:0,lMax:0,lMs:0,forces:0,fMax:0,fMs:0,F:[],volMax:0,note:0};
function guichetPret(p){const r=GUI.E.get(p);return !r||r.e>=3;} /* vrai : ce programme (l'objet WebGL) peut être lu et dessiné sans attendre — ou le guichet ne le connaît pas */
function guichetRepos(){return !GUI.file.length&&!GUI.vol.length&&!GUI.lire.length;} /* rien en attente, rien en vol, rien à lire */
function guichetReste(){return (GUI.file.length+GUI.vol.length)*GUI.ms+GUI.lire.length*20;} /* les ms que la puce mettra encore, à peu près */
function guichetDevant(p,vrai){const r=GUI.E.get(p);if(!r)return;r.img=GUI.img;if(r.e!==0||(!vrai&&(r.dec||r.r0>0&&suiteTri())))return;r.rang=0;const i=GUI.file.indexOf(r);if(i>0){GUI.file.splice(i,1);GUI.file.unshift(r);}} /* (et il passe au rang 0 : voir LES RANGS) */
/* (26/12/2026, « VITE.menu ») CE QU'AUCUNE IMAGE N'ATTEND PLUS. Une réserve est visible à la toute première image du menu, puis la boucle la cache (les étoiles des pièces, 107 lueurs, les étincelles) : ses programmes
   étaient passés au rang 0 et le menu les attendait, pour rien à l'écran. Un programme né pour la course, qui n'a plus retenu aucun objet dans les deux dernières vraies images, y retourne. (paqMenuVu, interface/vignette-moteur.js) */
function guichetRecule(){if(!VITE.menu||GUI.ouvert)return;for(const L of [GUI.file,GUI.vol])for(const x of L)if(x.rang===0&&x.r0>0&&x.img!==undefined&&x.img<GUI.img-2){x.rang=x.r0;GUI.nRecul++;}}
function guichetRang(p){const r=GUI.E.get(p);return r&&r.e<3?r.rang:0;} /* le rang d'un programme encore attendu (0 s'il est prêt ou inconnu) */ /* ce programme passe en tête de la file d'attente (ce que l'écran attend) */
function guichetPose(r){ /* (à la création d'un renderer) l'enveloppe de SON contexte — téléphone seulement */
  if(!GUI.on)return;
  let gl=null,X=null;try{gl=r.getContext();X=gl.getExtension('KHR_parallel_shader_compile');}catch(e){}
  if(!gl||!X){if(!GUI.ctx.length)GUI.on=false;return;} /* sans l'extension on ne peut pas demander « as-tu fini ? » : tout comme avant (le garde de course au délai, LIER.T) */
  const C={gl:gl,r:r,X:X,K:X.COMPLETION_STATUS_KHR,lie:gl.linkProgram,param:gl.getProgramParameter,W:null,wn:0};GUI.ctx.push(C);
  gl.linkProgram=function(p){if(!GUI.on||!p)return C.lie.call(gl,p);
    let x=GUI.E.get(p);if(x){guichetOte(x);}const k9=!GUI.rang&&!GUI.dem&&!GUI.ouvert&&VITE.lecture&&GUI.img<1?1:GUI.rang; /* (26/12/2026) né dans la TOUTE PREMIÈRE vraie image du menu : elle montre aussi des réserves que la boucle cache aussitôt (étoiles, lueurs, étincelles). Rang 1 ; la vraie image suivante fait passer devant ce qu'elle attend vraiment (guichetDevant) */
    x={p:p,C:C,e:0,t:0,rang:k9,r0:k9,tF:performance.now(),tP:0};GUI.E.set(p,x);GUI.file.push(x);GUI.n++;GUI.nRang[x.rang]++;{const d9=GUI.dem||'dessin';x.q=d9;GUI.parQui[d9]=(GUI.parQui[d9]||0)+1;}if(GUI.L.length<600)GUI.L.push(x);if(GUI.qui)guichetQui();guichetPompe(performance.now());guichetVeille();};
  gl.getProgramParameter=function(p,k){const x=p&&GUI.E.get(p);
    if(x&&x.e<3){if(k===C.K)return false; /* « as-tu fini ? » : la réponse gardée, sans rien demander à la puce */
      if(!GUI.dedans)guichetForce(x,'getProgramParameter');}
    return C.param.call(gl,p,k);};
  for(const m of ['getProgramInfoLog','getActiveUniform','getActiveAttrib','getUniformLocation','getAttribLocation','getUniformBlockIndex','getActiveUniformBlockName','getActiveUniformBlockParameter','getUniformIndices','getActiveUniforms','getFragDataLocation','validateProgram']){
    const f=gl[m];if(typeof f!=='function')continue;
    gl[m]=function(p){const x=p&&GUI.E.get(p);if(x&&x.e<3&&!GUI.dedans)guichetForce(x,m);return f.apply(gl,arguments);};}
  const up=gl.useProgram;gl.useProgram=function(p){const x=p&&GUI.E.get(p);if(x&&x.e===0){guichetOte(x);guichetEnvoie(x,performance.now());}return up.call(gl,p);}; /* un programme jamais envoyé ne peut pas servir : envoyé (sans attendre) */
  const del=gl.deleteProgram;gl.deleteProgram=function(p){const x=p&&GUI.E.get(p);if(x){guichetOte(x);x.e=4;GUI.E.delete(p);}return del.call(gl,p);};
  try{gl.canvas.addEventListener('webglcontextlost',function(){for(const L of [GUI.file,GUI.vol,GUI.lire])for(let i=L.length-1;i>=0;i--)if(L[i].C===C){L[i].e=4;L.splice(i,1);}
    const i9=GUI.ctx.indexOf(C);if(i9>0){GUI.ctx.splice(i9,1);GUI.L=GUI.L.filter(function(x){return x.C!==C;});} /* (lot 8, relecture) un contexte secondaire fermé (le podium du Survivant : dispose + forceContextLoss) n'est plus retenu par le guichet — WebKit plafonne les contextes vivants et coupe le plus ancien : celui du jeu */
  },false);}catch(e){}}
/* (banc) `?guichetqui=1` : QUI met chaque programme en file — la pile de l'appel, ramenée aux fonctions du jeu, comptée (dbgGuichet().qui). Rien sans le paramètre. */
function guichetQui(){try{const st=String(new Error().stack).split('\n').slice(3,40).map(function(l){const m=/at (?:async )?(?:Object\.|Array\.)?([\w$.<>]+)/.exec(l.trim());return m?m[1]:'';}).filter(function(n){return n&&!/^(new|Pt|It|Ct|Rt|ws\.|Wn\.|Ts\.|gs\.|la\.|Jr\.|<anonymous>|acquireProgram|gl\.linkProgram|traverse|renderBufferDirect)/.test(n)&&n.length>2;}).slice(0,7).join(' < ');
    const k=(typeof started!=='undefined'&&started?'course':document.documentElement.__rev||window.__ccFilmPart?'menu':'serpent')+' · '+st;GUI.qui[k]=(GUI.qui[k]||0)+1;}catch(e){}}
/* ===== QUI FAIT NAÎTRE LES PROGRAMMES (2026-12-15, retour-iphone-fable, lot C — Sacha : « 105 programmes au prêt sur l'iPhone, 36 à 45 au banc : trouve d'où viennent les 60 de plus ») =====
   Les deux chiffres ne comptaient pas la même chose. « programmes N » (boîte noire) = renderer.info.programs.length : tous les programmes NÉS dans three, ceux que le guichet RETIENT en file compris
   (rang 1 et 2 : la course, le reste — la puce ne les reçoit qu'au menu). Le banc comptait les linkProgram ENVOYÉS à la puce avant la boule : le paquet « menu » seul, 34 à 45.
   Les ~60 de plus étaient le caché de la scène, né sous le serpent par deux chauffes à heure fixe qui compilaient toute la scène (fruitsChauffe : 51, nuageChauffe : 35 — relevé `?guichetqui=1`).
   Désormais la boîte noire le dit elle-même, sans rien coûter : chaque programme mis en file est compté pour son DEMANDEUR (GUI.dem, posé par guichetPour autour de chaque compile nommé ;
   « dessin » : né dans le dessin d'une image ; « compile » : un renderer.compile sans nom). La ligne « programmes » (au prêt, puis au menu ouvert) : nés, envoyés à la puce, prêts, en file
   par rang, et le compte par demandeur. Téléphone seulement (le guichet) ; lecture seule. */
function guichetPour(nom,fn){const a=GUI.dem;GUI.dem=nom;try{return fn();}finally{GUI.dem=a;}}
function guichetCompte(){let three=0;try{three=(renderer.info.programs||[]).length;}catch(e){}
  const F=[0,1,2].map(function(k){return GUI.file.filter(function(x){return x.rang===k;}).length;}),Q=Object.keys(GUI.parQui).sort(function(a,b){return GUI.parQui[b]-GUI.parQui[a];}).map(function(k){return k+' '+GUI.parQui[k];});
  return 'nés '+GUI.n+' (three '+three+') · envoyés à la puce '+(GUI.n-GUI.file.length)+' · prêts '+GUI.lus+' · en file '+GUI.file.length+' (rang 0 : '+F[0]+', course : '+F[1]+', reste : '+F[2]+') · par demandeur : '+(Q.join(', ')||'-');}
function guichetNoteProg(quand){try{if(GUI.on&&window.__ccNote)window.__ccNote('programmes',quand+' · '+guichetCompte());}catch(e){}}
/* (2026-12-16, retour-iphone-fable, lot H — voir LE FILM N'ATTEND PLUS TOUT LE PAQUET « MENU », interface/vignette-moteur.js) L'INDISPENSABLE : les programmes demandés par « passes »
   (les passes de l'image : sans elles aucune image) et par « menu » (la caisse de l'écran titre), ceux que lierDemarrage lance d'abord. Vrai : il y en a, et tous sont prêts (liés ET lus).
   Aucune question à la puce : l'état gardé par le guichet. Un programme relancé ou détruit ne compte que par sa fiche en cours. */
function guichetEssentiel(){let n=0;for(let i=0;i<GUI.L.length;i++){const x=GUI.L[i];if((x.q==='passes'||x.q==='menu')&&GUI.E.get(x.p)===x){if(x.e<3)return false;n++;}}return n>0;}
function guichetOte(x){for(const L of [GUI.file,GUI.vol,GUI.lire]){const i=L.indexOf(x);if(i>=0)L.splice(i,1);}}
function guichetEnvoie(x,now){ /* le programme part à la puce */
  x.e=1;x.t=now;x.t0=Math.max(now,GUI.tFin);GUI.tFin=x.t0+GUI.ms;GUI.vol.push(x);if(GUI.vol.length>GUI.volMax)GUI.volMax=GUI.vol.length;
  try{x.C.lie.call(x.C.gl,x.p);}catch(e){}
  try{tgAct(TGK.lance,1);}catch(e){}}
/* (2026-12-14, lot 3, LES PAQUETS — interface/vignette-moteur.js) LES RANGS. Chaque programme mis en file prend le rang du moment (GUI.rang) :
   · 0 : CE QUE L'ÉCRAN ATTEND (les passes, la caisse, ce qu'une image dessine) — envoyé tout de suite, toujours ;
   · 1 : LA COURSE (ce qui se compile sous le serpent hors de ce que le menu montre, puis les étapes de chauffe de la première course) — retenu tant que le menu n'est pas ouvert
     (GUI.ouvert) : le film tourne seul ; envoyé ensuite, sauf en course ;
   · 2 : LE RESTE (les autres maps, la boutique, les moteurs…) — envoyé seulement AU REPOS : menu ouvert, pas en course, l'écran pas touché depuis GUI_REPOS ms.
   Tout programme qu'une image attend passe au rang 0 et en tête (guichetDevant). Ainsi la puce est libre dès que le joueur touche ou joue, et le reste se compile quand il regarde le menu.
   Hors des paquets (PAQ.on faux) : tout est au rang 0, GUI.ouvert vrai — comme au lot 1. */
const GUI_REPOS=1500;
function guichetRangMax(now){try{if(started&&!gameOver)return VITE.suite&&MPR.dep&&!MPR.vu?1:0;}catch(e){}return !GUI.ouvert?(GUI.suite?1:0): /* (26/12/2026, moteur/suite-puce.js) derrière le film une fois le menu prêt, et sous le voile du départ tant que la liste des attendus n'est pas dressée : la suite part aussi */now-GUI.tTouche>GUI_REPOS?2:1;}
try{for(const k of ['pointerdown','touchstart','keydown','wheel'])addEventListener(k,function(){GUI.tTouche=performance.now();},{capture:true,passive:true});}catch(e){}
/* (2026-12-14, lot 4) COMBIEN EN VOL. GUI.K (2) quand la puce est lente : c'est ce qui borne l'attente. Quand elle est RAPIDE (cache chaud : le guichet a appris moins de 50 ms par programme), 4 en vol,
   3 sous 80 ms : l'attente possible reste sous 250 ms (4 × 50, 3 × 80), et le guichet fait moins d'allers-retours — MESURÉ au banc à 20 ms par programme (un 2e lancement) : sous le serpent le fil est
   occupé (tôles, piste, départ d'avance), chaque aller-retour du guichet attendait son tour, 200 ms par programme pour 20 ms de puce. `?guichet=N` fixe N, quoi qu'il arrive. */
const GUI_KFIXE=/[?&]guichet=\d\b/.test(location.search);
function guichetK(){return GUI_KFIXE||!GUI.appris&&GUI.ms>=80?GUI.K:GUI.ms<50?Math.max(GUI.K,4):GUI.ms<80?Math.max(GUI.K,3):GUI.K;}
function guichetPause(ms){GUI.pause=Math.max(GUI.pause,performance.now()+ms);guichetVeille();return !GUI.vol.length;} /* le guichet n'envoie plus rien pendant `ms` : ce qui est en vol finit, puis la puce est au repos — pour une LECTURE DE PIXELS (une photo : readPixels attend elle aussi la file de la puce ; MESURÉ au banc : 564 ms dans readRenderTargetPixels avec 2 programmes en vol). Rend vrai si plus rien n'est en vol */
function guichetPompe(now){ /* envoyer ce qui attend, GUI.K en vol au plus — jamais tant qu'il reste une première lecture à faire (elle se fait la puce au repos) */
  if(GUI.lire.length||now<GUI.pause||GUI.tient)return; /* GUI.tient (26/12/2026, mprMenu) : on fait naître et on range, l'envoi vient juste après */
  let C=null;const rm=guichetRangMax(now),K=guichetK(),P9=VITE.file&&MPR.dep&&MPR.vu&&MPR.P.length?new Set(MPR.P.map(function(p){return p.program;})):null;
  while(GUI.vol.length<K&&GUI.file.length){let i=0,e9=-1;
    if(GUI.essD&&!GUI.ouvert)for(let k=0;k<GUI.file.length;k++){const x9=GUI.file[k],q9=x9.q;if((q9==='passes'||q9==='menu')&&!(VITE.suite&&x9.rang>rm)){e9=k;break;}} /* (26/12/2026) sauf ce que le menu ne montre plus (guichetRecule) : deux programmes de fruits partaient encore avant la route */ /* (2026-12-16, lot H) avant le menu, l'INDISPENSABLE d'abord (guichetEssentiel) : sans cela, ce qu'une vraie image fait passer devant (guichetDevant : les nuages, les fruits) partait avant les passes et la caisse — MESURÉ au banc à 1 s par programme : le dernier indispensable était lié le dernier */
    if(P9){while(i<GUI.file.length&&!P9.has(GUI.file[i].p))i++;if(i>=GUI.file.length)break;} /* (26/12/2026, « VITE.file ») sous le voile du départ, la puce ne prend QUE ce que l'image attend : le dernier part seul — mis par deux avec un programme de la suite, il revenait deux fois plus tard */
    else if(e9>=0)i=e9;else if(rm<2){while(i<GUI.file.length&&GUI.file[i].rang>rm)i++;if(i>=GUI.file.length)break;} /* les rangs retenus attendent : on prend le premier programme permis */
    const x=GUI.file.splice(i,1)[0];guichetEnvoie(x,now);C=x.C;}
  if(C)try{C.gl.flush();}catch(e){}} /* l'envoi part tout de suite : sans cela la commande attend dans le tampon du navigateur la prochaine image dessinée (MESURÉ au banc, Chrome : sous le serpent et pendant le film, où le jeu ne dessine presque rien, 11 programmes liés en 55 s) */
function guichetTrois(x){ /* l'objet programme de three.js qui porte ce programme WebGL (renderer.info.programs) */
  const C=x.C,P=(C.r&&C.r.info&&C.r.info.programs)||[];
  let w=(C.W&&C.wn===P.length)?C.W.get(x.p):undefined;
  if(!w){C.W=new Map();for(let i=0;i<P.length;i++)if(P[i].program)C.W.set(P[i].program,P[i]);C.wn=P.length;w=C.W.get(x.p);} /* absent de la table gardée : refaite (three détruit et crée des programmes — la liste peut garder sa longueur en changeant de contenu ; MESURÉ au banc du Survivant : un programme lu sans passer par three, relu au 1er dessin de la vignette du moteur, 694 ms) */
  return w||null;}
function guichetLit(x){ /* la PREMIÈRE LECTURE d'un programme fini, la puce au repos : son état, puis ses uniformes et ses attributs (three les garde : son premier dessin ne lira plus rien) */
  const C=x.C,gl=C.gl,a=performance.now();GUI.dedans=true;
  try{let ok=true;try{ok=C.param.call(gl,x.p,gl.LINK_STATUS);}catch(e){}
    if(ok===false){GUI.rates++;try{LIER.rates++;}catch(e){}try{console.error('LIER : programme non lié',(guichetTrois(x)||{}).name,gl.getProgramInfoLog(x.p));}catch(e){}}
    else{const w=guichetTrois(x);
      if(w){try{w.getUniforms();w.getAttributes();}catch(e){}}
      else{try{C.param.call(gl,x.p,gl.ACTIVE_UNIFORMS);}catch(e){}}}}
  finally{GUI.dedans=false;}
  const d=performance.now()-a;GUI.lMs+=d;if(d>GUI.lMax)GUI.lMax=d;GUI.lus++;x.e=3;x.tP=performance.now();
  try{tgAct(TGK.lue,d,1);}catch(e){}}
function guichetForce(x,quoi){ /* un chemin lit un programme pas prêt : il passe devant, la lecture attendra la puce (GUI.K + 1 programmes au pire) — compté, avec sa pile */
  const now=performance.now();
  if(x.e===0){guichetOte(x);guichetEnvoie(x,now);}
  GUI.dedans=true;let d=0;
  try{const a=performance.now();try{x.C.param.call(x.C.gl,x.p,x.C.gl.LINK_STATUS);}catch(e){}d=performance.now()-a;}finally{GUI.dedans=false;}
  guichetOte(x);x.e=3;GUI.lies++;GUI.forces++;GUI.fMs+=d;if(d>GUI.fMax)GUI.fMax=d;GUI.tFin=Math.max(GUI.tFin,performance.now());
  if(GUI.F.length<24){let st='';try{st=String(new Error().stack).split('\n').slice(3,14).map(function(l){const m=/at (?:async )?(\S+)/.exec(l.trim());return m?m[1]:l.trim().slice(0,30);}).join(' < ');}catch(e){}
    let k=-1;for(let i=0;i<GUI.F.length;i++)if(GUI.F[i][0]===st){k=i;break;}
    if(k<0)GUI.F.push([st,1,Math.round(d),quoi]);else{GUI.F[k][1]++;if(d>GUI.F[k][2])GUI.F[k][2]=Math.round(d);}}}
/* ===== LE FILET NE FIGE PLUS LE JEU (2026-12-16, retour-iphone-fable, lot I — Sacha : « le filet des 20 s du guichet ne doit plus figer le jeu ») =====
   Le filet du lot 8 : un programme « pas fini » depuis 20 s est lu DE FORCE (LINK_STATUS, une lecture qui attend la puce), pour que la file derrière lui n'attende pas pour toujours.
   MESURÉ sur l'iPhone 13 Pro : (15/12) l'app cachée pendant le chargement — les 20 s comptaient le temps caché, la lecture forcée au retour a attendu 15 s et iOS a coupé la 3D ;
   (16/12, v1772-grottefaim1) rien de caché, la puce chaude s'arrête par à-coups de plusieurs secondes : le filet a joué à 55 s, LINK_STATUS 2 145 ms sous la boule — le programme
   aurait fini seul deux secondes plus tard. Et la durée apprise (GUI.ms) ne dit rien de ces arrêts : 252 ms par programme ce jour-là.
   Désormais : le filet compte le TEMPS VU (__ccCacheEntre, page/debut-corps.html : le temps page cachée ne compte pas), il ne joue qu'à FILET_MS (45 s vues : une vraie panne, plus une
   puce lente), et le guichet ne pose aucune question ni ne lit rien tant que la page est cachée. `?sans=filetvu` : comme avant (20 s d'horloge). Compté : dbgGuichet().forces (« filet 45 s »). */
const FILET_VU=!/[?&]sans=[^&]*filetvu/.test(location.search),FILET_MS=45000;
function guichetFilet(x,n2){ /* vrai : ce programme en vol dit « pas fini » depuis trop longtemps */
  if(!FILET_VU)return n2-x.t0>20000;
  let c9=0;try{if(window.__ccCacheEntre)c9=window.__ccCacheEntre(x.t0,n2);}catch(e){}
  return n2-x.t0-c9>FILET_MS;}
/* ===== LA QUESTION DOUCE (2026-12-16, retour-iphone-fable, lot J — Sacha : « la question COMPLETION_STATUS qui bloque jusqu'à 761 ms ») =====
   MESURÉ sur l'iPhone 13 Pro : `gpp.COMPLETION` (la question « as-tu fini ? » de guichetTic) a pris 761 ms au départ d'un Survivant (v1773-multi-nuages3, 46,7 s), 254 puis 168 ms au
   menu d'une relance (v1772-chaud1). Ce n'est PAS son programme qu'elle attend : pendant que la puce liait à 1 à 3 s par programme, 235 à 329 questions ont répondu « non » en 1 ms.
   Les trois fois, elle suit un long envoi à la puce : 2 426 bufferData et 556 ms de texImage2D dans le même gel de 3,9 s (la course qui se charge), 2 119 bufferData dans le gel de
   2,9 s juste avant (engChauffe). Sur l'iPhone, un appel qui rend une valeur attend que la puce ait avalé tout ce qui lui a été envoyé avant lui.
   Désormais, dès que le film est parti (sous le serpent rien ne change : un blocage n'y fige rien d'animé par le jeu, et la liaison y décide de la durée) :
   · le fil vient d'être pris plus de Q_LONG ms (deux passages de guichetTic trop espacés : une image longue, un chargement) : ni question ni première lecture avant la moitié de ce
     temps (150 ms au moins, 1,5 s au plus) — la puce avale d'abord ;
   · une question qui a attendu plus de Q_LENTE ms : la suivante recule du double de cette attente (250 ms au moins, 2 s au plus).
   Un seul recul « image longue » à la fois, et aucun au sortir d'un repos du guichet ou d'une page cachée (l'écart n'y mesure pas le fil).
   Le prix : après un gel, un programme est dit prêt jusqu'à 1,5 s plus tard (ce qu'il dessine paraît d'autant plus tard). `?sans=questiondouce` : comme avant.
   Compté : dbgGuichet().douce (reculs après une image longue, après une question lente). */
/* (16/12 après-midi, v1779) LE LOT J EST ÉTEINT PAR DÉFAUT : son gain n'a pas été vu sur l'iPhone, et il garde des programmes « en vol » plus longtemps,
   donc le guichet au repos plus tard — or les photos des voitures du multi attendent ce repos (multi-ecrans.js, PH_REPOS). `?avec=questiondouce` le rallume. */
const Q_DOUCE=/[?&]avec=[^&]*questiondouce/.test(location.search),Q_LONG=100,Q_LENTE=50;
function guichetTic(){ /* (à chaque image de la boucle, et par sa propre veille quand la boucle ne tourne pas) questions, premières lectures, envois */
  if(!GUI.on)return;
  if(guichetRepos()){GUI.tTic=-1e9;return;} /* (lot J) au repos, l'écart entre deux passages ne dit rien du fil */
  if(FILET_VU&&document.hidden){GUI.tTic=-1e9;return;} /* (lot I) page cachée : la puce est peut-être à l'arrêt, on ne lui demande rien */
  const now=performance.now();
  let douce=false;if(Q_DOUCE){const dT=now-GUI.tTic;GUI.tTic=now;try{douce=!!window.__ccFilmPart||started;}catch(e){}
    if(douce&&dT>Q_LONG&&dT<1e8&&!GUI.qDu){GUI.tQ=Math.max(GUI.tQ,now+Math.max(150,Math.min(1500,dT*.5)));GUI.qDu=true;GUI.qLongs++;}} /* (lot J) le fil vient d'être pris : la puce avale d'abord. UN recul à la fois (qDu) : tant que la question qu'il a repoussée n'est pas posée, une autre image longue n'en ajoute pas — sinon, à 8 images par seconde, le guichet ne demanderait plus jamais rien */
  /* 1. UNE question, sur le plus ancien en vol, pas avant la durée attendue ; tant que la réponse est « fini » et que le suivant a eu son temps, on continue */
  while(GUI.vol.length){const x=GUI.vol[0],n1=performance.now();
    if(n1<x.t0+GUI.ms||n1<GUI.tQ)break;
    let ok=true;GUI.dedans=true;try{ok=x.C.param.call(x.C.gl,x.p,x.C.K);}catch(e){ok=true;}finally{GUI.dedans=false;}
    const n2=performance.now(),d=n2-n1;GUI.questions++;GUI.qMs+=d;if(d>GUI.qMax)GUI.qMax=d;GUI.qDu=false;
    if(douce&&d>Q_LENTE){GUI.tQ=Math.max(GUI.tQ,n2+Math.max(250,Math.min(2000,d*2)));GUI.qLentes++;} /* (lot J) une question lente : la suivante recule */
    /* LA DURÉE D'UN PROGRAMME s'apprend ainsi : la question a ATTENDU → on la connaît, elle monte tout de suite ; un 2e « non » pour le même programme → il n'était vraiment pas fini, elle monte ;
       « fini » sans attente → elle redescend (vite tant que la puce n'a jamais fait attendre). Un SEUL « non » ne prouve rien : dans Chrome la 1re question d'un programme répond toujours
       « non » (c'est elle qui crée la requête — MESURÉ au banc : 31 « non » sur 37 questions, la durée gonflée à 3 s par programme tant qu'un « non » la faisait monter). */
    /* Elle ne monte jamais de plus de moitié d'un coup : UN programme très long (MESURÉ au banc : un programme absent du cache de Chrome, 2 s) ne ralentit pas les trente suivants. */
    if(d>4){GUI.ms=Math.min(4000,Math.max(GUI.ms,Math.min(GUI.ms*1.5+8,(n2-x.t0)*1.08)));GUI.appris=true;GUI.calme=0;}
    if(!ok&&guichetFilet(x,n2)){guichetForce(x,FILET_VU?'filet 45 s':'plafond 20 s');GUI.tQ=Math.max(GUI.tQ,n2+16);break;} /* (lot 8, filet) « pas fini » depuis 20 s : on ne laisse pas la file derrière lui attendre pour toujours */
    if(!ok){GUI.non++;x.non=(x.non|0)+1;if(x.non===2){GUI.ms=Math.min(4000,Math.max(GUI.ms,Math.min(GUI.ms*1.5+8,(n2-x.t0)*1.1)));GUI.appris=true;GUI.calme=0;}GUI.tQ=Math.max(GUI.tQ,n2+Math.max(16,Math.min(60,GUI.ms*.15)));break;} /* pas fini : on repose la question un peu plus tard */
    if(d<=4&&!(x.non>=2)){GUI.calme++;GUI.ms=Math.max(6,GUI.ms*(!GUI.appris?.6:GUI.calme>6?.88:.97));} /* doucement juste après une attente, plus vite quand tout répond depuis un moment */
    GUI.vol.shift();x.e=2;GUI.lies++;GUI.lire.push(x);if(n2-x.t0<GUI.msMin)GUI.msMin=n2-x.t0; /* le programme le plus vite rendu : la puce est « lente » si même lui a pris du temps (voir PREMIER_FONDU, moteur/intro-161.js) */
    if(GUI.vol.length)GUI.vol[0].t0=Math.max(GUI.vol[0].t0,Math.min(n2,x.t0+GUI.ms)); /* le suivant n'a commencé qu'à la fin de celui-ci (file unique) */
    if(d>4)break;}
  /* 2. la première lecture de ce qui est fini, la puce au repos : une par passage (12 ms de lectures rapides au plus) */
  if(!GUI.vol.length&&GUI.lire.length&&!(douce&&performance.now()<GUI.tQ)){const a=performance.now();GUI.qDu=false;do{guichetLit(GUI.lire.shift());}while(GUI.lire.length&&performance.now()-a<12);} /* (lot J) pas de lecture non plus pendant un recul */
  /* 3. les suivants */
  guichetPompe(performance.now());
  if(guichetRepos()){GUI.tTic=-1e9;GUI.qDu=false;if(GUI.n>GUI.note+8)guichetNote();}}
function guichetVeille(){ /* la boucle du jeu ne tourne pas toujours (le film, un écran) : le guichet se réveille seul tant qu'il a du travail */
  if(GUI.minuteur||!GUI.on)return;
  GUI.minuteur=setInterval(function(){if(guichetRepos()){clearInterval(GUI.minuteur);GUI.minuteur=0;return;}try{guichetTic();}catch(e){}},40);}
function guichetNote(){GUI.note=GUI.n;try{if(window.__ccNote)window.__ccNote('guichet',GUI.n+' programmes · '+GUI.K+' en vol · '+Math.round(GUI.ms)+' ms par programme · questions '+GUI.questions+' (non '+GUI.non+', pire '+Math.round(GUI.qMax)+' ms) · lectures '+GUI.lus+' (pire '+Math.round(GUI.lMax)+' ms, '+Math.round(GUI.lMs)+' ms) · forcées '+GUI.forces+' (pire '+Math.round(GUI.fMax)+' ms, '+Math.round(GUI.fMs)+' ms)');}catch(e){}}
window.dbgGuichet=function(quoi){ /* msMin : le programme le plus vite rendu (ms) */
  if(quoi==='liste')return GUI.L.map(function(x){const w=guichetTrois(x)||{};let h=5381;const k=String(w.cacheKey||'');for(let i=0;i<k.length;i++)h=(h*33+k.charCodeAt(i))|0; /* (banc, PROGRAMMES.md) chaque programme : son nom three, l'empreinte de sa clé, le rang où il est né, celui où il est parti, quand */
    return {id:w.id,nom:w.name||'?',cle:(h>>>0).toString(36),rangNe:x.r0,rang:x.rang,file_s:Math.round(x.tF/100)/10,envoye_s:x.t?Math.round(x.t/100)/10:null,pret_s:x.tP?Math.round(x.tP/100)/10:null,contexte:GUI.ctx.indexOf(x.C)};});
  return {on:GUI.on,K:GUI.K,ms:Math.round(GUI.ms),msMin:GUI.msMin<1e8?Math.round(GUI.msMin):null,rangs:GUI.nRang.slice(),enFile:[0,1,2].map(function(k){return GUI.file.filter(function(x){return x.rang===k;}).length;}),ouvert:GUI.ouvert,file:GUI.file.length,vol:GUI.vol.length,lire:GUI.lire.length,volMax:GUI.volMax,programmes:GUI.n,lies:GUI.lies,lus:GUI.lus,rates:GUI.rates,
  douce:{on:Q_DOUCE,apresImageLongue:GUI.qLongs,apresQuestionLente:GUI.qLentes},questions:GUI.questions,non:GUI.non,questionPire:Math.round(GUI.qMax),questionsMs:Math.round(GUI.qMs),lecturePire:Math.round(GUI.lMax),lecturesMs:Math.round(GUI.lMs),
  parQui:Object.assign({},GUI.parQui),compte:guichetCompte(),forcees:GUI.forces,forceePire:Math.round(GUI.fMax),forceesMs:Math.round(GUI.fMs),forces:GUI.F.slice().sort(function(a,b){return b[1]-a[1];}),qui:GUI.qui?Object.keys(GUI.qui).map(function(k){return [GUI.qui[k],k];}).sort(function(a,b){return b[0]-a[0];}):undefined};};
guichetPose(renderer);
/* LES ERREURS DE SHADER NE SONT PLUS LUES AU TÉLÉPHONE (même lot). `renderer.debug.checkShaderErrors` fait lire à three le journal et l'état de CHAQUE programme juste après l'avoir lancé
   (getProgramInfoLog, getProgramParameter) : sur l'iPhone, autant d'attentes de la puce (audit P9 : 29,2 s pour 11 programmes à l'ouverture du Survivant). Coupé sur TEL_NATIF, pour les
   trois renderers (le jeu, le moteur vif, le podium). Un programme raté reste dit dans la console : le guichet lit son état à sa première lecture (guichetLit).
   `?erreursshader=1` : three relit tout, comme avant (banc, mise au point d'un shader sur téléphone). L'ordinateur n'est pas touché. */
const SANS_ERR_SHADER=TEL_NATIF&&!/[?&]erreursshader=1\b/.test(location.search);
if(SANS_ERR_SHADER)renderer.debug.checkShaderErrors=false;
