#!/usr/bin/env node
/* ===== CE QUE LE TEMOIN DU GRAND SAUT SAIT VOIR (28/11/2026, etude « niveaux-par-palier ») — ecrit et lance AVANT les courses du temoin =====
   Tirage : n1 vies exponentielles de moyenne m (le naturel), n2 vies de moyenne k x m (l'impose), coupees a 300 s ; chaque bras est estime par
   temps total / nombre de morts ; le temoin PASSE si le rapport impose / naturel est entre 0,4 et 2,5.
   Rend, pour chaque vrai rapport k, la part des tirages qui passent ; et l'intervalle a 95 % typique du rapport.
   usage : node ml/ecurie/etude/niveaux-par-palier/puissance.js */
'use strict';
function ex(){return -Math.log(1-Math.random());}
const CAP=300,TIR=100000,BAS=.4,HAUT=2.5;
function bras(n,m){let s=0,d=0;for(let j=0;j<n;j++){const x=ex()*m;if(x<CAP){s+=x;d++;}else s+=CAP;}return d?s/d:Infinity;}
for(const m of [40,70])for(const [n1,n2] of [[8,9],[10,11],[6,8]]){
  const l=[];
  for(const k of [1,.5,2,1/3,3,.25,4]){let ok=0;const r=[];
    for(let i=0;i<TIR;i++){const x=bras(n2,k*m)/bras(n1,m);r.push(x);if(x>=BAS&&x<=HAUT)ok++;}
    r.sort((a,b)=>a-b);
    l.push('k='+k.toFixed(2)+' : passe '+(ok/TIR*100).toFixed(0)+' % (rapport lu, 2,5e-97,5e centiles : '+r[Math.floor(TIR*.025)].toFixed(2)+' - '+r[Math.floor(TIR*.975)].toFixed(2)+')');}
  console.log('vie naturelle '+m+' s ; naturel '+n1+' courses ; impose '+n2+' courses\n  '+l.join('\n  '));
}
