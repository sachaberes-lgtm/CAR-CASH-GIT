/* (6/12/2026, casting de la video portfolio, chapitre 5 « la mine ») LE CONTROLE d'un rejeu de l'epreuve « palier impose, grotte tenue » ecrit par
   mine-enregistre.js : on refait la course SANS cerveau, dans un processus neuf, avec les touches gardees ET les ecritures de l'epreuve
   (dbgBancCarte au depart, dbgTremble({tier}) apres les images notees). C'est la boucle de piloter.rejouer() (ml/bot/piloter.js), recopiee,
   plus ces ecritures aux memes endroits que dans course() (apres J.image() et l'enregistreur). La course est « exacte » si l'empreinte et le
   nombre d'images sont ceux de la course d'origine. C'est aussi la recette que le studio doit suivre dans le navigateur.
   usage : node ml/ecurie/portfolio/video-portfolio/casting/mine-rejouer.js <rejeu.json> [--partie <sortie.json.gz>] */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const L=require(path.join(RACINE,'ml','labo','labo'));
const {ouvrir,JR_CODE}=require(path.join(RACINE,'ml','bot','piloter'));
const Y=require(path.join(RACINE,'ml','bot','yeux'));
const {HUMAIN,TOUCHE}=require(path.join(RACINE,'ml','bot','doigts'));
const rj=JSON.parse(fs.readFileSync(A[0],'utf8')),E=rj.ecritures||{apresImage:[]};
const T=L.decoderTouches(rj.touches),J=L.ensilence(()=>ouvrir({regime:(rj.jeu&&rj.jeu.regime)||'allege'}));   /* le regime du rejeu (6/12 : max pour le tournage) */
const parImage=new Map();for(const e of E.apresImage){if(!parImage.has(e[0]))parImage.set(e[0],[]);parImage.get(e[0]).push(e);}
const N=Math.round((rj.tmax||480)*60),JR=J.g.sandbox.__JR,h=crypto.createHash('sha1');
let fr=0,k=0;
L.ensilence(()=>{
  J.lancer(rj.graine,{});
  if(E.carteTenue)J.ev('(function(){const c=(LVL&&LVL.cur)||{};return dbgBancCarte('+JSON.stringify(E.carteTenue)+',c.meteo||null);})()');
  J.ev('__JR.debut()');
  while(fr<N){
    if(fr%HUMAIN.decision===0){const vue=Y.voir(J,{radar:false});
      h.update(vue.mode+'|'+(vue.s||0)+'|'+(vue.lat||0)+'|'+(vue.vitesse||0)+'|'+vue.nitro+'|'+vue.argent+';');
      if(vue.fini)break;}
    while(k<T.length&&T[k][0]<=fr){if(T[k][0]===fr&&T[k][1]!=='C')J.touche(TOUCHE[T[k][1]],!!T[k][2]);k++;}
    J.image();JR.image();
    for(const e of parImage.get(fr)||[]){if(e[1]==='pieces')J.ev('coinsGot='+(e[2]|0));else J.ev('window.dbgTremble({tier:'+(e[1]|0)+'})');}
    fr++;}
  J.lacher();
});
const partie=JSON.parse(J.ev('__JR.fin()')),emp=h.digest('hex').slice(0,12);
if(opt('partie',null))fs.writeFileSync(opt('partie'),zlib.gzipSync(JSON.stringify(partie)));
const ok=emp===rj.empreinte&&fr===rj.images;
console.log(JSON.stringify({rejeu:path.basename(A[0]),empreinte:emp,attendue:rj.empreinte,images:fr,attendues:rj.images,exacte:ok}));
process.exit(ok?0:2);
