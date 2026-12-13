#!/usr/bin/env node
/* ===== L'USINE : L'ECHELLE DES NIVEAUX (12/12/2026) =====
   ml/paquet/echelle/echelle.json range des bots du plus faible au plus fort, pour que le jeu mette face a chaque joueur des bots de SON
   niveau (ml/paquet/choisir.js). Un barreau = un pilote + une main + sa MESURE : le palier ou il meurt, sur les 32 premieres graines du
   coffre du paquet, en course naturelle (ml/bot/noter.js, le meme instrument et les memes graines que le banc du tout public).
   Deux sortes de barreaux :
     · "paquet": "<niveau>"  il suit le titulaire de ml/paquet (expert, tout-public). Quand l'usine promeut un nouveau champion, le barreau
                             le prend tout seul ; sa mesure est alors « perimee » jusqu'au prochain `mesurer` ;
     · "pilote": "echelle/pilotes/<nom>-<sha8>.js"  un pilote fige, livre dans le paquet. Pour en ajouter un : une entree avec "source"
                             (un fichier du depot) et `mesurer` le copie, l'empreinte et le mesure.
   La main : {"type": "humain"} = les limites d'une main (rien a faire) ; {"type": "robot", decision, appui} = la main de l'expert.
   usage (ou `ml\usine.cmd echelle ...`) :
     node ml/usine/echelle.js tableau                 l'echelle, sans rien jouer
     node ml/usine/echelle.js verifier                les fichiers, les empreintes, les mesures a jour, choisir.js
     node ml/usine/echelle.js mesurer [--n 3] [--depuis <dossier de notes>] [--avec-robot] [--sans-jouer]
        mesure ce qui manque ou a change (10 a 60 min par barreau) et recrit echelle.json. --depuis : reprend des notes deja jouees avec
        les memes reglages. Les barreaux a main de robot ne sont joues qu'avec --avec-robot (jusqu'a 3 h : il meurt rarement). */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const U=require('./commun'),{RACINE,ETAT,PAQUET,Gn}=U;
const BOT=path.join(RACINE,'ml','bot'),DE=path.join(PAQUET,'echelle'),FE=path.join(DE,'echelle.json'),CACHE=path.join(ETAT,'echelle'),FORMAT='paquet-echelle-1';
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},drapeau=k=>A.indexOf('--'+k)>=0;
const instrument=()=>{const B=U.filiere('public').banc;return {graines:B.parRegard,depart:B.graines.depart,tmax:B.tmax,regime:B.regime};};
const cle=I=>U.cleInstrument({noter:U.shaFichier(path.join(BOT,'noter.js')),regime:I.regime,tmax:I.tmax});
const lire=()=>{const e=U.lireJson(FE);if(!e||e.format!==FORMAT||!Array.isArray(e.barreaux))throw new Error('ml/paquet/echelle/echelle.json absent ou illisible (format '+FORMAT+')');return e;};
const index=()=>U.lireJson(path.join(PAQUET,'index.json'))||{bots:[]};
const mainDe=b=>b.main&&b.main.type==='robot'?b.main:{type:'humain',decision:6,appui:4};
const marque=m=>m.type==='robot'?'robot'+m.decision+'x'+m.appui:'humain';
/* (12/12) les six classes du multijoueur, de la plus faible a la plus forte : chaque barreau en porte une ("classe") */
const CLASSES=['E','D','C','B','A','S'],FC=path.join(DE,'classes.json');
/* (12/12, Sacha : « B couvre 15-20, A 20-25, S les bots des paliers 25 a 30 », sans la main de robot) LA CLASSE D'UN BARREAU SE LIT DANS SA
   MESURE : la tranche ou tombe son palier moyen ([de, a[ ; reglable dans echelle.json, "classes"). Un barreau a main de robot n'a pas de
   classe : il reste dans l'echelle pour memoire, le jeu ne le propose pas. Les rangs suivent le palier moyen mesure. */
