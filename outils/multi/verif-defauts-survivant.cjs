/* ===== LES DÉFAUTS DU SURVIVANT, DES CLÉS ET DE LA SAUVEGARDE, UN PAR UN (24/12/2026, avant la sortie) =====
   Sans navigateur ni serveur : le vrai jeu sans écran (ml/reel), à qui l'on donne les messages que le serveur enverrait. Chaque point est joué DEUX fois :
   avec le jeu d'aujourd'hui (✔ attendu), puis avec ses interrupteurs `?sans=…` (le jeu d'avant : le défaut doit revenir, sinon l'essai ne prouve rien).
     node outils/multi/verif-defauts-survivant.cjs        (≈ 30 s ; sort avec 0 si tout est bon)
   Ce qui demande une vraie page (ABANDONNER en vol, la bombe, l'écran de série) est dans outils/multi/verif-parties-survivant.cjs. */
'use strict';
const path=require('path'),RACINE=path.resolve(__dirname,'..','..');
const {creer}=require(path.join(RACINE,'ml','reel','jeu-reel.js'));
let ko=0;
const RES={};
/* les noms déjà portés par la page, et ceux que le Survivant crée : un nom pris deux fois écrit dans l'élément d'un autre */
const fs=require('fs'),lis=function(d,x){const D=path.join(RACINE,'code',d);return fs.readdirSync(D).filter(function(f){return f.endsWith(x);}).map(function(f){return fs.readFileSync(path.join(D,f),'utf8');}).join('\n');};
const IDS=new Set([...lis('page','.html').matchAll(/\bid="([\w-]+)"/g)].map(function(m){return m[1];}));
const DOUBLES=[...lis('multi','.js').matchAll(/\.id='([\w-]+)'/g)].map(function(m){return m[1];}).filter(function(i){return IDS.has(i)&&i!=='muSpectNouv';}); /* muSpectNouv : le secours d'une page qui n'aurait pas le bouton */
const jouer=function(nom,query){
  const J=creer({silence:true,query:'&allege=1'+query}),ev=J.ev,LS=new Map();
  ev('COTON_OUV.file.length=0;cotonTranche=function(){};1');
  J.g.sandbox.localStorage={getItem:function(k){return LS.has(String(k))?LS.get(String(k)):null;},setItem:function(k,v){LS.set(String(k),String(v));},removeItem:function(k){LS.delete(String(k));}};
  const R=RES[nom]={};
  const js=function(e){return JSON.parse(ev('JSON.stringify('+e+')'));};
  /* ce que le jeu enverrait est noté, rien ne part */
  ev('window.__dits=[];MULTI.dire=function(o){window.__dits.push(o);};LANG="fr";1');
  const salle=function(code,L,o){return Object.assign({t:'salle',code:code,publique:true,phase:'attente',classe:'E',max:8,joueurs:L.map(function(x){return {id:x[0],pseudo:x[1],voiture:0,vivant:true,connecte:true};})},o||{});};
  const bienvenue=function(moi,code,L,o){ev('MULTI.recu('+JSON.stringify(Object.assign({t:'bienvenue',id:moi,jeton:'x'+code,salle:salle(code,L)},o||{}))+');MULTI.recu('+JSON.stringify(salle(code,L))+');1');}; /* comme le serveur : « bienvenue », puis la salle dite à tous */
  const noms=function(){return js('MULTI.salle.joueurs.reduce(function(o,j){o[j.id]=j.pseudo;return o;},{})');};
  const neuf=function(b){LS.clear();if(b)LS.set('cashcarMultiBloques',JSON.stringify(b));ev('MODER.bloques=null;MODER.ids.clear();MODER.idCle.clear();MULTI.moi=null;MULTI.salle=null;MULTI.autres={};MULTI._annule=false;MULTI._reprise=false;window.__dits=[];1');};

  /* 1. un innocent qui porte, dans la salle suivante, l'id d'un pilote bloqué */
  neuf();bienvenue('j1','AAAA',[['j1','MOI'],['j3','MECHANT']]);ev('MODER.bloquer("j3","MECHANT");1');
  bienvenue('j2','BBBB',[['j2','MOI'],['j3','INNOCENT'],['j5','MECHANT']]);let n=noms();
  R.idsDUneSalleALAutre={ok:n.j3==='INNOCENT'&&n.j5==='BLOQUE',vu:n};
  /* 2. le même pilote reste bloqué à la reprise de la même salle */
  neuf();bienvenue('j1','AAAA',[['j1','MOI'],['j4','JOUEUR'],['j5','JOUEUR']]);ev('MODER.bloquer("j4","JOUEUR");1');
  bienvenue('j1','AAAA',[['j1','MOI'],['j4','JOUEUR'],['j5','JOUEUR']],{reprise:true});n=noms();
  R.joueurBloqueSeul={ok:n.j4==='BLOQUE'&&n.j5==='JOUEUR',vu:n};
  /* 3. bloquer un JOUEUR ne me masque pas moi-même à l'entrée d'une salle neuve, ni les autres JOUEUR ; une vieille clé gardée non plus */
  ev('MULTI.moi=null;1');bienvenue('j1','CCCC',[['j1','JOUEUR'],['j2','JOUEUR']]);n=noms();
  R.moiJamaisBloque={ok:n.j1==='JOUEUR'&&n.j2==='JOUEUR',vu:n};
  neuf([{k:'JOUEUR',n:'JOUEUR'},{k:'MECHANT',n:'MECHANT'}]);bienvenue('j1','CCCD',[['j1','JOUEUR'],['j2','JOUEUR'],['j3','MECHANT']]);n=noms();
  R.vieilleCleIgnoree={ok:n.j1==='JOUEUR'&&n.j2==='JOUEUR'&&n.j3==='BLOQUE',vu:n};
  /* 4. débloqué : son nom revient tout de suite, dans la salle et chez les autres */
  neuf([{k:'MECHANT',n:'MECHANT'}]);bienvenue('j1','DDDD',[['j1','MOI'],['j3','MECHANT']]);ev('MODER.debloquerId("j3","MECHANT");try{MODER.redessine();}catch(e){MODER.renomme();}1');n=noms();
  R.debloquerRendLeNom={ok:n.j3==='MECHANT'&&js('MULTI.autres.j3.pseudo')==='MECHANT',vu:n,toujours:true};
  /* 5. en anglais : BLOCKED, PLAYER, et aucune phrase du multi en français */
  neuf([{k:'MECHANT',n:'MECHANT'}]);ev('LANG="en";MU_L.m.clear();1');bienvenue('j1','EEEE',[['j1','MOI'],['j2','JOUEUR'],['j3','MECHANT']]);n=noms();
  const P=['Ce pseudo n\'est pas autorisé. Choisis-en un autre.','Tu as été exclu du mode en ligne pour 24 h après plusieurs signalements.','Course quittée en cours : comptée 5e (−12 pts).','Course quittée en cours : comptée 1er (+8 pts).','SURVIVANT : course quittée en route, -12 pts de pilote'];
  const T=P.map(function(p){return ev('MT('+JSON.stringify(p)+')');});
  R.anglais={ok:n.j3==='BLOCKED'&&n.j2==='PLAYER'&&T.every(function(t,i){return t!==P[i]&&!/[éèêà]|pts de/.test(t);}),vu:[n,T],toujours:true};ev('LANG="fr";MU_L.m.clear();1');

  /* 5 bis. un rival nommé TOI (un joueur, ou un bot du serveur en ligne) : le mot que le jeu garde pour moi */
  neuf();bienvenue('j1','EEEF',[['j1','TOI'],['j2','TOI'],['j3','moi'],['j4','TOITOI']]);n=noms();
  R.rivalToi={ok:n.j1==='TOI'&&n.j2==='JOUEUR'&&n.j3==='JOUEUR'&&n.j4==='TOITOI',vu:n};

  /* 6. ANNULER parti dans une prise morte : redit à la reprise, et l'écran de recherche n'est pas relancé */
  neuf();bienvenue('j1','FFFF',[['j1','MOI']]);ev('window.__salles=0;window.__ss=MULTI.sur.salle;MULTI.sur.salle=function(){window.__salles++;};MULTI.annuler();window.__dits=[];1');
  ev('MULTI.recu('+JSON.stringify({t:'bienvenue',id:'j1',jeton:'xFFFF',reprise:true,salle:salle('FFFF',[['j1','MOI']])})+');1');
  R.annulerRedit={ok:js('window.__dits').some(function(o){return o.t==='annuler';})&&js('window.__salles')===0,vu:js('window.__dits')};ev('MULTI.sur.salle=window.__ss;1');

  /* 7. ma place perdue pendant que la course se bâtit : elle ne part pas derrière « CONNEXION PERDUE » */
  neuf();bienvenue('j1','GGGG',[['j1','MOI'],['j2','LUI']]);
  ev('MULTI.recu({t:"depart",n:1,graine:530303,carte:"nuages",palier:1,t0:0,ordre:["j1","j2"],classe:"E",publique:true,couperet:{premier:60000,pas:30000},decompteMs:6000,bots:{}});1');
  ev('MULTI.recu({t:"erreur",code:"jeton_refuse"});1');
  let parti=false;for(let i=0;i<400&&!parti;i++){J.image();if(ev('MULTI.on'))parti=true;}
  R.placePerdue={ok:!parti&&!ev('MULTI.on'),vu:{on:ev('MULTI.on'),retenue:!!ev('MULTI._retenue'),pause:!!ev('paused')}};
  ev('MULTI.on&&MULTI.arreter();MULTI.course=null;paused=false;1');

  /* 8. les clés : le vrai gain, et « 9 CLÉS MAX » */
  const lot=function(avant,jour){ev('SAVE.d.spinJ='+avant+';1');return js('(function(){var o=serieDonne('+jour+'),L=serieVu(o);return {o:o,cles:SAVE.d.spinJ,txt:sansAcc(serieLotTxt(L)),bons:swBons(L).replace(/<svg.*?<\\/svg>/g,"").replace(/<[^>]+>/g," ").trim()};})()');};
  const a=lot(9,1),b=lot(8,4),c=lot(9,3),d=lot(2,4);
  R.cles={ok:a.o.jeton===0&&a.txt==='9 CLES MAX'&&b.o.jeton===1&&b.txt==='+1 CLE'&&c.o.jeton===0&&c.o.cash===50000&&/9 CLES MAX/.test(c.bons)&&d.o.jeton===3&&d.cles===5,vu:[a.txt,b.txt,c.bons,d.txt]};
  ev('window.__toasts=[];window.__t0=toast;toast=function(x){window.__toasts.push(String(x).replace(/<svg.*?<\\/svg>/g,"").trim());};SAVE.d.spinJ=8;clePrend({s:-1});clePrend({s:-1});toast=window.__t0;SAVE.d.spinJ=0;1');
  const tt=js('window.__toasts');
  R.cleRamassee={ok:/×9$/.test(tt[0])&&/9 CLES MAX$/.test(tt[1]),vu:tt};

  /* 9. la partie tuée en arrière-plan : une course Survivant verse son argent, sans toucher aux records du solo */
  const tuee=function(mu){
    return js('(function(){var g=SAVE.san(JSON.parse(JSON.stringify(SAVE.d)));g.leaders=[{n:"TOI",s:50}];g.auraMax=100;g.auraH={s:300,n:3};g.bank=1000;'+
      'var r0=RUNX.multi,m0=money,s0=started,g0=gameOver,a0=auraRun,pl=RUNX.plafond;var d0=SAVE.d;SAVE.d=g;RUNX.multi='+(mu?'true':'false')+';RUNX.plafond='+(mu?'2000':'Infinity')+';money=9000;auraRun=5000;started=true;gameOver=false;SAVE.d.tuto=1;'+
      'var pose=enCoursPose();localStorage[SAVE.K]=JSON.stringify(SAVE.d);SAVE.load();delete localStorage[SAVE.K];var o={pose:pose,bank:SAVE.d.bank,top:SAVE.d.leaders.map(function(x){return x.s;}),auraMax:SAVE.d.auraMax,moy:SAVE.d.auraH,runs:SAVE.d.ex.runs};'+
      'SAVE.d=d0;RUNX.multi=r0;RUNX.plafond=pl;money=m0;auraRun=a0;started=s0;gameOver=g0;return o;})()');};
  let S,V;try{S=tuee(true);V=tuee(false);}catch(e){S={erreur:e.message};V={};}
  R.tueeEnArrierePlan={ok:!!(S.pose&&S.bank===3000&&S.top.length===1&&S.auraMax===100&&S.moy.n===3&&V.top&&V.top.length===2&&V.auraMax===5000&&V.moy.n===4),vu:{survivant:S,solo:V},toujours:true};
  /* le serveur perdu en course au téléphone : la plaque « tu continues en solo » se pose, et sous un nom que la page n'a pas déjà (la 1re version avait pris celui du bouton SOLO, et l'effaçait) */
  let D;try{D=js('(function(){var b=document.body,c0=b.classList.contains,a0=b.appendChild,g0=document.getElementById,n=null,s0=started,o0=gameOver;b.classList.contains=function(c){return c==="touch"||c0.call(b,c);};b.appendChild=function(x){if(x.id)n=x;return x;};'+
      'document.getElementById=function(i){return n&&n.id===i?n:/^muSoloDit$/.test(i)?null:g0.call(document,i);};started=true;gameOver=false;MULTI.on=false;MULTI.appel("perdu","injoignable");var r={id:n&&n.id,dit:n&&n.textContent,montre:n&&n.style.display};clearInterval(MULTI.E.soloT);'+
      'b.classList.contains=c0;b.appendChild=a0;document.getElementById=g0;started=s0;gameOver=o0;return r;})()');}catch(e){D={erreur:e.message};}
  R.ditSolo={ok:/SOLO/.test(D.dit||'')&&D.montre==='block'&&!IDS.has(D.id),vu:D};
  return R;
};
const auj=jouer('aujourd\'hui',''),av=jouer('avant','&sans=blocageid,redireannule,placeperdue,clesvraies,toirival,ditsolo');
const LIB={ditSolo:'serveur perdu en course au téléphone : « tu continues en solo » se voit',idsDUneSalleALAutre:'un pilote bloqué ne masque pas un innocent dans la salle suivante',joueurBloqueSeul:'bloquer un JOUEUR n\'en bloque qu\'un, et il le reste à la reprise',moiJamaisBloque:'je ne me masque jamais moi-même (JOUEUR bloqué, salle neuve)',
  vieilleCleIgnoree:'une clé JOUEUR gardée par une version d\'avant est ignorée',debloquerRendLeNom:'débloqué, son nom revient tout de suite',anglais:'BLOCKED, PLAYER et les cinq phrases en anglais',rivalToi:'un rival nommé TOI s\'affiche JOUEUR, moi je garde mon nom',annulerRedit:'ANNULER pendant une coupure est redit au serveur à la reprise',
  placePerdue:'place perdue pendant la construction : la course ne part pas',cles:'série : le vrai gain, et 9 CLES MAX',cleRamassee:'clé ramassée : ×9, puis 9 CLES MAX',tueeEnArrierePlan:'Survivant tué en arrière-plan : argent plafonné versé, ni Top 10 ni records d\'aura (le solo, si)'};
for(const k in LIB){const a=auj[k],b=av[k];const bon=a.ok&&(a.toujours||!b.ok);if(!bon)ko++;
  console.log((bon?'  ✔ ':'  ✘ ')+LIB[k]+(a.toujours?'':b.ok?'  [le jeu d\'avant réussit aussi : rien n\'est prouvé]':'  [le jeu d\'avant : raté, défaut reproduit]'));
  if(!bon||process.argv.includes('--tout'))console.log('      aujourd\'hui '+JSON.stringify(a.vu).slice(0,600)+'\n      avant       '+JSON.stringify(b.vu).slice(0,600));}
if(DOUBLES.length){ko++;console.log('  ✘ noms déjà pris dans la page : '+DOUBLES.join(', '));}else console.log('  ✔ aucun élément créé par le Survivant ne prend le nom d\'un élément de la page');
console.log(ko?'DÉFAUTS KO ('+ko+')':'DÉFAUTS OK');process.exit(ko?1:0);
