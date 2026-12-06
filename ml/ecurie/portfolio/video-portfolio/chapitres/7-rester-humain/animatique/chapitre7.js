/* ===== L'ANIMATIQUE DU CHAPITRE 7 (6/12/2026, ch7 : « une animatique à montrer à Sacha ») =====
   CH7.rendre(ctx, f, {annotations}) dessine l'image f (0 à 2 999) du chapitre en 1920 × 1080. Pure : la même image pour le même f.
   Ce qui est déjà le vrai graphisme : la main de robot (`graphismes/main-robot.js`), le logo (`graphismes/logo-final.js`), le minutage.
   Ce qui est un REMPLAÇANT : l'échelle (viendra de ch3), les textes (viendront de la charte), et toutes les images du jeu, faites ici avec un
   petit monde 3D schématique (route, 16 voitures-boîtes, nuages, traînées) pour juger la mise en scène et le rythme, pas la beauté.
   Le découpage est dans `../DECOUPAGE.md` ; les numéros d'image ici sont les mêmes. */
(function(R){
'use strict';
const W=1920,H=1080;
const NEON0=1650, NT=3600/118;
const tn=function(k){return Math.round(NEON0+k*NT);};
const cl=function(x,a,b){a=a===undefined?0:a;b=b===undefined?1:b;return x<a?a:x>b?b:x;};
const lin=function(f,a,b){return cl((f-a)/(b-a));};
const lisse=function(k){k=cl(k);return k*k*(3-2*k);};
const sortie=function(k){k=cl(k);return 1-Math.pow(1-k,3);};
const entree=function(k){k=cl(k);return k*k*k;};
const mix=function(a,b,k){return a+(b-a)*k;};
function alea(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);}
const PAL={nuit:'#0a0616',nuit2:'#17132b',rose:'#f24aa0',violet:'#b07bff',violetF:'#6b3fd0',cyan:'#5ee6ff',or:'#ffd75e',orF:'#ffc23a',creme:'#fff3e0'};
const COUL=['#f24aa0','#5ee6ff','#b07bff','#ffd75e','#ff8a1f','#4f8cff','#22d6bd','#ff3b5c','#ffe9a0','#c77dff','#3bb4ff','#7d97ff','#ff6fd8','#8fffe0','#ffb04a','#e0e6ff'];
const POL='"Press Start 2P"';
const GRILLE={marge:96,col:144}; /* la grille des textes : marges de 96 px, 12 colonnes de 144 px */

/* ===== LA TABLE DU CHAPITRE (verdict de la session chef, nuit du 6/12 : B ramené de 15 à 10 s) =====
   Le petit monde de remplacement garde sa partition d'origine (images « anciennes », o) ; le chapitre (images f) la monte en coupes :
   B ne garde que trois moments (le plan large, le saut raté, le rattrapage au ralenti) ; la rafale passe à 16 temps ; la montée s'allonge. */
const N1=1350, tk=function(k){return Math.round(N1+k*3600/118);};      /* NÉON DRIVE, premier temps fort à 1 350 */
const C_FIN=tk(16), D_FIN=tk(24), ACCORD=tk(40), SIGN=tk(44), NOIR=2940;  /* 1 838, 2 082, 2 570, 2 692 */
function ancienne(f){
  if(f<900)return f;                                            /* A, puis B1 : le plan large */
  if(f<1050)return f+150;                                       /* B2 : le saut raté (ancien 1 050–1 200) */
  if(f<N1)return f+300;                                         /* B3–B5 : le rattrapage au ralenti, la nitro (ancien 1 350–1 650) */
  if(f<C_FIN)return 1650+(f-N1)*366/(C_FIN-N1);                 /* C : 16 temps sur la course de l'ancienne rafale */
  if(f<D_FIN)return 2016+(f-C_FIN);                             /* D : le temps arrêté */
  if(f<D_FIN+20)return 2260+(f-D_FIN);                          /* E1 : l'atterrissage */
  if(f<ACCORD)return 2280+(f-D_FIN-20)*346/(ACCORD-D_FIN-20);   /* E2 : la montée, plus lente */
  if(f<SIGN)return 2626+(f-ACCORD);                             /* E4 : le logo */
  if(f<NOIR)return 2748+(f-SIGN)*192/(NOIR-SIGN);               /* E5 : la signature, tenue */
  return f;                                                     /* E7 : le noir */
}
const PLANS=[
 [0,86,'A1','JEU : la meute · l\'échelle se replie en fenêtre · titre','ch3 : échelle ; charte : titre ; casting + studio : la meute (route 0)'],
 [86,210,'A2','JEU : la meute, l\'échelle en petite fenêtre','casting (meute) + studio (travelling latéral)'],
 [210,300,'A3','la main de robot, petite, descend sur la fenêtre (1,5 s)','ch7 : main de robot (surimpression)'],
 [300,336,'A4','NON. · la main et la fenêtre s\'en vont','charte : texte'],
 [336,450,'A5','JEU : la meute, plein écran · NON.','casting + studio'],
 [450,690,'A6','JEU : un bot à main humaine de près · RESTER HUMAIN.','casting (un bot qui corrige sa trajectoire) + studio ; charte : texte'],
 [690,750,'A7','JEU : on recule dans la meute','studio'],
 [750,900,'B1','JEU : la meute, travelling latéral · LES BOTS GARDENT UNE MAIN HUMAINE','casting (meute tout public, g6000740) + studio'],
 [900,1050,'B2','JEU : un saut raté','casting (une vraie chute sur la route 0) + studio'],
 [1050,1290,'B3','JEU : ralenti, il se rattrape','casting + studio (ralenti, images intermédiaires)'],
 [1290,1320,'B4','JEU : retour dans la meute','studio'],
 [1320,1350,'B5','silence · nitro','studio'],
 [tk(0),tk(1),'R1','NITRO','casting map par map / ch2'],[tk(1),tk(2),'R2','VRILLE','casting / ch2'],[tk(2),tk(3),'R3','NUAGE','casting / ch2'],
 [tk(3),tk(4),'R4','NÉONS','casting / ch2'],[tk(4),tk(5),'R5','PLANÈTE','casting / ch2'],[tk(5),tk(6),'R6','JADE','casting / ch2'],
 [tk(6),tk(7),'R7','GROTTE','casting / ch2'],[tk(7),tk(8),'R8','CANYON','casting / ch2'],[tk(8),tk(9),'R9','AILES · MER','casting / ch2'],
 [tk(9),tk(10),'R10','CROISEMENT','casting (meute)'],[tk(10),tk(11),'R13','VOLCAN','casting / ch2'],[tk(11),tk(12),'R14','PARIS','casting / ch2'],
 [tk(12),tk(13),'R15','FIGURE','casting / ch2'],[tk(13),tk(14),'R16','DÉPASSEMENT','casting (meute)'],
 [tk(14),Math.round(N1+14.5*3600/118),'R11a','NITRO SERRÉ','casting / ch2'],[Math.round(N1+14.5*3600/118),tk(15),'R11b','PIÈCES','casting / ch2'],
 [tk(15),tk(16),'R12','LA MEUTE DÉCOLLE','casting (meute) + studio'],
 [tk(16),D_FIN-30,'D2','LE TEMPS ARRÊTÉ · orbite 200°','studio (temps arrêté)'],[D_FIN-30,D_FIN,'D3','le temps repart','studio'],
 [D_FIN,D_FIN+20,'E1','LE DERNIER ATTERRISSAGE','studio'],[D_FIN+20,ACCORD-86,'E2','LA MONTÉE · LA POSE LONGUE','studio (montée) + vraies trajectoires (route 0)'],
 [ACCORD-86,ACCORD,'E3','la lumière monte des traînées','ch7'],[ACCORD,SIGN,'E4','LOGO','ch7 (logo de la charte)'],[SIGN,NOIR,'E5','signature · tenue','ch7'],[NOIR,3000,'E7','noir','—']
];
function planDe(f){for(let i=0;i<PLANS.length;i++)if(f>=PLANS[i][0]&&f<PLANS[i][1])return PLANS[i];return PLANS[PLANS.length-1];}

/* ===== TEXTES (remplaçants de la charte) ===== */
function ecrire(ctx,s,x,y,o){
  o=Object.assign({taille:32,couleur:PAL.creme,align:'left',halo:null,alpha:1,esp:0,coupe:1},o||{});
  if(o.alpha<=0)return;
  ctx.save();ctx.font=o.taille+'px '+POL;ctx.textAlign=o.align;ctx.textBaseline='alphabetic';
  if('letterSpacing' in ctx)ctx.letterSpacing=o.esp+'px';
  const t=o.coupe<1?s.slice(0,Math.floor(s.length*o.coupe)):s;
  ctx.globalAlpha=o.alpha;
  if(o.halo){ctx.shadowColor=o.halo;ctx.shadowBlur=o.taille*0.7;ctx.fillStyle=o.couleur;ctx.fillText(t,x,y);ctx.shadowBlur=o.taille*0.2;}
  ctx.fillStyle=o.couleur;ctx.fillText(t,x,y);ctx.restore();
}

/* une lueur autour d'un rectangle, en couches ajoutées (pas de shadowBlur : mesuré le 6/12, ombres floues + lumière ajoutée + la main
   cassent la toile du film dans Chrome sans fenêtre) */
function lueurRect(ctx,x,y,w,h,rgb,force,rayon){
  if(force<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';
  for(let k=1;k<=4;k++){const e=rayon*k/4;ctx.fillStyle='rgba('+rgb+','+(force*0.16*(1-k/5))+')';ctx.fillRect(x-e,y-e*0.6,w+2*e,h+1.2*e);}
  ctx.restore();
}

/* ===== A — LA MEUTE, L'ÉCHELLE EN PETITE FENÊTRE, LA MAIN (0–750) =====
   Consignes de Sacha (6/12) : le JEU d'abord ; l'échelle n'est qu'une petite surimpression de quelques secondes ; la main de robot très
   courte. Image 0 : l'échelle plein écran, comme à la fin du ch. 6 (raccord). 8–52 : elle se replie en petite fenêtre en haut à droite et
   découvre la meute (le jeu) ; le titre du chapitre passe à gauche (1 s). 210–300 : une petite main dorée descend sur la fenêtre ; NON. à
   300 : la main et la fenêtre s'en vont (300–336). Ensuite, plus que le jeu : RESTER HUMAIN. sur un bot de la meute vu de près.
   L'échelle est celle de ch3 (`3-le-defi/echelle/echelle.js`). */
const INC={cx:1480,cy:250,s:0.32};
function incrustation(f){
  const k=sortie(lin(f,8,52));const sortieK=entree(lin(f,300,336));
  const s=mix(1,INC.s,k)*mix(1,0.85,sortieK);
  return {s:s,x:mix(960,INC.cx,k),y:mix(540,INC.cy,k),k:k,alpha:1-sortieK};
}
function versEcran(inc,x,y){return [inc.x+(x-960)*inc.s,inc.y+(y-540)*inc.s];}
let calqueEch=null;
function chargeBarreau(f,n){
  const kc=f<300?sortie(lin(f,225,290)):Math.max(0,1-(f-300)/4);
  return cl(kc*1.45-(30-n)/23*0.45)*(f<300?(0.85+0.15*Math.sin(f*0.9+n)):1);
}
const PARTITION_A={
  evenements:[{image:0,barreaux:'1-6',etat:'allume',duree:0},{image:0,barreaux:'7-30',etat:'eteint',duree:0},{image:0,expert:'allume',duree:0}],
  numeros:[1,6,30],lueur:1,
  calqueDevant:function(gn,image,geo){
    /* la promesse de la main : une lueur d'or monte dans les marches éteintes (elles ne s'allument pas : aucun bot ne les tient) */
    for(let n=7;n<=30;n++){const ch=chargeBarreau(image,n);if(ch<=0)continue;const m=geo.barreaux[n-1];
      gn.save();gn.globalAlpha=ch;gn.fillStyle='#ffc23a';gn.fillRect(m.x,m.y,m.w,4);gn.globalAlpha=ch*0.55;gn.fillRect(m.vx-2,m.vy-14,m.w-6,12);gn.restore();}
  }
};
function sceneA(ctx,f){
  const E=R.Echelle;
  sceneMeute(ctx,f);
  const inc=incrustation(f);
  /* la lumière d'or que la main jette sur le monde, coupée net à l'accord */
  const kc=f<300?sortie(lin(f,220,290)):Math.max(0,1-(f-300)/5);
  if(kc>0){ctx.save();ctx.globalCompositeOperation='lighter';const g=ctx.createRadialGradient(inc.x,0,0,inc.x,0,1000);
    g.addColorStop(0,'rgba(255,190,70,'+(0.16*kc)+')');g.addColorStop(0.5,'rgba(255,150,40,'+(0.05*kc)+')');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();}
  /* à gauche, un voile pour lire le texte */
  const voile=Math.max(lin(f,20,40)*(1-lin(f,76,100)),lin(f,292,310)*(1-lin(f,690,720)));
  if(voile>0){ctx.save();const g=ctx.createLinearGradient(0,0,980,0);g.addColorStop(0,'rgba(5,3,12,'+(0.62*voile)+')');g.addColorStop(1,'rgba(5,3,12,0)');ctx.fillStyle=g;ctx.fillRect(0,0,980,H);ctx.restore();}
  /* l'échelle : plein écran à l'image 0, puis en fenêtre */
  if(E&&inc.alpha>0){
    if(!calqueEch){calqueEch=document.createElement('canvas');calqueEch.width=W;calqueEch.height=H;}
    const g=calqueEch.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,W,H);
    if(inc.k<1){g.save();g.globalAlpha=1-inc.k;E.fond(g,f,PARTITION_A);g.restore();}
    E.dessiner(g,f,PARTITION_A);
    ctx.save();ctx.globalAlpha=inc.alpha;
    /* le panneau derrière la fenêtre et son filet néon */
    const pw=W*inc.s,ph=H*inc.s,px=inc.x-pw/2,py=inc.y-ph/2;
    if(inc.k>0){ctx.fillStyle='rgba(8,5,20,'+(0.72*inc.k)+')';ctx.fillRect(px,py,pw,ph);
      ctx.strokeStyle='rgba(176,123,255,'+(0.9*inc.k)+')';ctx.lineWidth=2;ctx.strokeRect(Math.round(px)+0.5,Math.round(py)+0.5,Math.round(pw),Math.round(ph));
      lueurRect(ctx,px,py,pw,2,'176,123,255',0.6*inc.k,10);}
    ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(calqueEch,px,py,pw,ph);
    ctx.restore();
  }
  /* la main de robot : petite, à l'échelle de la fenêtre, 1,5 s (consigne de Sacha : le jeu d'abord, l'illustration très courte) */
  if(f>=210&&f<336&&R.CH7&&R.CH7.mainRobot){
    const cible=versEcran(inc,1000,560);
    let y,x=cible[0]+30,ang=-0.28;
    if(f<286)y=mix(-260,cible[1]-110,sortie(lin(f,210,286)));
    else if(f<300)y=cible[1]-110;
    else y=mix(cible[1]-110,-320,entree(lin(f,300,330)));
    if(f>=286&&f<300)x+=((f>>2)&1)?1:-1;           /* le servo qui tremble, deux images sur quatre */
    const ouv=f<300?mix(0.55,1,sortie(lin(f,210,280))):1-0.4*lisse(lin(f,300,320));
    const ferme=f<300?0:0.5*lisse(lin(f,300,322));
    const lueur=f<300?mix(0.15,1,lin(f,210,286))*(f>=286?0.92+0.08*Math.sin(f*1.3):1):Math.max(0,0.25-(f-300)/30);
    const terni=lisse(lin(f,300,330))*0.75;
    ctx.save();ctx.globalAlpha=1-lin(f,318,334);
    R.CH7.mainRobot.dessiner(ctx,{x:x,y:y,case:4,ouverture:ouv,ferme:ferme,lueur:lueur,terni:terni,avantBras:70,led:f<300?1:0,angle:ang});
    ctx.restore();
  }
  /* l'éclair de l'accord */
  /* (pas d'éclair à l'accord : pas de transition gratuite ; c'est la lueur qui s'éteint net qui marque le NON.) */
  /* (le titre et NON. / RESTER HUMAIN. sont posés par textesChapitre, sur la table du chapitre) */
}

/* ===== LE PETIT MONDE 3D (remplaçant des images du jeu) ===== */
const V3={
  add:function(a,b){return [a[0]+b[0],a[1]+b[1],a[2]+b[2]];},sub:function(a,b){return [a[0]-b[0],a[1]-b[1],a[2]-b[2]];},
  mul:function(a,k){return [a[0]*k,a[1]*k,a[2]*k];},dot:function(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];},
  cross:function(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];},
  norm:function(a){const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];},
  mix:function(a,b,k){return [mix(a[0],b[0],k),mix(a[1],b[1],k),mix(a[2],b[2],k)];}
};
function routeY(s){return 30*Math.sin(s/900)+4*Math.exp(-Math.pow((s+1150)/22,2));}
function route(s){return [s,routeY(s),220*Math.sin(s/650)+90*Math.sin(s/233+1.3)];}
const TROUS=[[-930,-850],[-660,-580],[-50,70],[900,990],[1900,2010]];
function trou(s){for(let i=0;i<TROUS.length;i++)if(s>TROUS[i][0]&&s<TROUS[i][1])return TROUS[i];return null;}
function repere(s){const a=route(s-2),b=route(s+2);const t=V3.norm(V3.sub(b,a));const n=V3.norm([-t[2],0,t[0]]);return {t:t,n:n,u:V3.cross(n,t)};}
function camera(pos,cible,fov){
  const fw=V3.norm(V3.sub(cible,pos));let rt=V3.cross(fw,[0,1,0]);if(Math.hypot(rt[0],rt[1],rt[2])<1e-4)rt=[1,0,0];rt=V3.norm(rt);
  const up=V3.cross(rt,fw);const F=(H/2)/Math.tan((fov||50)*Math.PI/360);
  return {pos:pos,fw:fw,rt:rt,up:up,F:F,proj:function(p){const d=V3.sub(p,pos);const z=V3.dot(d,fw);if(z<0.5)return null;
    return [W/2+V3.dot(d,rt)/z*F,H/2-V3.dot(d,up)/z*F,z];}};
}

