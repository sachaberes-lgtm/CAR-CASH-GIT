#!/usr/bin/env node
/* ===== LA PLACE DU GROUPE À L'ÉCRAN (6/12/2026, session ch1 : verdict de l'essai v1, « le groupe doit occuper au moins un tiers de la
   largeur de l'image pendant tout le temps arrêté ») =====
   Lit le camera.json du studio ; à chaque image, projette les voitures montrées qui sont à moins de 35 m de la médiane (le « groupe » du
   studio) et donne la largeur qu'elles occupent à l'écran (du bord gauche de la plus à gauche au bord droit de la plus à droite, caisse de
   2 m comprise), en part de la largeur de l'image, et la taille à l'écran de la voiture la plus proche (en px de 1080p).
   usage : node largeur.js <camera.json> <de> <a> [pas=8] */
'use strict';
const k=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')),de=+process.argv[3],a=+process.argv[4],pas=+(process.argv[5]||8);
const V=k.voitures,C=k.cam,sub=(x,y)=>x.map((v,i)=>v-y[i]),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],len=x=>Math.sqrt(dot(x,x)),
  norm=x=>x.map(v=>v/len(x)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],med=v=>{const s=[...v].sort((p,q)=>p-q);return s[s.length>>1];};
let pire=1;
for(let i=de;i<Math.min(a,C.length);i+=pas){const c=C[i],p=c.slice(0,3),f=norm(sub(c.slice(3,6),p)),r=norm(cross(f,[0,1,0])),u=cross(r,f),ech=540/Math.tan(c[9]*Math.PI/360);
  const P=V.map(v=>v.poses[i]).filter(e=>e&&e[6]);const M=[0,1,2].map(j=>med(P.map(e=>e[j])));const G=P.filter(e=>len(sub(e.slice(0,3),M))<35);
  let x0=1e9,x1=-1e9,grand=0,n=0;for(const e of G){const q=sub(e.slice(0,3),p),z=dot(q,f);if(z<=1)continue;const x=960+dot(q,r)/z*ech,y=540-dot(q,u)/z*ech,R=2/z*ech;
    if(x<-R||x>1920+R||y<-R||y>1080+R)continue;n++;x0=Math.min(x0,x-R);x1=Math.max(x1,x+R);grand=Math.max(grand,4/z*ech);}
  const l=n?Math.min(1920,x1)-Math.max(0,x0):0;pire=Math.min(pire,l/1920);
  console.log(String(i).padStart(4),'course',k.quel[i].tc.toFixed(2),'groupe',n+'/'+G.length,'largeur',(100*l/1920).toFixed(0)+'%','plus proche',grand.toFixed(0)+'px');}
console.log('pire largeur',(100*pire).toFixed(0)+'%');
