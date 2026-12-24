/* ===== LE CHARGEMENT DE L'ORDINATEUR SANS TEMPS MORT (2026-12-24, Sacha : « beau, chargement fluide, aucun lag, le jeu qui s'adapte à chaque ordinateur ») =====
   MESURÉ (banc outils/banc-demarrage/ordi.cjs, la copie publiée, 20 Mbit/s, un PC 4 cœurs déjà occupé par d'autres programmes) : du clic sur JOUER à la course 29,5 s à la 1re visite et
   9,6 s à la suivante ; « PRESENTS » tenu 13 à 27 s après l'appui sur la boule ; sous le serpent, 7 s où le fil ne fait rien. Quatre causes, quatre remèdes, sur l'ordinateur seulement
   (CHARGE_ORDI : ni TEL_NATIF, ni l'app). Mêmes étapes, mêmes objets, même image : seul le moment du travail change.
   1. LE DÉPART DENSE (`departDense`). Le JOUER tapé avant la fin de la chauffe, le voile blanc attend (departAttend) ; dessous, la boucle redessinait à chaque image la scène 3D que le
      voile cache (~130 ms), la chauffe avançait d'UN pas par image, et la piste du départ ne commençait pas avant la fin de la chauffe (prebDepTick) : elle se bâtissait ensuite d'un bloc
      (2,5 s). Désormais, une fois le voile opaque, l'image ne dessine plus : elle prépare la course, DENSE_MS ms par image, et la piste se bâtit pendant que la puce lie.
      `?sans=departdense` : comme avant.
   2. LA POMPE (`pompePas`). Sous le serpent, chaque tranche attendait l'image suivante ; quand la carte graphique est prise ailleurs, l'image se fait attendre. Les tranches s'enchaînent
      maintenant par messages, l'une après l'autre ; les vraies images du menu, elles, restent dessinées à leur heure par la boucle. Le serpent ne bouge pas de la page (animation CSS que le
      compositeur fait glisser seul). `?sans=pompe` : une tranche par image, comme avant.
   3. LE FILM NE TIENT PLUS POUR RIEN (`tenuFilm`, appelée par ouvreQuandPret, intro-161.js). Après l'appui, « PRESENTS » attendait 25 images de suite sous 100 ms, 26 s au plus. Sur
      l'ordinateur le jeu ne calcule rien sous le film : cette attente ne servait à rien sur un PC lent. Elle finit maintenant ce qui reste de la chauffe et de la piste du départ, en tranches, TENU_MAX ms au
      plus, puis le menu s'ouvre. Un PC qui tient ses images : l'horaire d'avant. `?sans=tenufilm` : comme avant.
   4. LE SON RÉVEILLÉ D'AVANCE (`sonVeille`). Le 1er AudioContext attend que le navigateur ait démarré son service audio : le fil bloqué (2,1 s ici) en plein film. La liste des
      périphériques, demandée sous le serpent, le démarre à côté ; elle ne demande aucune permission et rien n'en est gardé. `?sans=sonveille` : comme avant.
   `dbgChargeOrdi()` : ce que chacun a fait. */
const CHO=(function(){const sans=function(n){return new RegExp('[?&]sans=([^&]*,)?'+n+'(,|&|$)').test(location.search);};
  return {depart:CHARGE_ORDI&&!sans('departdense'),pompe:CHARGE_ORDI&&!sans('pompe'),tenu:CHARGE_ORDI&&!sans('tenufilm'),son:CHARGE_ORDI&&!sans('sonveille'),
    dense:false,D:{n:0,img:0,ms:0,t0:0,duree:0,sortie:''},P:{on:false,n:0,ms:0,t0:0,tFin:0,sortie:''},T:{ms:0,img:0,travail:0,sortie:''},S:{t0:0,ms:-1}};})();
const TENU_MAX=6000;
function ordiReste(){ /* vrai : la chauffe n'est pas finie (le même critère que departAttend) */
  return !SANS_CHAUFFE&&!(engChaudI>ENGINE_TIERS.length&&CHAUFFE_R.fait&&(!LIER.att.length||lierPret()));}
function ordiGabarit(){ /* un gabarit de la jade, sous le voile du départ aussi (jadeGabFond s'y refuse : GAR.go). Rend vrai s'il a avancé */
  if(JADE.geos||GAB_FOND.fini)return false;
  const n9=GAB_FOND.n,g9=GAR.go,f9=CHAUFFE_R.fait;GAR.go=null;CHAUFFE_R.fait=true;
  try{jadeGabFond();}catch(e){}finally{GAR.go=g9;CHAUFFE_R.fait=f9;}
  return GAB_FOND.n!==n9;}
function ordiPisteReste(){ /* vrai : la piste du prochain départ peut se bâtir d'avance et n'est pas finie */
  if(!PREB.on||PREB.echecs>=3)return false;
  const c=prebDepCible();if(!c||c.t===PREB.non)return false;
  return !(PREB.W&&PREB.dep&&PREB.fait&&c.t===PREB.t&&c.st===PREB.ctx&&c.eng===PREB.eng);}
function ordiPiste(now,lim){ /* une tranche de la piste du départ, sans attendre la fin de la chauffe (du calcul pur). Rend vrai si elle a travaillé */
  const f9=CHAUFFE_R.fait,b9=DENSE.prebFin,w9=PREB.W,i9=PREB.img;CHAUFFE_R.fait=true;DENSE.prebFin=lim;
  try{prebTick(now);}finally{CHAUFFE_R.fait=f9;DENSE.prebFin=b9;}
  return PREB.W!==w9||PREB.img!==i9;}