/* le temps de course : 1 partout, ralenti en B5, figé en D, rampe en D3 ; T = 0 à l'image du temps arrêté */
const TARR=tn(12);
const vit=function(f){
  if(f>=1350&&f<1400)return mix(1,0.2,lisse((f-1350)/50));
  if(f>=1400&&f<1550)return 0.2;
  if(f>=1550&&f<1590)return mix(0.2,1,lisse((f-1550)/40));
  if(f>=TARR&&f<2230)return 0;
  if(f>=2230&&f<2260)return (f-2230)/30;
  return 1;
};
const TT=(function(){const a=new Float64Array(3001);for(let f=1;f<=3000;f++)a[f]=a[f-1]+vit(f-1)/60;const z=a[TARR];for(let f=0;f<=3000;f++)a[f]-=z;return a;})();
function tt(o){const i=Math.max(0,Math.min(2999,Math.floor(o)));const u=o-i;return TT[i]+(TT[Math.min(3000,i+1)]-TT[i])*u;}
const VIT=80;
const O=[];for(let i=0;i<16;i++)O.push(50-i*2.15+alea(i)*1.4);
const LAT=[];for(let i=0;i<16;i++)LAT.push((((i*7)%5)-2)*2.3+(alea(i+40)-0.5)*1.2);
function bosse(T,a,b){return lisse((T-a)/0.5)*(1-lisse((T-b)/0.5));}
/* la position d'une voiture à l'instant T : abscisse s, écart d, hauteur h, roulis, lacet ; null = tombée */
function voiture(i,T){
  let o=O[i];
  if(i===11)o+=-8*lisse((T+14.6)/0.8)+8*lisse((T+6.5)/2.0);            /* freine (B2), revient (B6) */
  if(i===9)o+=-4*lisse((T+10.6)/1.2);                                   /* se fait doubler (B4) */
  if(i===12||i===14)o+=13*lisse((T+10.9)/1.6);                          /* doublent */
  if(i===5&&T>-6.2)o-=32;                                               /* repart derrière après sa chute */
  const s=VIT*T+o;
  let d=LAT[i]+1.1*Math.sin(0.45*T+i*1.7);
  if(i===3||i===8)d+=1.9*Math.sin(9*T+i)*bosse(T,-15.3,-13.9);          /* hésitent (B2) */
  let h=0,roul=0,lacet=0;
  /* le saut raté de la voiture 5 (B3) */
  if(i===5&&T<=-6.2){const a=-930;const Tm=(a-o)/VIT;if(T>Tm){const tau=T-Tm;h=7*tau-0.5*22*tau*tau;roul=tau*2.2;if(tau>3.2)return null;
      return {s:a+(s-a)*0.85,d:d,h:h,roul:roul,lacet:0.15*tau,tombe:true};}}
  const tr=trou(s);
  if(tr){const u=(s-tr[0])/(tr[1]-tr[0]);h=4*0.12*(tr[1]-tr[0])*u*(1-u);
    if(tr[0]===-50&&i%3===0)roul=u*Math.PI*2*(i%2?1:-1);                /* des vrilles dans le grand saut de groupe */
    if(tr[0]===-50)d+=(i%2?1:-1)*3.2*Math.sin(u*Math.PI);}             /* ils se croisent en l'air */
  /* la voiture 6 se reçoit de travers et se rattrape (B5) */
  if(i===6){const TL=(-580-o)/VIT;if(T>TL){const x=T-TL;d+=6.2*Math.exp(-Math.pow((x-0.28)/0.2,2));lacet=0.55*Math.sin(x*9)*Math.exp(-x*3.2);h+=0.6*Math.max(0,Math.sin(x*12))*Math.exp(-x*5);}}
  if(T<-15.4&&T>-15.9)d+=0;
  return {s:s,d:d,h:h,roul:roul,lacet:lacet};
}
function posVoiture(v){const r=repere(v.s);const p=route(v.s);return V3.add(V3.add(p,V3.mul(r.n,v.d)),V3.mul([0,1,0],v.h+0.6));}

