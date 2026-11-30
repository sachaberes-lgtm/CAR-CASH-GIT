#!/usr/bin/env node
/* ===== MONTER PAR MARCHES (+3 paliers a chaque portail) : CE QUE CELA COUTERAIT (28/11/2026, etude « niveaux-par-palier ») — un calcul, aucune course =====
   Au premier portail, c0025 est au palier 4 ou 5 (lu dans les 20 premieres epreuves). Par marches de +3, il faut traverser une route entiere a
   chaque palier intermediaire avant d'arriver a N. La duree visee d'une route vient du code (code/gameplay/route-sans-haut.js:165) :
   45 s au palier 1, puis 45 - 25 x min(1, (palier-1)/25) s. La chance de survivre a ces routes = exp(- somme des durees / vie moyenne).
   Deux vies moyennes : 78 s (la meilleure mesuree ici, palier 7 impose) et 32 s (le naturel apres le palier 10). Une route reelle dure souvent
   plus que la duree visee (il faut aussi monter en vitesse) : le calcul est optimiste.
   usage : node ml/ecurie/etude/niveaux-par-palier/marches.js */
'use strict';
const duree=p=>45-25*Math.min(1,(p-1)/25),DEPART=4;
const r=[];
for(const N of [7,9,11,13,16,19,22,26,30]){
  const inter=[];for(let p=DEPART+3;p<N;p+=3)inter.push(p);
  const D=inter.reduce((s,p)=>s+duree(p),0);
  r.push({palier:N,routesIntermediaires:inter.length,paliers:inter,secondes:Math.round(D),survie_vie78s:+Math.exp(-D/78).toFixed(3),survie_vie32s:+Math.exp(-D/32).toFixed(4),
    coursesPourUneEpreuve_vie78s:+(1/Math.exp(-D/78)).toFixed(1),coursesPourUneEpreuve_vie32s:Math.round(1/Math.exp(-D/32))});
}
console.log(r.map(x=>JSON.stringify(x)).join('\n'));
