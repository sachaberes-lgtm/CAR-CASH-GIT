/* ===== LE PILOTE (2026-11-23, etape 1 BOTS-ML) : un cerveau conduit le VRAI jeu, par ses yeux et ses doigts =====
   ouvrir({regime,simulateur})  charge le jeu une fois (ml/reel), pose les yeux et branche l'enregistreur du jeu ; J.version, J.sha (l'empreinte chargee),
                                J.simulateur (la version du simulateur : 'relief-canyon' depuis le 25/11, 'avant-relief' pour les vieux rejeux)
   charger(fichier,{source,ms}) charge un cerveau dans un bac ferme (ni fichiers, ni reseau, ni horloge, ni hasard, temps limite par decision) ;
                                source : son texte, s'il est deja lu (noter.js le lit une fois pour toutes les courses)
   course(J,cerveau,graine,o)   une course : rend { partie, touches, bilan }
       partie  = l'enregistrement du jeu lui-meme (format cashcar-jeurec-1 : le meme que les parties de Sacha)
       touches = le journal des doigts ([image, touche, 1|0]) : avec la graine et la map, c'est le rejeu
   LE CONTRAT D'UN CERVEAU : un fichier qui pose `module.exports={nom, decide}` ; `decide(vue, memoire)` rend un ORDRE (voir doigts.js).
   Il est appele 10 fois par seconde ; `memoire` est un objet a lui, vide au depart de chaque course. Rien d'autre : ni require, ni horloge,
   ni hasard (Math.random est retire : meme graine = meme course).
   (2026-11-24, doigts v2) Il peut poser aussi `profil` : les reglages de SA main (doigts.js, LE PROFIL). Lu une fois au chargement, borne ici. */
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const {creer}=require('../reel/jeu-reel');
const Y=require('./yeux');
const {Doigts,HUMAIN,TOUCHE,normaliserProfil,REPRISE}=require('./doigts');
const {mesures,colle}=require('./mesures');

/* L'ENREGISTREUR DU JEU, tenu a la main : dans un navigateur il bat par requestAnimationFrame (qui ne bat jamais ici) et range ses
   parties dans le telephone. Ici on appelle SES fonctions (jrNeuve, jrSuit, jrFinit) image par image : memes chiffres, meme format. */
const JR_CODE=`window.__JR={
  debut:function(){JREC.cours=jrNeuve(performance.now());return true;},
  image:function(){const c=JREC.cours;if(c&&started&&!gameOver&&!paused){try{jrSuit(c,performance.now());}catch(e){}}},
  fin:function(){const c=JREC.cours;if(!c)return null;const now=performance.now();if(mode==='boom'||gameOver)jrEvMort(c,now);jrFinit(c,now);JREC.cours=null;return JSON.stringify(c);}
};`;

/* LE REGIME DU JEU (2026-11-24) : au chargement, le jeu juge la machine. Telephone ou puce graphique integree → version ALLEGEE, ou Crypto City est
   hors du tirage des maps ; le simulateur, sans carte graphique a juger, tombe au regime MAXIMUM. Les vrais joueurs de l'etalon sont tous en allege :
   `regime:'allege'` (le parametre ?allege=1 du jeu) fait jouer le bot dans LEUR jeu. Sans rien : le maximum, comme avant (les notes d'avant le 24/11). */
/* (2026-11-24, defaut 16 : « une meme note peut meler deux versions du jeu ») J.sha = l'empreinte de ce que CE processus a charge : sha1 de
   index.html + figures.js (la meme que versionJeu() de ml/labo), lue juste AVANT et juste APRES le chargement. Si un autre agent reassemble le jeu
   pendant ce temps-la, les deux different : J.sha vaut alors null (version inconnue) et noter.js ecarte la course. */
const JEU_DIR=path.join(__dirname,'..','..','VERSION PRINCIPALE');
function shaJeu(){try{return crypto.createHash('sha1').update(Buffer.concat([fs.readFileSync(path.join(JEU_DIR,'index.html')),fs.readFileSync(path.join(JEU_DIR,'figures.js'))])).digest('hex').slice(0,12);}catch(e){return null;}}
function ouvrir(o){
  o=o||{};
  const regime=o.regime==='allege'?'allege':'max',v0=fs.readFileSync(path.join(JEU_DIR,'sw.js'),'utf8'),s0=shaJeu();
  /* (2026-11-25, simulateur fidele) o.simulateur : la version du simulateur (ml/reel/jeu-reel.js, REQUETES) — par defaut celle du jour (le relief du
     canyon allume) ; 'avant-relief' pour rejouer un rejeu enregistre avant le 25/11. J.simulateur la dit. */
  const J=creer({silence:true,simulateur:o.simulateur,query:(regime==='allege'?'&allege=1':'')+(o.query||'')});J.regime=regime;
  Y.installer(J);J.ev(JR_CODE);
  const v1=fs.readFileSync(path.join(JEU_DIR,'sw.js'),'utf8'),s1=shaJeu();
  J.version=v0===v1?(v1.match(/cashcar-v\d+/)||['?'])[0]:'?';
  J.sha=s0&&s0===s1?s0:null;
  return J;
}
/* (2026-11-24, defaut 17 : « la limite de 180 s plafonne le palier mesure ») la limite par defaut d'une course : 900 s de jeu (15 min).
   MESURE : le record de l'etalon (palier 28, 4044 pieces) tient en 548,8 s ; le bot de reference ramasse ~6,5 pieces/s : a 180 s il ne
   pouvait pas depasser le palier ~15, a 300 s le palier ~20. 900 s laisse l'echelle 1 a 30 se remplir ; une course coupee reste marquee « temps ». */
const TMAX_DEFAUT=900;

/* LE BAC FERME : le cerveau tourne dans un contexte a part, sans require, sans process, sans horloge ni hasard ; une decision qui
   depasse `ms` millisecondes est coupee (elle rend « rien »). Les cerveaux ecrits par l'API passeront par ici. */