const NUAGES=(function(){const a=[];for(let k=0;k<340;k++){const s=-2600+alea(k*3)*6400;const p=route(s);
  const dessus=alea(k*5)<0.18;
  a.push({p:[p[0]+(alea(k*7)-0.5)*300,(dessus?120+alea(k*11)*160:-60-alea(k*11)*220),p[2]+(alea(k*13)-0.5)*900],r:30+alea(k*17)*110,c:alea(k*19)});}return a;})();
const ETOILES=(function(){const a=[];for(let k=0;k<260;k++)a.push([alea(k*2.3),alea(k*4.1)*0.7,alea(k*6.7)]);return a;})();

function ciel(ctx,cam){
  const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'#05030f');g.addColorStop(0.55,'#1a0f3a');g.addColorStop(1,'#2a1450');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  /* l'horizon */
  const loin=V3.add(cam.pos,V3.mul(V3.norm([cam.fw[0],0,cam.fw[2]]),50000));const ph=cam.proj(loin);
  if(ph){const y=ph[1];const g2=ctx.createLinearGradient(0,y-260,0,y+140);g2.addColorStop(0,'rgba(242,74,160,0)');g2.addColorStop(0.7,'rgba(242,74,160,.28)');g2.addColorStop(1,'rgba(107,63,208,.0)');ctx.fillStyle=g2;ctx.fillRect(0,y-260,W,400);}
  ctx.fillStyle='#fff';
  const yaw=Math.atan2(cam.fw[0],cam.fw[2]);
  for(let k=0;k<ETOILES.length;k++){const e=ETOILES[k];const x=((e[0]*W*3-yaw*600)%(W*3)+W*3)%(W*3)-W;const y=e[1]*H-(cam.fw[1])*600;
    if(x<0||x>W||y<0||y>H)continue;ctx.globalAlpha=0.25+0.6*e[2];ctx.fillRect(x,y,2,2);}
  ctx.globalAlpha=1;
}
function nuages(ctx,cam,alpha){
  const l=[];for(let k=0;k<NUAGES.length;k++){const n=NUAGES[k];const p=cam.proj(n.p);if(!p)continue;const r=n.r*cam.F/p[2];if(r<2||p[0]<-r||p[0]>W+r||p[1]<-r||p[1]>H+r)continue;l.push([p,r,n.c]);}
  l.sort(function(a,b){return b[0][2]-a[0][2];});
  for(let k=0;k<l.length;k++){const p=l[k][0],r=l[k][1];const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],r);
    const c=l[k][2]<0.5?'190,140,255':'255,150,210';g.addColorStop(0,'rgba('+c+','+(0.22*alpha)+')');g.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=g;ctx.fillRect(p[0]-r,p[1]-r,r*2,r*2);}
}
function dessinerRoute(ctx,cam,s0,s1,pas){
  let prec=null;
  for(let s=s0;s<=s1;s+=pas){
    const tr=trou(s);if(tr){prec=null;continue;}
    const r=repere(s),p=route(s);const g=V3.add(p,V3.mul(r.n,-7)),d=V3.add(p,V3.mul(r.n,7));
    const pg=cam.proj(g),pd=cam.proj(d);
    if(pg&&pd&&prec){
      ctx.fillStyle='#120e24';ctx.beginPath();ctx.moveTo(prec[0][0],prec[0][1]);ctx.lineTo(prec[1][0],prec[1][1]);ctx.lineTo(pd[0],pd[1]);ctx.lineTo(pg[0],pg[1]);ctx.closePath();ctx.fill();
      const lw=Math.max(1,Math.min(6,40/pg[2]*6));
      ctx.lineWidth=lw;ctx.strokeStyle=PAL.rose;ctx.beginPath();ctx.moveTo(prec[0][0],prec[0][1]);ctx.lineTo(pg[0],pg[1]);ctx.stroke();
      ctx.strokeStyle=PAL.cyan;ctx.beginPath();ctx.moveTo(prec[1][0],prec[1][1]);ctx.lineTo(pd[0],pd[1]);ctx.stroke();
    }
    prec=(pg&&pd)?[pg,pd]:null;
  }
}
const BOITE=[[-1.1,-0.55,-2.2],[1.1,-0.55,-2.2],[1.1,0.55,-2.2],[-1.1,0.55,-2.2],[-1.1,-0.55,2.2],[1.1,-0.55,2.2],[1.1,0.55,2.2],[-1.1,0.55,2.2]];
const FACES=[[0,1,2,3,[0,0,-1]],[4,5,6,7,[0,0,1]],[0,1,5,4,[0,-1,0]],[3,2,6,7,[0,1,0]],[0,3,7,4,[-1,0,0]],[1,2,6,5,[1,0,0]]];
function teinte(hex,k){const n=parseInt(hex.slice(1),16);const r=(n>>16)&255,g=(n>>8)&255,b=n&255;return 'rgb('+Math.round(r*k)+','+Math.round(g*k)+','+Math.round(b*k)+')';}
function dessinerVoitures(ctx,cam,T,o){
  o=o||{};
  const l=[];
  for(let i=0;i<16;i++){const v=voiture(i,T);if(!v)continue;const p=posVoiture(v);const pp=cam.proj(p);if(!pp)continue;l.push({i:i,v:v,p:p,pp:pp});}
  l.sort(function(a,b){return b.pp[2]-a.pp[2];});
  for(let k=0;k<l.length;k++){
    const e=l[k],v=e.v,i=e.i;const r=repere(v.s);
    const c=Math.cos(v.lacet),sn=Math.sin(v.lacet);
    let fw=V3.add(V3.mul(r.t,c),V3.mul(r.n,sn)),rt=V3.add(V3.mul(r.n,c),V3.mul(r.t,-sn)),up=[0,1,0];
    const cr=Math.cos(v.roul),sr=Math.sin(v.roul);const rt2=V3.add(V3.mul(rt,cr),V3.mul(up,sr)),up2=V3.add(V3.mul(up,cr),V3.mul(rt,-sr));
    const coul=COUL[i];
    /* la traînée : les positions des 0,4 s d'avant */
    if(!o.sansTrainee){ctx.save();ctx.globalCompositeOperation='lighter';
      let prec=null;for(let q=0;q<=14;q++){const vq=voiture(i,T-q*0.03);if(!vq)break;const pq=cam.proj(V3.add(posVoiture(vq),V3.mul(r.t,-2)));if(!pq){prec=null;continue;}
        if(prec){ctx.strokeStyle=coul;ctx.globalAlpha=0.55*(1-q/15);ctx.lineWidth=Math.max(1,9/pq[2]*40*0.18);ctx.beginPath();ctx.moveTo(prec[0],prec[1]);ctx.lineTo(pq[0],pq[1]);ctx.stroke();}prec=pq;}
      ctx.restore();}
    /* la lueur dessous */
    ctx.save();ctx.globalCompositeOperation='lighter';const rr=Math.max(4,5*cam.F/e.pp[2]);const g=ctx.createRadialGradient(e.pp[0],e.pp[1],0,e.pp[0],e.pp[1],rr);
    g.addColorStop(0,teinte(coul,0.55));g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(e.pp[0]-rr,e.pp[1]-rr,rr*2,rr*2);ctx.restore();
    if(o.etincelles){ctx.save();ctx.globalCompositeOperation='lighter';for(let q=0;q<10;q++){const a=alea(i*31+q);const pq=cam.proj(V3.add(e.p,V3.add(V3.mul(fw,-2.5-a*5),[ (alea(q*7+i)-0.5)*2,(alea(q*9+i)-0.5)*1.5,(alea(q*5+i)-0.5)*2])));
      if(pq){ctx.fillStyle=q%2?PAL.cyan:'#ffffff';const z=Math.max(1.5,3*cam.F/pq[2]*0.05);ctx.fillRect(pq[0],pq[1],z,z);}}ctx.restore();}
    /* la boîte */
    const coins=BOITE.map(function(b){return cam.proj(V3.add(e.p,V3.add(V3.add(V3.mul(rt2,b[0]),V3.mul(up2,b[1])),V3.mul(fw,b[2]))));});
    if(coins.some(function(x){return !x;}))continue;
    for(let q=0;q<FACES.length;q++){const fa=FACES[q];const nl=fa[4];
      const nw=V3.add(V3.add(V3.mul(rt2,nl[0]),V3.mul(up2,nl[1])),V3.mul(fw,nl[2]));
      if(V3.dot(nw,V3.sub(cam.pos,e.p))<=0)continue;
      const lum=0.45+0.55*Math.max(0,V3.dot(nw,V3.norm([0.3,1,0.4])));
      ctx.fillStyle=q===1?'#fff3e0':teinte(coul,lum);ctx.beginPath();ctx.moveTo(coins[fa[0]][0],coins[fa[0]][1]);for(let z=1;z<4;z++)ctx.lineTo(coins[fa[z]][0],coins[fa[z]][1]);ctx.closePath();ctx.fill();}
    if(o.nitro){ctx.save();ctx.globalCompositeOperation='lighter';const pn=cam.proj(V3.add(e.p,V3.mul(fw,-3.2)));if(pn){const rr2=Math.max(4,2.2*cam.F/pn[2]);const g2=ctx.createRadialGradient(pn[0],pn[1],0,pn[0],pn[1],rr2);g2.addColorStop(0,'#ffffff');g2.addColorStop(0.3,PAL.cyan);g2.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g2;ctx.fillRect(pn[0]-rr2,pn[1]-rr2,rr2*2,rr2*2);}ctx.restore();}
  }
}
function centreMeute(T){let s=0,n=0;for(let i=0;i<16;i++){const v=voiture(i,T);if(!v||v.tombe)continue;s+=v.s;n++;}return s/Math.max(1,n);}

