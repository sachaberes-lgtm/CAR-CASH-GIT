#!/usr/bin/env node
/* ===== LE DRONE DE M1 HORS BANC (6/12/2026, session ch1) : sur le camera.json d'un film déjà tourné, compte les voitures dans le cadre et
   leur taille (px de 1080p) pour des réglages de drone (cible = index de voiture, « groupe » = médiane, « moy » = barycentre).
   usage : node drone-m1.js <camera.json> '[{"cible":1,"hauteur":[..],"recul":[..],"vise":[..],"fov":[..]}]' */
const k=require(process.argv[2]);const V=k.voitures,N=k.cam.length;
const sub=(x,y)=>x.map((v,i)=>v-y[i]),add=(x,y)=>x.map((v,i)=>v+y[i]),mul=(x,s)=>x.map(v=>v*s),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],len=x=>Math.sqrt(dot(x,x)),norm=x=>mul(x,1/(len(x)||1)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
const med=v=>{const s=[...v].sort((a,b)=>a-b);return s[s.length>>1];};
const lerp=(a,u)=>{if(!Array.isArray(a))return a;const n=a.length-1,x=Math.min(n-1e-9,u*n),i=Math.floor(x),t=x-i;return a[i]+(a[i+1]-a[i])*t;};
const cibleP=(c,i)=>c==='groupe'?[0,1,2].map(j=>med(V.map(v=>v.poses[i][j]))):(c==='moy'?[0,1,2].map(j=>V.reduce((s,v)=>s+v.poses[i][j],0)/V.length):V[c].poses[i].slice(0,3));
const essais=JSON.parse(process.argv[3]);
for(const E of essais){const out=[];let tot=0,n=0;
 for(let i=40;i<206;i+=15){const u=(i-40)/166;const p=cibleP(E.cible,i),pa=cibleP(E.cible,Math.max(0,i-12)),pb=cibleP(E.cible,Math.min(N-1,i+12));let av=norm(sub(pb,pa));av=norm([av[0],0,av[2]]);const up=[0,1,0],dr=norm(cross(av,up));
  const P=add(add(add(p,mul(av,-lerp(E.recul,u))),mul(up,lerp(E.hauteur,u))),mul(dr,E.cote||0)),vis=add(p,mul(av,lerp(E.vise,u)));
  const f=norm(sub(vis,P)),r=norm(cross(f,[0,1,0])),uu=cross(r,f),fov=lerp(E.fov,u),ech=540/Math.tan(fov*Math.PI/360);
  let vus=0,tailles=[];for(const v of V){const q=sub(v.poses[i].slice(0,3),P),z=dot(q,f);if(z<1)continue;const x=960+dot(q,r)/z*ech,y=540-dot(q,uu)/z*ech;if(x>0&&x<1920&&y>0&&y<1080){vus++;tailles.push(Math.round(4/z*ech));}}
  tot+=vus;n++;out.push(i+':'+vus+'/6 '+(tailles.length?Math.min(...tailles)+'-'+Math.max(...tailles)+'px':''));}
 console.log(JSON.stringify(E).slice(0,140),'\n  moyenne',(tot/n).toFixed(1),'|',out.join(' | '));}
