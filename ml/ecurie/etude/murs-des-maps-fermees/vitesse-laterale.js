#!/usr/bin/env node
/* ===== LA VITESSE LATERALE AU SOL (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course. |variation de lat| / temps sur deux echantillons au sol consecutifs (m/s), grotte + canyon + ville, par tranche de paliers :
   mediane, 90e et 99e centiles, pour Sacha (et les joueurs au clavier), machine, temoin. A 28 m de demi-route, 100 m/s de vitesse laterale
   traversent la moitie de la route en 0,28 s. usage : node vitesse-laterale.js */
'use strict';
const C=require('./commun');const TR=n=>n<=9?'1-9':n<=20?'10-20':'21-30';
const q=(a,p)=>a.length?a[Math.min(a.length-1,Math.floor(p*a.length))]:NaN;
for(const p of ['sacha','machine','temoin']){const T={};
  for(const x of C.partiesDe(p)){const c=x.partie,col={};c.cols.forEach((k,i)=>col[k]=i);const E=c.ech,g=(e,k)=>e[col[k]],pal=C.palierAuTemps(c);
    for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i];const carte=((c.routes||[])[g(b,'r')]||{}).carte;
      if(!C.CIBLES[carte]||g(a,'m')!==0||g(b,'m')!==0||g(a,'r')!==g(b,'r'))continue;const dt=g(b,'t')-g(a,'t');if(dt<.05||dt>.2)continue;
      const vl=Math.abs(g(b,'lat')-g(a,'lat'))/dt;if(vl>400)continue;(T[TR(pal(g(b,'t')))]=T[TR(pal(g(b,'t')))]||[]).push(vl);}}
  for(const k of Object.keys(T).sort()){const a=T[k].sort((x,y)=>x-y);
    console.log(p.padEnd(8)+' paliers '+k.padEnd(6)+' n '+String(a.length).padStart(6)+' | mediane '+q(a,.5).toFixed(1)+' | 90 % '+q(a,.9).toFixed(1)+' | 99 % '+q(a,.99).toFixed(1)+' m/s');}}
