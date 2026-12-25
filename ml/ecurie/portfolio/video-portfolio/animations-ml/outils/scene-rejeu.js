/* ===== LA SCENE D'UNE COURSE DEJA GARDEE (25/12/2026, animations ML de la video portfolio) =====
   Refait un rejeu du labo sans cerveau (les touches gardees, plus les ecritures de l'epreuve, comme casting/mine-rejouer.js) et garde, image par image entre
   deux instants, la pose de la voiture, sa place sur la route, les touches tenues ; la route ; et, dans une grotte, le contour de la roche releve par la
   fonction de contact du jeu (grotteHeurt). Dit si la course refaite est exactement celle d'origine.
   usage : node scene-rejeu.js <rejeu.json> --de 70 --a 82 --sortie <scene.json> [--roche 0,4000,20] */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),RACINE=path.resolve(__dirname,'../../../../../..');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const L=require(path.join(RACINE,'ml/labo/labo')),{ouvrir}=require(path.join(RACINE,'ml/bot/piloter')),Y=require(path.join(RACINE,'ml/bot/yeux')),{HUMAIN,TOUCHE}=require(path.join(RACINE,'ml/bot/doigts'));
const rj=JSON.parse(fs.readFileSync(A[0],'utf8')),E=rj.ecritures||{apresImage:[]},T=L.decoderTouches(rj.touches),DE=+opt('de',0)*60,FIN=+opt('a',1e6)*60,RO=opt('roche',null)&&opt('roche').split(',').map(Number),r3=v=>Math.round(v*1e3)/1e3;
const J=L.ensilence(()=>ouvrir({regime:(rj.jeu&&rj.jeu.regime)||'allege'})),parI=new Map();for(const e of E.apresImage||[]){if(!parI.has(e[0]))parI.set(e[0],[]);parI.get(e[0]).push(e);}
const h=crypto.createHash('sha1'),JR=J.g.sandbox.__JR,N=Math.round((rj.tmax||480)*60),S={fps:60,rejeu:path.basename(A[0]),poses:[],routes:[]},tenu={};let fr=0,k=0,der=null,fini=false;
/* le contour de la roche : a chaque pas de route, 40 rayons partis de 6 m au-dessus de la dalle, avances de 2 m jusqu'au premier contact */
const CONTOUR=`(function(a,b,p){const o=[],v=new THREE.Vector3(),ds=L/(NP-1);for(let s9=a;s9<=Math.min(b,L-5);s9+=p){const i=Math.round(s9/ds),P=pts[i],b9=B[i],n9=Nn[i],r=[];
  for(let q=0;q<40;q++){const w=q/40*6.283185,c=Math.cos(w),s=Math.sin(w);let d=4;for(;d<220;d+=2){v.set(P.x+b9.x*c*d+n9.x*(6+s*d),P.y+b9.y*c*d+n9.y*(6+s*d),P.z+b9.z*c*d+n9.z*(6+s*d));if(grotteHeurt(v))break;}r.push(d);}o.push([s9,r]);}return JSON.stringify(o);})`;
L.ensilence(()=>{
  J.lancer(rj.graine,{});if(E.carteTenue)J.ev('(function(){const c=(LVL&&LVL.cur)||{};return dbgBancCarte('+JSON.stringify(E.carteTenue)+',c.meteo||null);})()');J.ev('__JR.debut()');
  while(fr<N&&fr<=FIN+400){
    if(fr%HUMAIN.decision===0){const v=Y.voir(J,{radar:false});h.update(v.mode+'|'+(v.s||0)+'|'+(v.lat||0)+'|'+(v.vitesse||0)+'|'+v.nitro+'|'+v.argent+';');if(v.fini){fini=true;break;}}
    while(k<T.length&&T[k][0]<=fr){if(T[k][0]===fr&&T[k][1]!=='C'){J.touche(TOUCHE[T[k][1]],!!T[k][2]);tenu[T[k][1]]=T[k][2]?1:0;}k++;}
    if(fr>=DE&&fr<=FIN){const Q=J.g.sandbox.__TRK(),e=J.etat();
      if(Q.pts!==der){der=Q.pts;const v3=a=>Array.from({length:Q.NP},(_,i)=>[r3(a[i].x),r3(a[i].y),r3(a[i].z)]),R={f:fr,NP:Q.NP,L:Q.L,rh:e.rh,pts:v3(Q.pts),B:v3(Q.B),N:v3(Q.Nn)};if(RO){try{R.roche=JSON.parse(J.ev(CONTOUR+'('+RO.join(',')+')'));}catch(x){R.roche=null;R.err=String(x);}}S.routes.push(R);}
      const m=J.ev('(carGroup.updateMatrixWorld(true),JSON.stringify(Array.from(carGroup.matrixWorld.elements)))');
      S.poses.push({f:fr,car:JSON.parse(m).map(x=>+x.toFixed(4)),s:r3(e.s),lat:r3(e.lat),v:r3(e.vA),mode:e.mode,k:Object.assign({},tenu)});}
    J.image();JR.image();for(const e of parI.get(fr)||[]){if(e[1]==='pieces')J.ev('coinsGot='+(e[2]|0));else J.ev('window.dbgTremble({tier:'+(e[1]|0)+'})');}fr++;}
});
S.exacte=fini?h.digest('hex').slice(0,12)===rj.empreinte&&fr===rj.images:null;fs.writeFileSync(opt('sortie'),JSON.stringify(S));
console.log(JSON.stringify({rejeu:S.rejeu,images:fr,attendues:rj.images,exacte:S.exacte,poses:S.poses.length,routes:S.routes.map(r=>[r.f,Math.round(r.L),r.roche&&r.roche.length,r.err])}));process.exit(0);
