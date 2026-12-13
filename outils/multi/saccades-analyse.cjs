/* ===== L'ANALYSE DES SACCADES (14/12/2026, bots-saccades) : le relevé de dbgBotsTrace → l'irrégularité du pas de chaque rival =====
   Le pas d'une image = le déplacement de la caisse montrée entre deux images. On le compare à la moyenne (vectorielle) des pas sur ±4 images :
   irr = |pas − moyenne| (m), en % de la moyenne ; retour en arrière = pas opposé à la moyenne ; arrêt = pas < 10 % de la moyenne (> 1 m) ; saut = irr > max(1 m, 1,5 × moyenne).
   « monde » = la place dans la scène ; « écran » = la place moins celle de la caméra (ce que l'œil voit bouger). Aussi : la régularité des images (rAF)
   et l'écart entre le pas de l'heure commune (Date.now) et celui de l'image (rAF), en ms.
   node outils/multi/saccades-analyse.cjs outils/multi/mesures/saccades-<tag>.json */
'use strict';
const K=4;
const q=(a,p)=>{ if(!a.length)return null; const b=a.slice().sort((x,y)=>x-y); return +b[Math.min(b.length-1,Math.floor(p*b.length))].toFixed(3); };
function analyse(L){
  const series={}; /* id → [{i,now,t,p:[x,y,z],c:[x,y,z]}] */
  L.forEach(function(f,i){ for(let k=5;k+3<f.length;k+=4)(series[f[k]]=series[f[k]]||[]).push({i:i,now:f[0],t:f[1],p:[f[k+1],f[k+2],f[k+3]],c:[f[2],f[3],f[4]]}); });
  const R={images:L.length,dNow:[],dEcartT:[]};
  for(let i=1;i<L.length;i++){ const a=L[i]-0; R.dNow.push(L[i][0]-L[i-1][0]); R.dEcartT.push((L[i][1]-L[i-1][1])-(L[i][0]-L[i-1][0])); }
  const tous={monde:{irr:[],rel:[],arr:0,sauts:0,arrets:0,n:0,pas:[]},ecran:{irr:[],rel:[],arr:0,sauts:0,arrets:0,n:0,pas:[]}};
  for(const id in series){
    const S=series[id];
    /* des morceaux d'images consécutives */
    let deb=0;
    for(let j=1;j<=S.length;j++){
      if(j<S.length&&S[j].i===S[j-1].i+1)continue;
      const M=S.slice(deb,j); deb=j;
      if(M.length<2*K+3)continue;
      for(const sorte of ['monde','ecran']){
        const P=M.map(function(m){ return sorte==='monde'?m.p:[m.p[0]-m.c[0],m.p[1]-m.c[1],m.p[2]-m.c[2]]; });
        const st=[]; for(let k=1;k<P.length;k++)st.push([P[k][0]-P[k-1][0],P[k][1]-P[k-1][1],P[k][2]-P[k-1][2]]);
        const T=tous[sorte];
        for(let k=K;k<st.length-K;k++){
          const mv=[0,0,0]; for(let u=k-K;u<=k+K;u++){ mv[0]+=st[u][0]; mv[1]+=st[u][1]; mv[2]+=st[u][2]; } mv[0]/=2*K+1; mv[1]/=2*K+1; mv[2]/=2*K+1;
          const m=Math.hypot(mv[0],mv[1],mv[2]),s=st[k],irr=Math.hypot(s[0]-mv[0],s[1]-mv[1],s[2]-mv[2]);
          T.n++; T.irr.push(irr); T.pas.push(m); if(m>.3)T.rel.push(irr/m*100);
          if(m>.2&&s[0]*mv[0]+s[1]*mv[1]+s[2]*mv[2]<0)T.arr++;
          if(irr>Math.max(1,1.5*m))T.sauts++;
          if(m>1&&Math.hypot(s[0],s[1],s[2])<.1*m)T.arrets++; /* la caisse s'arrête net une image (prolongation coupée) */
        }
      }
    }
  }
  const out={images:R.images,rivaux:Object.keys(series).length,imageMs:{med:q(R.dNow,.5),p05:q(R.dNow,.05),p95:q(R.dNow,.95)},
    heureMoinsImageMs:{p05:q(R.dEcartT,.05),med:q(R.dEcartT,.5),p95:q(R.dEcartT,.95),absMoy:+(R.dEcartT.reduce((a,b)=>a+Math.abs(b),0)/Math.max(1,R.dEcartT.length)).toFixed(2)}};
  for(const sorte of ['monde','ecran']){ const T=tous[sorte];
    out[sorte]={pas:T.n,pasMoyen_m:q(T.pas,.5),irr_m:{med:q(T.irr,.5),p95:q(T.irr,.95),max:q(T.irr,1)},irr_pc:{med:q(T.rel,.5),p95:q(T.rel,.95)},
      retours:T.arr,sauts:T.sauts,arrets:T.arrets,sautsPour1000:+(T.sauts*1000/Math.max(1,T.n)).toFixed(1)}; }
  return out;
}
module.exports=analyse;
if(require.main===module){ const d=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8')); console.log(JSON.stringify(analyse(d.L||d),null,1)); }