/* ===== LE BAC FERME POUR DE BON (2026-11-24, defauts 1 et 3 de ml/ecurie/etude/defauts-confirmes.md : « le bac laisse passer la vraie horloge,
   le vrai hasard et le processus ») =====
   MESURE (vm de Node 24, avant) : dans l'ancien bac, `Date.now()` rendait l'heure du PC, `Object.getPrototypeOf(Math).random()` le hasard de
   Node (Math etait un Object.create du Math de l'hote), `memoire.constructor.constructor("return process")()` rendait `process` (memoire, module,
   console : des objets de l'hote, dont le Function n'a pas l'interdit du bac), et la vue, faite DANS le jeu, ouvrait le jeu lui-meme.
   Desormais RIEN de l'hote ni du jeu ne passe la frontiere, seulement du TEXTE :
     · le contexte part d'un objet sans prototype ; module, exports, console, Math (une copie sans random) sont faits DEDANS ;
     · Date est une souche qui refuse (« pas d'horloge : vue.t »), Intl (il donne la date du jour), WeakRef et FinalizationRegistry (le
       ramasse-miettes n'est pas repetable), SharedArrayBuffer et Atomics sont retires ;
     · la vue entre en TEXTE (JSON, avec NaN, ±Infinity, -0 et undefined gardes tels quels : un cerveau honnete voit exactement les memes
       nombres) et se relit dans le contexte ; la memoire est un objet du contexte ; l'ordre ressort en TEXTE et se relit chez l'hote ;
     · l'appel passe par `__bac`, une constante posee AVANT le cerveau, qui a garde JSON et String d'origine : le cerveau peut tout casser chez
       lui, rien chez l'hote. Les promesses du cerveau tournent dans sa limite de temps (microtaskMode).
   Ce qu'un cerveau qui triche obtient : une erreur (comptee dans `erreurs`, ordre vide), la course continue. Controle : verifier.js, section 5.
   Ce n'est toujours pas un coffre-fort contre un attaquant du moteur JavaScript lui-meme : pour des cerveaux d'inconnus, un processus a part. */
const BAC_CODE=`(function(g){
  const M={};for(const k of Object.getOwnPropertyNames(Math))if(k!=='random')M[k]=Math[k];
  const non=function(){throw new Error("pas d'horloge dans le bac : le temps du jeu est vue.t");};
  const D=function Date(){non();};D.now=non;D.parse=non;D.UTC=non;
  g.Math=M;g.Date=D;
  for(const k of ['Intl','WeakRef','FinalizationRegistry','SharedArrayBuffer','Atomics'])delete g[k];
  g.console={log(){},warn(){},error(){},info(){}};
  g.module={exports:{}};g.exports=g.module.exports;
})(globalThis);
const __bac=(function(){'use strict';
  const JS=JSON.stringify,JP=JSON.parse,S=String;
  const enc=function(k,v){if(typeof v==='number'){if(v!==v)return '\\u0000N';if(v===Infinity)return '\\u0000I';if(v===-Infinity)return '\\u0000J';if(v===0&&1/v<0)return '\\u0000Z';}
    else if(v===undefined)return '\\u0000U';return v;};
  const dec=function(k,v){if(typeof v==='string'&&v.length===2&&v.charCodeAt(0)===0){const c=v.charCodeAt(1);
    if(c===78)return NaN;if(c===73)return Infinity;if(c===74)return -Infinity;if(c===90)return -0;if(c===85)return undefined;}return v;};
  let c=null,m={};
  return Object.freeze({
    pose:function(){const x=module.exports;if(!x||typeof x.decide!=='function')return 'E';c=x;return 'O'+(typeof x.nom==='string'?x.nom:'');},
    neuve:function(){m={};},
    profil:function(){try{const p=c&&c.profil;return p==null?'O':typeof p==='object'?'O'+JS(p,enc):'E';}catch(e){return 'E';}},
    garage:function(){try{const p=c&&c.garage;return p==null?'O':typeof p==='object'?'O'+JS(p,enc):'E';}catch(e){return 'E';}},
    appel:function(vj){try{const r=c.decide(JP(vj,dec),m);return 'O'+JS(r,enc);}catch(e){let s='?';try{s=S(e&&e.message||e);}catch(x){}return 'E'+s;}}});
})();`;
/* la vue → texte, chez l'hote (les memes reperes que `enc` du bac) */
const encHote=(k,v)=>{if(typeof v==='number'){if(v!==v)return '\u0000N';if(v===Infinity)return '\u0000I';if(v===-Infinity)return '\u0000J';if(v===0&&1/v<0)return '\u0000Z';}else if(v===undefined)return '\u0000U';return v;};
const decHote=(k,v)=>{if(typeof v==='string'&&v.length===2&&v.charCodeAt(0)===0){const c=v.charCodeAt(1);if(c===78)return NaN;if(c===73)return Infinity;if(c===74)return -Infinity;if(c===90)return -0;if(c===85)return undefined;}return v;};
/* l'empreinte d'un profil normalise : sha1 de son JSON aux cles triees */
function shaProfil(P){const tri=x=>Array.isArray(x)?x.map(tri):(x&&typeof x==='object')?Object.keys(x).sort().reduce((o,k)=>{o[k]=tri(x[k]);return o;},{}):x;
  return crypto.createHash('sha1').update(JSON.stringify(tri(P))).digest('hex').slice(0,12);}
