#!/usr/bin/env node
/* ===== LES CONTROLES DE suivre-public.js (12/12/2026) : node ml/usine/tests/suivre-public.test.js =====
   Aucune course. Sur le vrai paquet : chaque bot fabrique se retrouve au bit pres depuis le titulaire du tout public, ou il est dit en retard.
   Puis dans une copie du paquet (dossier temporaire, USINE_PAQUET / USINE_ETAT / USINE_SOURCES) ou le tout public est un autre pilote :
   tous les bots sont dits en retard, et `refaire --sans-jouer`, qui n'a aucune mesure a prendre, ne change pas un octet de l'echelle. */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),cp=require('child_process');
const RACINE=path.resolve(__dirname,'..','..','..'),OUTIL=path.join(__dirname,'..','suivre-public.js');
let passes=0,rates=0;const ok=(c,t)=>{if(c)passes++;else{rates++;console.log('  RATE : '+t);}};
const lancer=(args,env)=>cp.spawnSync(process.execPath,[OUTIL].concat(args),{cwd:RACINE,encoding:'utf8',env:Object.assign({},process.env,env||{}),windowsHide:true});

/* 1. la recette se lit dans le nom de la source */
const S=require(OUTIL);
ok(S.RECETTE.exec('ml/ecurie/echelle/pilotes/public-c75.js')[1]==='c75','recette c75');
ok(S.RECETTE.exec('ml\\ecurie\\echelle\\pilotes\\public-machine.js')[1]==='machine','recette machine, chemin Windows');
ok(S.RECETTE.exec('ml/ecurie/echelle/pilotes/public-m42.js')[1]==='m42','recette m42');
ok(!S.RECETTE.test('ml/paquet/pilotes/tout-public-a87c5c961f95.js'),'un ancien titulaire n\'est pas une main fabriquee');
ok(!S.RECETTE.test('ml/ecurie/echelle/pilotes/main-x4.js')&&!S.RECETTE.test('ml/ecurie/echelle/pilotes/champion-ryzen.js'),'les autres sources ne sont pas des mains du tout public');

/* 2. le vrai paquet */
const PAQUET=path.join(RACINE,'ml','paquet');
if(fs.existsSync(path.join(PAQUET,'echelle','echelle.json'))){
  const {T,L}=S.etat();
  ok(L.some(l=>!l.recette)&&L.filter(l=>l.recette).length>=1,'le paquet a le barreau du titulaire et au moins une main fabriquee ('+L.length+' bots)');
  ok(new Set(L.map(l=>l.nom)).size===L.length,'chaque bot une seule fois');
  for(const l of L.filter(l=>l.recette))ok(l.texte.includes('graine:1,')&&l.texte!==T.texte,'« '+l.nom+' » : sa main '+l.recette+' se fabrique depuis le titulaire');
  const t=S.tableau();
  ok(t.enRetard===L.filter(l=>!l.aJour).length,'le tableau compte les bots en retard comme l\'etat');

  /* 3. une copie ou le tout public est un autre pilote (le plus ancien de ml/paquet/pilotes qui n'est pas le titulaire) */
  const autre=fs.readdirSync(path.join(PAQUET,'pilotes')).filter(f=>/^tout-public-[0-9a-f]{12}\.js$/.test(f)&&'pilotes/'+f!==T.rel)[0];
  if(autre){
    const B=fs.mkdtempSync(path.join(os.tmpdir(),'cashcar-suivre-'));
    try{
      fs.cpSync(PAQUET,path.join(B,'paquet'),{recursive:true});fs.mkdirSync(path.join(B,'etat'));fs.mkdirSync(path.join(B,'sources'));
      const fi=path.join(B,'paquet','index.json'),X=JSON.parse(fs.readFileSync(fi,'utf8')),x=X.bots.find(b=>b.niveau==='tout-public');
      x.id=/([0-9a-f]{12})/.exec(autre)[1];x.pilote='pilotes/'+autre;fs.writeFileSync(fi,JSON.stringify(X,null,1));
      const env={USINE_PAQUET:path.join(B,'paquet'),USINE_ETAT:path.join(B,'etat'),USINE_SOURCES:path.join(B,'sources')};
      const fe=path.join(B,'paquet','echelle','echelle.json'),avant=fs.readFileSync(fe);
      const e=lancer([],env);
      ok(e.status===0&&e.stdout.includes(x.id),'l\'etat nomme le nouveau titulaire');
      ok((e.stdout.match(/EN RETARD/g)||[]).length===L.length,'avec un autre tout public, les '+L.length+' bots sont en retard : '+(e.stdout.match(/EN RETARD/g)||[]).length);
      const r=lancer(['refaire','--sans-jouer'],env);
      ok(r.status===1&&/RESTENT EN RETARD/.test(r.stdout),'refaire --sans-jouer sans mesure : dit ce qui reste, code 1');
      ok(avant.equals(fs.readFileSync(fe)),'sans mesure complete, pas un octet de echelle.json ne change');
      ok(fs.readdirSync(path.join(B,'sources')).length===0,'sans mesure complete, aucune source n\'est recrite');
    }finally{fs.rmSync(B,{recursive:true,force:true});}
  }else console.log('  (pas d\'ancien tout public dans ml/paquet/pilotes : le controle de la copie est saute)');
}
console.log(passes+' controle(s) passe(s), '+rates+' rate(s)');
process.exit(rates?1:0);
