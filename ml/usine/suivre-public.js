#!/usr/bin/env node
/* ===== ml/usine/suivre-public.js : LES BOTS FABRIQUES SUIVENT LE TOUT PUBLIC, EN UNE COMMANDE (12/12/2026, la session du Mac) =====
   (passation BOTS-ECHELLE-MAC, point 3 : « quand l'usine promeut un meilleur tout public, il faut refabriquer les mains depuis le nouveau
   pilote et tout remesurer : rien ne le fait tout seul aujourd'hui ».)
   De `solide` a `virtuose`, les barreaux de l'echelle sont LE CERVEAU DU TOUT PUBLIC avec une main plus ou moins vive
   (ml/ecurie/echelle/fabriquer-mains.js, une recette par barreau : c75, c50, c0, m50, m42, m35, m25, machine…). Ils sont figes sur le cerveau
   du jour de leur fabrication. Cet outil dit lesquels ne sont plus le titulaire de ml/paquet/index.json, et les refait :

     node ml/usine/suivre-public.js                      l'etat : le titulaire, et pour chaque bot fabrique « a jour » ou « en retard »
     node ml/usine/suivre-public.js refaire [--coeurs 3] [--seulement solide,habile] [--sans-jouer]
        pour chaque bot en retard, un par un : fabrique sa main depuis le titulaire, le mesure sur les memes courses que l'echelle
        (ml/bot/noter.js, puis completer-mesure.js s'il manque des courses), et SEULEMENT quand la mesure est complete le met a la place de
        l'ancien dans echelle.json (`echelle.js mesurer --sans-jouer --depuis` copie le pilote dans le paquet, range, pose la classe et refait
        classes.json). Le barreau `tout-public` lui-meme est remesure en premier. A la fin : les controles, et ce qui a bouge.
        --sans-jouer : ne joue rien, ne prend que les mesures deja faites dans ml/usine/etat/niveaux.

   Ce qui ne change jamais : un bot dont la mesure n'est pas complete GARDE son ancien pilote et son ancienne mesure (le jeu continue avec
   lui) ; les anciens pilotes restent dans ml/paquet/echelle/pilotes (le multijoueur peut en avoir enregistre des courses) ; rien n'est
   committe ni pousse. Une recette se lit dans le nom de la source du barreau : ml/ecurie/echelle/pilotes/public-<recette>.js.
   Durees (reperes du Xeon, 3 courses a la fois) : 10 min pour un bot faible, 1 h 30 a 2 h pour un bot des classes A et S.
   Essayer sans toucher au vrai paquet : USINE_PAQUET, USINE_ETAT, USINE_CONFIG (ml/usine/commun.js) et USINE_SOURCES (le dossier des sources). */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process');
const U=require('./commun'),{RACINE,ETAT,PAQUET}=U,Ech=require('./echelle');
const Fab=require(path.join(RACINE,'ml','ecurie','echelle','fabriquer-mains.js'));
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},drapeau=k=>A.indexOf('--'+k)>=0;
const BOT=path.join(RACINE,'ml','bot'),FE=path.join(PAQUET,'echelle','echelle.json');
const SOURCES=path.resolve(process.env.USINE_SOURCES||path.join(RACINE,'ml','ecurie','echelle','pilotes'));
const NIVEAUX=path.join(ETAT,'niveaux'),CANDIDATS=path.join(ETAT,'suivre-public');
const RECETTE=/(?:^|[\\/])public-(machine|[mc]\d+)\.js$/;
const index=()=>U.lireJson(path.join(PAQUET,'index.json'))||{bots:[]};
/* les memes reglages que ml/usine/echelle.js (le banc du tout public) */
const instrument=()=>{const B=U.filiere('public').banc;return {graines:B.parRegard,depart:B.graines.depart,tmax:B.tmax,regime:B.regime};};
/* une mesure de noter.js que l'echelle prendra : la meme condition que `bonne` dans ml/usine/echelle.js (a garder pareille) */
const bonne=(v,texte,I)=>!!(v&&v.sha_cerveau===U.sha1(texte)&&v.graines&&v.graines.n===I.graines&&v.graines.depart===I.depart&&v.tmax===I.tmax&&v.regime===I.regime&&v.jeu_sha===U.shaJeu()&&v.echecs===0&&Array.isArray(v.courses));
const moyenne=v=>{const T=v.courses.filter(c=>c&&!c.ecartee).map(c=>+c.palier||0);return T.length?U.r2(T.reduce((a,b)=>a+b,0)/T.length):null;};

