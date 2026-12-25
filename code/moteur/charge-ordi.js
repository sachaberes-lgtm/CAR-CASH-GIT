/* ===== LE CHARGEMENT DE L'ORDINATEUR SANS TEMPS MORT (2026-12-24, Sacha : « beau, chargement fluide, aucun lag, le jeu qui s'adapte à chaque ordinateur ») =====
   MESURÉ (bancs outils/banc-demarrage/ordi.cjs et ab-ordi.cjs, la copie publiée, un PC 4 cœurs déjà occupé par d'autres programmes) : à la 1re visite la carte graphique est prise sans arrêt, le film
   part à son plafond (20 s) et le fil principal reste bloqué par morceaux de 1,5 à 5 s. Des remèdes séparés, sur l'ordinateur seulement (CHARGE_ORDI : ni TEL_NATIF, ni l'app). Mêmes étapes, mêmes
   objets, même image : seul le moment du travail change. Les chiffres avant/après, et ce qui n'est pas prouvé : passation/FINALE-CHARGEMENT.md.
   1. LE DÉPART DENSE (`departDense`). Le JOUER tapé avant la fin de la chauffe, le voile blanc attend (departAttend) ; dessous, la boucle redessinait à chaque image la scène 3D que le
      voile cache (~130 ms), la chauffe avançait d'UN pas par image, et la piste du départ ne commençait pas avant la fin de la chauffe (prebDepTick) : elle se bâtissait ensuite d'un bloc
      (2,5 s). Désormais, une fois le voile opaque, l'image ne dessine plus : elle prépare la course, DENSE_MS ms par image, et la piste se bâtit pendant que la puce lie.
      MESURÉ (2026-12-25, processeur ×4, JOUER tapé dès le menu, une paire) : 25,6 s jusqu'à la course au lieu de 30,1 s. Un PC ordinaire n'y passe pas : sa chauffe est finie avant le menu.
      `?sans=departplein` : comme avant (pas « departdense » : le motif large /sans=[^&]*dense/ couperait tout le chargement dense).
   2. LE SON RÉVEILLÉ D'AVANCE (`sonVeille`). Le 1er AudioContext attend que le navigateur ait démarré son service audio : le fil bloqué (2,1 s ici) en plein film. La liste des
      périphériques, demandée sous le serpent, le démarre à côté ; elle ne demande aucune permission et rien n'en est gardé. `?sans=sonreveil` : comme avant.
   3. LES PLANÈTES PEINTES AU PROCESSEUR (`toilesCharge`). La Terre et la Lune se peignent en 2D puis se RELISENT (getImageData). Chrome tenait ces toiles sur la carte graphique : la relecture attendait
      qu'elle ait compilé de quoi les peindre — 3,3 s d'un seul bloc à la 1re visite pour la Terre, 0,8 s pour la Lune au menu. Mars et Saturne, peintes juste après, tenaient la carte 1,5 et 1,3 s
      pendant que le jeu attendait ses programmes. Pendant leur pinceau, une toile neuve naît côté processeur (willReadFrequently) : mêmes dessins, plus d'aller-retour. Une enveloppe, sans retouche dans maps/ ni dans le ciel. `?sans=toilescpu` : comme avant.
   4. LE MOTEUR DE L'ÉCRAN DE FIN AU CALME (`vifCalme`). Sa petite toile WebGL à elle recevait ses pièces dès la 1re image du menu ; chaque envoi attendait la carte graphique, alors au plus chargé :
      quatre gels de 310 à 460 ms. Sa file commence maintenant quand le menu respire (VIF_REPOS après l'ouverture, huit images de moins de 40 ms, ses programmes liés), au plus tard VIF_MAX ms après, et
      ses extensions se demandent sous le serpent. À l'écran de fin : tout de suite, comme avant. `?sans=vifcalme` : comme avant.
   5. LES REFLETS DU MENU FIGÉS SOUS LE VOILE (`voileFige`). Le menu vit déjà sous le serpent et sous le film ; ses boucles sans fin (reflet de JOUER, du titre, des icônes) faisaient repeindre la page à
      chaque image, cachée : la carte graphique y passait ~20 ms par image pendant que le jeu attendait ses programmes. Elles s'arrêtent sous le voile par la classe de la veille (.ccVeilleP : la pause
      seulement, rien ne rejoue) et repartent d'où elles étaient à l'ouverture. `?sans=voilefige` : comme avant.
   6. LA CARTE EN RETARD (`carteCharge`). Demander à la carte si un programme est fini attend toute sa file : sur une carte prise ailleurs, le fil restait bloqué 3 à 6 s d'un coup. Une barrière
      (fenceSync) suit chaque envoi ; tant que la carte ne l'a pas atteinte, rien ne lui est demandé ni envoyé, et le fil avance du calcul pur (gabarits, piste du départ), CARTE_MAX ms au plus par barrière.
      ⚠ À FROID seulement (FROID.on : la carte fabrique vraiment les programmes). MESURÉ (2026-12-25, visite suivante, cache chaud) : 101 et 141 barrières pour rien, le film à 17,7 et 20,5 s au lieu de 13,5 et 17,4.
      `?sans=cartelibre` : comme avant.
   7. LA TOILE GARDÉE JUSQU'AU VOILE (`toileCharge`). Au clic sur JOUER, l'image quitte la taille du menu pour celle de la course. MESURÉ : les cibles se réallouent sans attendre, mais `canvas.width=` bloque 124 ms, le temps
      que la carte vide sa file : l'image se figeait 130 à 253 ms juste après le clic. L'image prend donc sa nouvelle taille tout de suite, et la toile garde la sienne (la dernière passe la remplit en entier) ; elle se retaille quand
      le nuage blanc, ou le voile chaud de l'atelier, couvre tout l'écran. MESURÉ (4 départs sans, 4 avec, alternés) : la pire image du piqué passe de 198 à 80 ms, à cadence égale (32 images/s). `?sans=toiletient` : comme avant.
   AILLEURS : le ciel complet qui ne retient plus le chargement (`?sans=cielapres`, rendu/ciel2.js) ; les petites toiles 2D peintes au processeur jusqu'au menu (`?sans=toiles2d`, page/debut-corps.html) ;
   un programme déjà lié n'est plus redemandé (`?sans=dejalie`, interface/vignette-moteur.js).
   `dbgChargeOrdi()` : ce que chacun a fait. */
