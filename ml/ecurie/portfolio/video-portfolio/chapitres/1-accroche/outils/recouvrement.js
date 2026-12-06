#!/usr/bin/env node
/* ===== LES CAISSES QUI SE RECOUVRENT À L'ÉCRAN (6/12/2026, session ch1 : verdict du chef sur l'essai meute v1, « six voitures qui se
   traversent, ça se lit comme un bug ») =====
   Lit le camera.json du studio et projette chaque voiture montrée (rayon de caisse ~2,4 m) ; deux disques qui se couvrent à plus de 30 % du
   plus petit, ET à moins de 8 m l'une de l'autre dans le monde (sinon l'une passe simplement devant l'autre) = deux caisses
   qui se lisent comme traversées. Signale, plan par plan, les paires qui se recouvrent plus de N images d'affilée.
   usage : node recouvrement.js <camera.json> [bornes des plans, ex. 0,83,248] [noms] [N=12] [distance 3D max=8] */
'use strict';
const fs=require('fs'),k=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const bord=(process.argv[3]||'0,'+k.cam.length).split(',').map(Number),noms=(process.argv[4]||'').split(','),N=+(process.argv[5]||12);
const COLLE=+(process.argv[6]||8);const V=k.voitures.map(v=>v.poses),C=k.cam,RAYON=2.4,H=1080;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),norm=a=>a.map(v=>v/len(a)),
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const nom=j=>k.voitures[j].rejeu.split('-')[0];
let echec=0;
for(let b=0;b<bord.length-1;b++){const suite={},pire={};
  for(let i=bord[b];i<Math.min(bord[b+1],C.length);i++){const c=C[i],p=c.slice(0,3),f=norm(sub(c.slice(3,6),p)),r=norm(cross(f,[0,1,0])),u=cross(r,f),
    tv=Math.tan(c[9]*Math.PI/360),ech=(H/2)/tv,pts=[];
    for(let j=0;j<V.length;j++){const e=V[j][i];if(!e||!(e[6]&&e[7]))continue;const q=sub(e.slice(0,3),p),z=dot(q,f);if(z<=1)continue;
      const x=dot(q,r)/z*ech,y=dot(q,u)/z*ech;if(Math.abs(x)>960*1.05||Math.abs(y)>540*1.05)continue;pts.push({j,x,y,R:RAYON/z*ech,z,w:e.slice(0,3)});}
    const vu=new Set();
    for(let a=0;a<pts.length;a++)for(let c2=a+1;c2<pts.length;c2++){const A=pts[a],B=pts[c2],d=Math.hypot(A.x-B.x,A.y-B.y),rp=Math.min(A.R,B.R);
      const couv=Math.max(0,Math.min(1,(A.R+B.R-d)/(2*rp)));if(couv<0.3)continue;const d3=len(sub(A.w,B.w));if(d3>COLLE)continue;
      const cle=nom(A.j)+'/'+nom(B.j);vu.add(cle);suite[cle]=(suite[cle]||0)+1;
      if(!pire[cle]||suite[cle]>pire[cle].n)pire[cle]={n:suite[cle],fin:i,couv:couv.toFixed(2)};}
    for(const c2 in suite)if(!vu.has(c2))suite[c2]=0;}
  const mauvais=Object.entries(pire).filter(([,v])=>v.n>N);if(mauvais.length)echec++;
  console.log((noms[b]||'plan '+b).padEnd(4),bord[b]+'-'+bord[b+1],mauvais.length?'ECHEC':'ok',
    Object.entries(pire).sort((a,c)=>c[1].n-a[1].n).slice(0,6).map(([c,v])=>c+' '+v.n+'im (fin '+v.fin+', '+v.couv+')').join(' · '));}
process.exitCode=echec?1:0;
