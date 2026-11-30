#!/usr/bin/env node
/* ===== LA MECANIQUE : QUEL RAYON, QUELLE PLACE, COMBIEN DE TEMPS (29/11/2026, etude « murs des maps fermees ») =====
   Aucune course. Des formules lues dans le code du jeu (code/gameplay/camera.js : rayon tenu volant a fond r = 40 + 0,3 v ; vPalier ;
   code/maps/canyon-route.js:140 : le plus petit rayon dessine au canyon = 1,08 x rayonPalier), et la demi-largeur de route 28 m (enregistree
   dans chaque partie, routes[r].rh). Pour une erreur de cap theta (la caisse ne pointe pas dans l'axe de la route), la place laterale que coute
   la correction = ce que la caisse derive pendant le temps de reaction tau (v x theta x tau) + ce qu'elle derive pendant qu'elle tourne pour
   annuler theta avec la part de volant que le virage ne prend pas (1 - b) : theta^2 x r / (2 (1 - b)). A comparer aux 28 m de la demi-route
   (depuis l'axe ; depuis une ligne a 18 m du centre, il n'en reste que 10).
   usage : node mecanique.js */
'use strict';
const C=require('./commun');const DEMI=28;
console.log('palier | croisiere km/h | rayon tenu a la croisiere (m) | idem a 1,2 x | plus petit virage dessine au canyon (m) | vitesse max pour le tenir (km/h, x croisiere)');
for(const n of [5,10,15,20,25,30]){const v=C.vCroisiere(n),rD=1.08*C.rayonMin(C.vDessin(n)),vmax=(rD-40)/.3;
  console.log(String(n).padStart(6)+' | '+String(Math.round(v*3.6)).padStart(5)+' | '+Math.round(C.rayonMin(v))+' | '+Math.round(C.rayonMin(1.2*v))+' | '+Math.round(rD)+' | '+Math.round(vmax*3.6)+' ('+(vmax/v).toFixed(2)+')');}
console.log('\nplace laterale (m) consommee pour annuler une erreur de cap, a 1,2 x la croisiere, dans un virage qui prend la moitie du volant (b = 0,5)');
console.log('palier | theta | main sans delai (tau 0) | main humaine (tau 0,25 s) | sort de la route depuis l\'axe ? (28 m) sans / avec delai');
for(const n of [5,10,20,30])for(const th of [.1,.2,.3,.5]){const v=1.2*C.vCroisiere(n),r=C.rayonMin(v),b=.5;const d0=th*th*r/(2*(1-b)),d1=d0+v*th*.25;
  console.log(String(n).padStart(6)+' | '+th.toFixed(1)+' | '+d0.toFixed(1)+' | '+d1.toFixed(1)+' | '+(d0>DEMI?'OUI':'non')+' / '+(d1>DEMI?'OUI':'non'));}
console.log('\nerreur de cap la plus grande qu\'on rattrape avant le bord, depuis l\'axe (28 m) et depuis une ligne a 18 m du centre (10 m), b = 0,5, a 1,2 x croisiere');
for(const n of [5,10,20,30])for(const tau of [0,.25]){const v=1.2*C.vCroisiere(n),r=C.rayonMin(v);
  const maxTh=place=>{let lo=0,hi=1.5;for(let k=0;k<50;k++){const m=(lo+hi)/2,d=m*m*r/(2*.5)+v*m*tau;if(d>place)hi=m;else lo=m;}return lo;};
  console.log('  palier '+n+', tau '+tau+' s : depuis l\'axe '+maxTh(DEMI).toFixed(2)+' rad, depuis 18 m '+maxTh(10).toFixed(2)+' rad');}