const BORNES={E:[0,5],D:[5,10],C:[10,15],B:[15,20],A:[20,25],S:[25,31]};
const mesure=b=>!!(b.mesure&&Array.isArray(b.mesure.paliers)&&b.mesure.paliers.length);
const robot=b=>!!(b.main&&b.main.type==='robot');
function classeDe(E,b){
  if(!mesure(b)||robot(b)||b.mesure.suppose)return null;
  const K=E.classes||BORNES,p=b.mesure.palierMoyen;
  for(const c of CLASSES)if(K[c]&&p>=K[c][0]&&p<K[c][1])return c;
  return null;
}
/* pose la classe et le rang de chaque barreau d'apres sa mesure ; rend vrai si quelque chose a change */
function ranger(E){
  const avant=JSON.stringify(E.barreaux.map(b=>[b.nom,b.rang,b.classe||null]));
  if(!E.classes)E.classes=BORNES;
  const cle=b=>robot(b)?1000:mesure(b)?b.mesure.palierMoyen:500+b.rang;      /* mesures d'abord, par palier ; pas encore mesures ; robots en dernier */
  E.barreaux.sort((a,b)=>cle(a)-cle(b)||a.rang-b.rang);
  E.barreaux.forEach((b,i)=>{b.rang=i+1;const c=classeDe(E,b);if(c)b.classe=c;else delete b.classe;});
  return JSON.stringify(E.barreaux.map(b=>[b.nom,b.rang,b.classe||null]))!==avant;
}
/* le pilote d'un barreau : {id, rel (dans ml/paquet), fichier, texte} ; LEVE s'il manque */
function pilote(b,I){
  let rel=b.pilote,id=b.id;
  if(b.paquet){const x=(I.bots||[]).find(x=>x.niveau===b.paquet);if(!x)throw new Error('le niveau « '+b.paquet+' » n\'est pas dans index.json');rel=x.pilote;id=x.id;}
  if(!rel)throw new Error('ni "paquet" ni "pilote"');
  const fichier=path.join(PAQUET,...rel.split('/')),texte=fs.readFileSync(fichier,'utf8');
  return {id,rel,fichier,texte,sha:Gn.shaPilote(texte),shaTexte:U.sha1(texte)};
}
/* un barreau qui n'a qu'une "source" : son pilote est copie dans le paquet, sous un nom qui porte son empreinte (jamais reecrit) */
function adopter(b){
  if(b.paquet||b.pilote||!b.source)return false;
  const t=fs.readFileSync(U.abs(b.source),'utf8'),sha=Gn.shaPilote(t),rel='echelle/pilotes/'+b.nom+'-'+sha.slice(0,8)+'.js';
  U.ecrireTexte(path.join(PAQUET,...rel.split('/')),t);b.pilote=rel;b.sha=sha;b.id=b.id||sha.slice(0,12);return true;
}
const bonne=(v,P,I)=>!!(v&&v.sha_cerveau===P.shaTexte&&v.graines&&v.graines.n===I.graines&&v.graines.depart===I.depart&&v.tmax===I.tmax&&v.regime===I.regime&&v.jeu_sha===U.shaJeu()&&v.echecs===0&&Array.isArray(v.courses));
function mesureDe(v,P,I,main,source){
  const ok=v.courses.filter(c=>c&&!c.ecartee),T=ok.map(c=>+c.palier||0),S=T.slice().sort((a,b)=>a-b),q=p=>S.length?S[Math.min(S.length-1,Math.floor(p*S.length))]:null;
  const moy=k=>ok.length?U.r2(ok.reduce((a,c)=>a+(+c[k]||0),0)/ok.length):null;
  return {id:P.id,sha:P.sha,main:marque(main),palierMoyen:moy('palier'),palierMedian:q(.5),q1:q(.25),q3:q(.75),vieMoyenne_s:moy('duree_s'),courses:ok.length,ecartees:v.courses.length-ok.length,
    coupees:ok.filter(c=>(+c.duree_s||0)>=I.tmax-1).length,paliers:T,jeu:v.jeu_sha,instrument:cle(I),date:v.date||new Date().toISOString(),source};
}
function jouerNote(P,I,main,sortie,N){
  const args=[path.join(BOT,'noter.js'),P.fichier,'--graines',String(I.graines),'--depart',String(I.depart),'--tmax',String(I.tmax),'--regime',I.regime,'--coeurs',String(N),'--sortie',sortie,'--force'];
  const env=Object.assign({},process.env);
  /* la main de robot : posee dans chaque processus de course par un prelude (noter.js n'est pas touche), comme epreuve.js --robot */
  if(main.type==='robot'){args.unshift('--require',path.join(__dirname,'main-robot.js'));env.CASHCAR_MAIN_ROBOT=main.decision+','+main.appui;}
  const r=cp.spawnSync(process.execPath,args,{cwd:BOT,env,stdio:['ignore','ignore','pipe'],windowsHide:true,timeout:6*3600*1000});
  return r.status;
}
function mesurer(){
  const E=lire(),I=instrument(),X=index(),N=Math.max(1,+opt('n',3)|0),depuis=opt('depuis',null),k=cle(I);let change=false;
  fs.mkdirSync(CACHE,{recursive:true});
  for(const b of E.barreaux){
    if(adopter(b)){change=true;console.log('  '+b.nom+' : pilote copie dans le paquet ('+b.pilote+')');}
    let P;try{P=pilote(b,X);}catch(e){console.log('  ⚠ '+b.nom+' : '+e.message);continue;}
    const main=mainDe(b),f=path.join(CACHE,k+'-'+P.shaTexte.slice(0,12)+'-'+marque(main)+'.json');
    if(b.mesure&&b.mesure.sha===P.sha&&b.mesure.instrument===k&&b.mesure.jeu===U.shaJeu()&&b.mesure.main===marque(main)&&!b.mesure.suppose){console.log('  '+b.nom+' : mesure a jour (palier moyen '+U.fr(b.mesure.palierMoyen)+')');continue;}
    let v=U.lireJson(f);
    if(!bonne(v,P,I)&&depuis&&main.type!=='robot'){for(const g of fs.readdirSync(depuis).filter(x=>/\.json$/.test(x))){const w=U.lireJson(path.join(depuis,g));if(bonne(w,P,I)){fs.copyFileSync(path.join(depuis,g),f);v=w;break;}}}
    if(!bonne(v,P,I)&&!drapeau('sans-jouer')&&(main.type!=='robot'||drapeau('avec-robot'))){
      console.log('  '+b.nom+' : noter.js, '+I.graines+' courses, '+N+' a la fois'+(main.type==='robot'?', main de robot '+main.decision+','+main.appui:'')+'…');
      const code=jouerNote(P,I,main,f,N);v=U.lireJson(f);if(code!==0)console.log('  ⚠ '+b.nom+' : noter.js a fini avec le code '+code);}
    if(bonne(v,P,I)){b.mesure=mesureDe(v,P,I,main,'ml/bot/noter.js, course naturelle, regime '+I.regime+', '+I.tmax+' s au plus, les '+I.graines+' premieres graines du coffre du paquet (depart '+I.depart+')');change=true;
      console.log('  '+b.nom+' : MESURE, palier moyen '+U.fr(b.mesure.palierMoyen)+' (median '+b.mesure.palierMedian+'), vie moyenne '+U.fr(b.mesure.vieMoyenne_s)+' s, '+b.mesure.courses+' courses');}
    else if(main.type==='robot'&&!(b.mesure&&b.mesure.sha===P.sha)){
      /* pas joue en course naturelle : pose au sommet d'apres sa fiche (il tient son palier vise) ; dit en toutes lettres, jamais presente comme mesure */
      b.mesure={id:P.id,sha:P.sha,main:marque(main),suppose:true,palierMoyen:b.palierSuppose||30,palierMedian:b.palierSuppose||30,courses:0,paliers:Array(I.graines).fill(b.palierSuppose||30),jeu:U.shaJeu(),instrument:k,date:new Date().toISOString(),
        source:'PAS MESURE en course naturelle : place au palier '+(b.palierSuppose||30)+' d\'apres sa fiche du paquet (epreuve a palier impose). `usine echelle mesurer --avec-robot` le mesure.'};change=true;
      console.log('  '+b.nom+' : pas joue (main de robot) : pose au palier '+(b.palierSuppose||30)+', dit « suppose »');}
    else if(b.mesure&&b.mesure.suppose&&b.mesure.sha===P.sha)console.log('  '+b.nom+' : toujours pose au palier '+U.fr(b.mesure.palierMoyen)+' (suppose ; --avec-robot pour le mesurer)');
    else console.log('  ⚠ '+b.nom+' : pas de mesure (relancer sans --sans-jouer)');
  }
  if(ranger(E))change=true;
  if(change){E.barreaux.sort((a,b)=>a.rang-b.rang);E.instrument=Object.assign({cle:k,jeu:U.shaJeu()},I);E.ecrit=new Date().toISOString();U.ecrireJson(FE,E);console.log('ml/paquet/echelle/echelle.json ecrit.');}
  if(ecrireClasses(E,X))console.log('ml/paquet/echelle/classes.json ecrit.');
  return E;
}
/* ---------- LES CLASSES (ml/paquet/echelle/classes.json) : l'echelle a plat, pour le jeu et pour l'enregistreur du multijoueur ----------
   Une ligne par barreau MESURE, avec les memes champs qu'une ligne de index.json (niveau, id, palierVise, main, pilote) plus sa classe.
   Les barreaux « paquet » y sont resolus : le fichier du pilote est celui du titulaire du moment. Refait a chaque `mesurer`. */
