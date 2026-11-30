#!/usr/bin/env node
/* ===== QUESTION 1, VUE PAR VUE : QUAND LA POSE PREVUE RECULE-T-ELLE ? (30/11/2026, agent de la session principale) =====
   Lit les courses du pilote voltige-3-trace (parties/voltige-3-trace) ; controle d'abord qu'elles sont IDENTIQUES a celles de voltige-3
   (empreintes du jeu et des touches). Puis, pour chaque vol voulu, a chaque vue en vol : l'instant de pose que le radar prevoit pour la facon
   tenue (instant de vol + duree restante, quand il dit « pose »). Chaque recul de cette prevision d'une vue a la suivante est range :
   un appui NITRO neuf tombe entre les deux vues (ou dans les 0,25 s d'avant : la main a du retard) / une figure en cours / rien de cela.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q1-trace.js [nom-du-pilote] [nom-de-l-original]   (ecrit sorties/q1-trace-<nom>.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const {lire,med,qu,r2,pc,engagements,RACINE}=require('./commun-vols.js');
const NOM=process.argv[2]||'voltige-3-trace',ORIG=process.argv[3]||'voltige-3';
const D=path.join(__dirname,'parties',NOM),O=path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','parties',ORIG);
const L=[];let memes=0,autres=0;const vols=[];
for(const x of fs.readdirSync(D).filter(x=>x.endsWith('.json.gz')).sort()){
  const c=engagements(path.join(D,x)),j=lire(path.join(D,x));
  if(fs.existsSync(path.join(O,x))){const o=lire(path.join(O,x)).resultat;if(o.empreinte===c.emp&&o.empreinteTouches===c.empT)memes++;else{autres++;L.push('   DIFFERENTE : '+x);}}
  const N=[];{let prev=0;for(const k of (j.touches||[]).slice().sort((a,b)=>a[0]-b[0]))if(k[1]==='N'){if(k[2]&&!prev)N.push(k[0]/60);prev=k[2];}}
  for(const e of c.eng){if(!e.decolle||!e.trouve)continue;
    /* la trace, rangee par instant de vol ; une vue = [tVol, prevision de pose (instant de vol), figure en cours, air] */
    const P=e.trace.map(q=>({tv:+q[2],facon:q[3],issue:q[4],t:+q[5],air:+q[8],fig:+q[9]})).sort((a,b)=>a.tv-b.tv);
    const vues=P.filter(p=>p.issue==='pose').map(p=>({tv:p.tv,pose:p.tv+p.t,fig:p.fig}));
    e.nVues=P.length;e.prev0=vues.length?r2(vues[0].pose):null;
    const appuis=N.filter(t=>t>=e.tDecol&&t<=e.tDecol+e.duree).map(t=>t-e.tDecol);
    let cAppui=0,cFig=0,cRien=0,cBaisse=0;
    for(let i=1;i<vues.length;i++){const d=vues[i].pose-vues[i-1].pose;if(d<=0){cBaisse+=d;continue;}
      const a=appuis.some(t=>t>vues[i-1].tv-.25&&t<=vues[i].tv);
      if(a)cAppui+=d;else if(vues[i].fig||vues[i-1].fig)cFig+=d;else cRien+=d;}
    e.reculAppui=r2(cAppui);e.reculFig=r2(cFig);e.reculRien=r2(cRien);e.avance=r2(cBaisse);
    e.derniere=vues.length?r2(vues[vues.length-1].pose):null;e.ecartFin=e.derniere==null?null:r2(e.duree-e.derniere);
    e.vuesSansPose=P.filter(p=>p.issue!=='pose').length;e.nom=x;vols.push(e);}}
L.unshift('== '+NOM+' : '+(memes+autres)+' courses comparees a '+ORIG+' : '+memes+' IDENTIQUES, '+autres+' differentes');
const M=(F,k)=>r2(med(F.map(e=>e[k]))),S=(F,k)=>r2(F.reduce((a,e)=>a+(e[k]||0),0));
for(const [n,F] of [['SORTIES VOULUES (V|E)',vols.filter(e=>e.type==='E')],['RACCOURCIS (V|R)',vols.filter(e=>e.type==='R')]]){
  if(!F.length)continue;
  L.push('== '+n+' : '+F.length+' vols ; morts '+pc(F.filter(e=>e.mort).length,F.length)+' ; vues de radar par vol '+M(F,'nVues'));
  L.push('   annonce au sol '+M(F,'vol')+' s ; premiere prevision en vol '+M(F,'prev0')+' s ; derniere prevision '+M(F,'derniere')+' s ; vrai '+M(F,'duree')+' s (ecart a la derniere '+M(F,'ecartFin')+')');
  L.push('   ecart annonce -> premiere prevision en vol : median '+r2(med(F.map(e=>e.prev0==null?null:e.prev0-e.vol))));
  L.push('   RECULS de la pose prevue, sommes sur les vols : apres un appui NITRO '+S(F,'reculAppui')+' s ; pendant une figure sans appui '+S(F,'reculFig')+' s ; sans rien '+S(F,'reculRien')+' s ; avances '+S(F,'avance')+' s');
  L.push('   somme des depassements (vrai - annonce) '+r2(F.reduce((a,e)=>a+e.depasse,0))+' s ; vols ou la facon tenue a dit autre chose que « pose » au moins une fois : '+pc(F.filter(e=>e.vuesSansPose>0).length,F.length));}
L.push('-- vol par vol (sorties voulues) : graine, annonce, 1re prevision, recul appui / figure / rien, vrai, mort');
for(const e of vols.filter(e=>e.type==='E'))L.push('   '+e.nom.split('.')[0]+' t0 '+e.t0+' : '+e.vol+' / '+e.prev0+' / +'+e.reculAppui+' +'+e.reculFig+' +'+e.reculRien+' ('+e.avance+') / '+e.duree+(e.mort?' MORT '+e.mort:'')+' ; appuis '+e.coupsN);
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q1-trace-'+NOM+'.txt'),txt);console.log(L.slice(0,40).join('\n'));
