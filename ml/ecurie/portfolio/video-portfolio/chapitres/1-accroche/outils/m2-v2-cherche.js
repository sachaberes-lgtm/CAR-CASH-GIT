#!/usr/bin/env node
/* ===== M2 v2 HORS BANC, CONDITIONS DE LA CHEF (6/12/2026, session ch1) =====
   Caméra poursuite du meneur (recul négatif = devant, tournée vers l'arrière), rejouée sur les poses du film v1. Pour chaque réglage, sur les
   images montrées 40–122 : (1) meneur entier dans le cadre et ≥ 200 px ; (2) main-lente entière dès qu'elle est dans le cadre (boîte : ±0,5 px en x,
   ±0,35 px en y autour du centre), on coupe vers M2b au plus tard à sa sortie ; (4) angle de vue des caisses ≥ 25° de leur axe (trois quarts, pas
   de face). Classement : images où main-lente est entière, puis sa plus grande taille. usage : node m2-v2-cherche.js <camera.json> [réglage json] */
'use strict';
const k=require(process.argv[2]),V=k.voitures,N1=k.cam.length-1,by=n=>V.find(v=>v.rejeu.startsWith(n)),M=by('meneur'),A=by('main-lente');
const sub=(a,b)=>a.map((x,i)=>x-b[i]),add=(a,b)=>a.map((x,i)=>x+b[i]),mul=(a,s)=>a.map(x=>x*s),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.hypot(...a),norm=a=>mul(a,1/len(a)),
  cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]],P=(v,i)=>v.poses[i].slice(0,3),AV=(v,i)=>norm(sub(P(v,Math.min(N1,i+6)),P(v,Math.max(0,i-6))));
const DANS=(o)=>o&&o.x-o.px/2>0&&o.x+o.px/2<1920&&o.y-o.px*0.35>0&&o.y+o.px*0.35<1080;
function eval1(E,detail){let mnM=1e9,angM=180,entiere=0,maxA=0,coupe=null,angA=180,vue=false,lignes=[];
  for(let i=+(process.env.DE||40);i<=+(process.env.A||122);i++){const p=P(M,i),av=norm(sub(P(M,Math.min(N1,i+12)),P(M,i-12)));let up=[0,1,0];up=norm(sub(up,mul(av,dot(up,av))));const dr=norm(cross(av,up));
    const c=add(add(add(p,mul(av,-E.recul)),mul(up,E.hauteur)),mul(dr,E.cote)),vis=add(add(p,mul(av,E.vise)),mul(up,0.8));
    const f=norm(sub(vis,c)),r=norm(cross(f,[0,1,0])),u=cross(r,f),ech=540/Math.tan(E.fov*Math.PI/360);
    const pr=q=>{const d=sub(q,c),z=dot(d,f);return z<1?null:{x:960+dot(d,r)/z*ech,y:540-dot(d,u)/z*ech,px:4/z*ech};};
    const ang=(v,q)=>{const d=norm(sub(c,q)),a=AV(v,i),cs=Math.abs(dot(d,a));return Math.acos(Math.min(1,cs))*180/Math.PI;};
    const m=pr(p);if(!DANS(m)){mnM=0;}else{mnM=Math.min(mnM,m.px);angM=Math.min(angM,ang(M,p));}
    const a=pr(P(A,i));const ent=DANS(a);if(ent){vue=true;entiere++;maxA=Math.max(maxA,a.px);if(a.px>60)angA=Math.min(angA,ang(A,P(A,i)));}else if(vue&&coupe===null)coupe=i;
    if(detail&&i%6===0)lignes.push(i+': meneur '+(m?Math.round(m.x)+','+Math.round(m.y)+' '+Math.round(m.px)+'px '+Math.round(ang(M,p))+'°':'—')+' · main-lente '+(a?Math.round(a.x)+','+Math.round(a.y)+' '+Math.round(a.px)+'px '+Math.round(ang(A,P(A,i)))+'°'+(ent?'':' COUPÉE'):'—'));}
  return {meneurMin:Math.round(mnM),angleMeneur:Math.round(angM),mainLenteEntiere:entiere,mainLenteMax:Math.round(maxA),angleMainLente:Math.round(angA),sortie:coupe,lignes};}
if(process.argv[3]){const R=eval1(JSON.parse(process.argv[3]),true);console.log(JSON.stringify((({lignes,...x})=>x)(R)));console.log(R.lignes.join('\n'));process.exit(0);}
const res=[];for(const recul of [-8,-10,-14,-18])for(const hauteur of [4,6,8,10])for(const cote of [-18,-15,-12,12,15,18])for(const vise of [-15,-25,-40])for(const fov of [50,60,70]){
  const E={recul,hauteur,cote,vise,fov},R=eval1(E);res.push([R,E]);}
const ok=([R])=>R.meneurMin>=200&&R.angleMeneur>=25;const S=([R])=>(R.sortie===null?123:R.sortie);res.splice(0,res.length,...res.filter(ok));res.sort((a,b)=>Math.min(b[0].angleMainLente,30)-Math.min(a[0].angleMainLente,30)||S(b)-S(a)||b[0].mainLenteEntiere-a[0].mainLenteEntiere);console.log('candidats',res.length);
res.slice(0,10).forEach(([R,E])=>console.log(JSON.stringify((({lignes,...x})=>x)(R)),JSON.stringify(E)));