const CHO=(function(){const sans=function(n){return new RegExp('[?&]sans=([^&]*,)?'+n+'(,|&|$)').test(location.search);};
  return {depart:CHARGE_ORDI&&!sans('departplein'),son:CHARGE_ORDI&&!sans('sonreveil'),toiles:CHARGE_ORDI&&!sans('toilescpu'),vif:CHARGE_ORDI&&!sans('vifcalme'),fige:CHARGE_ORDI&&!sans('voilefige'),carte:CHARGE_ORDI&&!sans('cartelibre'),toile:CHARGE_ORDI&&!sans('toiletient'),
    dense:false,D:{n:0,img:0,ms:0,t0:0,duree:0,sortie:''},K:{s:null,t:0,libre:0,n:0,ms:0,pire:0,calcul:0,refus:0},S:{t0:0,ms:-1},C:{n:0,terre:0,lune:0},V:{rev:0,der:0,calmes:0,t:0,n:0,sortie:''},B:{l:[],it:0,t0:0,n:0,ms:0,fin:0},T:{n:0,d:0,ms:0,lw:0,lh:0,rend:null}};})();
const VIF_REPOS=1500,VIF_MAX=12000,CARTE_MAX=4000,CARTE_IMG=4000;
function ordiReste(){ /* vrai : la chauffe n'est pas finie (le même critère que departAttend) */
  if(PAQ.on)return !SANS_CHAUFFE&&!PAQ.course;
  return !SANS_CHAUFFE&&!(engChaudI>ENGINE_TIERS.length&&CHAUFFE_R.fait&&(!LIER.att.length||lierPret()));}
function ordiGabarit(){ /* un gabarit de la jade, sous le voile du départ aussi (jadeGabFond s'y refuse : GAR.go). Rend vrai s'il a avancé */
  if(JADE.geos||GAB_FOND.fini)return false;
  const n9=GAB_FOND.n,g9=GAR.go,f9=CHAUFFE_R.fait;GAR.go=null;CHAUFFE_R.fait=true;
  try{jadeGabFond();}catch(e){}finally{GAR.go=g9;CHAUFFE_R.fait=f9;}
  return GAB_FOND.n!==n9;}
