#!/usr/bin/env node
/* ===== LA LIGNE VISEE PRES DU BORD PRECEDE-T-ELLE LES SORTIES ? (29/11/2026, etude « murs des maps fermees ») =====
   Lit les sondes. Au sol, sur grotte, canyon, ville : la part des decisions dont la ligne visee est a 15 m ou plus de l'axe (le bord est a 28 m,
   la ligne ne depasse pas 18 m), et la part de celles qui precedent une sortie par le bord de moins de 1 s. Si la ligne excentree n'y est pas
   plus frequente qu'ailleurs, elle n'explique rien. Meme chose pour |cap| > 0,3 rad. usage : node ligne-excentree.js */
'use strict';
const fs=require('fs'),path=require('path');const C=require('./commun');const DS=path.join(__dirname,'sorties','sondes');
const T={};
for(const f of fs.readdirSync(DS).filter(f=>/\.json\.gz$/.test(f))){const S=C.lire(path.join(DS,f)),D=S.decisions;
  const sorties=[];for(let i=1;i<D.length;i++)if(!D[i-1].vol&&D[i].vol)sorties.push(D[i].t);
  for(const x of D){if(x.vol||!C.CIBLES[x.carte]||!x.ordre||typeof x.ordre.ligne!=='number')continue;
    const avant=sorties.some(t=>t>x.t&&t-x.t<=1);const k=S.pilote+' '+x.carte,o=T[k]=T[k]||{n:0,ex:0,cap:0,nA:0,exA:0,capA:0};
    o.n++;if(Math.abs(x.ordre.ligne)>=15)o.ex++;if(Math.abs(x.cap||0)>.3)o.cap++;
    if(avant){o.nA++;if(Math.abs(x.ordre.ligne)>=15)o.exA++;if(Math.abs(x.cap||0)>.3)o.capA++;}}}
for(const [k,o] of Object.entries(T).sort())console.log(k.padEnd(16)+' decisions au sol '+o.n+' : ligne >= 15 m '+(100*o.ex/o.n).toFixed(1)+' %, |cap|>0,3 '+(100*o.cap/o.n).toFixed(1)+
  ' % | dans la seconde avant une sortie ('+o.nA+') : ligne >= 15 m '+(100*o.exA/Math.max(1,o.nA)).toFixed(1)+' %, |cap|>0,3 '+(100*o.capA/Math.max(1,o.nA)).toFixed(1)+' %');
