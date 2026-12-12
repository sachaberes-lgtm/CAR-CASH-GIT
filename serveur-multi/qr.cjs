/* ===== UN QR CODE, SANS DÉPENDANCE (jalon 6, 2026-12-11) =====
   L'adresse d'un tunnel rapide fait 60 à 80 caractères tirés au hasard : la taper sur un téléphone est le premier endroit où une répétition rate.
   tunnel.cjs dessine donc l'adresse en QR code dans une page que le PC affiche ; le téléphone la vise avec son appareil photo.
     matrice(texte) → {N, m:[lignes de 0/1]}        svg(texte, {marge, couleur}) → le dessin (texte SVG)
   Le strict nécessaire de la norme : mode octets, correction M, versions 1 à 9 (jusqu'à 180 octets), les 8 masques jugés par leurs pénalités.
   Vérifié en relisant ses dessins avec un décodeur (jsQR) sur des adresses de 20 à 180 octets : tests/qr.cjs. */
'use strict';
/* par version : les octets de correction par bloc, puis la taille de chaque bloc de données (correction M) ; les centres des mires d'alignement */
const BLOCS={1:[10,[16]],2:[16,[28]],3:[26,[44]],4:[18,[32,32]],5:[24,[43,43]],6:[16,[27,27,27,27]],7:[18,[31,31,31,31]],8:[22,[38,38,39,39]],9:[22,[36,36,36,37,37]]};
const MIRES={1:[],2:[6,18],3:[6,22],4:[6,26],5:[6,30],6:[6,34],7:[6,22,38],8:[6,24,42],9:[6,26,46]};
const MASQUES=[
  function(x,y){ return (x+y)%2===0; },function(x,y){ return y%2===0; },function(x,y){ return x%3===0; },function(x,y){ return (x+y)%3===0; },
  function(x,y){ return (Math.floor(x/3)+Math.floor(y/2))%2===0; },function(x,y){ return x*y%2+x*y%3===0; },
  function(x,y){ return (x*y%2+x*y%3)%2===0; },function(x,y){ return ((x+y)%2+x*y%3)%2===0; }];

/* le corps de Galois à 256 éléments (polynôme 0x11D) et la correction de Reed-Solomon */
const EXP=new Uint8Array(512),LOG=new Uint8Array(256);
(function(){ let x=1; for(let i=0;i<255;i++){ EXP[i]=x; LOG[x]=i; x<<=1; if(x&256)x^=0x11D; } for(let i=255;i<512;i++)EXP[i]=EXP[i-255]; })();
function fois(a,b){ return a&&b?EXP[LOG[a]+LOG[b]]:0; }
function correction(donnees,n){
  let g=[1];
  for(let i=0;i<n;i++){ const h=new Array(g.length+1).fill(0); for(let j=0;j<g.length;j++){ h[j]^=g[j]; h[j+1]^=fois(g[j],EXP[i]); } g=h; }
  const r=new Array(n).fill(0);
  for(const d of donnees){ const f=d^r[0]; r.shift(); r.push(0); for(let j=0;j<n;j++)r[j]^=fois(g[j+1],f); }
  return r;
}

