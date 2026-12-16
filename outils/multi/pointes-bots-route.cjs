#!/usr/bin/env node
/* ===== LES POINTES DE HAUTEUR DES BOTS, PAR CLASSE (16/12/2026, Sacha : « les bots montent jusqu'à +60 m, certaines pointes arrivent alors que l'enregistrement dit au sol ») =====
   Relit les relevés bruts de mesure-bots-route.cjs (outils/multi/mesures/bots-route-<étiquette>-<carte>-<classe>.json) et sépare, pour chaque classe :
   · ce que le JOUEUR voit (la voiture AFFICHÉE, prolongée « au présent ») et ce que dit la POSE REÇUE du serveur (la course enregistrée) ;
   · les relevés où la pose dit « au sol » et ceux où elle dit « en vol » ;
   · parmi les pointes « au sol » (plus de 10 m), celles qui touchent un vol (à moins de 1,5 s d'un relevé « en vol » du même bot : décollage ou atterrissage) ;
   · le joueur lui-même (pilote automatique du banc), pour comparer.
     node outils/multi/pointes-bots-route.cjs --tag=avant --carte=nuages [--dossier=outils/multi/mesures] */
'use strict';
const fs=require('fs'),path=require('path');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const D=path.resolve(opt.dossier||path.join(__dirname,'mesures')),TAG=opt.tag||'avant',CARTE=opt.carte||'nuages';
const q=function(a,p){if(!a.length)return NaN;const b=a.slice().sort(function(x,y){return x-y;});return b[Math.min(b.length-1,Math.floor(p*b.length))];};
const r1=function(x){return isFinite(x)?(Math.round(x*10)/10).toFixed(1):'—';};
const pc=function(n,d){return d?(Math.round(1000*n/d)/10).toFixed(1)+' %':'—';};
console.log('POINTES DE HAUTEUR — '+TAG+' — '+CARTE+'  (hauteur signée au-dessus de la dalle de route la plus proche ; + = au-dessus)');
for(const c of ['E','D','C','B','A','S']){
  const f=path.join(D,'bots-route-'+TAG+'-'+CARTE+'-'+c+'.json');if(!fs.existsSync(f)){console.log('  '+c+'  (pas de relevé)');continue;}
  const L=JSON.parse(fs.readFileSync(f,'utf8')).L||[];
  const parBot={};let moiVol=0,moiN=0;const moiH=[];
  for(const r of L){if(r.t<r.t0)continue; /* avant le feu vert : la grille */
    if(r.moi){moiN++;if(r.moi.mode!=='drive')moiVol++;if(r.moi.haut!=null)moiH.push(r.moi.haut);}
    for(const A of r.autres||[]){if(!A.bot||!A.vivant||!A.vu||A.haut==null||A.zone!==r.zone)continue;(parBot[A.id]=parBot[A.id]||[]).push({t:r.t,vol:A.vol?1:0,h:A.haut,hp:A.posee&&A.posee.haut!=null?A.posee.haut:null,nom:A.pseudo});}}
  const solAff=[],solPose=[],volAff=[];let pointes=0,pointesVol=0,pointesPose=0;const pires=[];
  for(const id in parBot){const B=parBot[id];
    for(let i=0;i<B.length;i++){const x=B[i];
      if(x.vol){volAff.push(x.h);continue;}
      solAff.push(x.h);if(x.hp!=null)solPose.push(x.hp);
      if(x.h>10){pointes++;let pres=false;for(let j=i-8;j<=i+8;j++)if(j>=0&&j<B.length&&B[j].vol&&Math.abs(B[j].t-x.t)<=1500){pres=true;break;}
        if(pres)pointesVol++;if(x.hp!=null&&x.hp>10)pointesPose++;pires.push([x.h,x.nom,pres?'près d\'un vol':'loin de tout vol',x.hp]);}}}
  pires.sort(function(a,b){return b[0]-a[0];});
  console.log('  '+c+' │ AU SOL ('+solAff.length+' relevés) affiché : méd '+r1(q(solAff,.5))+'  p95 '+r1(q(solAff,.95))+'  p99 '+r1(q(solAff,.99))+'  max '+r1(Math.max.apply(null,solAff.concat([-Infinity])))+' m │ pose reçue : p99 '+r1(q(solPose,.99))+'  max '+r1(Math.max.apply(null,solPose.concat([-Infinity])))+' m');
  console.log('    │ pointes « au sol » à plus de +10 m : '+pointes+' ('+pc(pointes,solAff.length)+') dont '+pointesVol+' à moins de 1,5 s d\'un vol, '+pointesPose+' déjà dans la pose reçue'+(pires.length?' · la pire : +'+r1(pires[0][0])+' m ('+pires[0][1]+', '+pires[0][2]+', pose reçue '+r1(pires[0][3])+' m)':''));
  console.log('    │ EN VOL ('+volAff.length+' relevés, '+pc(volAff.length,volAff.length+solAff.length)+') : méd '+r1(q(volAff,.5))+'  p95 '+r1(q(volAff,.95))+'  max '+r1(Math.max.apply(null,volAff.concat([-Infinity])))+' m │ LE JOUEUR : hors conduite '+pc(moiVol,moiN)+', hauteur max '+r1(Math.max.apply(null,moiH.concat([-Infinity])))+' m');
}
