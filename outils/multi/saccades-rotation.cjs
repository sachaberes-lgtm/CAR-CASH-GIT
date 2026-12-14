/* ===== L'ORIENTATION ET LA HAUTEUR DES RIVAUX, IMAGE PAR IMAGE (14/12/2026, bots-saccades vague 3) =====
   Lit un relevé de banc-bots-saccades.cjs (X : dbgBotsTrace('x'), orientation montrée en x[8..11]) et rend, pour l'angle tourné d'une image à l'autre
   (degrés) et pour le pas en hauteur (m) : l'écart à la moyenne glissante ±4 images (médiane, p95), les « à-coups » (écart > max(3°, 1,5 × moyenne) ;
   en hauteur > max(0,5 m, 1,5 × moyenne)), séparés AU SOL / EN VOL / À LA REPRISE (les 10 images autour d'un passage vol → sol).
   node outils/multi/saccades-rotation.cjs outils/multi/mesures/saccades-<tag>.json */
'use strict';
const K=4,q=(a,p)=>{ if(!a.length)return null; const b=a.slice().sort((x,y)=>x-y); return +b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(3); };
function analyse(D){
  const ser={}; for(const x of D.X||[])if(x.length>=12)(ser[x[1]]=ser[x[1]]||[]).push(x);
  const pos={}; (D.L||[]).forEach(function(f,i){ for(let k=5;k+3<f.length;k+=4)pos[i+'|'+f[k]]=f[k+2]; });
  const G={}; const g=function(n){ return G[n]||(G[n]={rot:[],rotI:[],acR:0,haut:[],hautI:[],acH:0,n:0}); };
  for(const id in ser){
    const S=ser[id];
    const ang=[],dy=[],etat=[];
    for(let j=1;j<S.length;j++){
      if(S[j][0]!==S[j-1][0]+1){ ang.push(null); dy.push(null); etat.push(null); continue; }
      const a=S[j],b=S[j-1],d=Math.min(1,Math.abs(a[8]*b[8]+a[9]*b[9]+a[10]*b[10]+a[11]*b[11]));
      ang.push(2*Math.acos(d)*180/Math.PI);
      const y1=pos[a[0]+'|'+id],y0=pos[b[0]+'|'+id]; dy.push(y1!=null&&y0!=null?y1-y0:null);
      etat.push(a[6]?'vol':'sol');
    }
    /* la reprise : 5 images de part et d'autre d'un passage vol → sol */
    const rep=new Set(); for(let j=1;j<etat.length;j++)if(etat[j-1]==='vol'&&etat[j]==='sol')for(let u=j-5;u<=j+5;u++)rep.add(u);
    for(let j=K;j<ang.length-K;j++){
      let ok=true,mA=0,mY=0; for(let u=j-K;u<=j+K;u++){ if(ang[u]==null||dy[u]==null){ ok=false; break; } mA+=ang[u]; mY+=dy[u]; } if(!ok)continue;
      mA/=2*K+1; mY/=2*K+1;
      const T=g(rep.has(j)?'reprise':etat[j]),eA=Math.abs(ang[j]-mA),eY=Math.abs(dy[j]-mY);
      T.n++; T.rot.push(mA); T.rotI.push(eA); if(eA>Math.max(3,1.5*mA))T.acR++;
      T.haut.push(Math.abs(mY)); T.hautI.push(eY); if(eY>Math.max(.5,1.5*Math.abs(mY)))T.acH++;
    }
  }
  const out={}; for(const k in G){ const T=G[k]; out[k]={images:T.n,tourne_deg:q(T.rot,.5),rotIrr_deg:{med:q(T.rotI,.5),p95:q(T.rotI,.95),max:q(T.rotI,1)},acoupsRot:T.acR,
    hautIrr_m:{med:q(T.hautI,.5),p95:q(T.hautI,.95),max:q(T.hautI,1)},acoupsHaut:T.acH}; }
  return out;
}
module.exports=analyse;
if(require.main===module)for(const f of process.argv.slice(2)){ console.log(f.replace(/.*saccades-/,''),JSON.stringify(analyse(JSON.parse(require('fs').readFileSync(f,'utf8'))))); }
