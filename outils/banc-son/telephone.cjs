/* LE SON AU TÉLÉPHONE (24/12/2026) : chaque son de la banque, mesuré tel qu'un haut-parleur d'iPhone le rend (rien sous ~200 Hz, creux sous 400) contre le casque.
   node outils/banc-son/telephone.cjs [filtre] : LUFS (fenêtre 200 ms, niveau de la fiche compris) au casque, au téléphone, la perte, la part d'aigu (> 4 kHz), la durée.
   Une perte de plus de 7 dB = un son qu'on n'entend presque pas sans casque. */
'use strict';const fs=require('fs'),path=require('path');
eval(fs.readFileSync(path.join(__dirname,'../../VERSION PRINCIPALE/atelier-son/recettes.js'),'utf8'));
const D=globalThis.CCSON_DEFS,O=globalThis.CCSON_OUTILS,L=globalThis.CCSON_sonie,f=process.argv[2]?new RegExp(process.argv[2]):null,sr=32000;
const copie=b=>({L:b.L.slice(0,b.n),R:b.R?b.R.slice(0,b.n):null,n:b.n,sr:b.sr,dur:b.dur}),lignes=[];
let RET=new Set();try{const m=/RETIRES=new Set\(\[([\s\S]*?)\]\)/.exec(fs.readFileSync(path.join(__dirname,'../../VERSION PRINCIPALE/atelier-son/cuire.js'),'utf8'));RET=new Set(m[1].replace(/\/\*[\s\S]*?\*\//g,'').match(/'[^']+'/g).map(x=>x.slice(1,-1)));}catch(e){}
for(const id in D){if(RET.has(id)||(f&&!f.test(id)))continue;const d=D[id];for(let v=0;v<d.v;v++){const b=globalThis.CCSON_cuireBrut(id,v,sr,false,(d.bases||[0])[0]);
  const t=copie(b);O.filtre(t,'hp',210,.7071);O.filtre(t,'hp',210,.7071);const a=copie(b);O.filtre(a,'hp',4000,.7071);
  const l0=L(b)+d.db-10,l1=L(t)+d.db-10,l2=L(a)+d.db-10;lignes.push([id+(d.v>1?'#'+v:''),d.bus,l0,l1,l0-l1,l2-l0,b.n/sr]);}}
if(process.argv[3]==='tri')lignes.sort((x,y)=>y[4]-x[4]);
for(const x of lignes)console.log(x[0].padEnd(24),x[1].padEnd(4),'casque',x[2].toFixed(1),' téléphone',x[3].toFixed(1),' perte',x[4].toFixed(1).padStart(5),' aigu',x[5].toFixed(1).padStart(6),' ',x[6].toFixed(2)+' s',x[4]>7?'  << SOURD AU TÉLÉPHONE':'');