/* ===== B — LA MEUTE (750–1 650) ===== */
function sceneMeute(ctx,f){
  const T=tt(f);
  const sc=centreMeute(T);
  const r=repere(sc);
  let cible=V3.add(route(sc),[0,2+7*(1-lin(f,300,420)),0]);
  let D=50,Hc=4.5,glisse=f<750?mix(-34,-14,f/750):mix(-14,14,lin(f,750,1650));
  /* B5 : la caméra se rapproche de la voiture 6 */
  const k6=lisse(lin(f,1330,1400))*(1-lisse(lin(f,1570,1620)));
  if(k6>0){const v6=voiture(6,T);cible=V3.mix(cible,posVoiture(v6),k6);D=mix(D,15,k6);Hc=mix(Hc,2.2,k6);glisse=mix(glisse,-3,k6);}
  /* A6 : RESTER HUMAIN. sur un bot de la meute, de près (le jeu porte le sens) */
  const k3=lisse(lin(f,420,480))*(1-lisse(lin(f,680,750)));
  if(k3>0){const v3=voiture(3,T);if(v3){cible=V3.mix(cible,V3.add(posVoiture(v3),V3.mul(r.t,-7)),k3);/* le bot au tiers droit, les textes à gauche sur le ciel */D=mix(D,20,k3);Hc=mix(Hc,2.6,k3);glisse=mix(glisse,-6,k3);}}
  /* B3 : on suit la chute un instant */
  const k5=lisse(lin(f,1120,1150))*(1-lisse(lin(f,1185,1215)));
  if(k5>0){const v5=voiture(5,T);if(v5)cible=V3.mix(cible,posVoiture(v5),k5*0.5);}
  const sp=sc+glisse;const rp=repere(sp);
  const pos=V3.add(V3.add(route(sp),V3.mul(rp.n,D)),[0,Hc,0]);
  const cam=camera(pos,cible,f>=1350&&f<1600?42:50);
  ciel(ctx,cam);nuages(ctx,cam,1);
  dessinerRoute(ctx,cam,sc-400,sc+700,4);
  dessinerVoitures(ctx,cam,T,{nitro:f>=1620});
  /* (les textes de B sont posés par textesChapitre, sur la table du chapitre) */
  if(f>=1350&&f<1590){ctx.save();const k=lisse(lin(f,1350,1400))*(1-lisse(lin(f,1550,1590)));const g=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+0.55*k+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();}
}

