#!/usr/bin/env node
/* ===== RECADRER LE DRONE DE M1 SUR LE VRAI BARYCENTRE (6/12/2026, session ch1 : verdict M1, « départ ≥ 80 px, fin ≥ 5/6 et ≥ 25 px ») =====
   La caméra seule du studio (camera.json) donne, à chaque image, la position et le point visé du drone sur le barycentre lissé. On en retire le
   barycentre et la direction (repère plat : vis = b + av·vise, pos = b − av·recul + haut·hauteur), puis on rejoue d'autres réglages (même
   interpolation que studio/cameras.js) et on compte les voitures dans le cadre. Contrôle : les réglages du film redonnent le compte du studio.
   usage : node m1-recadre.js <camera.json> <plan.json> [essai.json] */
'use strict';
const fs=require('fs'),k=JSON.parse(fs.readFileSync(process.argv[2],'utf8')),P0=JSON.parse(fs.readFileSync(process.argv[3],'utf8')).plans[1];
const V=k.voitures,C=k.cam,sub=(x,y)=>x.map((v,i)=>v-y[i]),add=(x,y)=>x.map((v,i)=>v+y[i]),mul=(x,s)=>x.map(v=>v*s),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],
  len=x=>Math.sqrt(dot(x,x)),norm=x=>mul(x,1/(len(x)||1)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
const ease5=t=>t<=0?0:t>=1?1:t*t*t*(t*(t*6-15)+10);
const val=(x,u)=>{if(x&&x.cles){const K=x.cles.slice().sort((a,b)=>a[0]-b[0]);if(u<=K[0][0])return K[0][1];if(u>=K[K.length-1][0])return K[K.length-1][1];
    let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const t=(u-K[i][0])/Math.max(1e-9,K[i+1][0]-K[i][0]),p0=(K[i-1]||K[i])[1],p1=K[i][1],p2=K[i+1][1],p3=(K[i+2]||K[i+1])[1];
    return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);}
  if(!Array.isArray(x))return x;if(x.length<=2)return x[0]+(x[1]-x[0])*ease5(u);
  const n=x.length-1,y=u*n,i=Math.min(n-1,Math.floor(y)),t=y-i,p0=x[Math.max(0,i-1)],p1=x[i],p2=x[i+1],p3=x[Math.min(n,i+2)];
  return 0.5*((2*p1)+(-p0+p2)*t+(2*p0-5*p1+4*p2-p3)*t*t+(-p0+3*p1-3*p2+p3)*t*t*t);};
const U=i=>Math.max(0,Math.min(1,(i/60-P0.de)/(P0.a-P0.de))),UP=[0,1,0];
/* le barycentre et la direction, retirés de la vraie caméra */
/* « plat » du studio : la direction garde 35 % de sa pente (studio.html, avantDoux), le haut reste vertical ; donc pos − vis = −av·(recul+visée) + haut·hauteur */
const B=[],AV=[];for(let i=0;i<C.length;i++){const u=U(i),p=C[i].slice(0,3),v=C[i].slice(3,6),av=mul(add(sub(v,p),mul(UP,val(P0.hauteur,u))),1/(val(P0.recul,u)+val(P0.vise,u)));AV.push(av);B.push(sub(v,mul(av,val(P0.vise,u))));}
function compte(E,i){const u=U(i),p=add(add(B[i],mul(AV[i],-val(E.recul,u))),mul(UP,val(E.hauteur,u))),vis=add(B[i],mul(AV[i],val(E.vise,u)));
  const f=norm(sub(vis,p)),r=norm(cross(f,UP)),uu=cross(r,f),ech=540/Math.tan(val(E.fov,u)*Math.PI/360),T=[],hors=[];
  for(const v of V){const e=v.poses[i];if(!e[6])continue;const q=sub(e.slice(0,3),p),z=dot(q,f),x=960+dot(q,r)/z*ech,y=540-dot(q,uu)/z*ech;
    if(z>1&&x>20&&x<1900&&y>20&&y<1060)T.push(4/z*ech);else hors.push(v.rejeu.split('-g')[0]);}
  return {n:T.length,mn:T.length?Math.min(...T):0,mx:T.length?Math.max(...T):0,hors,pos:p};}
function bilan(E,pas,detail){let pire=6,debut=1e9,fin=1e9,finN=6,somme=0,nb=0,ecart=0;
  for(let i=40;i<=205;i+=pas){const R=compte(E,i);pire=Math.min(pire,R.n);somme+=R.n;nb++;if(i<=60)debut=Math.min(debut,R.mn);if(i>=185){fin=Math.min(fin,R.mn);finN=Math.min(finN,R.n);}
    if(E===P0)ecart=Math.max(ecart,len(sub(R.pos,C[i].slice(0,3))));
    if(detail)console.log(String(i).padStart(4),R.n+'/6',Math.round(R.mn)+'-'+Math.round(R.mx)+' px',R.hors.length?'hors : '+R.hors.join(' '):'');}
  return {pire,moyenne:+(somme/nb).toFixed(2),debut:Math.round(debut),fin:Math.round(fin),finN,ecart:+ecart.toFixed(2)};}
const NAV=AV.slice(40,206).map(len);console.log("contrôle (réglages du film) :",JSON.stringify(bilan(P0,5)),"· |av| de",Math.min(...NAV).toFixed(3),"à",Math.max(...NAV).toFixed(3),"(1 = la reconstruction tient)");
if(process.argv[4]&&process.argv[4]!=='cherche'){const E=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));console.log('essai :',JSON.stringify(bilan(E,5)));bilan(E,10,true);}
module.exports={bilan};
/* LA RECHERCHE : node m1-recadre.js <camera.json> <plan.json> cherche — même départ (12 m, 20 m, champ 50°), une montée qui suit l'ouverture
   (forme pw : < 1 = recule vite au début), fin à (h1, r1, champ f1) ; gardés si départ ≥ 80 px, fin ≥ 5/6 et ≥ 25 px ; classés par le pire
   nombre de voitures, puis la moyenne */
if(process.argv[4]==='cherche'){const res=[],r2=x=>+x.toFixed(1);
  for(const h1 of [60,70,80,90,100])for(const r1 of [30,45,60])for(const f1 of [55,60,65,70,75])for(const pw of [0.5,0.7,1])for(const v1 of [5,12,20])for(const fpw of [0.5,1]){
    const ks=[0,1/3,2/3,1].map(u=>Math.pow(u,pw)),kf=[0,1/3,2/3,1].map(u=>Math.pow(u,fpw));
    const E={hauteur:ks.map(k=>r2(12+(h1-12)*k)),recul:ks.map(k=>r2(20+(r1-20)*k)),vise:ks.map(k=>r2(5+(v1-5)*k)),fov:kf.map(k=>r2(50+(f1-50)*k))};
    const R=bilan(E,5);if(R.debut>=80&&R.fin>=+(process.env.FIN||25)&&R.finN>=5)res.push([R,E]);}
  res.sort((a,b)=>b[0].pire-a[0].pire||b[0].moyenne-a[0].moyenne);console.log('candidats',res.length);
  for(const [R,E] of res.slice(0,8))console.log(JSON.stringify(R),JSON.stringify(E));
  if(res[0])bilan(res[0][1],10,true);}
