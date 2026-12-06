#!/usr/bin/env node
/* ===== CADRAGE DE L HORS BANC (6/12/2026, session ch1) : sur le camera.json d'un film déjà tourné, place à l'écran (x, y, taille en px de 1080p)
   des voitures pour une poursuite de m2 (recul, hauteur, vise, fov, côté), et la voiture la plus proche de la caméra. usage : node camera-l.js <camera.json> */
const k=require(process.argv[2]),n=1;
const sub=(x,y)=>x.map((v,i)=>v-y[i]),add=(x,y)=>x.map((v,i)=>v+y[i]),mul=(x,s)=>x.map(v=>v*s),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],len=x=>Math.sqrt(dot(x,x)),norm=x=>x.map(v=>v/len(x)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
const V=k.voitures;
for(const [rec,h,vise,fov,cote] of [[-10,3.5,-22,52,4],[-10,3.5,-22,52,-4],[-9,3,-20,52,3],[-9,3,-20,52,-3],[-10,4.5,-22,50,5],[-10,4.5,-22,50,-5]]){let md=1e9,qui='';const out=[];
for(let i=371;i<454;i++){const p=V[n].poses[i].slice(0,3),pa=V[n].poses[i-6].slice(0,3),pb=V[n].poses[Math.min(453,i+6)].slice(0,3);const av=norm(sub(pb,pa));
 let up=[0,1,0];up=norm(sub(up,mul(av,dot(up,av))));const dr=norm(cross(av,up));const P=add(add(add(p,mul(av,-rec)),mul(up,h)),mul(dr,cote)),vis=add(add(p,mul(av,vise)),mul(up,0.6));
 const f=norm(sub(vis,P)),r=norm(cross(f,up)),u=cross(r,f),ech=540/Math.tan(fov*Math.PI/360);
 const vus=[];for(let m=0;m<8;m++){const e=V[m].poses[i];if(!e||!e[6])continue;const q=sub(e.slice(0,3),P),d=len(q);if(m!==n&&d<md){md=d;qui='m'+(m+1)+'@'+i;}const z=dot(q,f);if(z<1)continue;const x=960+dot(q,r)/z*ech,y=540-dot(q,u)/z*ech;if(x>-100&&x<2020&&y>-100&&y<1180)vus.push('m'+(m+1)+'('+x.toFixed(0)+','+y.toFixed(0)+','+(4/z*ech).toFixed(0)+')');}
 if((i-371)%12===0||i===452)out.push(i+' '+vus.join(' '));}
console.log('== cote',cote,'recul',rec,'haut',h,'vise',vise,'fov',fov,'plus proche autre',md.toFixed(1),qui);console.log(out.join('\n'));}