/* ===== C — LA RAFALE : un plan par temps, dans la course elle-même (le jeu d'abord) =====
   Chaque plan est une caméra autour d'une voiture de la meute : o0 → o1 = sa place (derrière +/devant −, de côté, en hauteur) au début et à
   la fin du plan ; vise = le point visé devant la voiture ; teinte = la couleur de la map que le vrai plan montrera (casting, map par map). */
const RAF={
  R1:{i:0,o0:[-8,0,3.2],o1:[-6.5,0,2.8],vise:10,fov:42,teinte:'255,70,160',nitro:1},
  R2:{i:2,o0:[5,11,3],o1:[-5,11,5],vise:0,fov:46,teinte:'94,230,255'},
  R3:{i:7,o0:[-14,2,3],o1:[-9,1,2],vise:10,fov:52,teinte:'255,200,240'},
  R4:{i:2,o0:[8,9,1.2],o1:[-8,9,1.2],vise:0,fov:46,teinte:'176,80,255'},
  R5:{i:1,o0:[-60,40,30],o1:[-40,50,26],vise:20,fov:50,teinte:'60,80,200'},
  R6:{i:4,o0:[-20,0,30],o1:[-8,0,12],vise:14,fov:50,teinte:'34,214,189'},
  R7:{i:6,o0:[0.4,0,1.6],o1:[0.4,0,1.6],vise:20,fov:70,teinte:'255,138,31'},
  R8:{i:8,o0:[-10,3,0.6],o1:[-6,2,0.6],vise:12,fov:46,teinte:'255,120,40'},
  R9:{i:12,o0:[-12,0,14],o1:[-6,0,6],vise:8,fov:50,teinte:'90,150,255'},
  R10:{i:0,o0:[0,22,6],o1:[0,22,6],vise:0,fov:50,teinte:'242,74,160'},
  R11a:{i:0,o0:[-6,1.5,3],o1:[-5.5,1.2,2.8],vise:8,fov:36,teinte:'94,230,255',nitro:1},
  R11b:{i:7,o0:[3,7,2.5],o1:[1,7,2.5],vise:-2,fov:38,teinte:'255,194,58'},
  R13:{i:12,o0:[-20,0,30],o1:[-8,0,12],vise:14,fov:50,teinte:'255,90,30'},
  R14:{i:7,o0:[-30,15,12],o1:[-20,12,8],vise:10,fov:48,teinte:'255,170,210'},
  R15:{i:2,o0:[2,12,4],o1:[-2,12,4],vise:0,fov:44,teinte:'176,123,255'},
  R16:{i:0,o0:[-10,-9,2],o1:[-4,-9,2],vise:4,fov:44,teinte:'94,230,255'},
  R12:{i:-1,o0:[-30,46,6],o1:[10,46,6],vise:0,fov:50,teinte:'242,74,160',nitro:1}
};
function planRafale(ctx,code,k,f){
  const P=RAF[code]||RAF.R12;const T=tt(f);
  let base,sc;
  if(P.i<0){sc=centreMeute(T);base=V3.add(route(sc),[0,2,0]);}
  else{const v=voiture(P.i,T)||voiture(0,T);base=posVoiture(v);sc=v.s;}
  const r=repere(sc);const ke=lisse(k);
  const o=[mix(P.o0[0],P.o1[0],ke),mix(P.o0[1],P.o1[1],ke),mix(P.o0[2],P.o1[2],ke)];
  const pos=V3.add(V3.add(V3.add(base,V3.mul(r.t,o[0])),V3.mul(r.n,o[1])),[0,o[2],0]);
  const cam=camera(pos,V3.add(base,V3.mul(r.t,P.vise)),P.fov);
  ciel(ctx,cam);
  /* la lumière de la map (remplaçant : la vraie map viendra du casting) */
  ctx.save();ctx.globalCompositeOperation='soft-light';ctx.fillStyle='rgba('+P.teinte+',0.55)';ctx.fillRect(0,0,W,H);ctx.restore();
  nuages(ctx,cam,1);
  dessinerRoute(ctx,cam,sc-300,sc+500,3);
  dessinerVoitures(ctx,cam,T,{nitro:!!P.nitro});
}