function matrice(texte){
  const octets=Array.from(Buffer.from(String(texte),'utf8'));
  let v=0; for(let k=1;k<=9&&!v;k++){ if(octets.length+2<=BLOCS[k][1].reduce(function(a,b){ return a+b; },0))v=k; }
  if(!v)throw new Error('texte trop long pour ce QR code ('+octets.length+' octets, 180 au plus)');
  const ec=BLOCS[v][0],tailles=BLOCS[v][1],cap=tailles.reduce(function(a,b){ return a+b; },0);
  /* le train de bits : mode octets (0100), la longueur sur 8 bits, les octets, la fin (0000), puis le bourrage */
  const bits=[],pousse=function(val,n){ for(let i=n-1;i>=0;i--)bits.push((val>>i)&1); };
  pousse(4,4); pousse(octets.length,8); for(const o of octets)pousse(o,8);
  for(let i=0;i<4&&bits.length<cap*8;i++)bits.push(0);
  while(bits.length%8)bits.push(0);
  const donnees=[]; for(let i=0;i<bits.length;i+=8){ let o=0; for(let j=0;j<8;j++)o=(o<<1)|bits[i+j]; donnees.push(o); }
  for(let i=0;donnees.length<cap;i++)donnees.push(i%2?0x11:0xEC);
  /* les blocs, leur correction, l'entrelacement */
  const blocs=[],corr=[]; let p=0;
  for(const t of tailles){ const b=donnees.slice(p,p+t); p+=t; blocs.push(b); corr.push(correction(b,ec)); }
  const flux=[],plusLong=Math.max.apply(null,tailles);
  for(let i=0;i<plusLong;i++)for(const b of blocs)if(i<b.length)flux.push(b[i]);
  for(let i=0;i<ec;i++)for(const c of corr)flux.push(c[i]);

  const N=17+4*v,M=[],R=[]; /* M : les modules (1 = noir) ; R : les cases des motifs fixes, que les données et le masque ne touchent pas */
  for(let y=0;y<N;y++){ M.push(new Uint8Array(N)); R.push(new Uint8Array(N)); }
  const pose=function(x,y,noir){ M[y][x]=noir?1:0; R[y][x]=1; };
  /* les trois repères et leur marge blanche */
  const repere=function(cx,cy){ for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){ const x=cx+dx,y=cy+dy; if(x<0||y<0||x>=N||y>=N)continue; const d=Math.max(Math.abs(dx),Math.abs(dy)); pose(x,y,d!==2&&d!==4); } };
  repere(3,3); repere(N-4,3); repere(3,N-4);
  /* les mires d'alignement (AVANT les pointillés : celles de la ligne 6 les recouvrent, à l'identique) */
  for(const cy of MIRES[v])for(const cx of MIRES[v]){ if(R[cy][cx])continue; for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++)pose(cx+dx,cy+dy,Math.max(Math.abs(dx),Math.abs(dy))!==1); }
  /* les pointillés, le module noir, les cases du format */
  for(let i=8;i<N-8;i++){ if(!R[6][i])pose(i,6,i%2===0); if(!R[i][6])pose(6,i,i%2===0); }
  pose(8,N-8,1);
  for(let i=0;i<9;i++){ R[8][i]=1; R[i][8]=1; }
  for(let i=0;i<8;i++){ R[8][N-1-i]=1; R[N-1-i][8]=1; }
  /* le numéro de version, écrit deux fois (à partir de la version 7) */
  if(v>=7){ let r=v; for(let i=0;i<12;i++)r=(r<<1)^((r>>>11)*0x1F25); const bv=(v<<12)|r;
    for(let i=0;i<18;i++){ const b=(bv>>>i)&1,a=N-11+i%3,c=Math.floor(i/3); pose(a,c,b); pose(c,a,b); } }
  /* les données, en zigzag depuis le coin bas-droit, deux colonnes à la fois */
  let k=0; const nb=flux.length*8;
  for(let droite=N-1;droite>=1;droite-=2){
    if(droite===6)droite=5;
    for(let vert=0;vert<N;vert++)for(let j=0;j<2;j++){
      const x=droite-j,y=((droite+1)&2)===0?N-1-vert:vert;
      if(R[y][x])continue;
      M[y][x]=k<nb?(flux[k>>>3]>>>(7-(k&7)))&1:0; k++;
    }
  }
  /* le masque : celui des 8 qui donne le dessin le plus lisible (le moins de pénalités) */
  const format=function(Q,masque){
    let r=masque; for(let i=0;i<10;i++)r=(r<<1)^((r>>>9)*0x537); /* correction M = 00 : les 5 bits de format sont le numéro du masque */
    const f=((masque<<10)|r)^0x5412,b=function(i){ return (f>>>i)&1; };
    for(let i=0;i<=5;i++)Q[i][8]=b(i);
    Q[7][8]=b(6); Q[8][8]=b(7); Q[8][7]=b(8);
    for(let i=9;i<15;i++)Q[8][14-i]=b(i);
    for(let i=0;i<8;i++)Q[8][N-1-i]=b(i);
    for(let i=8;i<15;i++)Q[N-15+i][8]=b(i);
    Q[N-8][8]=1;
  };
  const penalite=function(Q){
    let s=0;
    for(let a=0;a<2;a++)for(let i=0;i<N;i++){
      const g=function(j){ return a?Q[j][i]:Q[i][j]; }; let suite=1,ligne='';
      for(let j=0;j<N;j++)ligne+=g(j);
      for(let j=1;j<=N;j++){ if(j<N&&g(j)===g(j-1))suite++; else{ if(suite>=5)s+=suite-2; suite=1; } }
      for(let j=0;j+11<=N;j++){ const t=ligne.substr(j,11); if(t==='10111010000'||t==='00001011101')s+=40; }
    }
    for(let y=0;y<N-1;y++)for(let x=0;x<N-1;x++){ const c=Q[y][x]; if(c===Q[y][x+1]&&c===Q[y+1][x]&&c===Q[y+1][x+1])s+=3; }
    let noirs=0; for(let y=0;y<N;y++)for(let x=0;x<N;x++)noirs+=Q[y][x];
    return s+Math.floor(Math.abs(noirs*20-N*N*10)/(N*N))*10;
  };
  let mieux=null,note=Infinity;
  for(let m=0;m<8;m++){
    const Q=M.map(function(l){ return Uint8Array.from(l); });
    for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!R[y][x]&&MASQUES[m](x,y))Q[y][x]^=1;
    format(Q,m);
    const s=penalite(Q); if(s<note){ note=s; mieux=Q; }
  }
  return {N:N,version:v,m:mieux};
}

function svg(texte,o){
  o=o||{}; const q=matrice(texte),marge=o.marge==null?4:o.marge,T=q.N+2*marge; let d='';
  for(let y=0;y<q.N;y++)for(let x=0;x<q.N;x++)if(q.m[y][x])d+='M'+(x+marge)+' '+(y+marge)+'h1v1h-1z';
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+T+' '+T+'" shape-rendering="crispEdges"><rect width="'+T+'" height="'+T+'" fill="#fff"/><path d="'+d+'" fill="'+(o.couleur||'#000')+'"/></svg>';
}

module.exports={matrice:matrice,svg:svg};
