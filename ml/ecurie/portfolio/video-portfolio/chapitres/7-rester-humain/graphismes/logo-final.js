/* ===== LE LOGO DE FIN (6/12/2026, ch7 : « logo CASH CAR en pixel or, en dessous CASH CAR · [NOM DU COLLECTIF] ») =====
   Le mot est écrit avec la police du jeu (Press Start 2P) à sa taille native de 8 pixels, lu pixel par pixel, puis chaque pixel devient un bloc
   d'or en relief : face dégradée (clair en haut, foncé en bas), arête claire en haut à gauche, épaisseur extrudée vers le bas, contour sombre,
   halo. L'entrée : les blocs tombent en place colonne par colonne, un éclair, puis un reflet qui balaie le mot.
   Pure : la même image pour le même temps.
   CH7.logo.dessiner(ctx, {cx, cy, bloc:17, t, texte:'CASH CAR', signature:'CASH CAR · [NOM DU COLLECTIF]', tSignature, opacite})
     t           : images depuis le début de l'entrée du logo (négatif = pas encore là)
     tSignature  : images depuis le début de l'entrée de la signature (négatif = pas encore là)
   Provisoire : quand la charte (`charte/`) livre son logo, c'est lui qui le remplace ; l'entrée et la signature restent. */
(function(racine){
'use strict';

const POLICE='"Press Start 2P"';
const cache={};
function fabriquer(w,h){if(typeof document==='undefined')return new OffscreenCanvas(w,h);const c=document.createElement('canvas');c.width=w;c.height=h;return c;}

/* le mot, en pixels de la police (une case = un pixel de la police à 8 px) */
function masque(texte){
  if(cache[texte])return cache[texte];
  const c=fabriquer(texte.length*8+8,16);const x=c.getContext('2d');
  x.fillStyle='#fff';x.font='8px '+POLICE;x.textBaseline='top';x.fillText(texte,0,0);
  const d=x.getImageData(0,0,c.width,c.height).data;
  let x0=1e9,x1=-1,y0=1e9,y1=-1;const P=[];
  for(let j=0;j<c.height;j++)for(let i=0;i<c.width;i++){if(d[(j*c.width+i)*4+3]>127){P.push([i,j]);if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;}}
  const W=x1-x0+1,H=y1-y0+1;const plein=new Uint8Array(W*H);
  P.forEach(function(p){plein[(p[1]-y0)*W+(p[0]-x0)]=1;});
  return (cache[texte]={W:W,H:H,plein:plein});
}

function lisse(k){k=k<0?0:k>1?1:k;return k*k*(3-2*k);}
function sortie(k){k=k<0?0:k>1?1:k;return 1-Math.pow(1-k,3);}

const C={contour:'#1e0f00',ep1:'#5a3300',ep2:'#7a4a00',haut:'#fff3c0',f0:'#ffe27a',f1:'#ffc23a',f2:'#e09a18',f3:'#b06f0a',arete:'#fffbe6',ombre:'#8a5200'};

function dessinerMot(ctx,m,o,t){
  const B=o.bloc, prof=Math.max(2,Math.round(B*0.42));
  const L=m.W*B, Hh=m.H*B;
  const ox=Math.round(o.cx-L/2), oy=Math.round(o.cy-Hh/2);
  /* l'entrée : par défaut chaque colonne tombe en 12 images, décalée ; `o.apparition(i,j)` (0 → 1) la remplace (le logo fait de lumière) */
  const parBloc=typeof o.apparition==='function';
  const tombe=function(i){const debut=i*0.55;return sortie((t-debut)/12);};
  const on=function(i,j){return i>=0&&j>=0&&i<m.W&&j<m.H&&m.plein[j*m.W+i];};
  const kb=function(i,j){return parBloc?Math.max(0,Math.min(1,o.apparition(i,j))):tombe(i);};
  const dyb=function(k){return parBloc?0:Math.round((1-k)*-B*6);};
  /* 1. le halo */
  const fin=parBloc?(o.tFin||0):m.W*0.55+12;
  const tout=sortie((t-fin+12)/20);
  if(tout>0){
    ctx.save();ctx.globalCompositeOperation='lighter';
    /* une ellipse serrée sur le mot (verdict essai v1 : le grand disque faisait une tache brune derrière le logo) */
    ctx.translate(o.cx,o.cy);ctx.scale(1,0.32);
    const g=ctx.createRadialGradient(0,0,0,0,0,L*0.6);
    g.addColorStop(0,'rgba(255,190,60,'+(0.2*tout*o.opacite)+')');g.addColorStop(0.55,'rgba(255,140,50,'+(0.07*tout*o.opacite)+')');g.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=g;ctx.fillRect(-L,-L,L*2,L*2);ctx.restore();
  }
  ctx.save();ctx.globalAlpha=o.opacite;
  for(let i=0;i<m.W;i++){
    /* 2. le contour */
    for(let j=0;j<m.H;j++){if(!on(i,j))continue;
      const k=kb(i,j);if(k<=0)continue;ctx.globalAlpha=o.opacite*Math.min(1,k*1.6);
      const x=ox+i*B,y=oy+j*B+dyb(k);
      ctx.fillStyle=C.contour;ctx.fillRect(x-2,y-2,B+4+prof*0.5,B+4+prof);
    }
  }
  for(let i=0;i<m.W;i++){
    /* l'épaisseur, vers le bas et la droite */
    for(let j=0;j<m.H;j++){if(!on(i,j))continue;
      const k=kb(i,j);if(k<=0)continue;ctx.globalAlpha=o.opacite*Math.min(1,k*1.6);
      const x=ox+i*B,y=oy+j*B+dyb(k);
      for(let p=prof;p>0;p--){ctx.fillStyle=p>prof*0.5?C.ep1:C.ep2;ctx.fillRect(x+Math.round(p*0.5),y+p,B,B);}
    }
  }
  /* 3. la face : dégradé par rangée (clair en haut → foncé en bas), arête claire là où rien n'est au-dessus */
  const rangs=[C.haut,C.f0,C.f0,C.f1,C.f1,C.f2,C.f2,C.f3,C.f3];
  for(let i=0;i<m.W;i++){
    for(let j=0;j<m.H;j++){if(!on(i,j))continue;
      const k=kb(i,j);if(k<=0)continue;ctx.globalAlpha=o.opacite*Math.min(1,k*1.6);
      const x=ox+i*B,y=oy+j*B+dyb(k);
      ctx.fillStyle=rangs[Math.min(rangs.length-1,Math.round(j/(m.H-1)*(rangs.length-1)))];ctx.fillRect(x,y,B,B);
      const a=Math.max(2,Math.round(B*0.16));
      if(!on(i,j-1)){ctx.fillStyle=C.arete;ctx.fillRect(x,y,B,a);}
      if(!on(i-1,j)){ctx.fillStyle='rgba(255,251,230,.55)';ctx.fillRect(x,y,a,B);}
      if(!on(i,j+1)){ctx.fillStyle=C.ombre;ctx.fillRect(x,y+B-a,B,a);}
    }
  }
  ctx.restore();
  /* 4. l'éclair d'arrivée et le reflet qui balaie */
  const eclair=Math.max(0,1-Math.abs(t-fin)/6);
  if(eclair>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=eclair*0.55*o.opacite;
    ctx.fillStyle='#fff4d0';
    for(let i=0;i<m.W;i++)for(let j=0;j<m.H;j++)if(on(i,j))ctx.fillRect(ox+i*B,oy+j*B,B,B);ctx.restore();}
  const balaie=(t-fin-14)/40;
  if(balaie>0&&balaie<1){
    const bx=ox-Hh+(L+Hh*2)*lisse(balaie), larg=B*3.2;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=0.75*o.opacite;
    for(let i=0;i<m.W;i++)for(let j=0;j<m.H;j++){if(!on(i,j))continue;
      const x=ox+i*B,y=oy+j*B;const d=Math.abs((x+(m.H*B-(y-oy)))-bx);
      if(d<larg){ctx.fillStyle='rgba(255,255,240,'+(1-d/larg)*0.8+')';ctx.fillRect(x,y,B,B);}}
    ctx.restore();
  }
  return {gauche:ox,droite:ox+L,haut:oy,bas:oy+Hh+prof};
}

function dessiner(ctx,o){
  o=Object.assign({cx:960,cy:470,bloc:17,t:0,texte:'CASH CAR',signature:'CASH CAR · [NOM DU COLLECTIF]',tSignature:-1,opacite:1,tailleSignature:24},o||{});
  if(o.t<0)return null;
  const m=masque(o.texte);
  const boite=dessinerMot(ctx,m,o,o.t);
  if(o.tSignature>=0&&o.signature){
    const k=sortie(o.tSignature/22);
    ctx.save();
    ctx.font=o.tailleSignature+'px '+POLICE;ctx.textAlign='center';ctx.textBaseline='top';
    const esp=Math.round(o.tailleSignature*(0.5-0.18*k));
    const y=Math.round(boite.bas+o.tailleSignature*2.2+(1-k)*10);
    if('letterSpacing' in ctx)ctx.letterSpacing=esp+'px';
    ctx.globalAlpha=k*o.opacite;
    /* un halo sombre derrière la signature, fondu de tous les côtés (une ellipse en dégradé, pas de bord franc : verdict essai v1 de la
       session chef). measureText compte déjà l'espacement quand letterSpacing existe. */
    const lw=ctx.measureText(o.signature).width+('letterSpacing' in ctx?0:o.signature.length*esp),ry=o.tailleSignature*1.5,rx=lw/2+o.tailleSignature*3;
    ctx.save();ctx.translate(o.cx,y+o.tailleSignature*0.5);ctx.scale(1,ry/rx);
    const gb=ctx.createRadialGradient(0,0,0,0,0,rx);gb.addColorStop(0,'rgba(5,3,12,.5)');gb.addColorStop(0.62,'rgba(5,3,12,.38)');gb.addColorStop(1,'rgba(5,3,12,0)');
    ctx.fillStyle=gb;ctx.fillRect(-rx,-rx,rx*2,rx*2);ctx.restore();
    ctx.shadowColor='rgba(255,170,60,.55)';ctx.shadowBlur=10;
    ctx.fillStyle='#fff3e0';ctx.fillText(o.signature,o.cx+Math.round(esp/2),y);
    ctx.restore();
  }
  return boite;
}

/* LE CARTON DE FIN : l'emplacement du nom du collectif (Sacha le donne au réveil ; aucun nom n'est inventé ici). Sans nom : le crochet.
   Le nom passe en capitales, comme le reste du carton. LARGEUR_MAX : la signature doit tenir dans le cadre avec ses marges (1 760 px sur
   1 920, à 42 px, la taille de la charte) ; la page de composition la mesure et refuse le film si elle déborde. */
const LARGEUR_MAX=1760;
function signature(nom){nom=String(nom||'').trim();return 'CASH CAR · '+(nom?nom.toUpperCase():'[NOM DU COLLECTIF]');}
function largeurSignature(ctx,texte,taille){ctx.save();ctx.font=taille+'px '+POLICE;const esp=Math.round(taille*0.32);
  if('letterSpacing' in ctx)ctx.letterSpacing=esp+'px';const l=ctx.measureText(texte).width+('letterSpacing' in ctx?0:texte.length*esp);ctx.restore();return Math.round(l);}

const API={dessiner:dessiner,masque:masque,signature:signature,largeurSignature:largeurSignature,LARGEUR_MAX:LARGEUR_MAX};
racine.CH7=racine.CH7||{};racine.CH7.logo=API;
if(typeof module!=='undefined'&&module.exports)module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
