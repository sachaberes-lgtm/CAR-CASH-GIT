#!/usr/bin/env node
/* ===== LA REFERENCE HUMAINE, RECOMPTEE PAR LE RELECTEUR (28/11/2026) =====
   Ecrit a part de humain.js. Memes fichiers de Sacha (verifies dans ml/bot/etalon/LISEZ-MOI.md et parties-28-11/LISEZ-MOI.md ; celui de Leo exclu),
   memes fonctions de ml/bot/mesures.js (partiesJoueurs, palierDe). Difference de methode : apres une seconde chance, le palier repart de
   (palier a la mort - 1) et les pieces de son seuil (code/gameplay/seconde-chance.js, CHANCE.moteurPerte = 1), puis on VERIFIE que les pieces
   recomptees retombent sur les pieces finales (humain.js, lui, deduit le depart des pieces finales : sa verification est vraie par construction).
   Verifie aussi : chaque partie finit-elle par une mort, et la mort finale est-elle au palier le plus haut ? N'ecrit que sur stdout. */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const M=require(path.join(RACINE,'ml','bot','mesures'));
const F=['ml/bot/etalon/cashcar-parties-2026-11-23-1950.json','ml/bot/etalon/cashcar-parties-2026-11-23-2020.json','ml/bot/etalon/cashcar-parties-2026-11-24-1213.json',
  'ml/ecurie/etude/echelle-de-bots/parties-28-11/cashcar-parties-2026-11-28-1715.json','ml/ecurie/etude/echelle-de-bots/parties-28-11/cashcar-parties-2026-11-28-1731.json'];
const R=M.partiesJoueurs(F.map(f=>({nom:f,j:JSON.parse(fs.readFileSync(path.join(RACINE,f),'utf8'))})));
console.log('lues',R.lues,'doublons',R.doublons,'recollees',R.recollees,'ecartees',R.ecartees,'parties',R.parties.length);
const S=M.SEUILS,tps={},mo={},pa={};let totT=0,totM=0,rattr=0;
for(const c of R.parties){
  const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),T=c.fin.t;let p=0,pal=1,t0=0,mor=[],ok=true;const vu=new Set();
  const av=t=>{const d=Math.max(0,Math.min(T,t)-t0);tps[pal]=(tps[pal]||0)+d;if(d>0)vu.add(pal);t0=Math.max(t0,Math.min(T,t));};
  for(const e of ev){if(e[0]>T+1e-6)break;
    if(e[1]==='piece'){av(e[0]);p+=e[2];pal=M.palierDe(p);}
    else if(e[1]==='mort'){av(e[0]);mo[pal]=(mo[pal]||0)+1;mor.push(pal);}
    else if(e[1]==='seconde_chance'){av(e[0]);rattr++;pal=Math.max(1,pal-1);p=S[pal-1];}}
  av(T);
  for(const k of vu)(pa[k]=pa[k]||new Set()).add(c.debut);
  const maxP=Math.max(...vu);
  totT+=T;totM+=mor.length;
  console.log(c.debut,'duree',T.toFixed(1),'fin',c.fin.cause,'pieces fin',c.fin.pieces,'recomptees',p,p===c.fin.pieces?'OK':'ECART','chances',c.chances|0,'morts aux paliers',JSON.stringify(mor),'palier max',maxP,'mort finale au max',mor.length?mor[mor.length-1]===maxP:'-');
}
console.log('total',(totT/60).toFixed(2),'min',totM,'morts dont rattrapees',rattr);
function lnG(z){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let x=z,y=z,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(let j=0;j<6;j++)s+=c[j]/++y;return -t+Math.log(2.5066282746310005*s/x);}
function gP(a,x){if(x<=0)return 0;let s=0,t=1/a,n=0;while(n<2000){s+=t;n++;t*=x/(a+n);if(t<s*1e-14)break;}return s*Math.exp(-x+a*Math.log(x)-lnG(a));}
function q2(p,k){let lo=0,hi=1000;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(gP(k/2,m/2)<p)lo=m;else hi=m;}return (lo+hi)/2;}
for(const [a,b] of [[1,3],[4,6],[7,9],[10,12],[13,15],[16,20],[21,30]]){let s=0,d=0;const P=new Set();for(let k=a;k<=b;k++){s+=tps[k]||0;d+=mo[k]||0;if(pa[k])pa[k].forEach(x=>P.add(x));}
  const m=s/60;console.log(a+'-'+b,'min',m.toFixed(2),'morts',d,'parties',P.size,'morts/min',(d/m).toFixed(2),'('+((d?q2(.025,2*d)/2:0)/m).toFixed(2)+'-'+(q2(.975,2*d+2)/2/m).toFixed(2)+')',
    'sans la mort finale de chaque partie :',(d-0)+'');}
/* sans les morts finales (celles qui tombent forcement au palier le plus haut) : seules les morts rattrapees restent */
