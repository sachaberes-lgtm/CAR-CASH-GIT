/* ===== LE BANC DU LISSAGE DES RIVAUX, SANS NAVIGATEUR (24/12/2026, grande optimisation : « les bots clignotent, ils gèlent ») =====
   Le vrai jeu sans écran (ml/reel) bâtit la route de la salle ; de vraies courses de bots y sont rejouées ; ce que le serveur enverrait (une pose toutes les 66 ms,
   le faux ping, 2 % de pertes) passe par MULTI.recu, et MULTI.montrer(t) place les caisses, image par image. On compare la caisse MONTRÉE à la VRAIE place à cette heure.
     node outils/multi/banc-lissage.cjs [--fichier=nuages-510101.json] [--ips=30] [--duree=40] [--bots=7] [--ping=1] [--perte=0.02] [--gigue=0] [--avance=0] [--query=&sans=x] [--graine=1] [--trou=1000] (un silence de tant de ms toutes les 8 s : la 4G)
   --avance=250 : le serveur envoie les poses des bots en avance (leur heure est dans le futur), ce que le jeu annonce savoir lire.
   Rend, au sol et en vol : l'écart à la vraie place (long, travers, hauteur, m), l'écart d'orientation (°), et le TREMBLÉ (la 2e différence de la place montrée moins celle de la
   vraie place, m par image²) ; les caisses cachées alors qu'elles devraient se voir. */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const FICHIER=opt.fichier||'nuages-510101.json',IPS=+(opt.ips||30),DUREE=+(opt.duree||40)*1000,NB=+(opt.bots||7),PERTE=opt.perte!=null?+opt.perte:.02,PING=opt.ping==='0'?0:1,GIGUE=+(opt.gigue||0),AVANCE=+(opt.avance||0),TROU=+(opt.trou||0);
let graineA=(+(opt.graine||1)*2654435761)>>>0;const alea=()=>{graineA=(graineA+0x6D2B79F5)>>>0;let t=graineA;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};
const BOTS=require(opt.serveur?path.resolve(opt.serveur,'bots.cjs'):path.join(RACINE,'serveur-multi','bots.cjs')); /* --serveur=<dossier> : un autre bots.cjs (avant / après) */
const {creer}=require(path.join(RACINE,'ml','reel','jeu-reel.js'));
const d=JSON.parse(fs.readFileSync(path.join(RACINE,'serveur-multi','bots',FICHIER),'utf8'));
const J=creer({silence:true,query:'&allege=1'+(opt.query||'')});
J.ev('COTON_OUV.file.length=0;cotonTranche=function(){};1');
try{Object.defineProperty(J.g.sandbox,'__introCouvre',{get:()=>false,set(){},configurable:true});}catch(e){}
J.ev('(function(){ const r0=resetGame; resetGame=function(){ const h=window.__mjHL; if(h)MULTI.horsLigne(h.graine,h.carte,h.palier); const x=r0.apply(this,arguments); if(h)MULTI.moteur(); return x; }; return 1; })()');
J.g.sandbox.__mjHL={graine:d.graine,carte:d.carte,palier:d.palier||1};
J.lancer(0);
{let der='',st=0;for(let n=0;n<4000;n++){J.image();const K=J.g.sandbox.__TRK();if(!(K.NP>0))continue;const e=K.NP+'|'+K.L;if(e===der){if(++st>=6)break;}else{der=e;st=0;}}}
const M=J.ev('MULTI');
if(opt.regle)J.ev('('+JSON.stringify(opt.regle)+').split(",").forEach(function(x){ const p=x.split(":"); SUIVI[p[0]]=+p[1]; });1'); /* --regle=W:10,LAT:.2 : les réglages du suivi (SUIVI) */
J.ev('MULTI.maille=function(A){ const g=new THREE.Group(); g.visible=false; scene.add(g); return g; };MULTI.ECART_MAX=0;MULTI.viderAutres();MULTI.on=true;1');
J.ev('window.__route=function(x,y,z,g){ const i=dalleProche(x,y,z,1,9e6,g); if(i<0)return null; const q=pts[i],n=Nn[i],t=T[i],dx=x-q.x,dy=y-q.y,dz=z-q.z,h=dx*n.x+dy*n.y+dz*n.z,l=dx*t.x+dy*t.y+dz*t.z; return [i,h,Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-h*h-l*l))]; };1');
/* les courses : les plus longues d'abord en zone 0, une par bot */
const R=BOTS.routes().find(r=>r.fichier===FICHIER);
const idx=R.bots.map((b,i)=>i).sort((a,b)=>R.bots[b].duree-R.bots[a].duree);
const pas=Math.max(1,Math.floor(idx.length/NB)),P=[];
for(let k=0;k<NB;k++){const i=idx[(k*pas)%idx.length];P.push({id:'b'+(k+1),trace:R.bots[i],ret:300+350*k,ping:PING?50+Math.floor(90*alea()):0,h:[],gi:-1});}
const brute=(p,t)=>{const u=t-p.ret;if(u>=p.trace.duree)return null;return BOTS.poseDe(p.trace,Math.max(p.trace.t[0],u));};
/* la VRAIE place : la course passe en courbe par ses relevés (un tous les 100 ms) — les coins des segments droits du rejeu ne sont pas du mouvement */
const vraie=(p,t)=>{const e=brute(p,t);if(!e)return null;const u=Math.max(p.trace.t[0],t-p.ret),T=p.trace.t,E=p.trace.e;let a=0,z=T.length-1;while(z-a>1){const m=(a+z)>>1;if(T[m]<=u)a=m;else z=m;}
  if(a<1||a+2>=T.length)return e;const P=E[a-1],A=E[a],B=E[a+1],C=E[a+2];for(const [x,y] of [[P,A],[A,B],[B,C]])if(x[0]!==y[0]||Math.hypot(y[2]-x[2],y[3]-x[3],y[4]-x[4])>Math.max(Math.max(x[9]||0,y[9]||0)*1.5+40,x[10]&&y[10]?900:0)*.1+3)return e;
  const f=(u-T[a])/(T[a+1]-T[a]),f2=f*f,f3=f2*f;for(let i=2;i<5;i++)e[i]=.5*((2*A[i])+(-P[i]+B[i])*f+(2*P[i]-5*A[i]+4*B[i]-C[i])*f2+(-P[i]+3*A[i]-3*B[i]+C[i])*f3);return e;};