function ordiVersJade(){ /* le prochain départ va-t-il sur la jade ? (son tirage déjà fait, ou la piste visée) : elle seule a besoin des gabarits */
  try{if(SF.neuf&&SF.tirage[0])return /^jade/.test(SF.tirage[0].carte);const c=prebDepCible();return !!c&&/^jade/.test(c.t.carte);}catch(e){return true;}}
function ordiPisteReste(){ /* vrai : la piste du prochain départ peut se bâtir d'avance et n'est pas finie */
  if(!PREB.on||PREB.echecs>=3)return false;
  const c=prebDepCible();if(!c||c.t===PREB.non)return false;
  return !(PREB.W&&PREB.dep&&PREB.fait&&c.t===PREB.t&&c.st===PREB.ctx&&c.eng===PREB.eng);}
function ordiPiste(now,lim){ /* une tranche de la piste du départ, sans attendre la fin de la chauffe (du calcul pur). Rend vrai si elle a travaillé */
  const f9=CHAUFFE_R.fait,b9=DENSE.prebFin,w9=PREB.W,i9=PREB.img;CHAUFFE_R.fait=true;DENSE.prebFin=lim;
  try{prebTick(now);}finally{CHAUFFE_R.fait=f9;DENSE.prebFin=b9;}
  return PREB.W!==w9||PREB.img!==i9;}
function ordiFinit(now,lim){ /* ce qui reste de la chauffe et de la piste du départ, jusqu'à l'échéance `lim`. Rend vrai quand il ne reste rien */
  const np9=FD.np,jd9=ordiVersJade(),cle=function(){return denseCle()+'|'+FD.rejoues+'|'+FD.passes+'|'+FROID.nR;}; /* les rejeux et les lots à froid avancent sans changer denseCle */
  chauffeGrace();CHO.dense=true;FD.np=12; /* (denseMoteur) un palier de moteur est compilé, jamais dessiné : il n'attend pas la liaison du précédent · l'écran est couvert : 12 programmes neufs par lot au lieu d'un (FD.np) */
  try{
    while(performance.now()<lim){
      const chaud=!ordiReste();
      if(!chaud){
        const a=cle();engChauffe();
        if(cle()!==a)continue;}
      /* la chauffe est finie, ou elle attend la puce : du calcul pur pendant ce temps */
      if(jd9&&ordiGabarit())continue; /* ailleurs, le voile n'attend pas le catalogue de la jade : il se taille au menu, comme avant */
      if(ordiPisteReste()){if(ordiPiste(now,lim))continue;}
      else if(chaud)return true;
      if(!LIER.att.length||!lierPret())break;} /* rien n'avance, ou la carte lie encore : l'image suivante. MESURÉ : attendre ici en boucle prenait 2,7 s de processeur sous le film, volées à la compilation */
  }finally{CHO.dense=false;FD.np=np9;}
  return false;}
function denseCharge(){ /* (desktop-banc.js, une fois) un rejeu fait sous un voile : 12 programmes neufs par lot (engChauffe1 vient de remettre FD.np à 1, sa valeur au menu) */
  const e9=froidEtape;froidEtape=function(){if(CHO.dense)FD.np=12;return e9();};}
function departDense(now){ /* (loop, avant tout dessin) vrai : le voile du départ couvre l'écran, cette image n'a fait que préparer la course */
  if(!CHO.depart||(started&&!gameOver))return false;
  const G=GAR.go||CHUTE.go;if(!G||!G.attend||!G.att0||CHAUFFE_R.t||ecranWipe._on)return false;
  const t0=performance.now(),d=t0-G.att0;
  if(d>20000||(!G.chute&&d<480))return false; /* 20 s : departAttend lâche la course quoi qu'il arrive · le piqué finit dans le nuage déjà blanc ; depuis l'atelier, le voile du serpent devient opaque d'abord */
  if(d>250)voileSerpent(true);
  const D=CHO.D;if(D.G!==G){D.G=G;D.n++;D.img=0;D.ms=0;D.t0=t0;}
  let fini=true;try{fini=ordiFinit(now,t0+DENSE_MS);}catch(e){console.warn('départ dense',e);}
  D.img++;D.ms+=performance.now()-t0;D.duree=Math.round(performance.now()-D.t0);D.sortie=fini?'prêt':'en cours';
  return !fini;} /* fini : l'image normale passe, departAttend lâche la course */
