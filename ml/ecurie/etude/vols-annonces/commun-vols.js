/* ===== OUTILS DE L'ETUDE « VOLS ANNONCES » (30/11/2026, agent de la session principale) =====
   Lecture seule. Pour une course d'un pilote suivi (notes V|E, V|R, D de figures-et-raccourcis/fabriquer-suivi.js, et les notes en plus de
   fabriquer-trace.js), relie chaque engagement a son vol (meme methode que figures-et-raccourcis/suivi-analyse.js) puis decrit le vol tel que la
   partie le montre : instant du decollage, hauteur, ecart a l'axe au plus loin, instant ou la caisse repasse au-dessus de la route, pose ou mort,
   figures, touches tenues (reacteur, volant vers l'exterieur ou vers la route). */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const {volsDe}=require(path.join(RACINE,'ml','bot','voltige.js'));
const lire=f=>JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));
const med=A=>{A=A.filter(x=>x!=null&&x===x).slice().sort((a,b)=>a-b);const n=A.length;return n?(n%2?A[(n-1)/2]:(A[n/2-1]+A[n/2])/2):null;};
const qu=(A,p)=>{A=A.filter(x=>x!=null&&x===x).slice().sort((a,b)=>a-b);return A.length?A[Math.round(p*(A.length-1))]:null;};
const r2=x=>x==null||x!==x?null:+(+x).toFixed(2);
function wilson(k,n){if(!n)return null;const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [Math.max(0,c-h),Math.min(1,c+h)];}
const pc=(k,n)=>{const w=wilson(k,n);return k+' sur '+n+(n?' ('+Math.round(100*k/n)+' %, '+Math.round(100*w[0])+'–'+Math.round(100*w[1])+')':'');};
/* les touches tenues a chaque image (60 par seconde) : un tableau par touche, 1 = enfoncee */
function etatTouches(T,nImg){const K={G:new Uint8Array(nImg),D:new Uint8Array(nImg),H:new Uint8Array(nImg),B:new Uint8Array(nImg),N:new Uint8Array(nImg)};
  const cur={G:0,D:0,H:0,B:0,N:0};let k=0;const ev=(T||[]).slice().sort((a,b)=>a[0]-b[0]);let i=0;
  for(k=0;k<nImg;k++){while(i<ev.length&&ev[i][0]<=k){if(cur[ev[i][1]]!=null)cur[ev[i][1]]=ev[i][2]?1:0;i++;}for(const c in K)K[c][k]=cur[c];}
  return K;}
