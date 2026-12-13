#!/usr/bin/env node
/* ===== LES MORTS DE PRES (28/11/2026, etude « experts-palier-30 ») : pour chaque course valide, la vitesse a l entree dans la route, sa montee
   (toutes les 2 s), et les trois dernieres secondes (mode, vitesse en m/s, ecart a l axe en m ; d = au sol, f = en vol, b = explosion).
   usage : node ml/ecurie/etude/experts-palier-30/morts.js [bras, ex. impose-30] */
"use strict";
const fs=require("fs"),path=require("path"),S=path.join(__dirname,"sorties"),B=process.argv[2]||null;
for(const f of fs.readdirSync(S).filter(x=>/^epreuve-impose-.*\.json$/.test(x)).sort()){
  const j=JSON.parse(fs.readFileSync(path.join(S,f),"utf8"));if(!j.entree||(B&&j.bras!==B))continue;const E=j.entree;
  const ap=j.journal.filter(e=>e.t>=E.t).slice(0,8).map(e=>(e.t-E.t).toFixed(1)+":"+e.mode[0]+Math.round(e.v));
  const am=(j.avantMort||[]).map(e=>e.mode[0]+Math.round(e.v)+"/"+e.lat).join(" ");
  const vAvantMort=(j.avantMort||[]).length?j.avantMort[j.avantMort.length-1]:null;
  console.log([j.bras,j.graine,E.carte,"tenu "+j.tenu_s,j.resultat.causesMorts[0],"tardif "+j.imposition.tardif,"v entree "+E.v,"| montee : "+ap.join(" "),"| avant la mort : "+am].join(" ; "));}
