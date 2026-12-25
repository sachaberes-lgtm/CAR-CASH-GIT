/* ===== 24 VOITURES, GENERATION APRES GENERATION (25/12/2026, animations ML de la video portfolio) =====
   La recette exacte de ml/reel/entrainer.js (20/10/2026) : cerveaux au hasard, note = distance en 40 s dans le vrai jeu, la meilleure moitie reste, l'autre moitie
   = des copies un peu changees de la meilleure. Seule difference : 24 voitures, et on garde TOUT (cerveaux, distances, parents), hors du depot.
   usage : node evolution-24.js --labo <dossier> [--gens 40] [--tmax 40] [--workers 2] [--graine 24] ; relancer = reprendre. */
'use strict';
const fs=require('fs'),path=require('path'),cp=require('child_process'),RACINE=path.resolve(__dirname,'../../../../../..'),C=require(path.join(RACINE,'ml/reel/cerveau'));
const arg=(n,d)=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:d;},POP=24,GENS=+arg('gens',40),TMAX=+arg('tmax',40),NW=+arg('workers',2),GRAINE=+arg('graine',24),DIR=path.resolve(arg('labo','.'),'evolution');
fs.mkdirSync(DIR,{recursive:true});const F=g=>path.join(DIR,'gen'+String(g).padStart(3,'0')+'.json');
function rng(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const mk=g=>{const R=rng(GRAINE*7919+13+g*104729);return {R,gauss(){let u=0,v=0;while(!u)u=R();while(!v)v=R();return Math.sqrt(-2*Math.log(u))*Math.cos(6.2832*v);}};};
const libres=[];let file=[],faits=0,res=null,fin=null;const donner=()=>{while(libres.length&&file.length){const w=libres.pop();w.t=file.shift();w.send(w.t);}};
for(let i=0;i<NW;i++){const w=cp.fork(path.join(RACINE,'ml/reel/worker.js'),{silent:true});w.stderr.on('data',()=>{});w.on('message',m=>{if(!m.pret){res[m.id]=m.r;faits++;}libres.push(w);donner();if(fin&&faits===POP){const f=fin;fin=null;f();}});w.on('exit',c=>{if(c){console.error('ouvrier mort',c);process.exit(1);}});}
const noter=(pop,g)=>new Promise(r=>{res=[];faits=0;fin=r;file=pop.map((w,id)=>({id,w,graine:1000*GRAINE+g,tmax:TMAX}));donner();});
(async()=>{
  let pop,parents;const {R}=mk(0);pop=Array.from({length:POP},()=>Array.from({length:C.SIZE},()=>(R()-.5)*1.2));parents=Array(POP).fill(-1);
  for(let g=0;g<GENS;g++){
    let J;if(fs.existsSync(F(g)))J=JSON.parse(fs.readFileSync(F(g),'utf8'));
    else{const t0=Date.now();await noter(pop,g);J={gen:g,graine:1000*GRAINE+g,tmax:TMAX,parents,pop:pop.map(w=>w.map(x=>+x.toFixed(6))),dist:res.map(r=>Math.round(r.dist||0)),mort:res.map(r=>!!r.mort),t:res.map(r=>+(r.t||0).toFixed(2)),vMax:res.map(r=>Math.round(r.vMax||0))};fs.writeFileSync(F(g),JSON.stringify(J));
      const d=J.dist.slice().sort((a,b)=>b-a);console.log('gen',g,'| meilleur',d[0],'| mediane',d[12],'| pire',d[23],'| encore en route',J.mort.filter(x=>!x).length+'/24 |',((Date.now()-t0)/1000).toFixed(0)+'s');}
    const ordre=J.dist.map((_,i)=>i).sort((a,b)=>J.dist[b]-J.dist[a]),garde=ordre.slice(0,POP/2),H=mk(g+1),nouv=garde.map(i=>J.pop[i]),par=garde.slice();
    while(nouv.length<POP){const p=garde[Math.floor(H.R()*garde.length)],e=J.pop[p].slice(),fort=H.R()<.25,sig=fort?.5:.18,proba=fort?.4:.2;for(let k=0;k<e.length;k++)if(H.R()<proba)e[k]+=H.gauss()*sig;nouv.push(e);par.push(p);}
    pop=nouv;parents=par;
  }
  process.exit(0);
})();
