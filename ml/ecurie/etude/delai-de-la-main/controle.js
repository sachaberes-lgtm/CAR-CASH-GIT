#!/usr/bin/env node
/* ===== LE CONTROLE DE LA SESSION PRINCIPALE (29/11/2026, 21 h 30) : les deux chiffres « etablis » de l'agent, recomptes par un autre code =====
   Aucune course. N'utilise des outils de l'agent que la lecture des parties (commun-delai.js) ; les deux comptes sont ecrits ici a neuf :
     · une SORTIE = un evenement « decol » de type « bord » ; elle est MORTELLE si un evenement « mort » arrive avant la « pose » suivante et
       dans les 8 s ; le palier est celui de l'instant de la sortie (palierAuTemps, etude des murs) ; paliers 4 a 15 ;
     · le TRAVERS = la part du temps au sol (m = 0, deux echantillons de suite au sol sur la meme route, a moins de 0,5 s) ou la vitesse de
       cote |d lat / dt| depasse 0,35 fois la vitesse de la caisse (kmh / 3,6).
   usage (depuis la racine du depot) : node ml/ecurie/etude/delai-de-la-main/controle.js    sortie : sorties/controle.txt et stdout */
'use strict';
const fs=require('fs'),path=require('path');const D=require('./commun-delai'),C=D.C;
const FERMEES={grotte:1,canyon:1,ville:1,crypto:1};const lignes=[];const dire=x=>{console.log(x);lignes.push(x);};
for(const nom of ['sacha','temoin','reaction-0','sans-coups','machine']){
  const P=D.parties(nom);let sorties=0,mortelles=0,sF=0,mF=0,sol=0,travers=0,morts=0;
  for(const c of P){const col={};c.cols.forEach((k,i)=>col[k]=i);const pal=C.palierAuTemps(c),ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),E=c.ech;
    const carteA=t=>{let e0=E[0];for(const e of E){if(e[col.t]>t)break;e0=e;}return ((c.routes||[])[e0[col.r]]||{}).carte;};
    for(let i=0;i<ev.length;i++){const x=ev[i];
      if(x[1]==='mort'){const n=pal(x[0]);if(n>=4&&n<=15)morts++;}
      if(x[1]!=='decol'||x[2]!=='bord')continue;const n=pal(x[0]);if(n<4||n>15)continue;
      let tue=false;for(let j=i+1;j<ev.length;j++){if(ev[j][0]-x[0]>8)break;if(ev[j][1]==='pose')break;if(ev[j][1]==='mort'){tue=true;break;}}
      const f=FERMEES[carteA(x[0])];sorties++;if(tue)mortelles++;if(f){sF++;if(tue)mF++;}}
    for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i],dt=b[col.t]-a[col.t];if(dt<=0||dt>.5||a[col.m]!==0||b[col.m]!==0||a[col.r]!==b[col.r])continue;
      const n=pal(b[col.t]);if(n<4||n>15)continue;const v=Math.max(1,b[col.kmh]/3.6);sol+=dt;if(Math.abs(b[col.lat]-a[col.lat])/dt>.35*v)travers+=dt;}}
  dire(nom.padEnd(12)+' | parties '+P.length+' | morts aux paliers 4-15 : '+morts+' | sorties par le bord '+sorties+', mortelles '+mortelles+' ('+(100*mortelles/Math.max(1,sorties)).toFixed(1)+' %)'
    +' | maps fermees '+mF+'/'+sF+' | ouvertes '+(mortelles-mF)+'/'+(sorties-sF)+' | sol '+(sol/60).toFixed(1)+' min, en travers '+(100*travers/Math.max(1e-9,sol)).toFixed(1)+' %'
    +' | sorties par minute de sol '+(sorties/Math.max(1e-9,sol/60)).toFixed(1));}
fs.writeFileSync(path.join(__dirname,'sorties','controle.txt'),lignes.join('\n')+'\n');