function ordiFinit(now,lim){ /* ce qui reste de la chauffe et de la piste du départ, jusqu'à l'échéance `lim`. Rend vrai quand il ne reste rien */
  const np9=FD.np,cle=function(){return denseCle()+'|'+FD.rejoues+'|'+FD.passes+'|'+FROID.nR;}; /* les rejeux et les lots à froid avancent sans changer denseCle */
  chauffeGrace();CHO.dense=true;FD.np=12; /* (denseMoteur) un palier de moteur est compilé, jamais dessiné : il n'attend pas la liaison du précédent · l'écran est couvert : 12 programmes neufs par lot au lieu d'un (FD.np) */
  try{
    while(performance.now()<lim){
      const chaud=!ordiReste();
      if(!chaud){
        const a=cle();engChauffe();
        if(cle()!==a)continue;}
      /* la chauffe est finie, ou elle attend la puce : du calcul pur pendant ce temps */
      if(ordiGabarit())continue;
      if(ordiPisteReste()){if(ordiPiste(now,lim))continue;}
      else if(chaud)return true;
      if(!LIER.att.length)break; /* rien n'avance et rien n'est attendu : l'image suivante */
      const t9=performance.now();while(performance.now()-t9<1.5); /* la puce n'est pas harcelée */
      lierPret();}
  }finally{CHO.dense=false;FD.np=np9;}
  return false;}
function departDense(now){ /* (loop, avant tout dessin) vrai : le voile du départ couvre l'écran, cette image n'a fait que préparer la course */
  if(!CHO.depart||PAQ.on||(started&&!gameOver))return false;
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
/* ---- LA POMPE ---- */
function pompePas(){ /* une tranche du chargement, la même que la tête de loop(). Rend vrai tant qu'il en reste */
  const now=performance.now();
  if(!CHARGEMENT.fini){chargementTick(now);return true;}
  if(window.__introCouvre||window.__ccFilmPart||started||!DENSE.ok)return false;
  if(LIER.dem!==2){
    if(lierDemarrage(now)){if(froidLanceur())denseTick(now);else if(ORDI_ATT&&denseActif())ordiAttente(performance.now()+DENSE_MS);}
    return true;}
  if(!denseActif())return false;
  if(now-DENSE.rendu>=DENSE_RENDU||PVE.ph)return true; /* une vraie image du menu est due : la boucle la dessine */
  denseTick(now);return true;}
function pompe(){
  const P=CHO.P;if(P.on||!CHO.pompe||PAQ.on||typeof MessageChannel==='undefined')return;
  P.on=true;P.t0=performance.now();
  const C=new MessageChannel(),fin=function(q){P.on=false;P.tFin=performance.now();P.sortie=q;C.port1.onmessage=null;try{C.port1.close();}catch(e){}};
  const suite=function(){if(document.hidden)setTimeout(suite,200);else C.port2.postMessage(0);}; /* page cachée : rien ne presse (la boucle, elle, est arrêtée) */
  C.port1.onmessage=function(){
    if(!P.on)return;
    if(document.hidden){suite();return;}
    const a=performance.now();let encore=false;
    try{encore=pompePas();}catch(e){console.warn('pompe',e);fin('erreur');return;}
    P.n++;P.ms+=performance.now()-a;
    if(!encore){fin('fini');return;}
    if(performance.now()-a<4)setTimeout(suite,4);else suite();}; /* une tranche vide (elle attend la puce ou une vraie image) : un instant de repos */
  suite();}
/* ---- LE FILM ---- */
function tenuFilm(t0){ /* (ouvreQuandPret) le texte du film est posé et il reste du travail : une tranche. Rend vrai s'il faut encore tenir */
  const T=CHO.T,n9=performance.now();T.ms=Math.round(n9-t0);
  if(document.hidden||PAQ.on||!(ordiReste()||ordiPisteReste())){T.sortie='prêt';return false;}
  if(n9-t0>TENU_MAX){T.sortie='plafond';return false;}
  try{ordiFinit(n9,n9+DENSE_MS);}catch(e){console.warn('tenue du film',e);T.sortie='erreur';return false;}
  T.img++;T.travail+=performance.now()-n9;return true;}
/* ---- LE SON ---- */
function sonVeille(){
  const V=CHO.S;if(!CHO.son||V.t0||!navigator.mediaDevices||!navigator.mediaDevices.enumerateDevices)return;
  V.t0=performance.now();try{navigator.mediaDevices.enumerateDevices().then(function(){V.ms=Math.round(performance.now()-V.t0);},function(){V.ms=-2;});}catch(e){V.ms=-2;}}
window.dbgChargeOrdi=function(){const D=CHO.D;return {depart:{on:CHO.depart,n:D.n,images:D.img,ms:Math.round(D.ms),duree:D.duree,sortie:D.sortie},pompe:{on:CHO.pompe,tranches:CHO.P.n,ms:Math.round(CHO.P.ms),duree:Math.round((CHO.P.tFin||performance.now())-CHO.P.t0),sortie:CHO.P.sortie},
  tenue:Object.assign({on:CHO.tenu},CHO.T),son:Object.assign({on:CHO.son},CHO.S)};};
