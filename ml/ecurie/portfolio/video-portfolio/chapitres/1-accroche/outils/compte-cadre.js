#!/usr/bin/env node
/* ===== LES VOITURES DANS LE CADRE (6/12/2026, session ch1 : verdict M1 film v1, « 5/6 voitures au moins, caisses de 25 px au moins ») =====
   Lit le camera.json du studio (la vraie caméra) ; à chaque image, combien de voitures vivantes sont dans l'image (marge de 20 px) et la taille
   de leur caisse (4 m, en px de 1080p) : la plus petite et la plus grande, puis le pire du plan. usage : node compte-cadre.js <camera.json> <de> <a> [pas=10] */
'use strict';
const k=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')),de=+process.argv[3],a=+process.argv[4],pas=+(process.argv[5]||10);
const V=k.voitures,C=k.cam,sub=(x,y)=>x.map((v,i)=>v-y[i]),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],len=x=>Math.sqrt(dot(x,x)),
  norm=x=>x.map(v=>v/len(x)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
let pire=99,pirePx=1e9;
for(let i=de;i<Math.min(a,C.length);i+=pas){const c=C[i],p=c.slice(0,3),f=norm(sub(c.slice(3,6),p)),r=norm(cross(f,c.slice(6,9))),u=cross(r,f),ech=540/Math.tan(c[9]*Math.PI/360);
  const T=[],hors=[];for(const v of V){const e=v.poses[i];if(!e||!e[6])continue;const q=sub(e.slice(0,3),p),z=dot(q,f),nom=v.rejeu.split('-g')[0];
    if(z<=1){hors.push(nom);continue;}const x=960+dot(q,r)/z*ech,y=540-dot(q,u)/z*ech;if(x>20&&x<1900&&y>20&&y<1060)T.push(4/z*ech);else hors.push(nom);}
  pire=Math.min(pire,T.length);if(T.length)pirePx=Math.min(pirePx,Math.min(...T));
  console.log(String(i).padStart(4),'course',k.quel[i].tc.toFixed(2),'cadre',T.length+'/'+V.length,T.length?Math.round(Math.min(...T))+'-'+Math.round(Math.max(...T))+' px':'',hors.length?'hors : '+hors.join(' '):'');}
console.log('pire',pire+'/'+V.length,'plus petite caisse',Math.round(pirePx)+' px');
