/* ===== ml/paquet/choisir.js : QUELS BOTS FACE A CE JOUEUR (12/12/2026) =====
   Le systeme de niveaux adapte au joueur, en un fichier sans dependance : il marche dans Node (serveur-multi : require) et dans le
   navigateur (<script> : il pose `CashCarBots`). Il ne lit aucun fichier : on lui donne `echelle.json` et `index.json` deja lus.

   L'ECHELLE (ml/paquet/echelle/echelle.json) : des barreaux, du plus faible au plus fort. Chaque barreau est un pilote et une main, MESURE
   sur les memes 32 courses naturelles : `mesure.paliers` = le palier ou il est mort a chaque course. L'unite de tout le systeme est donc
   LE PALIER ATTEINT, celui que le jeu connait deja pour le joueur a la fin de chaque partie.

   TROIS APPELS :
     let etat = CashCarBots.etatNeuf();                                  // a garder avec la sauvegarde du joueur (un petit objet JSON)
     const bots = CashCarBots.choisir(echelle, index, etat, 7);          // avant la course : 7 bots autour de son niveau
     etat = CashCarBots.apresCourse(etat, {palier: 9, place: 3, bots: 7}); // apres : son palier, sa place (1 = premier), le nombre de bots
   `choisir` rend, pour chaque bot : {rang, nom, classe (E, D, C, B, A ou S), id, pilote (fichier dans ml/paquet), main {type, decision, appui}, chance (de finir devant
   le joueur), palierMoyen, variante}. Charger le pilote et poser la main : ml/paquet/LISEZ-MOI.md. Le meme barreau peut revenir plusieurs fois :
   `variante` (0, 1, 2…) les distingue, pour donner a chacun une autre graine de main (ou une autre course enregistree).

   COMMENT IL CHOISIT : le niveau du joueur = la moyenne de ses 8 derniers paliers (tiree vers 5 tant qu'il a peu joue), plus un decalage qui
   monte d'un demi-palier quand il finit trop souvent devant les bots et descend quand il finit trop souvent derriere. Pour chaque barreau,
   la chance que ce bot aille plus loin que le joueur se lit dans ses 32 courses mesurees. Les bots sont etales autour d'une cible (0,5 : le
   joueur finit au milieu ; `difficulte` : 'facile' 0,3, 'normal' 0,5, 'difficile' 0,7) : du bot qu'il bat presque toujours (cible - 0,3) a
   celui qui le bat presque toujours (cible + 0,3). Meme joueur, meme graine : memes bots.
   METTRE A JOUR LES BOTS : rien a changer ici. Un barreau qui dit "paquet": "expert" suit le titulaire de ml/paquet ; `ml\usine.cmd echelle`
   remesure ce qui a change. */