/* le titulaire du tout public : {id, rel, texte} ; LEVE s'il manque */
function titulaire(X){
  const x=(X.bots||[]).find(b=>b.niveau==='tout-public');
  if(!x)throw new Error('le niveau « tout-public » n\'est pas dans ml/paquet/index.json');
  return {id:x.id,rel:x.pilote,fichier:path.join(PAQUET,...x.pilote.split('/')),texte:fs.readFileSync(path.join(PAQUET,...x.pilote.split('/')),'utf8')};
}
/* chaque barreau qui depend du tout public : le barreau « paquet » lui-meme, puis les mains fabriquees (recette lue dans la source) */
function etat(){
  const E=Ech.lire(),X=index(),T=titulaire(X),L=[];
  for(const b of E.barreaux.slice().sort((a,c)=>a.rang-c.rang)){
    const m=b.mesure&&!b.mesure.suppose?b.mesure:null;
    if(b.paquet==='tout-public'){
      const P=Ech.pilote(b,X);
      L.push({nom:b.nom,recette:null,texte:P.texte,fichier:P.fichier,aJour:!!(m&&m.sha===P.sha),palier:m?m.palierMoyen:null,classe:b.classe||null});
      continue;
    }
    const r=RECETTE.exec(b.source||'');if(!r||b.paquet)continue;
    const voulu=Fab.fabriquer(T.texte,r[1]);
    let actuel=null;try{actuel=Ech.pilote(b,X).texte;}catch(e){}
    L.push({nom:b.nom,recette:r[1],texte:voulu,aJour:actuel===voulu&&!!m,palier:m?m.palierMoyen:null,classe:b.classe||null});
  }
  return {E,X,T,L};
}
function tableau(){
  const {T,L}=etat(),R=['LE TOUT PUBLIC DU PAQUET : '+T.id+' (ml/paquet/'+T.rel+'). Les bots qui portent son cerveau :'];
  for(const l of L)R.push('  '+l.nom.padEnd(13)+(l.recette?'main '+l.recette:'le titulaire').padEnd(14)+(l.palier==null?'pas mesure'.padEnd(26):('classe '+(l.classe||'?')+', palier '+U.fr(l.palier)).padEnd(26))+(l.aJour?'a jour':'EN RETARD'+(l.recette?' : un autre cerveau que le titulaire':' : mesure perimee')));
  const n=L.filter(l=>!l.aJour).length;
  R.push(n?n+' bot(s) en retard : `node ml/usine/suivre-public.js refaire` les refabrique et les remesure (10 min a 2 h par bot).':'Tout suit le titulaire : rien a faire.');
  return {lignes:R,enRetard:n};
}
/* joue les courses de l'echelle pour ce pilote (comme jouerNote dans echelle.js), puis rejoue celles qui n'ont rien rendu */
function mesurer(fichier,sortie,I,N){
  fs.mkdirSync(path.dirname(sortie),{recursive:true});
  const r=cp.spawnSync(process.execPath,[path.join(BOT,'noter.js'),fichier,'--graines',String(I.graines),'--depart',String(I.depart),'--tmax',String(I.tmax),'--regime',I.regime,'--coeurs',String(N),'--sortie',sortie,'--force'],
    {cwd:BOT,stdio:['ignore','ignore','pipe'],windowsHide:true,timeout:6*3600*1000});
  if(r.status!==0)console.log('    ⚠ noter.js a fini avec le code '+r.status+(r.stderr&&r.stderr.length?' : '+String(r.stderr).trim().split('\n').pop().slice(0,200):''));
  const v=U.lireJson(sortie);
  if(v&&v.echecs>0){console.log('    '+v.echecs+' course(s) sans resultat : completer-mesure.js les rejoue');cp.spawnSync(process.execPath,[path.join(__dirname,'completer-mesure.js'),sortie,fichier],{cwd:RACINE,stdio:'ignore',windowsHide:true,timeout:3*3600*1000});}
  return U.lireJson(sortie);
}
const adopter=()=>cp.spawnSync(process.execPath,[path.join(__dirname,'echelle.js'),'mesurer','--sans-jouer','--depuis',NIVEAUX],{cwd:RACINE,encoding:'utf8',windowsHide:true,timeout:600000});
function refaire(){
  const I=instrument(),N=Math.max(1,+opt('coeurs',3)|0),seul=opt('seulement',null),jouer=!drapeau('sans-jouer');
  let {T,L}=etat();
  const A0=L.filter(l=>!l.aJour&&(!seul||seul.split(',').includes(l.nom)));
  if(!A0.length){console.log('Tout suit le titulaire '+T.id+' : rien a faire.');return {faits:[],restes:[]};}
  console.log('Titulaire '+T.id+'. A refaire : '+A0.map(l=>l.nom).join(', ')+' ('+I.graines+' courses chacun, '+N+' a la fois'+(jouer?'':', sans jouer')+').');
  fs.mkdirSync(NIVEAUX,{recursive:true});fs.mkdirSync(CANDIDATS,{recursive:true});
  const faits=[],restes=[];
  for(const l of A0){
    const sha=U.sha1(l.texte),f=path.join(NIVEAUX,(l.recette?'public-'+l.recette:'tout-public')+'-'+sha.slice(0,12)+'.json');
    /* le candidat est mesure depuis un fichier hors depot : la source du depot n'est recrite qu'au moment du remplacement */
    let fichier=l.fichier;if(l.recette){fichier=path.join(CANDIDATS,'public-'+l.recette+'-'+sha.slice(0,8)+'.js');U.ecrireTexte(fichier,l.texte);}
    let v=U.lireJson(f);
    if(!bonne(v,l.texte,I)&&jouer){console.log('  '+l.nom+' : noter.js, '+I.graines+' courses…');v=mesurer(fichier,f,I,N);}
    if(!bonne(v,l.texte,I)){console.log('  ⚠ '+l.nom+' : pas de mesure complete ('+(v?(v.echecs||0)+' course(s) manquante(s) ou autres reglages':'aucune')+') : l\'ancien bot reste en place');restes.push(l.nom);continue;}
    const E=Ech.lire(),b=E.barreaux.find(x=>x.nom===l.nom),sauve=JSON.stringify(E);
    if(l.recette){
      const src=path.join(SOURCES,'public-'+l.recette+'.js');U.ecrireTexte(src,l.texte);
      b.source=U.rel(src);b.dit=String(b.dit||'').replace(/\(([0-9a-f]{12})\)/,'('+T.id+')');b.fabrique={de:'tout-public',cerveau:T.id,recette:l.recette};
      delete b.pilote;delete b.sha;delete b.id;delete b.mesure;U.ecrireJson(FE,E);
    }
    const r=adopter(),E2=Ech.lire(),b2=E2.barreaux.find(x=>x.nom===l.nom),m=b2&&b2.mesure;
    let P2=null;try{P2=Ech.pilote(b2,index());}catch(e){}
    if(!m||m.suppose||!P2||P2.texte!==l.texte||m.sha!==P2.sha){
      /* l'echelle n'a pas pris la mesure : on remet le barreau comme il etait, le jeu ne perd pas un bot */
      if(l.recette)fs.writeFileSync(FE,JSON.stringify(JSON.parse(sauve),null,1)+'\n');
      console.log('  ⚠ '+l.nom+' : l\'echelle n\'a pas pris la mesure, l\'ancien bot est remis en place.\n'+String(r.stdout||'').split('\n').filter(x=>x.includes(l.nom)).join('\n'));restes.push(l.nom);continue;
    }
    console.log('  '+l.nom+' : '+(l.palier==null?'pas mesure':'palier '+U.fr(l.palier)+' (classe '+(l.classe||'?')+')')+' -> palier '+U.fr(m.palierMoyen)+' (classe '+(b2.classe||'?')+')'+(l.recette?', pilote ml/paquet/'+b2.pilote:''));
    faits.push({nom:l.nom,avant:l.palier,apres:m.palierMoyen,classeAvant:l.classe,classe:b2.classe||null});
  }
  return {faits,restes};
}
module.exports={etat,tableau,refaire,bonne,moyenne,RECETTE};
if(require.main===module){
  const C=A[0]&&!/^--/.test(A[0])?A[0]:'etat';
  try{
    if(C==='etat'){const t=tableau();console.log(t.lignes.join('\n'));}
    else if(C==='refaire'){
      const r=refaire();
      if(r.faits.length){
        /* ce que le changement de cerveau a fait a l'echelle : les classes vides et les bots qui ont change de classe se disent */
        const K=Ech.classes(Ech.lire(),index());
        console.log('LES CLASSES : '+Ech.CLASSES.map(c=>c+' '+((K.classes[c]||[]).length)).join(' · '));
        for(const c of Ech.CLASSES)if(!(K.classes[c]||[]).length)console.log('  ⚠ la classe '+c+' n\'a plus de bot : essayer d\'autres recettes (fabriquer-mains.js) et les inscrire dans echelle.json');
        for(const f of r.faits)if(f.classeAvant&&f.classe!==f.classeAvant)console.log('  '+f.nom+' change de classe : '+f.classeAvant+' -> '+(f.classe||'aucune'));
        for(const [nom,args] of [['tests/echelle.test.js',[]],['usine.js',['verifier']]]){
          const p=cp.spawnSync(process.execPath,[path.join(__dirname,...nom.split('/'))].concat(args),{cwd:RACINE,encoding:'utf8',windowsHide:true});
          const S=String(p.stdout||'').trim().split('\n');
          if(p.status===0)console.log('  ok  '+(nom+' '+args.join(' ')).trim()+' : '+S[S.length-1]);
          else console.log('  ⚠ RATE  '+(nom+' '+args.join(' ')).trim()+' :\n'+S.filter(x=>/⚠|RATE|PROBLEME/.test(x)).map(x=>'      '+x.trim()).join('\n'));
        }
        console.log('Rien n\'est committe : relire `git status`, lancer `node ml/usine/essai-niveaux.js`, puis committer ml/paquet/echelle et ml/ecurie/echelle.');
      }
      if(r.restes.length){console.log('RESTENT EN RETARD : '+r.restes.join(', ')+' (relancer la meme commande : les mesures deja faites sont reprises).');process.exit(1);}
    }
    else{console.log('commande inconnue « '+C+' » : etat ou refaire');process.exit(2);}
  }catch(e){console.log('⚠ '+e.message);process.exit(1);}
}