/* ===== D et E — LE TEMPS ARRÊTÉ, L'ATTERRISSAGE, LA MONTÉE ===== */
const THETA0=-0.45, THETA1=THETA0+200*Math.PI/180;
function centreGroupe(T){let p=[0,0,0],n=0;for(let i=0;i<16;i++){const v=voiture(i,T);if(!v)continue;p=V3.add(p,posVoiture(v));n++;}return V3.mul(p,1/n);}
const C0=centreGroupe(0);
function camOrbite(theta,C,R,h){const r=repere(C[0]);return V3.add(V3.add(C,V3.add(V3.mul(r.n,Math.cos(theta)*R),V3.mul(r.t,Math.sin(theta)*R))),[0,h,0]);}

/* les traînées des milliers de courses (la pose longue) : précalculées une fois */
const TRA=(function(){
  const N=900,pas=20,s0=-2400,s1=4600;const runs=[];
  for(let r=0;r<N;r++){
    const fin=alea(r*1.7)<0.55?s1:s0+800+alea(r*2.9)*(s1-s0-800);
    const a=alea(r*3.3),b=alea(r*5.1),c=alea(r*7.7);
    const pts=[];
    for(let s=s0+alea(r*9.1)*300;s<fin;s+=pas){
      const rr=repere(s),p=route(s);
      let d=(a-0.5)*26+9*Math.sin(s/(60+b*90)+c*9)+3*Math.sin(s/23+r);
      let h=0.8;const tr=trou(s);if(tr){const u=(s-tr[0])/(tr[1]-tr[0]);h+=4*0.12*(tr[1]-tr[0])*u*(1-u)*(0.7+0.6*b);}
      /* des vols : une course sur deux quitte la route deux ou trois fois (figures, raccourcis) */
      for(let v=0;v<3;v++){const sv=s0+alea(r*13.1+v)*(s1-s0),lv=120+alea(r*17.3+v)*380;if(alea(r*19.7+v)<0.5&&s>sv&&s<sv+lv){const u=(s-sv)/lv;h+=4*(15+alea(r*23+v)*55)*u*(1-u);d+=(alea(r*29+v)-0.5)*80*Math.sin(u*Math.PI);}}
      pts.push(p[0]+rr.n[0]*d,p[1]+h,p[2]+rr.n[2]*d);
    }
    runs.push({p:new Float32Array(pts),c:r%5});
  }
  return runs;
})();
const COUL_TRA=['242,74,160','94,230,255','176,123,255','255,194,58','255,111,216'];
function poseLongue(ctx,cam,alpha){
  if(alpha<=0)return;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineWidth=1.6;ctx.lineJoin='round';
  for(let r=0;r<TRA.length;r++){const P=TRA[r].p;ctx.strokeStyle='rgba('+COUL_TRA[TRA[r].c]+','+(0.05*alpha)+')';ctx.beginPath();let on=false;
    for(let k=0;k<P.length;k+=3){const q=cam.proj([P[k],P[k+1],P[k+2]]);if(!q){on=false;continue;}if(on)ctx.lineTo(q[0],q[1]);else{ctx.moveTo(q[0],q[1]);on=true;}}
    ctx.stroke();}
  ctx.restore();
}
function camFinale(f){
  const T=tt(f);
  if(f<2230){const th=mix(THETA0,THETA1,lisse(lin(f,TARR,2230)));return camera(camOrbite(th,C0,42,mix(5,9,Math.sin(lin(f,TARR,2230)*Math.PI))),C0,48);}
  const Cm=centreGroupe(T);
  if(f<2280){return camera(camOrbite(THETA1,Cm,42,5),Cm,48);}
  const k=lin(f,2280,2626), k2=lin(f,2626,3000);
  const cible=V3.mix(Cm,V3.add(route(700),[0,0,0]),lisse(k));
  const D=mix(42,190,lisse(k))+30*k2;  /* assez bas pour que le faisceau des traînées ait de la largeur */
  const alt=mix(5,330,Math.pow(k,1.7))+50*k2;
  const th=THETA1+0.9*lisse(k)+0.12*k2;
  const r=repere(cible[0]);
  const pos=V3.add(V3.add(cible,V3.add(V3.mul(r.n,Math.cos(th)*D),V3.mul(r.t,Math.sin(th)*D))),[0,alt,0]);
  return camera(pos,cible,mix(48,56,lisse(k)));
}
function sceneDE(ctx,f,o){
  const T=tt(f);
  const cam=(f>=TARR)?camFinale(f):(function(){
    /* R12 : la meute décolle, la caméra la suit de côté, un peu derrière */
    const Cm=centreGroupe(T);return camera(camOrbite(THETA0,Cm,42,5),Cm,48);})();
  ciel(ctx,cam);nuages(ctx,cam,1);
  const alt=cam.pos[1];
  const lp=f>=2280?lisse(lin(f,2380,2560)):0;
  const sc=centreMeute(T);
  dessinerRoute(ctx,cam,alt>200?-2400:sc-500,alt>200?4600:sc+900,alt>200?16:4);
  if(alt>60)poseLongue(ctx,cam,lp);
  dessinerVoitures(ctx,cam,T,{etincelles:f>=TARR&&f<2260,nitro:f<2300});
  /* le temps arrêté : un voile froid léger */
  if(f>=TARR&&f<2260){ctx.save();const k=lin(f,TARR,TARR+6)*(1-lin(f,2230,2260));ctx.fillStyle='rgba(94,230,255,'+(0.06*k)+')';ctx.fillRect(0,0,W,H);ctx.restore();}
  /* l'impact de l'atterrissage */
  /* (pas d'éclair à l'atterrissage : l'impact est celui du jeu, filmé par le studio) */
  /* E3–E4 : la lumière monte des traînées et fait le logo */
  if(f>=2540&&R.CH7&&R.CH7.logo){logoDeLumiere(ctx,f,cam,o);}
}
const LOGO={cx:960,cy:262,bloc:17,t0:2560,tFin:2626};
let blocsLogo=null;
function blocs(){
  if(blocsLogo)return blocsLogo;
  const m=R.CH7.logo.masque('CASH CAR');if(!m||!m.W)return null;
  const l=[];for(let j=0;j<m.H;j++)for(let i=0;i<m.W;i++)if(m.plein[j*m.W+i])l.push([i,j]);
  const ordre=l.map(function(b,n){return [alea(n*3.7+1)*0.6+(1-b[1]/m.H)*0.1+Math.abs(b[0]-m.W/2)/m.W*0.3,b];}).sort(function(a,b){return a[0]-b[0];});
  const N=ordre.length;
  blocsLogo={m:m,l:ordre.map(function(x,n){return {i:x[1][0],j:x[1][1],ta:LOGO.t0+20+Math.round((LOGO.tFin-6-LOGO.t0-20)*n/(N-1)),src:n};})};
  const idx={};blocsLogo.l.forEach(function(b){idx[b.i+','+b.j]=b;});blocsLogo.idx=idx;
  return blocsLogo;
}
function logoDeLumiere(ctx,f,cam,o){
  const B=blocs();if(!B)return;
  const m=B.m,L=m.W*LOGO.bloc,Hh=m.H*LOGO.bloc,ox=Math.round(LOGO.cx-L/2),oy=Math.round(LOGO.cy-Hh/2);
  const fin=f>=2940?1-lin(f,2966,2994):1;  /* l'image 2 999 est noire pour de bon */
  /* les particules */
  if(f<LOGO.tFin+4){
    ctx.save();ctx.globalCompositeOperation='lighter';
    for(let n=0;n<B.l.length;n++){const b=B.l[n];const ts=b.ta-56;if(f<ts||f>b.ta+2)continue;
      const run=TRA[(b.src*37)%TRA.length].p;const kk=Math.floor((run.length/3)*(0.25+0.5*alea(b.src)))*3;
      const src=cam.proj([run[kk],run[kk+1],run[kk+2]]);if(!src)continue;
      const dx=ox+b.i*LOGO.bloc+LOGO.bloc/2,dy=oy+b.j*LOGO.bloc+LOGO.bloc/2;
      const pt=function(u){const cx=src[0]+(alea(b.src+3)-0.5)*500,cy=Math.min(src[1],dy)-200;const a=(1-u)*(1-u),bb=2*u*(1-u),c=u*u;return [a*src[0]+bb*cx+c*dx,a*src[1]+bb*cy+c*dy];};
      const u=entree(Math.min(1,(f-ts)/56)*0.85+0.15*Math.min(1,(f-ts)/56));const u0=Math.max(0,u-0.08);
      const p=pt(u),p0=pt(u0);
      ctx.strokeStyle='rgba(255,210,120,.55)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(p0[0],p0[1]);ctx.lineTo(p[0],p[1]);ctx.stroke();
      const g=ctx.createRadialGradient(p[0],p[1],0,p[0],p[1],14);g.addColorStop(0,'rgba(255,245,210,.95)');g.addColorStop(1,'rgba(255,180,60,0)');ctx.fillStyle=g;ctx.fillRect(p[0]-14,p[1]-14,28,28);
    }
    ctx.restore();
  }
  R.CH7.logo.dessiner(ctx,{cx:LOGO.cx,cy:LOGO.cy,bloc:LOGO.bloc,t:f-LOGO.t0,tFin:LOGO.tFin-LOGO.t0,
    apparition:function(i,j){const b=B.idx[i+','+j];return b?(f-b.ta)/6:0;},
    signature:(o&&o.signature)||'CASH CAR · [NOM DU COLLECTIF]',tSignature:f-2748,opacite:fin,tailleSignature:40});
}

