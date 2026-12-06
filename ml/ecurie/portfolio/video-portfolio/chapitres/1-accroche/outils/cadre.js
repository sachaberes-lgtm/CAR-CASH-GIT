#!/usr/bin/env node
/* ===== CE QUE LA CAMÉRA CADRE (6/12/2026, session ch1) =====
   Lit le camera.json du studio (tourner.js --camera-seule) et dit, image par image, combien de voitures montrées sont dans le cadre (16:9, champ
   vertical du plan, marge de 5 %) et à quelle distance : pour juger un plan AVANT de le tourner.
   usage : node cadre.js <camera.json> [pas=10] [bornes des plans, ex. 0,83,248,331,415] [noms, ex. T1,T2,T3,L] */
'use strict';
const fs=require('fs'),k=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),pas=+(process.argv[3]||10);
const bord=(process.argv[4]||'0,'+k.cam.length).split(',').map(Number),noms=(process.argv[5]||'').split(',');
const V=k.voitures.map(v=>v.poses),C=k.cam;
const sub=(a,b)=>a.map((v,i)=>v-b[i]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),norm=a=>a.map(v=>v/len(a)),
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
for(let i=0;i<C.length;i+=pas){const c=C[i],p=c.slice(0,3),f=norm(sub(c.slice(3,6),p)),r=norm(cross(f,[0,1,0])),u=cross(r,f),tv=Math.tan(c[9]*Math.PI/360),th=tv*16/9;
  let n=0,vis=0;const dd=[];for(let j=0;j<V.length;j++){const e=V[j][i];if(!e||!(e[6]&&e[7]))continue;vis++;const q=sub(e.slice(0,3),p),z=dot(q,f);
    if(z>0&&Math.abs(dot(q,r)/z)<th*0.95&&Math.abs(dot(q,u)/z)<tv*0.95){n++;dd.push(k.voitures[j].rejeu.split('-')[0]+'@'+len(q).toFixed(0));}}
  const b=bord.findIndex((x,j)=>i>=x&&i<bord[j+1]);
  console.log((noms[b]||('plan '+b)).padEnd(4),String(i).padStart(4),'cadre '+n+'/'+vis,'course '+k.quel[i].tc.toFixed(2),dd.join(' '));}