function departPose(){ /* (chute-libre.js, garage-rendu.js : la course vient de partir) le monde neuf passe par la puce DANS la 1re image de la course, encore sous le voile, au lieu de 120 ms plus tard sous les yeux ; le voile du serpent se lève après elle. Rend vrai si le voile est pris en charge ici */
  if(!CHO.depart||!CHAUFFE_R.t)return false;
  CHAUFFE_R.t=performance.now()-1;
  const v=document.getElementById('voileSerpent');if(!v||!v.classList.contains('on'))return false;
  let f=false;const leve=function(e){if(f||(e&&e.detail&&e.detail.etape!=='chauffe'))return;f=true;document.removeEventListener('cc:construction',leve);voileSerpent(false);};
  document.addEventListener('cc:construction',leve);setTimeout(leve,4000); /* filet : le voile ne reste jamais collé */
  return true;}
/* ---- LA CARTE EN RETARD ---- */
function carteBarriere(){ /* une barrière derrière tout ce que la carte a reçu jusqu'ici */
  const K=CHO.K,g=renderer.getContext();if(!CHO.carte||K.s||!g.fenceSync)return;
  try{K.s=g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE,0);g.flush();K.t=performance.now();}catch(e){K.s=null;}}
function carteLibre(){ /* vrai : la carte a fini ce qu'elle avait reçu à la dernière barrière. Une question SANS attente (sa réponse change d'une tâche à l'autre) ; CARTE_MAX ms sans nouvelle : libre d'office */
  const K=CHO.K;if(!K.s)return true;
  const g=renderer.getContext(),d=performance.now()-K.t;let st=0;try{st=g.clientWaitSync(K.s,0,0);}catch(e){}
  if(st===g.TIMEOUT_EXPIRED&&d<CARTE_MAX)return false;
  try{g.deleteSync(K.s);}catch(e){}K.s=null;K.libre=performance.now();K.n++;K.ms+=d;if(d>K.pire)K.pire=d;return true;}
function ordiCalcul(now,lim){ /* du calcul pur jusqu'à `lim` : les gabarits de la jade, la piste du prochain départ */
  const a=performance.now();while(performance.now()<lim){if(ordiGabarit()||(ordiPisteReste()&&ordiPiste(now,lim)))continue;break;}CHO.K.calcul+=performance.now()-a;}
function carteCharge(){ /* (desktop-banc.js, une fois) */
  if(!CHO.carte||PAQ.on)return;const K=CHO.K,d9=denseTick,l9=lierPret;
  denseTick=function(now){
    if(!denseActif()||!FROID.on)return d9(now);
    if(!carteLibre()&&now-DENSE.rendu<CARTE_IMG){DENSE.img++;ordiCalcul(now,performance.now()+DENSE_MS);return true;} /* la vraie image du menu due chaque seconde attend aussi (CARTE_IMG au plus) : elle est sous le voile */
    const r=d9(now);carteBarriere();return r;};
  lierPret=function(){ /* hors course : les programmes finis ne se lisent (LINK_STATUS, une question qui attend toute la file) que la carte libre */
    if(!FROID.on||!LIER.att.length||(started&&!gameOver))return l9();
    if(K.s){if(!carteLibre()){K.refus++;return false;}}
    else if(performance.now()-K.libre>DENSE_MS){carteBarriere();if(K.s)return false;}
    return l9();};}
/* ---- LA TOILE AU DÉPART ---- */
function toileCouverte(G){ /* le voile du départ couvre-t-il tout l'écran ? Le nuage du piqué est opaque ; le voile chaud de l'atelier met 80 ms à venir */
  if(G.chute){const v=CHUTE.voile;return !!v&&+v.style.opacity>=.999;}
  if(!G.voile)return false;if(!G.voileT)G.voileT=performance.now();return performance.now()-G.voileT>100;}