/* ===== LE MONTAGE ===== */
/* ===== LES TEXTES, sur la table du chapitre (remplaçants du composant de la charte ; un texte à la fois, 48 px au moins) ===== */
function textesChapitre(ctx,f){
  /* le titre (1 s) : à gauche, pendant que l'échelle se replie ; « 7 · LE CHOIX », sans zéro (règle commune) */
  if(f>=26&&f<86){const k=sortie(lin(f,26,38)),s=1-lin(f,74,86);
    ecrire(ctx,'7 · LE CHOIX',GRILLE.marge+GRILLE.col,520,{taille:64,couleur:PAL.creme,halo:'rgba(242,74,160,.8)',alpha:k*s,esp:Math.round(mix(14,6,k))});}
  /* NON. seul (300–420), puis RESTER HUMAIN. seul (450–690), au même endroit, dans le ciel à gauche */
  if(f>=300&&f<420){const k=lin(f,300,306),s=mix(1.35,1,sortie(k));
    ctx.save();ctx.translate(GRILLE.marge+GRILLE.col,360);ctx.scale(s,s);
    ecrire(ctx,'NON.',0,0,{taille:96,couleur:PAL.creme,halo:PAL.rose,alpha:1-lin(f,408,420)});ctx.restore();}
  if(f>=450&&f<705){const k=sortie(lin(f,450,464));
    ecrire(ctx,'RESTER HUMAIN.',GRILLE.marge+GRILLE.col,360+Math.round((1-k)*10),{taille:64,couleur:PAL.creme,halo:'rgba(242,74,160,.9)',alpha:k*(1-lin(f,690,705))});}
  /* B : une seule phrase, vraie pour la meute filmée (16 pilotes, tous « main : humaine » dans le lot du casting) */
  if(f>=780&&f<1035){
    const bande=lin(f,770,785)*(1-lin(f,1030,1045));
    ctx.save();const g=ctx.createLinearGradient(0,860,0,H);g.addColorStop(0,'rgba(5,3,12,0)');g.addColorStop(0.4,'rgba(5,3,12,'+(0.6*bande)+')');g.addColorStop(1,'rgba(5,3,12,'+(0.6*bande)+')');ctx.fillStyle=g;ctx.fillRect(0,860,W,H-860);ctx.restore();
    ecrire(ctx,'LES BOTS GARDENT UNE MAIN HUMAINE',GRILLE.marge,975,{taille:48,couleur:PAL.creme,halo:'rgba(94,230,255,.6)',coupe:lin(f,780,780+66),alpha:1-lin(f,1015,1030)});}
  /* puis, seule : la main de robot, réservée à l'expert (décision de Sacha du 6/12, donnees-xeon/RESUME.md) */
  if(f>=1060&&f<1265){
    const bande=lin(f,1050,1065)*(1-lin(f,1260,1275));
    ctx.save();const g=ctx.createLinearGradient(0,860,0,H);g.addColorStop(0,'rgba(5,3,12,0)');g.addColorStop(0.4,'rgba(5,3,12,'+(0.6*bande)+')');g.addColorStop(1,'rgba(5,3,12,'+(0.6*bande)+')');ctx.fillStyle=g;ctx.fillRect(0,860,W,H-860);ctx.restore();
    ecrire(ctx,'LA MAIN DE ROBOT : L\'EXPERT SEUL',GRILLE.marge,975,{taille:48,couleur:PAL.or,halo:'rgba(255,194,58,.6)',coupe:lin(f,1060,1060+64),alpha:1-lin(f,1245,1260)});}
}