(function(racine,fabrique){if(typeof module==='object'&&module.exports)module.exports=fabrique();else racine.CashCarBots=fabrique();})(typeof self!=='undefined'?self:this,function(){
'use strict';
var REGLAGES={courses:8,palierDepart:5,poidsDepart:2,cibles:{facile:0.3,normal:0.5,difficile:0.7},pas:0.5,marge:0.25,decalageMax:4,etalement:0.3};
function etatNeuf(){return {format:'joueur-bots-1',paliers:[],decalage:0,courses:0};}
function propre(etat){var e=etat&&etat.format==='joueur-bots-1'?etat:etatNeuf();
  return {format:'joueur-bots-1',paliers:(Array.isArray(e.paliers)?e.paliers:[]).filter(function(p){return typeof p==='number'&&isFinite(p);}).slice(-REGLAGES.courses),
    decalage:typeof e.decalage==='number'&&isFinite(e.decalage)?Math.max(-REGLAGES.decalageMax,Math.min(REGLAGES.decalageMax,e.decalage)):0,courses:(e.courses|0)};}
/* le niveau du joueur, en palier (un nombre, pas forcement entier) ; accepte aussi un nombre tout pret */
function niveauJoueur(etat){
  if(typeof etat==='number')return etat;
  var e=propre(etat),s=REGLAGES.poidsDepart*REGLAGES.palierDepart,n=REGLAGES.poidsDepart;
  for(var i=0;i<e.paliers.length;i++){s+=e.paliers[i];n++;}
  return Math.max(1,Math.min(30,s/n+e.decalage));
}
/* les barreaux utilisables, du plus faible au plus fort */
function barreaux(echelle){
  if(!echelle||echelle.format!=='paquet-echelle-1'||!Array.isArray(echelle.barreaux))throw new Error('choisir : echelle.json illisible (format paquet-echelle-1 attendu)');
  return echelle.barreaux.filter(function(b){return b&&b.mesure&&Array.isArray(b.mesure.paliers)&&b.mesure.paliers.length;}).slice().sort(function(a,b){return a.rang-b.rang;});
}
/* la chance (0 a 1) que ce barreau aille plus loin que le palier donne : la part de ses courses mesurees au-dessus (une egalite compte moitie) */
function chance(barreau,palier){var T=barreau.mesure.paliers,n=0;for(var i=0;i<T.length;i++){if(T[i]>palier)n+=1;else if(T[i]===palier)n+=0.5;}return n/T.length;}
/* le pilote et la main d'un barreau : un barreau "paquet" suit le titulaire de index.json */
function resoudre(barreau,index){
  var main=barreau.main||{type:'humain',decision:6,appui:4};
  if(barreau.paquet){
    var b=index&&Array.isArray(index.bots)?index.bots.filter(function(x){return x.niveau===barreau.paquet;})[0]:null;
    if(!b)throw new Error('choisir : le barreau « '+barreau.nom+' » demande le niveau « '+barreau.paquet+' », absent de index.json');
    return {id:b.id,pilote:b.pilote,main:main,aJour:!barreau.mesure||!barreau.mesure.id||barreau.mesure.id===b.id};
  }
  return {id:barreau.id,pilote:barreau.pilote,main:main,aJour:true};
}
/* un tirage repetable (meme graine = memes bots) */
function alea(graine){var s=(graine>>>0)||1;return function(){s=(s+0x6D2B79F5)>>>0;var t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
/* n bots autour du joueur. o : {difficulte:'facile'|'normal'|'difficile', cible:0..1, graine, avecRobot:true} */
function choisir(echelle,index,etat,n,o){
  o=o||{};n=Math.max(0,n|0);
  /* (12/12, Sacha) la main de robot n'est pas un adversaire : ses barreaux ne sont proposes que si on les demande ({avecRobot:true}) */
  var B=barreaux(echelle);if(!o.avecRobot||o.sansRobot)B=B.filter(function(b){return !(b.main&&b.main.type==='robot');});
  if(!B.length)throw new Error('choisir : aucun barreau mesure dans l\'echelle');
  var L=niveauJoueur(etat),cible=typeof o.cible==='number'?o.cible:(REGLAGES.cibles[o.difficulte]||REGLAGES.cibles.normal);
  var P=B.map(function(b){return chance(b,L);}),choix=[];
  /* les n places visent des chances etalees autour de la cible (de cible - etalement a cible + etalement) : pour chacune, le barreau dont la
     chance est la plus proche ; a egalite, celui dont le palier moyen est le plus pres du joueur */
  for(var i=0;i<n;i++){
    var vise=Math.max(0.05,Math.min(0.95,cible+(n>1?(i/(n-1)-0.5)*2*REGLAGES.etalement:0))),mieux=0,cout=Infinity;
    for(var k=0;k<B.length;k++){var c=Math.abs(P[k]-vise)+1e-4*Math.abs((B[k].mesure.palierMoyen||0)-L);if(c<cout-1e-12){cout=c;mieux=k;}}
    choix.push(mieux);
  }
  var r=alea(o.graine==null?Math.round(L*1000)+n:o.graine);
  for(var j=choix.length-1;j>0;j--){var q=Math.floor(r()*(j+1)),t=choix[j];choix[j]=choix[q];choix[q]=t;}
  var vus={};
  return choix.map(function(k){var b=B[k],R=resoudre(b,index);vus[b.nom]=(vus[b.nom]||0)+1;
    return {rang:b.rang,nom:b.nom,classe:b.classe||null,id:R.id,pilote:R.pilote,main:R.main,chance:Math.round(P[k]*100)/100,palierMoyen:b.mesure.palierMoyen,aJour:R.aJour,variante:vus[b.nom]-1};});
}
/* les barreaux mesures, ranges par classe (E la plus faible, puis D, C, B, A, S) : {E:[{rang,nom,classe,id,pilote,main,palierMoyen,aJour}], …} */
function parClasse(echelle,index){
  var R={};
  barreaux(echelle).forEach(function(b){if(!b.classe)return;var r=resoudre(b,index),c=b.classe;(R[c]=R[c]||[]).push({rang:b.rang,nom:b.nom,classe:b.classe||null,id:r.id,pilote:r.pilote,main:r.main,palierMoyen:b.mesure.palierMoyen,aJour:r.aJour});});
  return R;
}
/* apres une course. r : {palier (celui du joueur a sa mort), place (1 = premier), bots (combien de bots dans la course), difficulte ou cible} */
function apresCourse(etat,r){
  var e=propre(etat);r=r||{};
  if(typeof r.palier==='number'&&isFinite(r.palier)){e.paliers.push(Math.max(1,Math.min(30,r.palier)));e.paliers=e.paliers.slice(-REGLAGES.courses);e.courses++;}
  if(r.bots>0&&typeof r.place==='number'){
    var devant=Math.max(0,Math.min(r.bots,r.place-1))/r.bots,cible=typeof r.cible==='number'?r.cible:(REGLAGES.cibles[r.difficulte]||REGLAGES.cibles.normal);
    if(devant<cible-REGLAGES.marge)e.decalage+=REGLAGES.pas;          /* trop peu de bots devant lui : des bots plus forts */
    else if(devant>cible+REGLAGES.marge)e.decalage-=REGLAGES.pas;     /* trop de bots devant lui : des bots plus faibles */
    e.decalage=Math.max(-REGLAGES.decalageMax,Math.min(REGLAGES.decalageMax,e.decalage));
  }
  return e;
}
return {VERSION:2,REGLAGES:REGLAGES,etatNeuf:etatNeuf,niveauJoueur:niveauJoueur,barreaux:barreaux,chance:chance,resoudre:resoudre,choisir:choisir,parClasse:parClasse,apresCourse:apresCourse};
});