for(const p of P){const A=M.autre(p.id);A.bot=true;A.classe=p.trace.classe||'C';A.alea=1+P.indexOf(p);A.pseudo=p.id;}
/* la simulation */
const S={sol:{long:[],trav:[],haut:[],dist:[],rot:[],tremble:[],route:[],pas:[]},vol:{long:[],trav:[],haut:[],dist:[],rot:[],tremble:[],pas:[]}};let caches=0,montres=0,gele=0;
const PIRES=[];const envois=[];let tTick=0;const T0=1e6; M.course={t0:T0};
const tImg0=T0+500;let proch=0,recuT=tImg0;
for(let t=tImg0;t<T0+DUREE;t+=1000/IPS){
  while(tTick<t-T0){ /* le battement du serveur */
    const ts=T0+tTick,l=[];
    for(const p of P){
      if(AVANCE){ const e=brute(p,tTick+AVANCE); if(e&&alea()>=PERTE)l.push([p.id,ts+AVANCE].concat(e)); continue; }
      const e=brute(p,tTick); if(!e)continue; p.h.push([ts,e]); if(p.h.length>14)p.h.shift();
      if(alea()<PERTE)continue;
      const vise=ts-p.ping*.5*(.7+.6*alea());let x=p.h[0];for(const h of p.h)if(h[0]<=vise)x=h;
      l.push([p.id,x[0]].concat(x[1]));
    }
    let arr=ts+20+(GIGUE?GIGUE*alea():6*alea()); if(TROU&&tTick>4000){ const f=(tTick-4000)%8000; if(f<TROU)arr+=TROU-f; } /* tout ce qui part pendant le trou arrive d'un paquet à sa fin (TCP) */ envois.push([arr,l]); tTick+=66;
  }
  while(proch<envois.length&&envois[proch][0]<=t){ recuT=t; M.recu({t:'etats',l:envois[proch][1].map(x=>x.slice())}); proch++; }
  if(TROU)J.ev('MULTI._recuA=Date.now()-'+(t-recuT)+';1'); /* l'heure du banc n'est pas celle du mur */
  J.ev('runStats.zones=0;1');
  M.montrer(t);
  for(const p of P){
    const v=vraie(p,t-T0),A=M.autres[p.id]; if(!v||v[0]!==0||t-T0<p.ret+1500){p.a=p.b=null;continue;}
    if(!A.vu||!A.aff){caches++;p.a=p.b=null;continue;} montres++;
    const v2=vraie(p,t-T0-40),dx=v[2]-v2[2],dy=v[3]-v2[3],dz=v[4]-v2[4],n=Math.hypot(dx,dy,dz)||1,ux=dx/n,uy=dy/n,uz=dz/n;
    const ex=A.aff[0]-v[2],ey=A.aff[1]-v[3],ez=A.aff[2]-v[4],lg=ex*ux+ey*uy+ez*uz;
    const r=J.g.sandbox.__route(v[2],v[3],v[4],p.gi);if(r)p.gi=r[0];
    const rm=J.g.sandbox.__route(A.aff[0],A.aff[1],A.aff[2],p.gi);
    /* le haut de la caisse, pour séparer hauteur et travers */
    const q=[v[5],v[6],v[7],v[8]],hx=2*(q[0]*q[1]-q[3]*q[2]),hy=1-2*(q[0]*q[0]+q[2]*q[2]),hz=2*(q[1]*q[2]+q[3]*q[0]),ht=ex*hx+ey*hy+ez*hz;
    const tr=Math.sqrt(Math.max(0,ex*ex+ey*ey+ez*ez-lg*lg-ht*ht));
    const Q=A.maille.quaternion,dq=Math.abs(Q.x*q[0]+Q.y*q[1]+Q.z*q[2]+Q.w*q[3])/(Math.hypot(...q)||1),rot=2*Math.acos(Math.min(1,dq))*180/Math.PI;
    const g=v[10]?S.vol:S.sol; g.long.push(Math.abs(lg));g.trav.push(tr);g.haut.push(Math.abs(ht));g.dist.push(Math.hypot(ex,ey,ez));g.rot.push(rot);
    if(!v[10]&&r&&rm&&r[2]<30)g.route.push(rm[1]-r[1]);
    if(opt.pires)PIRES.push({t:+((t-T0-p.ret)/1000).toFixed(2),nom:p.trace.nom,vol:v[10],d:+Math.hypot(ex,ey,ez).toFixed(2),lg:+lg.toFixed(2),rot:+rot.toFixed(1),va:v[9]});
    const err=[ex,ey,ez];
    if(p.a&&p.b){ g.tremble.push(Math.hypot(err[0]-2*p.a[0]+p.b[0],err[1]-2*p.a[1]+p.b[1],err[2]-2*p.a[2]+p.b[2])); const pm=Math.hypot(A.aff[0]-p.der[0],A.aff[1]-p.der[1],A.aff[2]-p.der[2]);g.pas.push(pm);const pv=Math.hypot(v[2]-p.dv[0],v[3]-p.dv[1],v[4]-p.dv[2]);if(pv>.8&&pm<.15*pv)gele++; }
    p.b=p.a;p.a=err;p.der=A.aff.slice();p.dv=[v[2],v[3],v[4]];
  }
}
const q=(a,p)=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y);return +b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(3);};
const dit=a=>a.length?{n:a.length,med:q(a,.5),p95:q(a,.95),p99:q(a,.99),max:q(a,1)}:null;
const out={fichier:FICHIER,ips:IPS,avance:AVANCE,gigue:GIGUE,trou:TROU,query:opt.query||'',images:montres,cachees:caches,gelees:gele};
for(const k of ['sol','vol']){out[k]={};for(const c in S[k])out[k][c]=dit(S[k][c]);}
if(opt.json)console.log(JSON.stringify(out));
else{ const l=(n,o)=>console.log('  '+n.padEnd(22)+(o?['med','p95','p99','max'].map(x=>String(o[x]).padStart(9)).join(''):'      —'));
  console.log(FICHIER+' · '+IPS+' i/s · avance '+AVANCE+' · gigue '+GIGUE+' · '+(opt.query||'par défaut')+' — '+montres+' caisses-images, '+caches+' cachées, '+gele+' figées');
  console.log(''.padEnd(24)+'     med      p95      p99      max');
  for(const k of ['sol','vol']){ console.log(k==='sol'?' AU SOL':' EN VOL'); l('écart total (m)',out[k].dist); l('  en long (m)',out[k].long); l('  en travers (m)',out[k].trav); l('  en hauteur (m)',out[k].haut); l('orientation (°)',out[k].rot); l('TREMBLÉ (m/image²)',out[k].tremble); if(k==='sol')l('haut. / vraie haut.',out[k].route); } }
if(opt.pires){ const vus={}; for(const k of ['d','rot']){ console.log('  LES PIRES : '+(k==='d'?'écart de place':'orientation')); let n=0; for(const x of PIRES.slice().sort((a,b)=>b[k]-a[k])){ const c=k+x.nom+Math.floor(x.t); if(vus[c])continue; vus[c]=1; console.log('    '+JSON.stringify(x)); if(++n>=+opt.pires)break; } } } /* --pires=8 : les moments les plus faux, un par bot et par seconde */
process.exit(0);
