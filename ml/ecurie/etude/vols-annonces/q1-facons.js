#!/usr/bin/env node
/* ===== QUESTION 1 : LA FACON DE PILOTER CHANGE-T-ELLE EN VOL ? (30/11/2026, agent de la session principale) =====
   Sur les courses tracees (notes P) : les facons tenues pendant chaque sortie voulue (dans l'ordre), et le depassement selon que le pilote est
   passe, ou non, a une facon AVEC reacteur (versRoutePlane, plane...) apres une figure.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q1-facons.js [dossier]   (ecrit sorties/q1-facons.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const {med,r2,pc,engagements}=require('./commun-vols.js');
const D=path.join(__dirname,'parties',process.argv[2]||'voltige-3-trace'),L=[],F=[];
for(const x of fs.readdirSync(D).filter(x=>x.endsWith('.json.gz')).sort()){const c=engagements(path.join(D,x));
  for(const e of c.eng){if(!e.decolle||!e.trouve||e.type!=='E')continue;
    const P=e.trace.map(q=>({tv:+q[2],f:q[3]})).sort((a,b)=>a.tv-b.tv),suite=[];
    for(const p of P)if(!suite.length||suite[suite.length-1][1]!==p.f)suite.push([r2(p.tv),p.f]);
    e.suite=suite;e.plane=suite.some(s=>/lane/.test(s[1]));e.tPlane=e.plane?suite.find(s=>/lane/.test(s[1]))[0]:null;F.push(e);}}
const a=F.filter(e=>e.plane),b=F.filter(e=>!e.plane);
L.push('== sorties voulues tracees : '+F.length+' ; passees a une facon avec reacteur en vol '+pc(a.length,F.length)+' (a '+r2(med(a.map(e=>e.tPlane)))+' s de vol en mediane, apres la 1re figure a '+r2(med(a.map(e=>e.tFig1)))+' s)');
L.push('   depassement median : avec reacteur '+r2(med(a.map(e=>e.depasse)))+' s (n '+a.length+', morts '+a.filter(e=>e.mort).length+', reacteur '+r2(med(a.map(e=>e.partNitro)))+' du vol, hauteur '+r2(med(a.map(e=>e.hMax)))+' m) ; sans '+r2(med(b.map(e=>e.depasse)))+' s (n '+b.length+', hauteur '+r2(med(b.map(e=>e.hMax)))+' m)');
const N={};for(const e of F)for(const s of e.suite)N[s[1]]=(N[s[1]]||0)+1;L.push('   facons tenues (vols qui les ont tenues) : '+JSON.stringify(N));
for(const e of F.slice(0,12))L.push('   '+e.graine+' '+e.t0+' : '+e.suite.map(s=>s[0]+' '+s[1]).join(' > ')+' ; figure a '+e.tFig1+' ; depasse '+e.depasse);
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q1-facons.txt'),txt);console.log(txt);