function rendre(ctx,f,o){
  o=o||{};f=Math.max(0,Math.min(2999,Math.floor(f)));
  const fo=ancienne(f);
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';
  if(f<750)sceneA(ctx,f);
  else if(f<N1)sceneMeute(ctx,fo);
  else if(f<C_FIN){const p=planDe(f);planRafale(ctx,p[2],(f-p[0])/(p[1]-p[0]),fo);}
  else sceneDE(ctx,fo,o);
  textesChapitre(ctx,f);
  /* le noir de la fin : la scène s'éteint (2 940–2 970), le logo après (2 966–2 994, dans logoDeLumiere) */
  if(f>=NOIR){const k=lin(f,NOIR,2970);ctx.save();ctx.fillStyle='rgba(0,0,0,'+k+')';ctx.fillRect(0,0,W,H);ctx.restore();
    if(R.CH7&&R.CH7.logo&&k>0){const cam=camFinale(f);logoDeLumiere(ctx,f,cam,o);}}
  if(o.annotations)annoter(ctx,f);
  ctx.restore();
}
function tc(f){const s=250+f/60;const m=Math.floor(s/60);const r=s-m*60;return m+':'+(r<10?'0':'')+r.toFixed(2);}
function annoter(ctx,f){
  const p=planDe(f);
  ctx.save();ctx.font='14px '+POL;ctx.textBaseline='top';
  ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(24,24,860,62);
  ctx.fillStyle=PAL.or;ctx.fillText('ANIMATIQUE · '+p[2]+' · '+p[3],36,34);
  ctx.fillStyle='#d9d2f2';ctx.font='11px '+POL;ctx.fillText('vrai plan : '+p[4],36,60);
  const mus=f<300?'(suspendue)':f<N1?'APESANTEUR mesure '+(Math.floor((f-300)/150)+1)+' temps '+(Math.floor(((f-300)%150)/37.5)+1):
    (f>=C_FIN&&f<D_FIN)?'(coupée)':f<ACCORD?'NÉON DRIVE temps '+Math.floor((f-N1)/(3600/118)):'accord final';
  const txt='image '+f+' / 3000   '+tc(f)+'   '+mus;
  ctx.font='12px '+POL;const w=ctx.measureText(txt).width;
  ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(W-w-48,H-52,w+24,32);ctx.fillStyle='#fff';ctx.fillText(txt,W-w-36,H-42);
  /* le temps qui bat */
  let surTemps=false;
  if(f>=300&&f<N1)surTemps=((f-300)%37.5)<3;else if(f>=N1&&f<ACCORD&&!(f>=C_FIN&&f<D_FIN))surTemps=((f-N1)%(3600/118))<3;
  if(surTemps){ctx.fillStyle=PAL.rose;ctx.fillRect(W-36,H-80,16,16);}
  ctx.restore();
}

const API={rendre:rendre,PLANS:PLANS,tn:tn,TT:TT,W:W,H:H};
R.CH7=R.CH7||{};R.CH7.animatique=API;
})(typeof window!=='undefined'?window:globalThis);
