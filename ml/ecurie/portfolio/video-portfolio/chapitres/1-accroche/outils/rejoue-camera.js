#!/usr/bin/env node
/* ===== LA CAMÉRA DU STUDIO REJOUÉE HORS BANC (6/12/2026, session ch1 : M2 v2b, le meneur sortait par le bas) =====
   Recalcule la caméra d'un plan avec le VRAI cameras.js du studio (calculer, lissage compris), sur les poses d'un camera.json déjà tourné (même
   plan.temps : les poses sont prises à la course de chaque image et interpolées entre deux images). Seules les caméras qui n'utilisent que la
   position de la cible (poursuite, drone, travelling, orbite) sont justes ; « rep » n'a pas le quaternion ici.
   Puis mesure, de DE à A (images du film) : la cible et une seconde voiture entières dans le cadre (boîte ±0,5 px en x, ±0,35 px en y, px = 4 m),
   leur taille et leur angle de vue (≥ 25° = trois quarts).
   usage : node rejoue-camera.js <camera.json> <plan.json> [surcharge json du dernier plan de caméra] [seconde voiture] ; env DE, A, DETAIL=pas */
'use strict';
const fs=require('fs'),path=require('path');
const CAMERAS=require(path.join(__dirname,'../../../studio/cameras.js'));
const k=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),plan=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
if(process.argv[4])Object.assign(plan.plans[plan.plans.length-1],JSON.parse(process.argv[4]));
const V=k.voitures,TC=k.quel.map(q=>q.tc),N=TC.length,by=n=>V.find(v=>v.rejeu.startsWith(n));
const pos=(nom,tc)=>{const v=by(nom);let i=0;while(i<N-2&&TC[i+1]<tc)i++;const t=Math.max(-3,Math.min(3,(tc-TC[i])/Math.max(1e-9,TC[i+1]-TC[i])));
  const a=v.poses[i],b=v.poses[i+1];return {p:[0,1,2].map(c=>a[c]+(b[c]-a[c])*t)};};
const VV=CAMERAS.V;
const outils={contexte(tc,u,pl){const nm=c=>c||pl.cible;
  const avantDoux=(c,plat)=>{const d=0.2,a=pos(c,tc-d).p,b=pos(c,tc+d).p,v=VV.sub(b,a);if(plat)v[1]*=0.35;return VV.norm(v);};
  return {u,tc,pose:c=>pos(nm(c),tc),rep:c=>({p:pos(nm(c),tc).p,avant:avantDoux(nm(c),true),haut:[0,1,0]}),avantDoux:(c,plat)=>avantDoux(nm(c),plat)};}};
const CAM=CAMERAS.calculer(plan,outils);
const cible=plan.plans[plan.plans.length-1].cible,seconde=process.argv[5]||'main-lente';
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],P=(v,i)=>v.poses[i].slice(0,3);
const DANS=o=>o&&o.x-o.px/2>0&&o.x+o.px/2<1920&&o.y-o.px*0.35>0&&o.y+o.px*0.35<1080;
const VU=o=>o&&o.x+o.px/2>0&&o.x-o.px/2<1920&&o.y+o.px*0.35>0&&o.y-o.px*0.35<1080;
const DE=+(process.env.DE||40),A=Math.min(N-1,+(process.env.A||N-1)),pas=+(process.env.DETAIL||0);
let ecartMax=0;const R={cibleMin:1e9,cibleMinA:0,cibleCoupee:[],angleCible:180,secondeCoupee:[],secondeMax:0,angleSeconde:180};
for(let i=DE;i<=A;i++){const C=CAM.cam[i],c=C.slice(0,3),f=VV.norm(VV.sub(C.slice(3,6),c)),r=VV.norm(VV.cross(f,C.slice(6,9))),u=VV.cross(r,f),ech=540/Math.tan(C[9]*Math.PI/360);
  if(k.cam[i])ecartMax=Math.max(ecartMax,VV.len(VV.sub(c,k.cam[i].slice(0,3))));
  const pr=q=>{const d=VV.sub(q,c),z=dot(d,f);return z<1?null:{x:960+dot(d,r)/z*ech,y:540-dot(d,u)/z*ech,px:4/z*ech};};
  const ang=v=>{const a=VV.norm(VV.sub(P(v,Math.min(N-1,i+6)),P(v,Math.max(0,i-6))));return Math.acos(Math.min(1,Math.abs(dot(VV.norm(VV.sub(c,P(v,i))),a))))*180/Math.PI;};
  const M=by(cible),S=by(seconde),m=pr(P(M,i)),s=pr(P(S,i));
  if(!DANS(m))R.cibleCoupee.push(i);else{if(m.px<R.cibleMin){R.cibleMin=m.px;R.cibleMinA=i;}R.angleCible=Math.min(R.angleCible,ang(M));}
  if(VU(s)&&!DANS(s))R.secondeCoupee.push(i);if(DANS(s)){R.secondeMax=Math.max(R.secondeMax,s.px);if(s.px>60)R.angleSeconde=Math.min(R.angleSeconde,ang(S));}
  if(pas&&(i%pas===0||i===A))console.log(String(i).padStart(4),CAM.quel[i].tc.toFixed(2),'cible',m?Math.round(m.x)+','+Math.round(m.y)+' '+Math.round(m.px)+'px '+Math.round(ang(M))+'°'+(DANS(m)?'':' COUPÉE'):'—',
    '|',seconde,s?Math.round(s.x)+','+Math.round(s.y)+' '+Math.round(s.px)+'px '+Math.round(ang(S))+'°'+(VU(s)?(DANS(s)?'':' COUPÉE'):' hors'):'—');}
const rg=L=>{const o=[];for(const x of L){const d=o[o.length-1];if(d&&d[1]===x-1)d[1]=x;else o.push([x,x]);}return o.map(([a,b])=>a===b?a:a+'-'+b).join(',')||'aucune';};
console.log(JSON.stringify({ecartAuStudio_m:+ecartMax.toFixed(3),cibleMin:Math.round(R.cibleMin),a:R.cibleMinA,cibleCoupee:rg(R.cibleCoupee),angleCible:Math.round(R.angleCible),
  secondeCoupee:rg(R.secondeCoupee),secondeMax:Math.round(R.secondeMax),angleSeconde:Math.round(R.angleSeconde)}));