/* une course -> ses engagements decrits */
function engagements(fichier){
  const j=lire(fichier),p=j.partie,V=volsDe(p),K=Object.keys(j.resultat.declenchements||{});
  const col={};p.cols.forEach((n,i)=>col[n]=i);const E=p.ech;
  const tFin=(p.fin&&p.fin.t)||E[E.length-1][col.t],TT=etatTouches(j.touches,Math.ceil(tFin*60)+120);
  const dec=[],eng=[],trace=[];
  for(const k of K){const q=k.split('|');
    if(q[0]==='D')dec.push({t:+q[1],voulu:q[2]==='1',t0:q[3]});
    else if(q[0]==='V')eng.push({type:q[1],t0:q[2],attente:+q[3],vol:+q[4],gain:+q[5],facon:q[6],carte:q[7],graine:j.resultat.graine,x:q.slice(8)});
    else if(q[0]==='P')trace.push(q);}
  const volA=t=>{let b=null,bd=.6;for(const v of V){const dd=Math.abs(v.t-t);if(dd<bd){bd=dd;b=v;}}return b;};
  for(const e of eng){const dd=dec.find(q=>q.voulu&&q.t0===e.t0);e.decolle=!!dd;if(!dd)continue;const v=volA(dd.t);e.trouve=!!v;if(!v)continue;
    e.tDecol=v.t;e.retard=r2(v.t-(+e.t0+e.attente));e.duree=v.duree;e.depasse=r2(v.duree-e.vol);e.mort=v.mort||null;e.figs=v.figs.length;e.tFig1=v.tFig1;
    e.hMax=v.hMax;e.gainVrai=v.mort?null:v.gain;e.latPose=v.lat1;e.lat0=v.lat0;e.s0=v.s0;e.s1=v.s1;
    const R=p.routes[v.r]||{},rh=R.rh||28;e.rh=rh;
    /* les echantillons du vol */
    const S=E.filter(x=>x[col.t]>=v.t-.01&&x[col.t]<=v.t+v.duree+.01);
    let lm=0,tlm=null,hm=-1e9,tRet=null;
    for(const x of S){const a=Math.abs(x[col.lat]);if(a>lm){lm=a;tlm=x[col.t]-v.t;}if(x[col.h]>hm)hm=x[col.h];}
    for(const x of S)if(x[col.t]-v.t>=tlm&&Math.abs(x[col.lat])<=rh){tRet=x[col.t]-v.t;break;}
    e.latMax=r2(lm);e.tLatMax=r2(tlm);e.hEch=r2(hm);e.tRetour=r2(tRet);e.descente=tRet==null?null:r2(v.duree-tRet);
    /* la main pendant le vol : le cote exterieur = la touche de volant la plus tenue entre l'engagement et le decollage */
    const i0=Math.round(+e.t0*60),i1=Math.round(v.t*60),i2=Math.round((v.t+v.duree)*60);
    let g=0,d=0;for(let i=i0;i<i1;i++){g+=TT.G[i];d+=TT.D[i];}const ext=g>=d?'G':'D',inn=ext==='G'?'D':'G';e.ext=ext;
    let n=0,nN=0,nExt=0,nInn=0,lache=null;for(let i=i1;i<i2;i++){n++;nN+=TT.N[i];nExt+=TT[ext][i];nInn+=TT[inn][i];if(lache==null&&!TT[ext][i])lache=(i-i1)/60;}
    e.partNitro=r2(nN/Math.max(1,n));e.partExt=r2(nExt/Math.max(1,n));e.partInt=r2(nInn/Math.max(1,n));e.lacheExt=r2(lache);
    /* nitro tenue au decollage */
    e.nitroDecol=TT.N[i1]===1;
    /* le manche (H = pique, B = cabre, comme dans les yeux) et les coups de reacteur (appuis neufs) pendant le vol */
    let nH=0,nB=0,coups=0;for(let i=i1;i<i2;i++){nH+=TT.H[i];nB+=TT.B[i];if(i>i1&&TT.N[i]&&!TT.N[i-1])coups++;}
    e.partH=r2(nH/Math.max(1,n));e.partB=r2(nB/Math.max(1,n));e.coupsN=coups;
    /* le reacteur : images tenues dans la premiere moitie et apres */
    /* apres le retour au-dessus de la route : la caisse repart-elle de l'autre cote ? (ecart maxi du cote oppose a la sortie) */
    const sg=Math.sign(v.lat0)||1;let opp=0,dessus=0,nApres=0;
    for(const x of S){const tt=x[col.t]-v.t;if(tRet!=null&&tt>=tRet){nApres++;if(Math.abs(x[col.lat])<=rh)dessus++;const o=-sg*x[col.lat];if(o>opp)opp=o;}}
    e.latOppose=r2(opp);e.partDessusApres=r2(dessus/Math.max(1,nApres));
    e.figNoms=p.ev.filter(x=>x[1]==='fig'&&x[0]>=v.t&&x[0]<=v.t+v.duree).map(x=>[r2(x[0]-v.t),x[2]]);
    e.trace=trace.filter(q=>q[1]===e.t0);}
  return {graine:j.resultat.graine,emp:j.resultat.empreinte,empT:j.resultat.empreinteTouches,eng:eng,survie:j.resultat.survie_s,palier:j.resultat.palier};}
module.exports={lire,med,qu,r2,pc,wilson,engagements,RACINE};
