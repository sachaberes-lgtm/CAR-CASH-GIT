/* coupes-pile.cjs (6/12, studio, demande de la chef) : les coupes de camera posees pile sur une image (a moins de 1/1000 s), plan par plan.
   node coupes-pile.cjs <plan.json> [...] ; juste = false : l'image de la coupe va au plan d'avant (secousse d'une image). */
'use strict';
const fs=require('fs'),path=require('path');
const STUDIO=process.env.STUDIO||path.resolve(__dirname,'..');
const C=require(path.join(STUDIO,'cameras.js'));
for(const f of process.argv.slice(2)){let P;try{P=JSON.parse(fs.readFileSync(f,'utf8'));}catch(e){console.log('ILLISIBLE '+f+' : '+e.message);continue;}
  if(!Array.isArray(P.plans))continue;const R=C.coupesPile(P);
  console.log((R.length?(R.some(x=>!x.juste)?'SECOUSSE ':'pile     '):'ok       ')+f+(R.length?'  '+R.map(x=>x.coupe+'s=image '+x.image+' -> plan '+x.recoit+(x.juste?'':' (attendu '+x.attendu+')')).join(', '):''));}
