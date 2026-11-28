#!/usr/bin/env node
/* ===== LA PUISSANCE DU TEMOIN, REFAITE PAR LE RELECTEUR (28/11/2026) =====
   Vies exponentielles, 8 courses imposees et 12 naturelles (les effectifs reels), toutes mortes (aucune censure, comme lu).
   Pour un rapport vrai R : part des tirages ou la regle 0,4-2,5 passe ; et la probabilite, si R = 1, de lire un rapport >= 1,95 (lu). */
'use strict';
let g=20261128;const al=()=>{g^=g<<13;g>>>=0;g^=g>>>17;g^=g<<5;g>>>=0;return (g+.5)/4294967297;};
const ex=m=>-m*Math.log(al());
const moy=(n,m)=>{let s=0;for(let i=0;i<n;i++)s+=ex(m);return s/n;};
const NT=200000;
for(const R of [1,1/2,2,1/3,3,4]){let ok=0;for(let k=0;k<NT;k++){const r=moy(8,R)/moy(12,1);if(r>=.4&&r<=2.5)ok++;}console.log('rapport vrai '+R.toFixed(2)+' : la regle passe '+(100*ok/NT).toFixed(1)+' %');}
let ge=0;for(let k=0;k<NT;k++){if(moy(8,1)/moy(12,1)>=1.953)ge++;}console.log('si R = 1 : P(rapport lu >= 1,95) = '+(100*ge/NT).toFixed(1)+' % (un cote)');
/* intervalle exact du rapport des moyennes : R_lu / F(16,24) ; quantiles de F par simulation */
const F=[];for(let k=0;k<NT;k++)F.push(moy(8,1)/moy(12,1));F.sort((a,b)=>a-b);
console.log('intervalle exact 95 % du rapport vrai (loi F 16,24) : '+(1.953/F[Math.floor(.975*NT)]).toFixed(2)+' a '+(1.953/F[Math.floor(.025*NT)]).toFixed(2));
/* le petit saut : 6 courses imposees, toutes mortes ; passe si la vie moyenne est entre 26 et 162 s ; reference 65 s (tenue pour exacte) */
for(const R of [1,1/2,2,1/3,3]){let ok=0;for(let k=0;k<NT;k++){const m=moy(6,65*R);if(m>=26&&m<=162)ok++;}console.log('petit saut, rapport vrai '+R.toFixed(2)+' : passe '+(100*ok/NT).toFixed(1)+' %');}
