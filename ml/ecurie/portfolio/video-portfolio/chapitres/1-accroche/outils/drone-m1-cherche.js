#!/usr/bin/env node
/* ===== CHERCHER LE DRONE DE M1 HORS BANC (6/12/2026, session ch1, verdict M1 film v1) : grille de réglages (hauteur, recul, visée, champ qui
   suivent l'ouverture), gardés si départ ≥ 80 px, fin ≥ 5/6 et ≥ 25 px ; classés par le pire nombre de voitures dans le cadre.
   usage : node drone-m1-cherche.js <camera.json> [moy|index de voiture] */
const k=require(process.argv[2]),CIB=process.argv[3]||'moy';const V=k.voitures,N=k.cam.length;
const sub=(x,y)=>x.map((v,i)=>v-y[i]),add=(x,y)=>x.map((v,i)=>v+y[i]),mul=(x,s)=>x.map(v=>v*s),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],len=x=>Math.sqrt(dot(x,x)),norm=x=>mul(x,1/(len(x)||1)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
const cibleP=i=>CIB==='moy'?[0,1,2].map(j=>V.reduce((s,v)=>s+v.poses[i][j],0)/V.length):V[+CIB].poses[i].slice(0,3);
/* barycentre lissé (studio : « moyenne des positions, lissée ») : moyenne glissante ±10 images */
const CP=[];for(let i=0;i<N;i++){let s=[0,0,0],n=0;for(let j=Math.max(0,i-10);j<=Math.min(N-1,i+10);j++){s=add(s,cibleP(j));n++;}CP.push(mul(s,1/n));}
const lerp4=(a,u)=>{const n=a.length-1,x=Math.min(n-1e-9,u*n),i=Math.floor(x),t=x-i;return a[i]+(a[i+1]-a[i])*t;};
function evalue(E,pas,detail){let ok=0,n=0,pire5=6,debutMin=1e9,finMin=1e9,finVus=6,out=[];
 for(let i=40;i<206;i+=pas){const u=(i-40)/165;const p=CP[i];let av=norm(sub(CP[Math.min(N-1,i+12)],CP[Math.max(0,i-12)]));av=norm([av[0],0,av[2]]);const dr=norm(cross(av,[0,1,0]));
  const P=add(add(p,mul(av,-lerp4(E.recul,u))),[0,lerp4(E.hauteur,u),0]),vis=add(p,mul(av,lerp4(E.vise,u)));
  const f=norm(sub(vis,P)),r=norm(cross(f,[0,1,0])),uu=cross(r,f),ech=540/Math.tan(lerp4(E.fov,u)*Math.PI/360);
  let vus=0,T=[];for(const v of V){const q=sub(v.poses[i].slice(0,3),P),z=dot(q,f);if(z<1)continue;const x=960+dot(q,r)/z*ech,y=540-dot(q,uu)/z*ech;if(x>20&&x<1900&&y>20&&y<1060){vus++;T.push(4/z*ech);}}
  const mn=T.length?Math.min(...T):0;n++;pire5=Math.min(pire5,vus);if(u<0.12)debutMin=Math.min(debutMin,mn);if(u>0.85){finMin=Math.min(finMin,mn);finVus=Math.min(finVus,vus);}
  if(detail)out.push(i+':'+vus+'/6 '+Math.round(mn)+'-'+Math.round(Math.max(...T,0))+'px');}
 return {pire5,debutMin:Math.round(debutMin),finMin:Math.round(finMin),finVus,out};}
const res=[];
for(const h0 of [12,18,25])for(const h1 of [70,85,100,115])for(const r0 of [5,12,20])for(const r1 of [40,60,75])for(const pw of [0.6,0.8,1,1.6])for(const f1 of [65,72,78])for(const v1 of [10,20])for(const pf of [0.5,1]){
 const ks=[0,1/3,2/3,1].map(u=>Math.pow(u,pw));const E={hauteur:ks.map(k=>+(h0+(h1-h0)*k).toFixed(1)),recul:ks.map(k=>+(r0+(r1-r0)*k).toFixed(1)),vise:ks.map(k=>+(5+(v1-5)*k).toFixed(1)),fov:[0,1/3,2/3,1].map(u=>+(50+(f1-50)*Math.pow(u,pf)).toFixed(1))};
 const R=evalue(E,5);if(R.debutMin>=80&&R.finMin>=25&&R.finVus>=5)res.push([R.pire5,R.finMin,R.debutMin,E]);}
res.sort((a,b)=>b[0]-a[0]||b[1]-a[1]);console.log('candidats',res.length);for(const r of res.slice(0,6)){console.log('pire',r[0],'fin',r[1]+'px','debut',r[2]+'px',JSON.stringify(r[3]));}
if(res[0]){const R=evalue(res[0][3],10,true);console.log(R.out.join(' | '));}
