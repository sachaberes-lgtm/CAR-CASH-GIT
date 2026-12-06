/* ===== LA MAIN DE ROBOT DORÉE (6/12/2026, ch7 : « une main de robot dorée descend au-dessus, prête à allumer tous les barreaux… puis se retire ») =====
   Un dessin en pixels, fabriqué à chaque image à partir de formes simples (avant-bras, poignet, paume, quatre doigts en trois phalanges, pouce) :
   chaque case de la grille est éclairée comme un objet en relief, puis la grille est agrandie sans lissage. La main peut donc bouger ses doigts
   (s'ouvrir, se refermer) sans qu'on redessine un seul pixel à la main.
   Pure : la même image pour les mêmes réglages (aucun hasard, aucune horloge).
   Utilisation : CH7.mainRobot.dessiner(ctx, {x, y, case:8, ouverture:1, ferme:0, lueur:0, terni:0, avantBras:90, led:1, angle:0})
     x, y        : le centre de la paume, en pixels de l'image
     case        : taille d'une case de la grille, en pixels de l'image (8 en 1080p ; 16 en rendu 4K)
     ouverture   : écart des doigts, 0 serré → 1 grand ouvert
     ferme       : 0 doigts tendus → 1 poing
     lueur       : halo doré autour de la main (0 → 1)
     terni       : l'or qui se ternit (0 → 1)
     avantBras   : longueur de l'avant-bras, en cases (pour qu'il sorte du cadre)
     led         : les petites lumières cyan des articulations (0 → 1)
   Les couleurs sont provisoires : elles suivront la charte commune (`charte/`) quand elle sera livrée. */
