#!/usr/bin/env node
/* ===== LA CAMÉRA DE T3 HORS BANC (6/12/2026, session ch1) : sur les poses d'un camera.json déjà tourné (le temps de course suffit), essaie
   recul × hauteur × côté pour une poursuite de m6 et donne la plus petite distance à une AUTRE voiture de 9,40 à 11,1 s. usage : node t3-grille.js <camera.json> */
const k=require(process.argv[2]);
const V=k.voitures,Q=k.quel,sub=(x,y)=>x.map((v,i)=>v-y[i]),add=(x,y)=>x.map((v,i)=>v+y[i]),mul=(x,s)=>x.map(v=>v*s),dot=(x,y)=>x[0]*y[0]+x[1]*y[1]+x[2]*y[2],len=x=>Math.sqrt(dot(x,x)),norm=x=>mul(x,1/len(x)),cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
/* frames of the old film where course time increases from 9.40 to 10.3 (T3 part) */
const fr=[];for(let i=1;i<Q.length;i++){if(Q[i].tc>=9.399&&Q[i].tc<=11.2&&Q[i].tc>Q[i-1].tc-1e-9&&i>250)fr.push(i);}
const posAt=(n,tc)=>{/* interpolate by tc over frames with increasing tc after 250 */let b=null,a=null;for(const i of fr){if(Q[i].tc<=tc)b=i;if(Q[i].tc>=tc&&a==null)a=i;}
  if(b==null)b=a;if(a==null)a=b;const t=Q[a].tc===Q[b].tc?0:(tc-Q[b].tc)/(Q[a].tc-Q[b].tc);return add(V[n].poses[b].slice(0,3),mul(sub(V[n].poses[a].slice(0,3),V[n].poses[b].slice(0,3)),t));};
const best=[];
for(const rec of [10,12,14,16])for(const h of [3,5,8,11,14])for(const c of [-8,-5,-2,0,2,5,8]){let md=1e9,qui='',m6min=1e9,m6max=0;
  for(let tc=9.40;tc<=11.1;tc+=0.05){const p=posAt(5,tc),pa=posAt(5,Math.max(9.2,tc-0.2)),pb=posAt(5,tc+0.2);const av=norm(sub(pb,pa));let up=[0,1,0];const d=dot(up,av);up=norm(sub(up,mul(av,d)));const dr=norm(cross(av,up));
    const cam=add(add(add(p,mul(av,-rec)),mul(up,h)),mul(dr,c));for(let n=0;n<8;n++){if(n===5||n===3)continue;const dd=len(sub(posAt(n,tc),cam));if(dd<md){md=dd;qui='m'+(n+1)+'@'+tc.toFixed(2);}}
    const d6=len(sub(p,cam));m6min=Math.min(m6min,d6);m6max=Math.max(m6max,d6);}
  best.push([md,rec,h,c,qui,m6min.toFixed(1)]);}
best.sort((a,b)=>b[0]-a[0]);for(const b of best.filter(b=>b[0]>9).sort((a,b)=>a[5]-b[5]).slice(0,12))console.log(b[0].toFixed(1),'recul',b[1],'haut',b[2],'cote',b[3],b[4],'m6',b[5]);
console.log('actuel 12/8/5 :',best.find(b=>b[1]==12&&b[2]==8&&b[3]==5).map(String).join(' '));
