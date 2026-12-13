#!/usr/bin/env node
/* ===== CE QUE LE TEMOIN SAIT VOIR (28/11/2026, etude « experts-palier-30 ») =====
   Tirage : n temps de vie exponentiels de moyenne (rapport x 65 s), coupes a 300 s ; estimation = temps total / nombre de morts ;
   le temoin « passe » si l'estimation est entre 0,4 et 2,5 fois la reference (65 s). Rend, pour chaque vrai rapport, la part des tirages qui passent.
   usage : node ml/ecurie/etude/experts-palier-30/puissance.js */
'use strict';
function ex(){return -Math.log(1-Math.random());}
const REF=65,CAP=300,N=200000;
for(const n of [6,8,10])for(const k of [1,.5,2,1/3,3,.25,4,5]){let ok=0;
  for(let i=0;i<N;i++){let s=0,d=0;for(let j=0;j<n;j++){const x=ex()*k*REF;if(x<CAP){s+=x;d++;}else s+=CAP;}const m=d?s/d/REF:Infinity;if(m>=.4&&m<=2.5)ok++;}
  console.log('courses '+n+' ; vrai rapport '+k.toFixed(2)+' ; le temoin passe dans '+(ok/N*100).toFixed(1)+' % des tirages');}