function toileTient(){ /* l'image peut changer de taille, la toile garde la sienne : le jeu lit et écrit une taille notée (lw, lh), la dernière passe remplit toute la vraie toile (vp), comme le fait la loupe de la caisse */
  const T=CHO.T,cv=renderer.domElement,d=['width','height'].map(function(k){return Object.getOwnPropertyDescriptor(cv,k);}),s9=renderer.setRenderTarget;
  T.lw=cv.width;T.lh=cv.height;const vp=new THREE.Vector4(0,0,T.lw,T.lh);
  ['width','height'].forEach(function(k,i){const c=i?'lh':'lw';Object.defineProperty(cv,k,{configurable:true,enumerable:true,get:function(){return T[c];},set:function(v){T[c]=v|0;}});});
  const s8=renderer.setRenderTarget=function(c){s9.apply(this,arguments);if(!c)this.state.viewport(vp);};
  T.rend=function(){T.rend=null;['width','height'].forEach(function(k,i){if(d[i])Object.defineProperty(cv,k,d[i]);else delete cv[k];});if(renderer.setRenderTarget===s8)renderer.setRenderTarget=s9;
    const n=performance.now();cv.width=T.lw;cv.height=T.lh;T.ms=Math.round(performance.now()-n);T.d++;};
  T.n++;}
function toileCharge(){ /* (desktop-banc.js, une fois) */
  if(!CHARGE_ORDI)return;const T=CHO.T,b9=vhdBascule; /* CHO.toile se relit à chaque départ : le banc (outils/banc-demarrage/jouer.cjs) alterne avec et sans dans la même page */
  vhdBascule=function(on){const G=GAR.go; /* (appelée à chaque image, boucle-6-hud.js) */
    if(T.rend&&(!G||!garageOn||toileCouverte(G)))try{T.rend();}catch(e){console.warn('toile',e);} /* le voile couvre tout (ou le départ est fini) : la toile se retaille */
    if(CHO.toile&&!on&&VHD.on&&G&&garageOn&&POST_ON&&!T.rend&&!LOUPE.on)try{toileTient();}catch(e){console.warn('toile',e);}
    return b9(on);};}
/* ---- LE FILM ---- */
function filmPiste(now){ /* (filmTranche) une piste commencée sous le serpent se finit sous le film même si la chauffe n'est pas toute lancée (film parti à son plafond). MESURÉ : sans cela la boule attendait ses 20 s pour rien */
  if(!CHO.carte||!PREB.W||CHAUFFE_R.fait){froidFait(function(){prebTick(now);});return;}
  CHAUFFE_R.fait=true;try{prebTick(now);}finally{CHAUFFE_R.fait=false;}}
/* ---- LE SON ---- */
function sonVeille(){
  const V=CHO.S;if(!CHO.son||V.t0||!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices)return;
  V.t0=performance.now();try{navigator.mediaDevices.enumerateDevices().then(function(){V.ms=Math.round(performance.now()-V.t0);},function(){V.ms=-2;});}catch(e){V.ms=-2;}}
/* ---- LES PLANÈTES ---- */
function toilesCpu(f){ /* `f`, et toute toile 2D qui y naît sans réglage à elle vit côté processeur */
  const P=HTMLCanvasElement.prototype,g9=P.getContext;
  P.getContext=function(k,o){if(k==='2d'&&o===undefined){CHO.C.n++;return g9.call(this,k,{willReadFrequently:true});}return g9.apply(this,arguments);};
  try{return f();}finally{P.getContext=g9;}}
function toilesCharge(){ /* (desktop-banc.js, une fois) les pinceaux de la Terre, de la Lune, de Mars et de Saturne, chacun dans son enveloppe */
  if(!CHO.toiles)return;
  const U=planetGroup&&planetGroup.userData,C=CHO.C,t9=U&&U.terreAvance,l9=LUNE_ENT.avance;
  if(t9)U.terreAvance=function(ms){const a=performance.now(),m=!window.__ccFilmPart&&document.getElementById('splash')?Math.max(ms,30):ms; /* sous le serpent, des tranches de 30 ms au lieu de 5 : elles passent rarement, et Mars et Saturne (un bloc de ~90 ms chacune) tombaient en plein film */
    try{return toilesCpu(function(){return t9(m);});}finally{C.terre=Math.max(C.terre,performance.now()-a);}};
  const p9=planetesToile;planetesToile=function(nom){return PLANETES_TEX[nom]?PLANETES_TEX[nom]:toilesCpu(function(){return p9(nom);});};
  LUNE_ENT.avance=function(){const a=performance.now();try{toilesCpu(l9);}finally{C.lune=Math.max(C.lune,performance.now()-a);}};}
/* ---- LE MOTEUR DE L'ÉCRAN DE FIN ---- */
function vifLie(){ /* ses programmes sont-ils tous liés ? Une question sans attente */
  const r=ENG_VIVE.r,X=CHO.V.X;if(!r||!X)return true;const g=r.getContext(),P=r.info.programs||[];
  for(let i=0;i<P.length;i++)if(P[i].program&&!g.getProgramParameter(P[i].program,X.COMPLETION_STATUS_KHR))return false;return true;}