/* LE CATALOGUE DES FIGURES, lu dans le jeu (VERSION PRINCIPALE/figures.js : id, prix, duree D, aura, emplacements permis) — sans l'executer */
let CATALOGUE=null;
function catalogue(){
  if(CATALOGUE)return CATALOGUE;
  const src=fs.readFileSync(path.join(JEU_DIR,'figures.js'),'utf8'),C={};
  for(const m of src.matchAll(/\{id:'([a-z0-9_]+)',[^\n]*?\bp:(\d+),\s*D:([\d.]+),\s*aura:(\d+),\s*dir:\[([^\]]*)\]/g))
    C[m[1]]={id:m[1],prix:+m[2],D:+m[3],aura:+m[4],dir:m[5].split(',').map(x=>x.replace(/['\s]/g,'')).filter(Boolean)};
  return (CATALOGUE=C);}
const EMPLACEMENTS=['avant','arriere','cote'];
/* { figures:[avant, arriere, cote] } → la meme chose, verifiee ; null si rien n'est equipe (le garage du debutant) */
function normaliserGarage(g){
  if(g==null)return null;
  if(typeof g!=='object'||Array.isArray(g))throw new Error('garage : un objet { figures: [avant, arriere, cote] }');
  for(const k of Object.keys(g))if(k!=='figures')throw new Error('garage : champ inconnu « '+k+' » (seul « figures » existe)');
  const F=g.figures;if(F==null)return null;
  if(!Array.isArray(F)||F.length!==3)throw new Error("garage.figures : trois ids, dans l'ordre avant, arriere, cote ('' = rien)");
  const C=catalogue(),S=F.map((id,k)=>{
    if(id==null||id==='')return '';
    if(typeof id!=='string'||!C[id])throw new Error("garage.figures : « "+String(id).slice(0,24)+" » n'est pas une figure du jeu ("+Object.keys(C).join(', ')+')');
    if(C[id].dir.indexOf(EMPLACEMENTS[k])<0)throw new Error("garage.figures : « "+id+" » ne se place pas a l'emplacement "+EMPLACEMENTS[k]+' (elle va : '+C[id].dir.join(', ')+')');
    return id;});
  return S.some(Boolean)?{figures:S}:null;}
/* le garage → les champs de la sauvegarde du jeu : les figures possedees (celles du debutant, plus les equipees) et les trois emplacements */
/* (29/12, studio vertical) la voiture equipee au depart (son index dans CARS) : elle entre dans la sauvegarde comme les figures */
function avecVoiture(s,v){return v==null?s:Object.assign({},s||{},{equipped:v|0,owned:[0,v|0]});}
function sauvegardeDe(garage){
  if(!garage)return null;
  return {figs:[...new Set(['tailwhip','salto'].concat(garage.figures.filter(Boolean)))],figEq3:garage.figures.slice()};}
function charger(fichier,o){
  o=o||{};
  const src=o.source!=null?String(o.source):fs.readFileSync(fichier,'utf8');
  const ctx=vm.createContext(Object.create(null),{codeGeneration:{strings:false,wasm:false},microtaskMode:'afterEvaluate'});
  vm.runInContext(BAC_CODE,ctx,{filename:'bac.js'});
  vm.runInContext(src,ctx,{filename:path.basename(fichier),timeout:1000});
  const pose=vm.runInContext('__bac.pose()',ctx,{timeout:1000});
  if(typeof pose!=='string'||pose[0]!=='O')throw new Error(fichier+' : pas de decide(vue, memoire)');
  /* ===== LE PROFIL DE LA MAIN (2026-11-24, doigts v2, Sacha : « des bots du palier 1 au palier 30 qu'on ne distingue pas de vrais joueurs ») =====
     `module.exports.profil` est lu UNE fois, ici : il sort du bac en texte (comme un ordre), il est borne chez l'hote (normaliserProfil : un champ
     inconnu ou d'un mauvais type refuse le cerveau, une valeur hors bornes y est ramenee) — un cerveau ne peut pas descendre sous les limites
     d'une main. Le cerveau charge porte `profil` (normalise, ou null s'il ne change rien a la main d'avant) et `profilSha` (son empreinte). */
  let profil=null,profilSha=null;
  {const tp=vm.runInContext('__bac.profil()',ctx,{timeout:1000});
    if(typeof tp!=='string'||tp[0]!=='O')throw new Error(fichier+' : profil illisible (un objet de reglages : voir ml/bot/README.md, « Le profil »)');
    let brut=null;if(tp.length>1){try{brut=JSON.parse(tp.slice(1),decHote);}catch(e){throw new Error(fichier+' : profil illisible');}}
    try{profil=normaliserProfil(brut);}catch(e){throw new Error(fichier+' : '+String(e&&e.message||e));}
    if(profil)profilSha=shaProfil(profil);}
  /* ===== LE GARAGE (2026-11-26, Sacha : « il faut qu'ils puissent utiliser toutes les figures du jeu ») =====
     `module.exports.garage = { figures: [avant, arriere, cote] }` : les trois figures EQUIPEES du pilote, une par geste (l'id du catalogue de
     VERSION PRINCIPALE/figures.js : tailwhip, tonneau, toupie, shimmy, chandelle, salto, double, tirebouchon, helico, penche, rodeo, cosmique ;
     '' = rien de plus que la sauvegarde du debutant a cet endroit). Lu UNE fois, comme le profil ; un id inconnu ou une figure qui ne va pas a cet
     emplacement REFUSE le pilote. Sans garage : la sauvegarde du debutant (salto devant et derriere, tail whip de cote), la course d'avant au bit pres.
     Le garage n'est pas la main : il dit ce que le joueur POSSEDE (un joueur du palier 25 n'a pas les figures d'un debutant). Empreinte : garageSha. */
  let garage=null,garageSha=null;
  {const tg=vm.runInContext('__bac.garage()',ctx,{timeout:1000});
    if(typeof tg!=='string'||tg[0]!=='O')throw new Error(fichier+' : garage illisible (un objet { figures: [avant, arriere, cote] })');
    if(tg.length>1){let brut;try{brut=JSON.parse(tg.slice(1),decHote);}catch(e){throw new Error(fichier+' : garage illisible');}
      try{garage=normaliserGarage(brut);}catch(e){throw new Error(fichier+' : '+String(e&&e.message||e));}
      if(garage)garageSha=shaProfil(garage);}}
  /* 5 s : TRES large, expres. La limite ne sert qu'a arreter une boucle sans fin ; elle compte en vraie montre, donc un ordinateur charge peut
     la franchir sans que le cerveau y soit pour rien — et la course n'est plus repetable. MESURES : a 25 ms, 1 decision sur ~2 000 coupee ;
     a 500 ms, le 24/11, PC charge par ailleurs (jeu sans ecran a 0,68 x le temps reel) : 3 et 10 decisions coupees sur la meme graine, deux
     courses differentes. En echange, une course s'ABANDONNE a la 3e panne (PANNES_MAX, dans course) : un cerveau qui boucle coute 15 s, pas des heures. */
  /* (2026-11-24, soir) 60 s, et DEUX COMPTES SEPARES. La note de depart en allege, lancee pendant que 13 agents occupaient le PC : 4 courses
     abandonnees « panne » a 5 s. Or le meme compteur melait deux choses qui n'ont rien a voir :
       · la decision COUPEE par la limite de temps (`pannes`) : elle depend de la charge du PC → la course n'est plus repetable → on abandonne ;
       · la decision qui LEVE UNE ERREUR (`erreurs` : un bug du cerveau, une vue qu'il n'attendait pas) : elle se repete a l'identique → la course
         reste repetable, l'ordre de cette decision est vide, on continue et on le dit dans le bilan. */
  /* une decision = un petit script : la vue y entre comme un texte litteral (rien a poser sur le contexte, ou un cerveau aurait pu guetter) */
  const ms=o.ms||60000;
  return {nom:pose.slice(1)||path.basename(fichier,'.js'),fichier:fichier,source:src,pannes:0,erreurs:0,profil:profil,profilSha:profilSha,garage:garage,garageSha:garageSha,
    neuve(){vm.runInContext('__bac.neuve()',ctx,{timeout:1000});},
    decide(vue){let r;
      const txt=JSON.stringify(vue,encHote);this.texte=txt; /* (2026-11-24, yeux v2) le texte de la vue, tel qu'il entre dans le bac : course() en tire l'empreinte des vues et leur poids */
      try{r=vm.runInContext('__bac.appel('+JSON.stringify(txt)+')',ctx,{timeout:ms});}
      catch(e){let code=null;try{code=e&&e.code;}catch(x){} /* seule une erreur de Node sort d'ici (__bac attrape tout le reste) ; avec microtaskMode, elle est faite dans le contexte : pas d'instanceof */
        if(code==='ERR_SCRIPT_EXECUTION_TIMEOUT'){this.pannes++;this.derniere='decision coupee apres '+ms+' ms';}
        else{this.erreurs++;this.derniere='le bac a leve une erreur';}return null;}
      if(typeof r!=='string'){this.erreurs++;this.derniere='le bac n\'a rien rendu';return null;}
      if(r[0]==='E'){this.erreurs++;this.derniere=r.slice(1,300);return null;}
      try{return JSON.parse(r.slice(1),decHote);}catch(e){return null;}}};  /* 'Oundefined' (un cerveau qui ne rend rien) : ordre vide */
}

const PANNES_MAX=2; /* decisions coupees par la limite de temps avant d'abandonner la course (un cerveau qui boucle : 2 minutes perdues, pas des heures) */
/* UNE COURSE. o : { carte, meteo (imposer la map ; sinon la graine la tire), tmax (s de jeu, TMAX_DEFAUT = 900), trace (garder la vue de chaque decision),
   sansEnregistreur, yeuxEnPlus (controles de verifier.js), demande, temoin, image } */
/* ===== LES YEUX V2 DANS LA COURSE (2026-11-24, Sacha : « des bots du palier 1 au palier 30 qu'on ne distingue pas de vrais joueurs ») =====
   · LA DEMANDE : un ordre qui porte « regarder:'sorties' » fait calculer, a la vue SUIVANTE, les sorties a la demande (yeux.js : une sortie a gauche,
     a droite, un saut). o.demande (controles) impose la meme demande a chaque vue : { radar:false } = la vue d'avant, { sorties:true }.
   · LA MESURE, hors de l'empreinte (comme ms) : bilan.yeux = le temps des yeux par vue (l'horloge de l'hote : la page n'en a pas), au sol et en
     vol, les comptes d'images et de sondes au pire (yeux.js, BUDGET), le poids moyen de la vue en texte, les erreurs, les noms du jeu qui manquent ;
     bilan.yeuxTirages = les vues pendant lesquelles le hasard du jeu a bouge (ce doit etre 0 : l'etat du generateur est lu avant et apres chaque
     vue ; le lire ne change rien) ; bilan.empreinteVues = sha1 du texte de toutes les vues donnees au cerveau (le radar est repetable) ;
     bilan.cerveau_ms_moy = le temps d'une decision.
   · o.temoin (verifier.js, controle 6e) : une fonction appelee une fois par seconde de jeu, juste avant la vue, avec (J, image). */
/* ===== LES DOIGTS V2 DANS LA COURSE (2026-11-24, Sacha : « des bots du palier 1 au palier 30 qu'on ne distingue pas de vrais joueurs ») =====
   Un cerveau SANS profil : la boucle d'avant, image pour image (D.P est null : aucune des lignes ci-dessous ne s'execute pour lui).
   Un cerveau A PROFIL (doigts.js) :
     · LA PORTE DE LA MAIN (MAIN_CODE, posee a la premiere course a profil : ouvrir() ne pose rien de neuf) : a chaque image, l'etat dont la main
       a besoin pour tenir une ligne ou un cap — les grandeurs des yeux, sans arrondi. Elle LIT, sur un seul objet reutilise ; rien n'est ecrit
       dans le jeu (verifier.js, controle 4, montre deja que lire a chaque image ne change pas la course).
     · LA SECONDE CHANCE : a la decision qui voit la mort, la main dit si elle continue (D.suiteMort). Si oui, le premier MORCEAU de
       l'enregistrement se ferme la (il est donc celui de la course sans reprise), la boucle tourne sans decision jusqu'a la reprise (la plaque,
       la pub de 5 s : de l'ordre de 7 a 12 s de temps mort), un second morceau s'ouvre, et les deux sont recolles a la fin (mesures.js, colle :
       comme les parties des joueurs). `decide` n'est jamais appele mort. bilan.images et vue.t comptent le temps mort ; duree_s non.
     · LE BILAN gagne : main { sha, graine, modele } (le profil), chance { voulue, ok, image, prise, reprise }, imagesMortes, gestesRates,
       erreursMain { manques, retards, surs, parasites }. bilan.appuis ne compte pas la lettre C du journal. */
const MAIN_CODE=`window.__MAIN=(function(){const o={mode:'boom',lat:0,cap:0,vitesse:0,lacetRoute:0,lacetMax:1,capVol:0};return function(){
  if(mode==='drive'){const vm=vitMult();o.mode='sol';o.lat=lat;o.cap=psi;o.vitesse=Math.abs(vA)*SPD*vm;o.lacetRoute=routeLacet;o.lacetMax=lacetMax(vA)*vm;}
  else if(mode==='fall'){o.mode='vol';o.capVol=Math.atan2(fallVel.x,fallVel.z);}
  else o.mode='boom';
  return o;};})();`;
/* les morceaux d'une course → la partie : recolles s'il y a eu une reprise ; `fin` = le dernier morceau (c'est lui qui dit si la course est morte) */
function recolle(morceaux,dernier){const A=morceaux[0]||null;return {partie:A&&dernier?colle(A,dernier):(dernier||A),fin:dernier||A};}
function course(J,cerveau,graine,o){
  o=o||{};
  const tmax=o.tmax||TMAX_DEFAUT,N=Math.round(tmax*60);
  /* (2026-11-26, LE GARAGE) les figures du pilote entrent dans la sauvegarde avant le depart ; ce que le jeu en a fait (figSlots) est dit au bilan */
  const SAUV=avecVoiture(sauvegardeDe(cerveau.garage||null),o.voiture);
  J.lancer(graine,Object.assign(o.carte?{carte:o.carte,meteo:o.meteo}:{},SAUV?{sauvegarde:SAUV}:{}));
  let equipees=null;if(SAUV){try{equipees=JSON.parse(J.ev('JSON.stringify(figSlots())'));}catch(e){equipees=null;}}
  J.ev('__JR.debut()');
  const PROFIL=cerveau.profil||null;
  if(PROFIL&&!J.main){J.ev(MAIN_CODE);J.main=J.g.sandbox.__MAIN;}
  const D=new Doigts(J,()=>Y.modeDe(J),PROFIL?{profil:PROFIL,graine:graine}:undefined),JR=J.g.sandbox.__JR,morceaux=[];let driftPerdus=0,ensuitePerdus=0;
  cerveau.neuve(); /* la memoire du cerveau : vide au depart de chaque course (un objet de SON contexte) */
  const h=crypto.createHash('sha1'),hv=crypto.createHash('sha1'),vues=[];
  let fr=0,vue=null,decisions=0,vide=0,pannes0=cerveau.pannes|0,erreurs0=cerveau.erreurs|0,abandon=false;
  /* l'etat du hasard du jeu (lu APRES lancer : chaque course a son generateur) et les comptes des yeux */
  let etat=null;try{const f=J.ev('Math.random.__etat');if(typeof f==='function')etat=f;}catch(e){}
  const MY={sol:0,vol:0,msSol:0,msVol:0,msMax:0,pas:0,sondes:0,route:0,pasVol:0,dallesVol:0,octets:0,textes:0,erreurs:0,tirages:0,msCerveau:0},horloge=process.hrtime.bigint;
  let dem=undefined;
  const t1=Date.now();
  while(fr<N){
    /* (doigts v2) LA REPRISE : la pub est finie, le jeu a remis la caisse sur la route → un nouveau morceau d'enregistrement, la main repart a neuf */
    if(D.fin&&D.fin.etat==='pub'&&Y.modeDe(J)!=='boom'){J.ev('__JR.debut()');D.revit();}
    const etatMain=D.P&&!D.fin?J.main():null;
    if(fr%HUMAIN.decision===0){
      if(o.temoin&&fr%60===0)o.temoin(J,fr);
      /* (yeux v2) la demande : celle du cerveau (ou du controle), plus les delais de la main — EN VOL le radar garde chaque touche dans son etat
         tant que les doigts ne peuvent pas la changer (doigts.js, delais). Rien pour la vue d'avant ({ radar:false }).
         (2026-11-25, relecture) AU SOL (vue.sorties), pour une main sans profil, aucun delai n'est compte : seul le deroule du geste « saut »
         l'est (et la fleche que la main pose a sa fin : delais().aide). Pour une main a profil, delais() donne aussi sa reaction deja tiree
         (r), le deroule de son saut (saut) et, en vol, la fin de son coup de volant et la part de braquage de l'ordre en vigueur (vol). */
      const dem0=o.demande||dem,demande=dem0&&dem0.radar===false?dem0:Object.assign({},dem0,{doigts:D.delais()}),e0=etat?etat():0,h0=horloge();
      vue=Y.voir(J,demande);
      const dv=Number(horloge()-h0)/1e6,ct=Y.coutDe(J);
      if(etat&&etat()!==e0)MY.tirages++;
      if(vue.mode==='vol'){MY.vol++;MY.msVol+=dv;MY.pasVol+=ct.pas;MY.dallesVol+=ct.dalles;}else{MY.sol++;MY.msSol+=dv;}
      if(dv>MY.msMax)MY.msMax=dv;if(ct.pas>MY.pas)MY.pas=ct.pas;if(ct.sondes>MY.sondes)MY.sondes=ct.sondes;if(ct.route>MY.route)MY.route=ct.route;MY.erreurs+=ct.erreurs|0;
      h.update(vue.mode+'|'+(vue.s||0)+'|'+(vue.lat||0)+'|'+(vue.vitesse||0)+'|'+vue.nitro+'|'+vue.argent+';');
      if(vue.fini){
        if(!D.P)break;
        /* (doigts v2) la main continue-t-elle ? A la premiere decision qui voit la mort, le premier morceau se ferme (comme une course sans reprise) */
        const premiere=!D.fin;
        if(!D.suiteMort(vue))break;
        if(premiere)morceaux.push(JSON.parse(J.ev('__JR.fin()')));
      }else{
      vue.image=fr;vue.t=+(fr/60).toFixed(2);
      /* (2026-11-25, relecture) CE QUE LA MAIN SAIT D'ELLE-MEME (un cerveau a profil seulement, la DERNIERE cle de la vue) : l'attente de ses
         ordres en route, son geste, un geste refuse (doigts.js, etatMain : lecture seule). Il n'entre pas dans l'empreinte des vues : un profil
         sans effet sur les touches doit garder les vues de la main d'avant (verifier.js, controle 10). */
      const vMain=D.P?D.etatMain():null;if(vMain)vue.main=vMain;
      cerveau.texte=null;const c0=horloge();
      let ordre=null;try{ordre=cerveau.decide(vue);}catch(e){ordre=null;}
      MY.msCerveau+=Number(horloge()-c0)/1e6;
      {const txt=typeof cerveau.texte==='string'?cerveau.texte:JSON.stringify(vue);let tv=txt;
        if(vMain){const suf=',"main":'+JSON.stringify(vMain)+'}';if(txt.endsWith(suf))tv=txt.slice(0,txt.length-suf.length)+'}';}
        hv.update(tv);MY.octets+=txt.length;MY.textes++;}
      if((cerveau.pannes|0)-pannes0>=PANNES_MAX){abandon=true;break;}   /* le cerveau boucle (ou l'ordinateur est a genoux) : cette course ne vaut rien */
      if(!ordre||typeof ordre!=='object'){ordre={};vide++;}
      dem=ordre.regarder==='sorties'?{sorties:true}:undefined;   /* (yeux v2) la demande vaut pour la vue suivante */
      /* (2026-11-26, le rayon « viser ») `cible` : l'abscisse (m le long de la piste) que le pilote vise en vol — a la vue suivante, les rayons « viser »
         et vue.vol.cible (le volant et le manche de la loi) portent sur ELLE, pas sur le troncon que les yeux auraient choisi */
      if(typeof ordre.cible==='number'&&ordre.cible-ordre.cible===0)dem=Object.assign(dem||{},{cible:ordre.cible});
      /* (2026-11-27, la loi « retour ») `retours` : les lois de retour vers la route que le pilote veut voir jouees (4 au plus, des nombres : yeux.js) —
         a la vue suivante, un rayon « retour<i> » par loi et vue.vol.retours[i] (le volant, le manche et la nitro de la loi a cet instant) */
      if(Array.isArray(ordre.retours)&&ordre.retours.length)dem=Object.assign(dem||{},{retours:ordre.retours.slice(0,4)});
      if(ordre.drift&&!D.P)driftPerdus++;   /* (doigts v2) l'ordre « drift » n'est lu que par une main a profil : compte, pour le dire au bilan */
      if(ordre.ensuite&&!D.P)ensuitePerdus++;   /* (relecture) « ensuite » non plus */
      D.ordre(ordre,vue,etatMain);decisions++;
      if(o.trace)vues.push({image:fr,vue:vue,ordre:ordre,demande:demande});
      }
    }
    D.image(etatMain);J.image();
    if(!o.sansEnregistreur)JR.image();
    if(o.image)o.image(J,fr);   /* (justesse.js, verifier.js) un regard de l'hote apres chaque image : il ne doit rien ecrire dans le jeu */
    if(o.yeuxEnPlus)Y.voir(J,o.yeuxEnPlus===true?undefined:o.yeuxEnPlus);   /* (controle, verifier.js) regarder plus souvent ne doit rien changer a la course */
    fr++;
  }
  const ms=Date.now()-t1,a3=x=>+x.toFixed(3);
  const yeux={ms_moy:a3((MY.msSol+MY.msVol)/Math.max(1,MY.sol+MY.vol)),ms_max:a3(MY.msMax),ms_sol_moy:a3(MY.msSol/Math.max(1,MY.sol)),ms_vol_moy:a3(MY.msVol/Math.max(1,MY.vol)),
    vues_sol:MY.sol,vues_vol:MY.vol,pas_vol_moy:Math.round(MY.pasVol/Math.max(1,MY.vol)),dalles_vol_moy:Math.round(MY.dallesVol/Math.max(1,MY.vol)),pas_max:MY.pas,sondes_max:MY.sondes,route_max:MY.route,octets_moy:Math.round(MY.octets/Math.max(1,MY.textes)),erreurs:MY.erreurs,manque:Y.manqueDe(J)};
  if(D.P)D.clot();   /* (doigts v2) coupee pendant l'attente de la plaque : le journal le dit ([image,'C',0]), sinon le rejeu s'arreterait a la mort */
  D.lache();J.lacher();
  /* (doigts v2) la partie = le morceau d'avant la mort et celui d'apres la reprise, recolles ; sans reprise, le seul morceau (comme avant) */
  const RC=recolle(morceaux,JSON.parse(J.ev('__JR.fin()'))),partie=RC.partie;
  /* (2026-11-24, defaut 24 : « une mort dans les 5 dernieres images notee temps ») morte ou non, c'est l'ENREGISTREMENT qui le dit (l'evenement
     'mort', ecrit a l'image pres), pas la derniere vue (prise jusqu'a 5 images avant la fin). (doigts v2) Lu sur le DERNIER morceau : apres
     le collage, la mort d'avant la reprise est dans les evenements, et une course coupee par le temps apres une reprise serait notee morte. */
  const morte=!!(RC.fin&&(RC.fin.ev||[]).some(e=>e[1]==='mort'));
  if(partie.fin&&(abandon||!morte))partie.fin.cause=abandon?'panne':'temps'; /* arretee par la limite de temps (ou abandonnee : le cerveau en panne), pas par une mort */
  partie.bot={nom:cerveau.nom,graine:graine,carte:o.carte||null,meteo:o.meteo||null,jeu:J.version,jeu_sha:J.sha||null,regime:J.regime||'max',tmax:tmax,main:cerveau.profilSha||null,simulateur:J.simulateur||null};
  if(o.voiture!=null)partie.bot.voiture=o.voiture|0;
  if(cerveau.garage){partie.bot.garage=cerveau.garage.figures.slice();partie.bot.garageSha=cerveau.garageSha;}   /* (LE GARAGE) le rejeu en a besoin : sans lui, d'autres figures tournent */
  delete partie.ecran;
  const bilan=Object.assign({graine:graine,images:fr,ms:ms,foisTempsReel:+(fr/60/Math.max(.001,ms/1000)).toFixed(2),
    decisions:decisions,ordresVides:vide,pannes:(cerveau.pannes|0)-pannes0,erreurs:(cerveau.erreurs|0)-erreurs0,derniereErreur:((cerveau.erreurs|0)-erreurs0||(cerveau.pannes|0)-pannes0)?(cerveau.derniere||null):null,gestesRefuses:D.refus,appuis:D.touches.filter(x=>x[2]&&x[1]!=='C').length,
    main:PROFIL?{sha:cerveau.profilSha,graine:PROFIL.graine,modele:PROFIL.modele}:null,garage:cerveau.garage?{sha:cerveau.garageSha,figures:cerveau.garage.figures.slice(),equipees:equipees}:undefined,driftSansProfil:driftPerdus||undefined,ensuiteSansProfil:ensuitePerdus||undefined,
    empreinte:h.digest('hex').slice(0,12),empreinteVues:hv.digest('hex').slice(0,12),yeux:yeux,yeuxTirages:etat?MY.tirages:null,cerveau_ms_moy:a3(MY.msCerveau/Math.max(1,MY.textes))},D.resume()||{},mesures(partie));
  return {partie:partie,touches:D.touches,bilan:bilan,vues:o.trace?vues:undefined};
}
/* ===== LE REJEU (2026-11-24, etape 1 bis BOTS-ML : « les rejeux : la graine, la version du jeu, les touches image par image ») =====
   Rejoue une course SANS cerveau : la graine, la map, et le journal des touches ([image, touche, 1|0]) remis image par image.
   Meme boucle que course() (les yeux regardent aux memes images : l'empreinte se compare a celle de la course d'origine).
   La course s'arrete comme l'originale : a la mort (vue par les yeux, a une image de decision) ou a tmax — jamais « au nombre d'images » du rejeu,
   sinon la derniere decision, celle qui voit la mort, ne serait pas regardee (MESURE : 4 rejeux « differents » dont l'argent etait pourtant le meme).
   o : { carte, meteo, tmax, serie (garder l'etat a chaque decision : pour chercher l'image ou deux rejeux se separent),
         hasard (noter l'etat du generateur a chaque image et a l'entree de chaque fonction qui tire : voir LE RECALAGE DU HASARD) } */
/* (2026-11-24, doigts v2) LA LETTRE C : la seconde chance. [image,'C',1] = la plaque CONTINUER touchee et acceptee (le rejeu appelle chanceJoue(),
   la fonction de la plaque) ; [image,'C',0] = l'attente abandonnee, sans effet dans le jeu. Le journal suffit : ni le profil ni son hasard ne
   servent au rejeu. Le miroir de course() : a la premiere decision qui voit une mort, s'il reste une entree C a venir la course d'origine a
   attendu la plaque — le morceau d'enregistrement se ferme, la boucle continue jusqu'a la reprise (un nouveau morceau s'ouvre) ou jusqu'a
   l'abandon. Sans entree C (tous les rejeux d'avant) : la boucle d'avant, a l'image pres. */
/* ===== LE RECALAGE DU HASARD (2026-11-24, etape 1 bis : la salle de projection) =====
   Le jeu tire TOUT du meme hasard (Math.random) : la flamme d'un reacteur comme la graine de la route suivante. Or un vrai navigateur anime
   plus de choses que le simulateur, et pas autant de fois (MESURE : presque chaque image tire un nombre different de valeurs — 723 contre 403
   a la 1re ; la flamme du bouton NITRO ne vit que si la page a la classe « play »). Sans rien faire : course identique 56,6 s, puis une AUTRE
   route apres le premier portail. Recale une fois par image : identique 127,4 s, puis la map crypto tire la date de son prochain record de prix
   au milieu d'une image, apres des effets. D'ou la regle, sans liste a tenir, sans changer ni le jeu ni le simulateur :
     · le rejeu sans ecran NOTE l'etat du generateur au debut de chaque image, et a l'ENTREE de chaque fonction du jeu qui tire au hasard
       (toute fonction de haut niveau dont le code contient Math.random ; un appel fait depuis une autre de ces fonctions n'est pas note :
       il suit le sien) ;
     · le navigateur POSE ces etats aux memes appels de la meme image ;
     · un appel que SEUL le navigateur fait (un effet d'ecran) est mis de cote : l'etat du generateur est remis apres lui.
   Lire l'etat ne change rien a la course sans ecran (controle : le rejeu qui note redonne la meme empreinte).
   Ce qui reste hors d'atteinte : un tirage fait ailleurs que dans une fonction de haut niveau (une methode, une fonction interne, loop elle-meme).
   `loop` n'est pas enveloppee : jeu-reel la tient par son nom, et son entree est le debut de l'image, deja recale. */
const HASARD_CODE=`window.__HAS={mode:null,cur:null,pos:null,prof:0,noms:[]};
(function(){const H=window.__HAS;
  for(const n of window.__NOMS){if(n==='loop')continue;let v;try{v=eval(n);}catch(x){continue;}if(typeof v!=='function')continue;
    let src;try{src=Function.prototype.toString.call(v);}catch(x){continue;}if(src.indexOf('Math.random')<0||src.slice(0,6)==='class ')continue;
    const gen=!!(v.constructor&&v.constructor.name==='GeneratorFunction');
    if(!gen&&v.prototype&&Object.getOwnPropertyNames(v.prototype).length>1)continue; /* un constructeur : on n'y touche pas */
    const i=H.noms.length;
    /* l'entree d'un appel de premier niveau : rend l'etat a remettre apres lui (un appel que le simulateur n'a pas fait), sinon null */
    const entree=function(){const e=Math.random.__etat;if(H.mode==='note'){H.cur.push(i,e());return null;}
      if(H.mode==='pose'){const q=H.pos&&H.pos[i];if(q&&q.length){e(q.shift());return null;}return e();}return null;};
    const f=gen?function*(){const g=v.apply(this,arguments);for(;;){if(H.prof!==0){const r0=g.next();if(r0.done)return r0.value;yield r0.value;continue;}
        const iso=entree();H.prof++;let r;try{r=g.next();}finally{H.prof--;if(iso!==null)Math.random.__etat(iso);}if(r.done)return r.value;yield r.value;}}
      :function(){if(H.prof!==0)return v.apply(this,arguments);const iso=entree();H.prof++;try{return v.apply(this,arguments);}finally{H.prof--;if(iso!==null)Math.random.__etat(iso);}};
    try{Object.assign(f,v);eval(n+'=f');H.noms.push(n);}catch(x){}}
})()`;
function rejouer(J,graine,touches,o){
  o=o||{};
  const N=Math.round((o.tmax||TMAX_DEFAUT)*60),JR=J.g.sandbox.__JR,h=crypto.createHash('sha1'),serie=[];
  /* (2026-11-26, LE GARAGE) o.garage : les trois figures equipees de la course d'origine (le rejeu les garde) */
  const SAUV=avecVoiture(sauvegardeDe(o.garage?normaliserGarage({figures:o.garage}):null),o.voiture);
  J.lancer(graine,Object.assign(o.carte?{carte:o.carte,meteo:o.meteo}:{},SAUV?{sauvegarde:SAUV}:{}));
  J.ev('__JR.debut()');
  let fr=0,k=0,vue=null,HAS=null,R=null;const hasard=[],appels=[],morceaux=[],etat=o.hasard?J.ev('Math.random.__etat'):null;
  if(o.hasard){J.ev(HASARD_CODE);HAS=J.g.sandbox.__HAS;HAS.mode='note';}
  while(fr<N){
    if(R&&R.etat==='pub'&&Y.modeDe(J)!=='boom'){J.ev('__JR.debut()');R=null;}   /* (doigts v2) la reprise : comme course() */
    if(etat){hasard.push(etat());HAS.cur=[];HAS.prof=0;}
    if(fr%HUMAIN.decision===0){
      vue=Y.voir(J,{radar:false});   /* (yeux v2) la vue d'avant suffit : l'empreinte ne lit que six champs de base */
      h.update(vue.mode+'|'+(vue.s||0)+'|'+(vue.lat||0)+'|'+(vue.vitesse||0)+'|'+vue.nitro+'|'+vue.argent+';');
      if(o.serie)serie.push([fr,vue.mode,vue.s||0,vue.lat||0,vue.vitesse||0,vue.nitro,vue.argent]);
      if(vue.fini){
        if(!R){let c=false;for(let j=k;j<touches.length;j++)if(touches[j][1]==='C'){c=true;break;}
          if(!c)break;
          morceaux.push(JSON.parse(J.ev('__JR.fin()')));R={etat:'attend',image:-1};}
        else if(R.etat==='abandon'||(R.etat==='pub'&&fr-R.image>REPRISE.REPRISE_MAX))break;
      }
    }
    while(k<touches.length&&touches[k][0]<=fr){if(touches[k][0]===fr){const t=touches[k];
        if(t[1]==='C'){if(t[2]){J.ev('chanceJoue()');if(R){R.etat='pub';R.image=fr;}}else if(R){R.etat='abandon';R.image=fr;}}
        else J.touche(TOUCHE[t[1]],!!t[2]);}
      k++;}
    J.image();JR.image();fr++;
    if(etat)appels.push(HAS.cur);
  }
  if(HAS)HAS.mode=null;
  J.lacher();
  const RC=recolle(morceaux,JSON.parse(J.ev('__JR.fin()'))),partie=RC.partie;
  if(partie.fin&&!(RC.fin.ev||[]).some(e=>e[1]==='mort'))partie.fin.cause='temps'; /* comme course() (defaut 24 ; la mort se lit sur le dernier morceau) */
  delete partie.ecran;
  /* hasard : images[i] = l'etat au debut de l'image i · appels[i] = [fonction, etat, fonction, etat…] dans l'ordre des appels de l'image i · noms = les fonctions */
  return {partie:partie,images:fr,empreinte:h.digest('hex').slice(0,12),serie:o.serie?serie:undefined,hasard:o.hasard?{images:hasard,noms:HAS.noms,appels:appels}:undefined,bilan:mesures(partie)};
}
module.exports={ouvrir,charger,course,rejouer,shaJeu,shaProfil,TMAX_DEFAUT,JR_CODE,HASARD_CODE,BAC_CODE,MAIN_CODE,catalogue,normaliserGarage,sauvegardeDe,avecVoiture};