(function(racine){
'use strict';

const OR={contour:[30,15,0],joint:[74,42,0],fonce:[138,82,0],moyen:[201,138,16],or:[255,194,58],clair:[255,226,122],eclat:[255,243,192]};
const BRONZE={fonce:[58,36,0],moyen:[107,67,0],or:[168,115,15],clair:[217,166,64],eclat:[255,226,150]};
const TERNI=[96,84,70];
const LED=[94,230,255];

function melange(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}

/* ===== LES FORMES (en cases ; la paume est au centre, les doigts vers le bas) ===== */
function formes(o){
  const F=[];
  const L=o.avantBras;
  F.push({t:'cap',a:[0,-14],b:[0,-14-L],r:8.2,p:'bras'});
  F.push({t:'rond',c:[0,-15.5],r:7.6,p:'poignet',joint:1,led:1});
  F.push({t:'boite',c:[0,-1],h:[12.5,10.5],r:4,p:'paume'});
  const doigts=[
    {x:-9.6,ang:-0.17,lg:[10,8,6],r:3.3},
    {x:-3.2,ang:-0.055,lg:[11,8.5,6.5],r:3.4},
    {x:3.2,ang:0.06,lg:[10,8,6],r:3.3},
    {x:9.6,ang:0.18,lg:[8,6.5,5],r:2.9}
  ];
  const ouv=o.ouverture, fer=o.ferme;
  doigts.forEach(function(d,i){
    let x=d.x*(0.92+0.08*ouv), y=9.2, a=d.ang*(0.35+0.9*ouv);
    F.push({t:'rond',c:[x,y],r:d.r+0.9,p:'j'+i+'0',joint:1,led:1});
    for(let k=0;k<3;k++){
      const pli=fer*(0.9+0.35*k);                       /* le doigt se replie : vu de dos, la phalange raccourcit */
      const lg=d.lg[k]*Math.max(0.12,Math.cos(Math.min(1.45,pli)));
      a+= (k===0?0:-a*0.25*fer);                         /* repliés, les doigts se resserrent */
      const nx=x+Math.sin(a)*lg, ny=y+Math.cos(a)*lg;
      const r=d.r*(1-0.1*k);
      F.push({t:'cap',a:[x,y],b:[nx,ny],r:r,p:'d'+i+k});
      if(k<2)F.push({t:'rond',c:[nx,ny],r:r+0.55,p:'j'+i+(k+1),joint:1});
      x=nx;y=ny;
    }
  });
  /* le pouce, sur le côté gauche, vers le bas et l'extérieur ; refermé, il passe sous la paume */
  let tx=-12.2, ty=-2, ta=-0.95+0.75*fer-0.15*(1-ouv);
  F.push({t:'rond',c:[tx,ty],r:4.4,p:'jp0',joint:1,led:1});
  const lp=[8.5,7];
  for(let k=0;k<2;k++){
    const lg=lp[k]*Math.max(0.2,Math.cos(Math.min(1.3,fer*0.7*(k+1))));
    const nx=tx+Math.sin(ta)*lg, ny=ty+Math.cos(ta)*lg;
    F.push({t:'cap',a:[tx,ty],b:[nx,ny],r:3.6-0.4*k,p:'p'+k});
    if(k===0)F.push({t:'rond',c:[nx,ny],r:3.9,p:'jp1',joint:1});
    tx=nx;ty=ny;ta+=0.25+0.4*fer;
  }
  return F;
}

/* distance signée d'une case à une forme ; renvoie aussi la normale dans le plan et l'épaisseur */
function distance(f,x,y,sortie){
  if(f.t==='cap'){
    const ax=f.a[0],ay=f.a[1],bx=f.b[0]-ax,by=f.b[1]-ay;
    const l2=bx*bx+by*by||1e-6;
    let h=((x-ax)*bx+(y-ay)*by)/l2;h=h<0?0:h>1?1:h;
    const dx=x-(ax+bx*h),dy=y-(ay+by*h);const d=Math.sqrt(dx*dx+dy*dy);
    sortie.nx=d>1e-6?dx/d:0;sortie.ny=d>1e-6?dy/d:0;sortie.ep=f.r;sortie.u=h;
    return d-f.r;
  }
  if(f.t==='rond'){
    const dx=x-f.c[0],dy=y-f.c[1];const d=Math.sqrt(dx*dx+dy*dy);
    sortie.nx=d>1e-6?dx/d:0;sortie.ny=d>1e-6?dy/d:0;sortie.ep=f.r;sortie.u=0;
    return d-f.r;
  }
  /* boîte arrondie */
  const qx=Math.abs(x-f.c[0])-(f.h[0]-f.r),qy=Math.abs(y-f.c[1])-(f.h[1]-f.r);
  const mx=Math.max(qx,0),my=Math.max(qy,0);
  const ext=Math.sqrt(mx*mx+my*my), int=Math.min(Math.max(qx,qy),0);
  const sx=Math.sign(x-f.c[0])||1, sy=Math.sign(y-f.c[1])||1;
  if(ext>0){sortie.nx=mx/ext*sx;sortie.ny=my/ext*sy;}
  else if(qx>qy){sortie.nx=sx;sortie.ny=0;}else{sortie.nx=0;sortie.ny=sy;}
  sortie.ep=f.r+0.5;sortie.u=0;
  return ext+int-f.r;
}

const LUM=(function(){const l=[-0.45,-0.62,0.65];const n=Math.hypot(l[0],l[1],l[2]);return [l[0]/n,l[1]/n,l[2]/n];})();

/* ===== LA GRILLE ===== */
let toile=null, toileLueur=null;
function grille(o){
  const F=formes(o);
  const x0=-30, x1=30, y0=-16-o.avantBras-10, y1=44;
  const W=x1-x0, H=y1-y0;
  const pal=o.terni>0?{}:OR;
  const P=o.terni>0?Object.keys(OR).reduce(function(m,k){m[k]=melange(OR[k],k==='contour'?OR[k]:TERNI,o.terni*0.75);return m;},pal):OR;
  const B=o.terni>0?Object.keys(BRONZE).reduce(function(m,k){m[k]=melange(BRONZE[k],TERNI,o.terni*0.6);return m;},{}):BRONZE;
  const donnees=new Uint8ClampedArray(W*H*4);
  const forme=new Int16Array(W*H).fill(-1), dist=new Float32Array(W*H);
  const s={};
  const ombre=new Float32Array(W*H);
  const ns=new Float32Array(W*H*3);
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const x=x0+i+0.5,y=y0+j+0.5;let best=1e9,bi=-1,bnx=0,bny=0,bep=1,bu=0;
    for(let k=0;k<F.length;k++){
      const d=distance(F[k],x,y,s);
      /* une articulation passe devant ; sinon la forme la plus profonde gagne */
      const prio=F[k].joint?d-0.6:d;
      if(prio<best){best=prio;bi=k;bnx=s.nx;bny=s.ny;bep=s.ep;bu=s.u;}
    }
    const n=j*W+i;forme[n]=bi;dist[n]=F[bi].joint?best+0.6:best;
    const prof=Math.min(1,Math.max(0,-dist[n]/Math.max(1.5,Math.min(bep,4.5))));
    const e=1-prof;const nz=Math.sqrt(Math.max(0,1-e*e));
    ns[n*3]=bnx*e;ns[n*3+1]=bny*e;ns[n*3+2]=nz;ombre[n]=bu;
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const n=j*W+i,q=n*4,d=dist[n];
    if(d>=0){
      /* le contour : une case hors de la main, collée à elle */
      let pres=false;
      if(d<1.15){pres=true;}
      if(pres){const c=P.contour;donnees[q]=c[0];donnees[q+1]=c[1];donnees[q+2]=c[2];donnees[q+3]=255;}
      continue;
    }
    const f=F[forme[n]];
    const nx=ns[n*3],ny=ns[n*3+1],nz=ns[n*3+2];
    let v=0.22+0.78*Math.max(0,nx*LUM[0]+ny*LUM[1]+nz*LUM[2]);
    const hz=nz+LUM[2], hx=nx+LUM[0], hy=ny+LUM[1];
    const spec=(nx*LUM[0]+ny*LUM[1]+nz*LUM[2])>0.965;
    /* une couture entre deux pièces (le robot est fait de plaques) */
    let couture=false;
    const voisins=[[1,0],[0,1],[-1,0],[0,-1]];
    for(let k=0;k<4;k++){const ii=i+voisins[k][0],jj=j+voisins[k][1];
      if(ii<0||jj<0||ii>=W||jj>=H)continue;const m=jj*W+ii;
      if(dist[m]<0&&forme[m]!==forme[n]&&F[forme[m]].p!==f.p&&(k<2)){couture=true;}}
    /* les plaques de l'avant-bras : une bande toutes les 9 cases */
    if(f.p==='bras'){const yy=y0+j+0.5;const t=(-14-yy);if(t>4&&(t%9)<1)couture=true;
      if(Math.abs(x0+i+0.5)<1&&t>4)v*=0.86;}
    const pal=f.joint?B:P;
    let c;
    if(couture)c=f.joint?B.fonce:P.joint;
    else if(spec)c=f.joint?B.eclat:P.eclat;
    else if(v<0.36)c=f.joint?B.fonce:P.fonce;
    else if(v<0.58)c=f.joint?B.moyen:P.moyen;
    else if(v<0.8)c=f.joint?B.or:P.or;
    else c=f.joint?B.clair:P.clair;
    /* la diode cyan au centre des grosses articulations */
    if(f.led&&o.led>0&&!couture){const dc=Math.hypot(x0+i+0.5-f.c[0],y0+j+0.5-f.c[1]);
      if(dc<(f.p==='poignet'?2.2:1.0))c=melange(c,LED,o.led);}
    donnees[q]=c[0];donnees[q+1]=c[1];donnees[q+2]=c[2];donnees[q+3]=255;
  }
  return {W:W,H:H,x0:x0,y0:y0,img:new ImageData(donnees,W,H)};
}

function preparerToile(W,H){
  const fabriquer=function(w,h){if(typeof document==='undefined')return new OffscreenCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
  /* une toile neuve à chaque image : réutiliser une toile retouchée par putImageData puis la redessiner casse la toile du film dans
     Chrome (mesuré le 6/12 : la seconde image avec la main devient transparente pour de bon, même après reset()) */
  toile=fabriquer(W,H);
  return toile;
}

/* deux flous en boîte (3 passes chacun, rayons 2 et 6 cases) de la main, additionnés : un halo serré et un halo large */
let toileHalo=null;
function flouBoite(src,w,h,r){
  const tmp=new Float32Array(w*h*4),dst=new Float32Array(w*h*4);let a=src,b=tmp;
  for(let passe=0;passe<3;passe++){
    for(let y=0;y<h;y++)for(let c=0;c<4;c++){let s=0;for(let x=-r;x<=r;x++){const xx=x<0?0:x>=w?w-1:x;s+=a[(y*w+xx)*4+c];}
      for(let x=0;x<w;x++){b[(y*w+x)*4+c]=s/(2*r+1);const x1=x+r+1,x0=x-r;s+=a[(y*w+(x1>=w?w-1:x1))*4+c]-a[(y*w+(x0<0?0:x0))*4+c];}}
    const c2=(b===tmp)?dst:tmp;
    for(let x=0;x<w;x++)for(let c=0;c<4;c++){let s=0;for(let y=-r;y<=r;y++){const yy=y<0?0:y>=h?h-1:y;s+=b[(yy*w+x)*4+c];}
      for(let y=0;y<h;y++){c2[(y*w+x)*4+c]=s/(2*r+1);const y1=y+r+1,y0=y-r;s+=b[((y1>=h?h-1:y1)*w+x)*4+c]-b[((y0<0?0:y0)*w+x)*4+c];}}
    a=c2;b=(c2===dst)?tmp:dst;
  }
  return a;
}
function halo(g){
  const M=14,w=g.W+2*M,h=g.H+2*M;
  const src=new Float32Array(w*h*4);const d=g.img.data;
  for(let j=0;j<g.H;j++)for(let i=0;i<g.W;i++){const q=(j*g.W+i)*4,p=((j+M)*w+i+M)*4;const al=d[q+3]/255;
    src[p]=d[q]*al;src[p+1]=d[q+1]*al;src[p+2]=d[q+2]*al;src[p+3]=al;}
  const a=flouBoite(src,w,h,2),b=flouBoite(src,w,h,6);
  const out=new Uint8ClampedArray(w*h*4);
  for(let n=0;n<w*h;n++){const p=n*4;
    out[p]=Math.min(255,a[p]*1.1+b[p]*0.9);out[p+1]=Math.min(255,a[p+1]*1.0+b[p+1]*0.75);out[p+2]=Math.min(255,a[p+2]*0.7+b[p+2]*0.4);out[p+3]=255;}
  const fab=function(W,H){if(typeof document==='undefined')return new OffscreenCanvas(W,H);const c=document.createElement('canvas');c.width=W;c.height=H;return c;};
  toileHalo=fab(w,h);
  toileHalo.getContext('2d').putImageData(new ImageData(out,w,h),0,0);
  return {toile:toileHalo,marge:M};
}

function dessiner(ctx,o){
  o=Object.assign({x:0,y:0,case:8,ouverture:1,ferme:0,lueur:0,terni:0,avantBras:90,led:1,angle:0},o||{});
  const g=grille(o);
  const C=o.case;
  ctx.save();
  ctx.translate(Math.round(o.x),Math.round(o.y));
  if(o.angle)ctx.rotate(o.angle);
  ctx.imageSmoothingEnabled=false;
  if(o.lueur>0){
    /* le halo : la main floutée sur sa petite grille (flou calculé ici, pas `ctx.filter` : un grand flou fait perdre la toile au
       navigateur sans fenêtre), agrandie avec lissage, en lumière ajoutée */
    const h=halo(g);
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
    ctx.globalAlpha=Math.min(1,o.lueur);
    ctx.drawImage(h.toile,(g.x0-h.marge)*C,(g.y0-h.marge)*C,(g.W+2*h.marge)*C,(g.H+2*h.marge)*C);
    ctx.restore();ctx.imageSmoothingEnabled=false;
  }
  /* les cases, en rectangles (par plages d'une même couleur sur une rangée) plutôt qu'un drawImage agrandi : mesuré le 6/12, une toile
     agrandie sans lissage, redessinée par-dessus l'échelle, casse la toile du film dans Chrome à la seconde image */
  const d=g.img.data;
  for(let j=0;j<g.H;j++){let i=0;
    while(i<g.W){const q=(j*g.W+i)*4;if(d[q+3]===0){i++;continue;}
      let k=i+1;while(k<g.W){const q2=(j*g.W+k)*4;if(d[q2+3]===0||d[q2]!==d[q]||d[q2+1]!==d[q+1]||d[q2+2]!==d[q+2])break;k++;}
      ctx.fillStyle='rgb('+d[q]+','+d[q+1]+','+d[q+2]+')';ctx.fillRect((g.x0+i)*C,(g.y0+j)*C,(k-i)*C+0.5,C+0.5);i=k;}
  }
  ctx.restore();
  /* le bout des doigts (pour qui veut faire partir une lumière de là) */
  return {bout:[o.x,o.y+28*C]};
}

const API={dessiner:dessiner,formes:formes,OR:OR};
racine.CH7=racine.CH7||{};racine.CH7.mainRobot=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