function classes(E,X){
  const bots=[];
  for(const b of E.barreaux.slice().sort((a,c)=>a.rang-c.rang)){
    const m=b.mesure;if(!mesure(b)||!b.classe)continue;
    let P;try{P=pilote(b,X);}catch(e){continue;}
    const main=mainDe(b);
    bots.push({niveau:b.nom,classe:b.classe||null,rang:b.rang,id:P.id,palierVise:Math.max(1,Math.min(30,Math.round(m.palierMoyen))),palierMoyen:m.palierMoyen,
      main:main.type,decision:main.decision,appui:main.appui,pilote:P.rel,suit:b.paquet||null,suppose:m.suppose?true:undefined,aJour:m.sha===P.sha&&m.main===marque(main)});
  }
  const par={};for(const c of CLASSES)par[c]=bots.filter(b=>b.classe===c).map(b=>b.niveau);
  return {format:'paquet-classes-1',_notes:['Fait par ml/usine/echelle.js (ne pas ecrire a la main) : l\'echelle a plat. « pilote » est un fichier de ml/paquet. Mode d\'emploi : ml/paquet/LISEZ-MOI.md.'],classes:par,bots};
}
function ecrireClasses(E,X){
  const neuf=classes(E,X),vieux=U.lireJson(FC);
  if(vieux&&JSON.stringify(Object.assign({},vieux,{ecrit:undefined}))===JSON.stringify(neuf))return false;
  U.ecrireJson(FC,Object.assign({},neuf,{ecrit:new Date().toISOString()}));return true;
}
/* rend {ok, lignes} ; appele aussi par `usine verifier` */
function verifier(){
  const lignes=[];let ok=true;const dire=(bon,t)=>{if(!bon)ok=false;lignes.push((bon?'  ok  ':'  ⚠   ')+t);};
  let E;try{E=lire();}catch(e){return {ok:false,lignes:['  ⚠   '+e.message]};}
  const X=index(),I=instrument(),k=cle(I),{charger}=require(path.join(BOT,'piloter'));
  const rangs=E.barreaux.map(b=>b.rang),noms=E.barreaux.map(b=>b.nom);
  dire(new Set(rangs).size===rangs.length&&new Set(noms).size===noms.length&&rangs.every(Number.isInteger),'echelle : '+E.barreaux.length+' barreaux, rangs et noms distincts');
  dire(E.barreaux.every(b=>(b.classe||null)===classeDe(E,b)),'echelle : chaque barreau mesure porte la classe de son palier moyen ('+CLASSES.map(c=>c+' '+(E.classes||BORNES)[c][0]+'-'+Math.min(30,(E.classes||BORNES)[c][1])).join(', ')+')');
  {const V=CLASSES.filter(c=>!E.barreaux.some(b=>b.classe===c));if(V.length)lignes.push('  note classe(s) sans bot mesure : '+V.join(', '));}
  let avant=-Infinity;
  for(const b of E.barreaux.slice().sort((a,c)=>a.rang-c.rang)){
    let P;try{P=pilote(b,X);}catch(e){dire(false,'barreau '+b.rang+' « '+b.nom+' » : '+e.message);continue;}
    if(!b.paquet)dire(b.sha===P.sha,'barreau '+b.rang+' « '+b.nom+' » : pilote '+P.rel+(b.sha===P.sha?' a la bonne empreinte':' N\'A PLUS l\'empreinte de l\'echelle'));
    try{charger(P.id+'.js',{source:P.texte});}catch(e){dire(false,'barreau « '+b.nom+' » : le pilote ne se charge pas : '+e.message);continue;}
    const m=b.mesure,main=mainDe(b);
    /* un barreau pas encore mesure n'est pas une panne : choisir.js ne le propose pas, c'est tout */
    if(!m||!Array.isArray(m.paliers)||!m.paliers.length){lignes.push('  note barreau '+b.rang+' « '+b.nom+' » : pas encore mesure, le jeu ne le propose pas (usine echelle mesurer)');continue;}
    const aJour=m.sha===P.sha&&m.main===marque(main);
    dire(aJour,'barreau '+b.rang+' « '+b.nom+' » ('+(b.paquet?'paquet '+b.paquet+' ':'')+P.id+', main '+marque(main)+') : palier moyen '+U.fr(m.palierMoyen)+(m.suppose?' SUPPOSE (pas mesure en course naturelle)':', '+m.courses+' courses')+(aJour?'':' — MESURE PERIMEE : le pilote a change (usine echelle mesurer)'));
    if(aJour&&!m.suppose&&(m.jeu!==U.shaJeu()||m.instrument!==k))lignes.push('  note « '+b.nom+' » : mesure sur un autre jeu ou un autre instrument ('+m.jeu+') ; `usine echelle mesurer` la refait');
    if(m.palierMoyen<avant)lignes.push('  note « '+b.nom+' » : palier moyen sous celui du barreau d\'en dessous (l\'ordre des rangs est a revoir)');avant=m.palierMoyen;
  }
  {const vieux=U.lireJson(FC),neuf=classes(E,X);
    if(vieux&&JSON.stringify(Object.assign({},vieux,{ecrit:undefined}))===JSON.stringify(neuf))dire(true,'classes.json a jour ('+neuf.bots.length+' bots, classes '+CLASSES.filter(c=>neuf.classes[c].length).join(' ')+')');
    else lignes.push('  note classes.json n\'est pas a jour (un titulaire a change ?) : `usine echelle mesurer` le refait ; les fichiers qu\'il nomme existent toujours');}
  try{const Ch=require(path.join(PAQUET,'choisir.js'));let e=Ch.etatNeuf();const c=Ch.choisir(E,X,e,7);e=Ch.apresCourse(e,{palier:9,place:2,bots:7});
    dire(c.length===7&&c.every(x=>x.pilote&&fs.existsSync(path.join(PAQUET,...x.pilote.split('/')))),'choisir.js : 7 bots pour un joueur neuf ('+c.map(x=>x.nom).sort().join(', ')+'), chaque pilote existe');}
  catch(e){dire(false,'choisir.js : '+e.message);}
  return {ok,lignes};
}
function tableau(){
  const E=lire(),X=index(),L=['L\'ECHELLE DES BOTS (ml/paquet/echelle/echelle.json, ecrite le '+String(E.ecrit||'?').slice(0,16).replace('T',' ')+') : le palier ou chaque barreau meurt, memes '+((E.instrument&&E.instrument.graines)||'?')+' courses pour tous'];
  for(const b of E.barreaux.slice().sort((a,c)=>a.rang-c.rang)){let id='?';try{id=pilote(b,X).id;}catch(e){}const m=b.mesure||{};
    L.push('  '+String(b.rang).padStart(2)+' '+String(b.classe||'?')+' '+b.nom.padEnd(13)+' '+String(id).padEnd(13)+' main '+marque(mainDe(b)).padEnd(9)+(m.palierMoyen==null?' PAS ENCORE MESURE (le jeu ne le propose pas)':' palier moyen '+String(U.fr(m.palierMoyen)).padStart(5)+
      (m.suppose?'  (SUPPOSE, pas mesure)':'  median '+String(m.palierMedian).padStart(2)+' ('+m.q1+' a '+m.q3+'), vie '+String(Math.round(m.vieMoyenne_s)).padStart(3)+' s'))+'  — '+(b.dit||''));}
  return L;
}
module.exports={FORMAT,CLASSES,BORNES,lire,verifier,mesurer,tableau,pilote,classes,ecrireClasses,classeDe,ranger};
if(require.main===module){
  const C=A[0]&&!/^--/.test(A[0])?A[0]:'tableau';
  try{
    if(C==='tableau')console.log(tableau().join('\n'));
    else if(C==='verifier'){const v=verifier();console.log(v.lignes.join('\n'));console.log(v.ok?'tout est bon':'IL Y A UN PROBLEME');process.exit(v.ok?0:1);}
    else if(C==='mesurer'){mesurer();console.log(tableau().join('\n'));}
    else if(C==='classes'){const E=lire(),X=index();if(ranger(E)){E.ecrit=new Date().toISOString();U.ecrireJson(FE,E);console.log('ml/paquet/echelle/echelle.json ecrit (rangs et classes).');}if(ecrireClasses(E,X))console.log('ml/paquet/echelle/classes.json ecrit.');const K=classes(E,X);
      for(const c of CLASSES)console.log('  classe '+c+' : '+(K.bots.filter(b=>b.classe===c).map(b=>b.niveau+' (palier '+U.fr(b.palierMoyen)+(b.suppose?' suppose':'')+', main '+b.main+', ml/paquet/'+b.pilote+')').join(' ; ')||'aucun barreau mesure'));}
    else{console.log('commande inconnue « '+C+' » : tableau, verifier, mesurer ou classes');process.exit(2);}
  }catch(e){console.log('⚠ '+e.message);process.exit(1);}
}