function vifCalme(){ /* vrai : sa file peut avancer sans geler le menu */
  const V=CHO.V,now=performance.now(),dt=now-V.der;V.der=now;if(V.t||gameOver)return true;
  if(window.__introCouvre)return false; /* sous le film : rien */
  if(!V.rev)V.rev=now;V.calmes=dt<40?V.calmes+1:0;const d=now-V.rev;
  if(d<VIF_MAX&&(d<VIF_REPOS||V.calmes<8||!vifLie()))return false;
  V.t=now;V.sortie=(d<VIF_MAX?'calme':'délai')+' '+Math.round(d);return true;}
function vifCharge(){ /* (desktop-banc.js, une fois) */
  if(!CHO.vif)return;const f9=engViveFile,c9=engViveCree;
  engViveFile=function(){if(vifCalme()){CHO.V.n++;f9();}};
  engViveCree=function(){const neuf=!ENG_VIVE.r,ok=c9();
    if(neuf&&ok)try{const r=ENG_VIVE.r;CHO.V.X=r.getContext().getExtension('KHR_parallel_shader_compile');r.extensions.has('EXT_texture_filter_anisotropic');}catch(e){}
    return ok;};}
/* ---- LES REFLETS DU MENU ---- */
function voileRend(){const B=CHO.B;clearInterval(B.it);B.it=0;for(const t of B.l)t.classList.remove('ccVeilleP');B.l.length=0;if(!B.fin)B.fin=Math.round(performance.now());}
function voileFige(){ /* (desktop-banc.js, une fois) un tour toutes les 400 ms tant que le voile est là : les boucles nées depuis s'arrêtent, celles qui portent une animation qui finit sont laissées */
  const B=CHO.B;if(!CHO.fige||B.t0)return;B.t0=performance.now();
  const pas=function(){const a=performance.now(),sp=document.getElementById('splash');if(!sp||a-B.t0>90000){voileRend();return;}
    try{for(let i=B.l.length-1;i>=0;i--){const t=B.l[i];if(!t.isConnected||veilleBoucles(t)<0){t.classList.remove('ccVeilleP');B.l.splice(i,1);}}
      const A=document.getAnimations(),vus=new Set();
      for(let i=0;i<A.length;i++){const x=A[i],t=x.animationName!==undefined&&x.effect&&x.effect.target;if(!t||!t.classList||vus.has(t)||t.classList.contains('ccVeilleP')||sp.contains(t))continue;vus.add(t);
        if(veilleBoucles(t)>0){t.classList.add('ccVeilleP');B.l.push(t);B.n++;}}
    }catch(e){voileRend();}B.ms+=performance.now()-a;};
  document.addEventListener('cc:revele',voileRend,{once:true});B.it=setInterval(pas,400);pas();}
window.dbgChargeOrdi=function(o){if(o&&o.toile!=null)CHO.toile=CHARGE_ORDI&&!!o.toile;const D=CHO.D;return {depart:{on:CHO.depart,n:D.n,images:D.img,ms:Math.round(D.ms),duree:D.duree,sortie:D.sortie},
  son:Object.assign({on:CHO.son},CHO.S),toiles:{on:CHO.toiles,n:CHO.C.n,pireTerre:Math.round(CHO.C.terre),pireLune:Math.round(CHO.C.lune)},vif:{on:CHO.vif,n:CHO.V.n,sortie:CHO.V.sortie},fige:{on:CHO.fige,n:CHO.B.n,ms:Math.round(CHO.B.ms),reste:CHO.B.l.length,fin:CHO.B.fin},
  ciel:{on:CIELP.on,etat:CIELP.etat,lance:Math.round(CIELP.tL),pret:Math.round(CIELP.tP),coupes:CIELP.coupes},carte:{on:CHO.carte,barrieres:CHO.K.n,ms:Math.round(CHO.K.ms),pire:Math.round(CHO.K.pire),calcul:Math.round(CHO.K.calcul),refus:CHO.K.refus},toile:{on:CHO.toile,n:CHO.T.n,d:CHO.T.d,ms:CHO.T.ms,tient:!!CHO.T.rend},toiles2d:window.__ccToiles2d||null};};
