#!/usr/bin/env node
/* ===== ml/usine/empreinte-maths.js : DEUX MACHINES CALCULENT-ELLES PAREIL ? (12/12/2026, la session du Mac) =====
   Le controle de la passation BOTS-ECHELLE-MAC a montre que le Mac (M4, arm64) et le Xeon (x64) ne rejouent pas la meme course au bit
   pres avec le meme jeu, le meme pilote, le meme Node : `virtuose`, graine 6007215, finit au palier 30 sur le Mac et 19 sur le Xeon,
   alors que le Mac se rejoue lui-meme a l'identique (meme `empreinte` de course, seul ou a quatre courses a la fois).
   Cet outil ne joue rien : il passe 200 000 nombres dans chaque fonction de Math et rend une empreinte par fonction. Deux machines qui
   affichent les memes lignes calculent ces fonctions au bit pres ; une ligne qui differe designe la fonction qui fait diverger les courses.

     node ml/usine/empreinte-maths.js            affiche Node, le processeur et une empreinte par fonction
     node ml/usine/empreinte-maths.js --json     la meme chose sur une ligne, a coller dans le Journal

   Les nombres d'essai viennent d'un tirage entier (xorshift 32 bits) : ils sont les memes partout. */
'use strict';
const crypto=require('crypto'),os=require('os');
let s=123456789;
const alea=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return (s>>>0)/4294967296;};
/* des puissances de dix exactes, sans passer par Math.pow : les nombres d'essai ne dependent d'aucune fonction mesuree */
const DIX=[1e-3,1e-2,1e-1,1,1e1,1e2,1e3,1e4];
const X=[];for(let i=0;i<200000;i++){const a=alea(),e=Math.floor(alea()*8);X.push((a-.5)*DIX[e]);}
const b=Buffer.alloc(8);
function empreinte(f){const h=crypto.createHash('sha1');for(let i=0;i<X.length-1;i++){b.writeDoubleLE(f(X[i],X[i+1]));h.update(b);}return h.digest('hex').slice(0,12);}
const UNE=['sin','cos','tan','exp','log','atan','sinh','cosh','tanh','cbrt','expm1','log1p','log2','log10','sqrt'];
const R={};
for(const k of UNE)R[k]=empreinte(x=>Math[k](k.startsWith('log')||k==='sqrt'?Math.abs(x):x));
R.asin=empreinte(x=>Math.asin(x%1));
R.acos=empreinte(x=>Math.acos(x%1));
R.pow=empreinte((x,y)=>Math.pow(Math.abs(x),y%8));
R.atan2=empreinte((x,y)=>Math.atan2(x,y));
R.hypot=empreinte((x,y)=>Math.hypot(x,y));
/* les quatre operations et la division : IEEE les fixe, elles doivent etre les memes partout (temoin) */
R.temoin=empreinte((x,y)=>(x*y+x/y-y)*x);
const machine={node:process.version,v8:process.versions.v8,arch:process.arch,plateforme:process.platform,processeur:(os.cpus()[0]||{}).model||'?'};
if(process.argv.includes('--json'))console.log(JSON.stringify({machine,maths:R}));
else{
  console.log('Node '+machine.node+' (V8 '+machine.v8+') · '+machine.plateforme+' '+machine.arch+' · '+machine.processeur);
  for(const k of Object.keys(R))console.log('  '+k.padEnd(7)+R[k]);
}
