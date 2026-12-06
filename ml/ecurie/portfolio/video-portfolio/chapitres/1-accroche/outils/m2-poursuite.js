#!/usr/bin/env node
/* ===== M2 HORS BANC (6/12/2026, session ch1 : film M2 v1, « la caméra dans la fumée de la nitro, le dépassement ne se lit pas ») =====
   Poursuite du meneur rejouée sur les poses du film (camera.json) : pos = p − av·recul + haut·hauteur + dr·côté, visée p + av·vise + haut·0,8
   (av = sens de marche 3D, comme cameras.js sans « plat ») ; pour chaque réglage : taille du meneur, images où main-lente est dans le cadre et sa
   taille, distance de la caméra à l'axe de la traînée du meneur (sous 1,5 m = dans la fumée). usage : node m2-poursuite.js <camera.json> */
'use strict';
const k=require(process.argv[2]),V=k.voitures,by=n=>V.find(v=>v.rejeu.startsWith(n)),M=by('meneur'),A=by('main-lente');
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>mul(a,1/len(a)),
  cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],P=(v,i)=>v.poses[i].slice(0,3);
function eval1(E,detail){let mn=1e9,vus=0,taA=[],fumee=1e9,lignes=[];
  for(let i=40;i<=122;i++){const p=P(M,i),av=norm(sub(P(M,Math.min(204,i+12)),P(M,i-12)));let up=[0,1,0];up=norm(sub(up,mul(av,dot(up,av))));const dr=norm(cross(av,up));
    const c=add(add(add(p,mul(av,-E.recul)),mul(up,E.hauteur)),mul(dr,E.cote)),vis=add(add(p,mul(av,E.vise)),mul(up,0.8));
    const f=norm(sub(vis,c)),r=norm(cross(f,[0,1,0])),u=cross(r,f),ech=540/Math.tan(E.fov*Math.PI/360);
    const pr=q=>{const d=sub(q,c),z=dot(d,f);return z<1?null:{x:960+dot(d,r)/z*ech,y:540-dot(d,u)/z*ech,px:4/z*ech};};
    const m=pr(p);if(m)mn=Math.min(mn,m.px);const a=pr(P(A,i));if(a&&a.x>-100&&a.x<2020&&a.y>-100&&a.y<1180){vus++;taA.push(a.px);}
    const dl=sub(c,p),along=dot(dl,av);if(along<0){fumee=Math.min(fumee,len(sub(dl,mul(av,along))));}
    if(detail&&i%8===0)lignes.push(i+': meneur '+(m?Math.round(m.x)+','+Math.round(m.y)+' '+Math.round(m.px)+'px':'hors')+' · main-lente '+(a?Math.round(a.x)+','+Math.round(a.y)+' '+Math.round(a.px)+'px':'derrière'));}
  return {meneurMin:Math.round(mn),mainLenteImages:vus,mainLentePx:taA.length?Math.round(Math.max(...taA)):0,fumee:+fumee.toFixed(1),lignes};}
const res=[];for(const recul of (process.env.RECUL||"7,10,14").split(",").map(Number))for(const hauteur of [0.6,1.5,2.5,4])for(const cote of [0,2,3.5,5,-3.5])for(const vise of (process.env.VISE||"4,8").split(",").map(Number))for(const fov of [55,65]){const E={recul,hauteur,cote,vise,fov},R=eval1(E);res.push([R,E]);}
console.log('film v1 :',JSON.stringify((({lignes,...x})=>x)(eval1({recul:7,hauteur:0.6,cote:0,vise:8,fov:55}))));
res.filter(([R])=>R.fumee>=2&&R.meneurMin>=120).sort((a,b)=>b[0].mainLenteImages-a[0].mainLenteImages||b[0].mainLentePx-a[0].mainLentePx).slice(0,8).forEach(([R,E])=>console.log(JSON.stringify((({lignes,...x})=>x)(R)),JSON.stringify(E)));
if(process.argv[3]){const E=JSON.parse(process.argv[3]);console.log(eval1(E,true).lignes.join('\n'));}
