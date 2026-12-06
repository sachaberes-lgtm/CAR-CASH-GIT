/* ===== LA MEUTE D'OCTOBRE, SANS ÉCRAN : la référence de la galère 1 (6/12/2026, session ch5) =====
   Le champion du run de 300 générations (commit 5799d5bb1, gen 290) dans les 24 voitures, une manche par graine, dans LA copie du jeu de
   son commit (train.html de 5799d5bb1 : celle d'après a changé la gravité et la route). Même scénario que check-course.js (venu après).
   usage : node meute.cjs <dossier train extrait de 5799d5bb1> morts 1,2,3…      → les morts de chaque graine (qui, quand, de quoi, où)
           node meute.cjs <dossier> trace <graine> <secondes> <sortie.json>   → l'état des 24 voitures à chaque image (contrôle du tournage)
   Le dossier : git archive 5799d5bb1 ml/train, plus ../sim/node_modules/three (le three.min.js de vendor/, celui du navigateur). */
'use strict';
const fs=require('fs'),path=require('path');
const [dir,mode,arg,secs,sortie]=process.argv.slice(2);
const {loadGame}=require(path.resolve(dir,'sim-env.js'));
const champ=JSON.parse(fs.readFileSync(path.join(dir,'results','champion.json'),'utf8'));
const g=loadGame('?train=1&sim=1');
g.get('globalThis.__W='+JSON.stringify(champ.w)+';');
g.get(fs.readFileSync(path.join(__dirname,'commun.js'),'utf8')); /* la mise en place, la même que dans le navigateur */
const DT=1/60,SOL=process.env.AIR?0:1; /* AIR=1 : la manche aérienne (celle de check-course.js) */
if(mode==='morts'){
  for(const seed of String(arg).split(',').map(Number)){
    g.get('__poser('+seed+','+SOL+')');
    const r=JSON.parse(g.get(`(function(){const T=__TRAIN;while(T.bots.some(b=>b.alive)&&T.genTime+${DT}<T.matchDuration)T.tick(${DT});
      return JSON.stringify({duree:T.matchDuration,morts:T.__morts,vivants:T.bots.filter(b=>b.alive).length,airManche:!!T.airManche});})()`));
    const air=r.morts.filter(m=>m.why==='airtime');
    console.log(JSON.stringify({seed,sol:SOL,duree:+r.duree.toFixed(1),airManche:r.airManche,vivants:r.vivants,morts:r.morts.length,airtime:air.length,
      premieres:r.morts.slice(0,8).map(m=>m.why+'@'+m.t.toFixed(1)+'s')}));
  }
}else if(mode==='trace'){
  g.get('__poser('+(+arg)+','+SOL+')');const n=Math.round(+secs*60);
  const etats=JSON.parse(g.get(`(function(){const T=__TRAIN,E=[__etat()];for(let k=0;k<${n};k++){T.tick(${DT});E.push(__etat());}return JSON.stringify(E);})()`));
  const morts=JSON.parse(g.get('JSON.stringify(__TRAIN.__morts)'));
  fs.writeFileSync(sortie,JSON.stringify({seed:+arg,images:n,sol:SOL,champion:{gen:champ.gen,record:champ.record},morts,etats}));
  console.log('trace écrite :',n,'images,',morts.length,'morts');
}
process.exit(0);
