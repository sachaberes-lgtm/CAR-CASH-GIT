#!/usr/bin/env node
/* ===== QUESTION 2 : LE RAYON MENT-IL DE LA MEME FACON DANS LA GROTTE, LA JADE ET LE CANYON ? (30/11/2026, agent de la session principale) =====
   Lit les courses du pilote racc-interdites (le temoin suivi, avec le droit de couper partout ; fabriquer-trace.js). Pour chaque raccourci
   engage : ce que le rayon annoncait (duree, gain, facon, air a la pose) et ce qui est arrive (duree vraie, pose ou mort, contre quoi, a quel
   instant du vol) ; ce que le radar disait de la facon tenue avant la mort (des quand il annoncait un choc) ; une mort dans les 2 s apres une
   pose (pose en travers). Compare la survie a celle du temoin sur les memes graines (suivi-temoin).
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q2-interdites.js   (ecrit sorties/q2-interdites.txt, q2-vols.json) */
'use strict';
const fs=require('fs'),path=require('path');
const {lire,med,r2,pc,engagements,RACINE}=require('./commun-vols.js');
const D=path.join(__dirname,'parties','racc-interdites'),T=path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','parties','suivi-temoin');
const L=[],V=[],courses=[];
for(const x of fs.readdirSync(D).filter(x=>x.endsWith('.json.gz')).sort()){
  const c=engagements(path.join(D,x)),j=lire(path.join(D,x)),ev=j.partie.ev;
  const t0=fs.existsSync(path.join(T,x))?lire(path.join(T,x)).resultat:null;
  courses.push([x.split('.')[0],c.survie,c.palier,t0?t0.survie_s:null,t0?t0.palier:null,j.resultat.cause]);
  for(const e of c.eng){if(e.type!=='R')continue;e.nom=x.split('.')[0];
    if(e.decolle&&e.trouve){
      const P=e.trace.map(q=>({tv:+q[2],f:q[3],is:q[4],t:+q[5]})).sort((a,b)=>a.tv-b.tv);
      /* le radar de la facon tenue : la premiere vue (en partant de la fin) depuis laquelle il annonce une mort sans interruption */
      if(e.mort){let k=P.length;while(k>0&&!/^(pose|levre|portail)/.test(P[k-1].is))k--;e.chocVu=k<P.length?r2(e.duree-P[k].tv):0;e.chocDit=k<P.length?P[k].is:null;
        e.poseDite=P.some(p=>p.is==='pose');}
      /* pose puis mort dans les 2 s (sans nouveau decollage) */
      if(!e.mort){const tp=e.tDecol+e.duree,mo=ev.find(q=>q[1]==='mort'&&q[0]>=tp&&q[0]<=tp+2),de=ev.find(q=>q[1]==='decol'&&q[0]>tp+.05&&q[0]<=(mo?mo[0]:tp+2));
        e.mortApresPose=mo&&!de?mo[2]:null;}}
    V.push(e);}}
const INT={grotte:1,jade:1,canyon:1};
L.push('== COURSES (graine : survie s, palier ; le temoin sur la meme graine ; cause de fin)');
for(const c of courses)L.push('   '+c[0]+' : '+c[1]+' s, palier '+c[2]+' ; temoin '+c[3]+' s, palier '+c[4]+' ; fin '+c[5]);
L.push('   survie mediane '+r2(med(courses.map(c=>c[1])))+' s contre '+r2(med(courses.map(c=>c[3])))+' s ; palier median '+med(courses.map(c=>c[2]))+' contre '+med(courses.map(c=>c[4])));
for(const carte of ['grotte','jade','canyon','(maps permises)']){
  const F=V.filter(e=>carte==='(maps permises)'?!INT[e.carte]:e.carte===carte),vo=F.filter(e=>e.decolle&&e.trouve),mo=vo.filter(e=>e.mort),po=vo.filter(e=>!e.mort);
  L.push('== '+carte.toUpperCase()+' : engages '+F.length+' ; abandonnes avant le bord '+F.filter(e=>!e.decolle).length+' ; voles '+vo.length+' ; morts en vol '+pc(mo.length,vo.length)+' ; morts dans les 2 s apres la pose '+pc(po.filter(e=>e.mortApresPose).length,po.length));
  if(!vo.length)continue;
  L.push('   annonce '+r2(med(vo.map(e=>e.vol)))+' s -> vrai (poses) '+r2(med(po.map(e=>e.duree)))+' s ; depassement median des poses '+r2(med(po.map(e=>e.depasse)))+' s ; gain annonce '+r2(med(vo.map(e=>e.gain)))+' m, vrai des poses '+r2(med(po.map(e=>e.gainVrai)))+' m ; appuis par vol '+r2(vo.reduce((a,e)=>a+e.coupsN,0)/vo.length));
  const fac={};for(const e of vo)fac[e.facon]=(fac[e.facon]||0)+1;L.push('   facons '+JSON.stringify(fac));
  if(mo.length){const ca={};for(const e of mo)ca[e.mort]=(ca[e.mort]||0)+1;
    L.push('   MORTS : causes '+JSON.stringify(ca)+' ; mort AVANT la fin annoncee du vol '+pc(mo.filter(e=>e.duree<e.vol).length,mo.length)+' ; a '+r2(med(mo.map(e=>e.duree/e.vol)))+' de l\'annonce en mediane');
    L.push('   le radar de la facon tenue annoncait la mort sans interruption depuis '+r2(med(mo.map(e=>e.chocVu)))+' s avant (mediane) ; 0 s (jamais vue) : '+pc(mo.filter(e=>!(e.chocVu>0)).length,mo.length)+' ; vue a moins de 0,5 s : '+pc(mo.filter(e=>e.chocVu>0&&e.chocVu<.5).length,mo.length));
    for(const e of mo)L.push('     '+e.nom+' t0 '+e.t0+' '+e.facon+' : annonce '+e.vol+' s, gain '+e.gain+', air a la pose '+e.x[3]+' ; mort '+e.mort+' a '+e.duree+' s ; radar : '+(e.chocDit||'-')+' depuis '+e.chocVu+' s ; appuis '+e.coupsN+' ; haut '+e.hEch);}
  const ap=po.filter(e=>e.mortApresPose);for(const e of ap)L.push('     POSE PUIS MORT '+e.nom+' t0 '+e.t0+' : '+e.mortApresPose+' ; pose a '+e.latPose+' m de l\'axe');}
fs.writeFileSync(path.join(__dirname,'sorties','q2-vols.json'),JSON.stringify(V.map(e=>{const o=Object.assign({},e);delete o.trace;return o;}))+'\n');
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q2-interdites.txt'),txt);console.log(L.slice(0,40).join('\n'));
