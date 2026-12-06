#!/usr/bin/env node
/* ===== CADRAGE HORS BANC (6/12/2026, session ch1, planche de l'essai v2 a) : sur le camera.json d'un film déjà tourné, recalcule la place à
   l'écran (x, y, taille en px de 1080p) de la voiture suivie pour d'autres réglages de poursuite (visee-t3 : m6 en T3 ; camera-l : m2 en L, devant
   ou derrière, avec la voiture la plus proche de la caméra). usage : node <outil> <camera.json> */
const k=require(process.argv[2]),n=5;
const sub=(x,y)=>x.map((v,i)=>v-y[i]),add=(x,y)=>x.map((v,i)=>v+y[i]),mul=(x,s)=>x.map(v=>v*s),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],len=x=>Math.sqrt(dot(x,x)),norm=x=>x.map(v=>v/len(x)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
for(const [vise,fov] of [[3,45],[5,45],[2,40],[4,40]]){const out=[];
for(let i=288;i<371;i+=6){const c=k.cam[i],P=c.slice(0,3),e=k.voitures[n].poses[i],p=e.slice(0,3);
 /* av from old aim : vis_old = p + av*16 + up*0.8 (up ≈ vertical) */
 const av=norm(sub(sub(c.slice(3,6),p),[0,0.8,0]));const vis=add(add(p,mul(av,vise)),[0,0.8,0]);
 const f=norm(sub(vis,P)),r=norm(cross(f,[0,1,0])),u=cross(r,f),ech=540/Math.tan(fov*Math.PI/360);
 const q=sub(p,P),z=dot(q,f);out.push(i+':'+(960+dot(q,r)/z*ech).toFixed(0)+','+(540-dot(q,u)/z*ech).toFixed(0)+' '+(4/z*ech).toFixed(0)+'px');}
console.log('vise',vise,'fov',fov,out.join(' | '));}
