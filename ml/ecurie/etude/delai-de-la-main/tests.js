#!/usr/bin/env node
/* ===== TESTS EXACTS DES PARTS DE SORTIES MORTELLES, SACHA CONTRE LE TEMOIN (29/11/2026) =====
   Lit sorties/sorties-de-route.json (fait par sorties-de-route.js). Test exact de Fisher a un cote (« Sacha meurt moins souvent d'une
   sortie »). Attention : les sorties d'une meme partie ne sont pas independantes ; ce test est donc optimiste, l'intervalle par tirage
   des parties de mesurer.js est la mesure prudente.
   usage : node tests.js  (ecrit sorties/tests.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const S=JSON.parse(fs.readFileSync(path.join(__dirname,'sorties','sorties-de-route.json'),'utf8'));
const lf=n=>{let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;};
const hyp=(a,b,c,d)=>Math.exp(lf(a+b)+lf(c+d)+lf(a+c)+lf(b+d)-lf(a)-lf(b)-lf(c)-lf(d)-lf(a+b+c+d));
/* a morts sur n1 (Sacha), c morts sur n2 (temoin) : P(Sacha a a morts ou moins) */
function fisher(a,n1,c,n2){const m=a+c;let p=0;for(let x=Math.max(0,m-n2);x<=a;x++)p+=hyp(x,n1-x,m-x,n2-m+x);return p;}
const FERMEES=['grotte','canyon','ville'];
const lots={'toutes les sorties':s=>true,'maps fermees (grotte, canyon, ville)':s=>FERMEES.includes(s.carte),'maps ouvertes':s=>!FERMEES.includes(s.carte),'sorties a plus de 0,35':s=>s.ang>.35};
const L=[];for(const [nom,f] of Object.entries(lots)){const a=S.sacha.filter(f),b=S.temoin.filter(f),ma=a.filter(s=>s.mort).length,mb=b.filter(s=>s.mort).length;
  L.push(nom+' : Sacha '+ma+'/'+a.length+', temoin '+mb+'/'+b.length+', p (un cote) = '+fisher(ma,a.length,mb,b.length).toFixed(4));}
fs.writeFileSync(path.join(__dirname,'sorties','tests.txt'),L.join('\n')+'\n');console.log(L.join('\n'));
