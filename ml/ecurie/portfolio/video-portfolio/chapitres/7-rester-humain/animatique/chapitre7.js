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

/* ===== LES PLANS (pour les annotations) ===== */
const PLANS=[
 [0,60,'A1','titre du chapitre','charte : composant titre'],
 [60,150,'A2','l\'échelle','ch3 : échelle (ECHELLE-PRETE)'],
 [150,270,'A3','la main de robot descend','ch7 : main de robot'],
 [270,300,'A4','suspens · silence','—'],
 [300,450,'A5','NON. · la main s\'arrête','charte : texte'],
 [450,560,'A6','la main se retire · RESTER HUMAIN.','charte : texte'],
 [560,690,'A8','tenue','—'],
 [690,750,'A9','plongée dans le barreau 6','raccord vers la meute'],
 [750,900,'B1','la meute, travelling latéral','casting (meute tout public) + studio'],
 [900,1050,'B2','ils hésitent','casting + studio'],
 [1050,1200,'B3','un saut raté','casting + studio'],
 [1200,1350,'B4','doublé','casting + studio'],
 [1350,1590,'B5','ralenti : il se rattrape','casting + studio (ralenti)'],
 [1590,1620,'B6','retour dans la meute','studio'],
 [1620,1650,'B7','silence · nitro','studio'],
 [tn(0),tn(1),'R1','NITRO','casting map par map / ch2'],[tn(1),tn(2),'R2','VRILLE','casting / ch2'],[tn(2),tn(3),'R3','NUAGE','casting / ch2'],
 [tn(3),tn(4),'R4','NÉONS','casting / ch2'],[tn(4),tn(5),'R5','PLANÈTE','casting / ch2'],[tn(5),tn(6),'R6','JADE','casting / ch2'],
 [tn(6),tn(7),'R7','GROTTE','casting / ch2'],[tn(7),tn(8),'R8','CANYON','casting / ch2'],[tn(8),tn(9),'R9','AILES · MER','casting / ch2'],
 [tn(9),tn(10),'R10','CROISEMENT','casting (meute)'],[tn(10),Math.round(NEON0+10.5*NT),'R11a','NITRO SERRÉ','casting / ch2'],
 [Math.round(NEON0+10.5*NT),tn(11),'R11b','PIÈCES','casting / ch2'],[tn(11),tn(12),'R12','LA MEUTE DÉCOLLE','casting (meute) + studio'],
 [tn(12),2230,'D2','LE TEMPS ARRÊTÉ · orbite','studio (temps arrêté)'],[2230,2260,'D3','le temps repart','studio'],
 [2260,2280,'E1','LE DERNIER ATTERRISSAGE','studio'],[2280,2540,'E2','LA MONTÉE FINALE','studio (montée) + casting (milliers de courses)'],
 [2540,2626,'E3','la lumière monte','ch7'],[2626,2748,'E4','LOGO','ch7 (logo de la charte)'],[2748,2940,'E5','signature · tenue','ch7'],[2940,3000,'E7','noir','—']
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

/* ===== A1 — LE TITRE ===== */
function titre(ctx,f){
  if(f>=60)return;
  const B=60,cols=32,rows=18;
  ctx.save();ctx.fillStyle=PAL.nuit;
  for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
    const d=c/cols*0.75+alea(c*31+r*7)*0.25;
    if(f>=d*10&&f<50+d*10)ctx.fillRect(c*B,r*B,B,B);
  }
  ctx.restore();
  if(f>=9&&f<51){
    const k=sortie((f-9)/10);
    ecrire(ctx,'07',W/2,486,{taille:24,couleur:PAL.rose,align:'center',halo:PAL.rose,alpha:k});
    ecrire(ctx,'LE CHOIX',W/2,580,{taille:64,couleur:PAL.creme,align:'center',halo:'rgba(242,74,160,.8)',alpha:k,esp:Math.round(mix(14,6,k))});
  }
}

/* une lueur autour d'un rectangle, en couches ajoutées (pas de shadowBlur : mesuré le 6/12, ombres floues + lumière ajoutée + la main
   cassent la toile du film dans Chrome sans fenêtre) */
function lueurRect(ctx,x,y,w,h,rgb,force,rayon){
  if(force<=0)return;ctx.save();ctx.globalCompositeOperation='lighter';
  for(let k=1;k<=4;k++){const e=rayon*k/4;ctx.fillStyle='rgba('+rgb+','+(force*0.16*(1-k/5))+')';ctx.fillRect(x-e,y-e*0.6,w+2*e,h+1.2*e);}
  ctx.restore();
}
/* ===== L'ÉCHELLE (REMPLAÇANT : la vraie vient de ch3) ===== */
const VOIT=['...XXXX..','..XCCCCX.','XXXXXXXXX','XXXXXXXXX','.OO...OO.'];
function voiturePixel(ctx,x,y,cel,coul,cock){
  for(let j=0;j<VOIT.length;j++)for(let i=0;i<VOIT[j].length;i++){
    const c=VOIT[j][i];if(c==='.')continue;
    ctx.fillStyle=c==='X'?coul:c==='C'?(cock||PAL.cyan):'#0a0616';
    ctx.fillRect(Math.round(x+i*cel),Math.round(y+j*cel),cel,cel);
  }
}
const ECH={cx:640,bas:960,pas:24,larg:340};
function barreauY(i){return ECH.bas-(i-1)*ECH.pas;}
function echelle(ctx,e){
  const cx=ECH.cx,L=ECH.larg;
  ctx.save();
  /* les montants */
  ctx.fillStyle='#2a2448';ctx.fillRect(cx-L/2-8,barreauY(30)-18,6,barreauY(1)-barreauY(30)+36);ctx.fillRect(cx+L/2+2,barreauY(30)-18,6,barreauY(1)-barreauY(30)+36);
  for(let i=1;i<=30;i++){
    const y=barreauY(i),allume=i<=6,ch=e.charge?e.charge(i):0;
    if(allume){
      const p=0.75+0.25*(e.batt||0);
      lueurRect(ctx,cx-L/2,y-5,L,10,'242,74,160',p,18);ctx.fillStyle='rgba(242,74,160,'+p+')';ctx.fillRect(cx-L/2,y-5,L,10);
      ctx.fillStyle='#ffd0ea';ctx.fillRect(cx-L/2,y-5,L,2);
      if(e.chaud>0){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,170,90,'+(0.35*e.chaud*p)+')';ctx.fillRect(cx-L/2,y-5,L,10);ctx.restore();}
      voiturePixel(ctx,cx+L/2-52,y-25,4,COUL[(i*5)%COUL.length]);
    }else{
      ctx.fillStyle='#1c1738';ctx.fillRect(cx-L/2,y-5,L,10);ctx.fillStyle='#2a2448';ctx.fillRect(cx-L/2,y-5,L,2);
      voiturePixel(ctx,cx+L/2-52,y-25,4,'#2a2448','#2a2448');
      if(ch>0){
        lueurRect(ctx,cx-L/2,y-5,L,10,'255,194,58',ch,22);
        ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,194,58,'+(0.85*ch)+')';ctx.fillRect(cx-L/2,y-5,L,10);ctx.restore();
        ctx.save();ctx.globalAlpha=ch;voiturePixel(ctx,cx+L/2-52,y-25,4,'#7a5a10','#ffe27a');ctx.restore();
      }
    }
    ctx.globalAlpha=allume?0.9:0.35;ecrire(ctx,String(i),cx-L/2-28,y+6,{taille:12,couleur:allume?PAL.creme:'#6b6587',align:'right'});ctx.globalAlpha=1;
  }
  /* l'expert, à part, tout en haut */
  const ye=barreauY(30)-78;
  lueurRect(ctx,cx-L/2+60,ye-5,L-120,10,'255,194,58',1,26);ctx.fillStyle=PAL.orF;ctx.fillRect(cx-L/2+60,ye-5,L-120,10);
  voiturePixel(ctx,cx-27,ye-36,6,PAL.or,'#fff3c0');
  ecrire(ctx,'EXPERT',cx-L/2-28,ye+6,{taille:12,couleur:PAL.or,align:'right'});
  ctx.restore();
}

/* ===== A — L'ÉCHELLE ET LA MAIN (0–750) ===== */
function sceneA(ctx,f){
  ctx.fillStyle=PAL.nuit;ctx.fillRect(0,0,W,H);
  const g=ctx.createRadialGradient(ECH.cx,560,0,ECH.cx,560,900);g.addColorStop(0,'#1b1236');g.addColorStop(1,PAL.nuit);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  /* la caméra : légère avancée, puis plongée dans le barreau 6 */
  let z=mix(1,1.06,lisse(lin(f,60,690)));
  const v6x=ECH.cx+ECH.larg/2-52+18, v6y=barreauY(6)-15;
  const plonge=entree(lin(f,690,750));
  z*=Math.exp(Math.log(26)*plonge);
  const fx=mix(ECH.cx,v6x,lisse(lin(f,690,730))), fy=mix(560,v6y,lisse(lin(f,690,730)));
  ctx.save();ctx.translate(W/2*(plonge)+fx*(1-plonge)*0+ (1-plonge)*0,0);ctx.restore();
  ctx.save();
  ctx.translate(fx,fy);ctx.scale(z,z);ctx.translate(-fx,-fy);
  if(plonge>0){ctx.translate((W/2-fx)*lisse(lin(f,690,740))/z,(H/2-fy)*lisse(lin(f,690,740))/z);}
  /* la charge des barreaux éteints : monte avec la main, du haut vers le bas, s'éteint net à 300 */
  const kc=f<300?sortie(lin(f,170,285)):Math.max(0,1-(f-300)/4);
  const chaud=lisse(lin(f,330,520));
  const batt=f>=300?0.5+0.5*Math.cos((f-300)/37.5*Math.PI*2):0.5;
  echelle(ctx,{charge:function(i){return cl(kc*1.45-(30-i)/24*0.45)*(f<300?(0.85+0.15*Math.sin(f*0.9+i)):1);},chaud:chaud,batt:batt});
  ctx.restore();
  /* la main de robot */
  if(f>=150&&f<600&&R.CH7&&R.CH7.mainRobot){
    let y,x=ECH.cx+150,ang=-0.32;
    if(f<270)y=mix(-460,250,sortie(lin(f,150,270)));
    else if(f<330)y=250;
    else y=mix(250,-560,entree(lin(f,330,580)));
    if(f>=270&&f<300)x+=((f>>2)&1)?1:-1;           /* le servo qui tremble, deux images sur quatre */
    const ouv=f<300?mix(0.55,1,sortie(lin(f,150,260))):1-0.4*lisse(lin(f,300,340));
    const ferme=f<300?0:0.5*lisse(lin(f,300,345));
    const lueur=f<300?mix(0.15,1,lin(f,150,270))*(f>=270?0.92+0.08*Math.sin(f*1.3):1):Math.max(0,0.25-(f-300)/60);
    const terni=lisse(lin(f,300,460))*0.75;
    const led=f<300?1:0;
    R.CH7.mainRobot.dessiner(ctx,{x:x,y:y,case:9,ouverture:ouv,ferme:ferme,lueur:lueur,terni:terni,avantBras:110,led:led,angle:ang});
  }
  /* l'éclair de l'accord */
  if(f>=300&&f<310){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,240,230,'+(0.22*(1-(f-300)/10))+')';ctx.fillRect(0,0,W,H);ctx.restore();}
  /* NON. / RESTER HUMAIN. (remplaçants de la charte) */
  const sortieTexte=1-lin(f,690,705);
  if(f>=300){
    const k=lin(f,300,306);const s=mix(1.35,1,sortie(k));
    ctx.save();ctx.translate(GRILLE.marge+GRILLE.col*7,520);ctx.scale(s,s);
    ecrire(ctx,'NON.',0,0,{taille:96,couleur:PAL.creme,halo:PAL.rose,alpha:sortieTexte});ctx.restore();
  }
  if(f>=450){
    const k=sortie(lin(f,450,464));
    ecrire(ctx,'RESTER HUMAIN.',GRILLE.marge+GRILLE.col*7,620+Math.round((1-k)*10),{taille:40,couleur:PAL.rose,halo:'rgba(242,74,160,.9)',alpha:k*sortieTexte});
  }
  if(f>=735){ctx.save();ctx.fillStyle='rgba(10,6,22,'+lin(f,735,750)+')';ctx.fillRect(0,0,W,H);ctx.restore();}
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
function sceneB(ctx,f){
  const T=TT[f];
  const sc=centreMeute(T);
  const r=repere(sc);
  let cible=V3.add(route(sc),[0,2,0]);
  let D=50,Hc=4.5,glisse=mix(-14,14,lin(f,750,1650));
  /* B5 : la caméra se rapproche de la voiture 6 */
  const k6=lisse(lin(f,1330,1400))*(1-lisse(lin(f,1570,1620)));
  if(k6>0){const v6=voiture(6,T);cible=V3.mix(cible,posVoiture(v6),k6);D=mix(D,15,k6);Hc=mix(Hc,2.2,k6);glisse=mix(glisse,-3,k6);}
  /* B3 : on suit la chute un instant */
  const k5=lisse(lin(f,1120,1150))*(1-lisse(lin(f,1185,1215)));
  if(k5>0){const v5=voiture(5,T);if(v5)cible=V3.mix(cible,posVoiture(v5),k5*0.5);}
  const sp=sc+glisse;const rp=repere(sp);
  const pos=V3.add(V3.add(route(sp),V3.mul(rp.n,D)),[0,Hc,0]);
  const cam=camera(pos,cible,f>=1350&&f<1600?42:50);
  ciel(ctx,cam);nuages(ctx,cam,1);
  dessinerRoute(ctx,cam,sc-400,sc+700,4);
  dessinerVoitures(ctx,cam,T,{nitro:f>=1620});
  /* textes (remplaçants de la charte) : en bas à gauche, sur la grille */
  const t1a=lin(f,900,900+33*2)/1,t1s=1-lin(f,1170,1185);
  if(f>=900&&f<1185)ecrire(ctx,'LES BOTS GARDENT UNE MAIN HUMAINE',GRILLE.marge,960,{taille:28,couleur:PAL.creme,halo:'rgba(94,230,255,.6)',coupe:t1a,alpha:t1s});
  const t2a=lin(f,1200,1200+32*2),t2s=1-lin(f,1320,1335);
  if(f>=1200&&f<1335)ecrire(ctx,'LA MAIN DE ROBOT : L\'EXPERT SEUL',GRILLE.marge,960,{taille:28,couleur:PAL.or,halo:'rgba(255,194,58,.6)',coupe:t2a,alpha:t2s});
  if(f<770){ctx.save();ctx.fillStyle='rgba(10,6,22,'+(1-lin(f,750,770))+')';ctx.fillRect(0,0,W,H);ctx.restore();}
  if(f>=1350&&f<1590){ctx.save();const k=lisse(lin(f,1350,1400))*(1-lisse(lin(f,1550,1590)));const g=ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,'+0.55*k+')');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);ctx.restore();}
}

/* ===== C — LA RAFALE : cartes de remplacement, une par temps ===== */
function grosseVoiture(ctx,x,y,cel,coul){voiturePixel(ctx,x-4.5*cel,y-2.5*cel,cel,coul);}
function carte(ctx,code,k,f){
  ctx.save();
  const fond=function(a,b){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,a);g.addColorStop(1,b);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);};
  if(code==='R1'||code==='R11a'){fond('#1a0628','#3a0a1e');
    const fl=0.8+0.2*Math.sin(f*2.1);const cx=code==='R1'?1040:960;
    ctx.globalCompositeOperation='lighter';
    for(let q=0;q<5;q++){const g=ctx.createRadialGradient(cx-260-q*120*k,540,0,cx-260-q*120*k,540,(code==='R11a'?520:260)*fl*(1-q*0.15));g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(0.25,'rgba(94,230,255,.7)');g.addColorStop(0.6,'rgba(176,123,255,.35)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
    ctx.globalCompositeOperation='source-over';
    for(let q=0;q<40;q++){ctx.fillStyle='rgba(255,255,255,.35)';const y=alea(q)*H;ctx.fillRect(((alea(q+9)*W)-(f*90)%W+W)%W,y,180,2);}
    if(code==='R1')grosseVoiture(ctx,cx,560,30,PAL.rose);
  }else if(code==='R2'){fond('#06102e','#1a0f3a');
    ctx.translate(W/2,H/2);ctx.globalCompositeOperation='lighter';ctx.strokeStyle='rgba(94,230,255,.6)';ctx.lineWidth=10;ctx.beginPath();ctx.arc(0,0,300,k*Math.PI*2-2.2,k*Math.PI*2);ctx.stroke();
    ctx.globalCompositeOperation='source-over';ctx.rotate(k*Math.PI*1.6-0.4);grosseVoiture(ctx,0,0,26,PAL.cyan);
  }else if(code==='R3'){fond('#b9a6ff','#ffb3d9');
    grosseVoiture(ctx,W/2,H/2+60,16,PAL.violetF);
    for(let q=0;q<14;q++){const a=alea(q*3)*Math.PI*2,d=(k*1.4+alea(q*7))%1;const r=60+d*d*1400;const x=W/2+Math.cos(a)*d*1100,y=H/2+Math.sin(a)*d*700;
      const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,'+(0.9*d)+')');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);}
  }else if(code==='R4'){fond('#14052a','#2a0a3a');
    for(let q=0;q<12;q++){const x=((q*190-f*40*(q%2?1:1.6))%(W+200)+W+200)%(W+200)-100;const yy=120+alea(q)*200,hh=300+alea(q+3)*300;lueurRect(ctx,x,yy,14,hh,q%2?'242,74,160':'94,230,255',1,30);ctx.fillStyle=q%2?PAL.rose:PAL.cyan;ctx.fillRect(x,yy,14,hh);}
    ctx.fillStyle='#0a0616';ctx.fillRect(0,820,W,260);
    ctx.globalAlpha=0.35;for(let q=0;q<12;q++){const x=((q*190-f*40*(q%2?1:1.6))%(W+200)+W+200)%(W+200)-100;ctx.fillStyle=q%2?PAL.rose:PAL.cyan;ctx.fillRect(x,840,14,200);}ctx.globalAlpha=1;
    ctx.strokeStyle='rgba(200,220,255,.35)';ctx.lineWidth=2;for(let q=0;q<120;q++){const x=(alea(q)*W+f*7)%W,y=(alea(q+50)*H+f*38)%H;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-8,y+40);ctx.stroke();}
    grosseVoiture(ctx,W/2+mix(-200,200,k),800,18,PAL.rose);
  }else if(code==='R5'){fond('#000004','#0a0620');
    for(let q=0;q<200;q++){ctx.fillStyle='rgba(255,255,255,'+alea(q+5)+')';ctx.fillRect(alea(q)*W,alea(q+1)*H,2,2);}
    const g=ctx.createRadialGradient(W/2,H+900,200,W/2,H+900,1500);g.addColorStop(0,'#5ee6ff');g.addColorStop(0.55,'#3a2a8a');g.addColorStop(0.62,'rgba(176,123,255,.6)');g.addColorStop(0.7,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    ctx.strokeStyle=PAL.rose;ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(0,620);ctx.quadraticCurveTo(W/2,520,W,600);ctx.stroke();
    grosseVoiture(ctx,mix(500,1400,k),575,7,PAL.or);
  }else if(code==='R6'){fond('#0e3b3a','#56c2a0');const s=1+k*0.5;ctx.translate(W/2,H/2);ctx.scale(s,s);ctx.translate(-W/2,-H/2);
    for(let q=0;q<9;q++){ctx.fillStyle=q%2?'#0b5e55':'#22d6bd';const x=q*240-60;ctx.beginPath();ctx.moveTo(x,H);ctx.lineTo(x+130,300+alea(q)*250);ctx.lineTo(x+260,H);ctx.fill();}
    ctx.strokeStyle=PAL.rose;ctx.lineWidth=6;ctx.beginPath();ctx.moveTo(0,700);ctx.lineTo(W,640);ctx.stroke();grosseVoiture(ctx,W/2,655,10,PAL.rose);
  }else if(code==='R7'){fond('#120804','#2a1408');
    for(let q=8;q>=0;q--){const d=((q+k*2)%9)/9;const s=0.1+d*d*2.2;ctx.strokeStyle='rgba(255,138,31,'+(0.15+0.6*d)+')';ctx.lineWidth=4+d*20;ctx.strokeRect(W/2-W*0.4*s,H/2-H*0.35*s,W*0.8*s,H*0.7*s);}
    grosseVoiture(ctx,W/2,H/2+170,20,PAL.cyan);
  }else if(code==='R8'){fond('#ff8a1f','#5a1a08');
    ctx.fillStyle='#3a1206';ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(mix(560,300,k),0);ctx.lineTo(mix(420,180,k),H);ctx.lineTo(0,H);ctx.fill();
    ctx.beginPath();ctx.moveTo(W,0);ctx.lineTo(W-mix(560,300,k),0);ctx.lineTo(W-mix(420,180,k),H);ctx.lineTo(W,H);ctx.fill();
    grosseVoiture(ctx,W/2,780,22,PAL.violet);
  }else if(code==='R9'){fond('#ffb3d9','#1a5aa8');ctx.fillStyle='#103a7a';ctx.fillRect(0,700,W,380);
    for(let q=0;q<60;q++){ctx.fillStyle='rgba(255,255,255,.5)';ctx.fillRect(alea(q)*W,710+alea(q+3)*360,40,3);}
    const y=mix(420,520,k);ctx.fillStyle='#fff3e0';ctx.beginPath();ctx.moveTo(W/2-40,y);ctx.lineTo(W/2-330,y+50);ctx.lineTo(W/2-40,y+40);ctx.fill();ctx.beginPath();ctx.moveTo(W/2+40,y);ctx.lineTo(W/2+330,y+50);ctx.lineTo(W/2+40,y+40);ctx.fill();
    grosseVoiture(ctx,W/2,y+20,14,PAL.rose);
  }else if(code==='R10'){fond('#0a0616','#2a1450');
    ctx.globalCompositeOperation='lighter';
    for(let q=0;q<2;q++){const s=q?1:-1;const x0=W/2-s*900,x1=W/2+s*900;const xx=mix(x0,x1,k),yy=mix(q?300:780,q?780:300,k);
      ctx.strokeStyle=q?PAL.cyan:PAL.rose;ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(mix(x0,x1,Math.max(0,k-0.4)),mix(q?300:780,q?780:300,Math.max(0,k-0.4)));ctx.lineTo(xx,yy);ctx.stroke();}
    ctx.globalCompositeOperation='source-over';
    grosseVoiture(ctx,mix(W/2+900,W/2-900,k),mix(780,300,k),12,PAL.rose);grosseVoiture(ctx,mix(W/2-900,W/2+900,k),mix(300,780,k),12,PAL.cyan);
  }else if(code==='R11b'){fond('#2a1500','#4a2a00');
    for(let q=0;q<26;q++){const d=(k+alea(q))%1;const x=W/2+(alea(q*3)-0.5)*1600*d,y=H/2+(alea(q*5)-0.5)*900*d;const r=10+d*90;
      ctx.fillStyle=PAL.orF;ctx.beginPath();ctx.ellipse(x,y,r*Math.abs(Math.cos(f*0.3+q)),r,0,0,Math.PI*2);ctx.fill();}
  }
  ctx.restore();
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
  const T=TT[f];
  if(f<2230){const th=mix(THETA0,THETA1,lisse(lin(f,TARR,2230)));return camera(camOrbite(th,C0,42,mix(5,9,Math.sin(lin(f,TARR,2230)*Math.PI))),C0,48);}
  const Cm=centreGroupe(T);
  if(f<2280){return camera(camOrbite(THETA1,Cm,42,5),Cm,48);}
  const k=lin(f,2280,2626), k2=lin(f,2626,3000);
  const cible=V3.mix(Cm,V3.add(route(700),[0,0,0]),lisse(k));
  const D=mix(42,520,lisse(k))+50*k2;
  const alt=mix(5,1400,Math.pow(k,1.7))+180*k2;
  const th=THETA1+0.9*lisse(k)+0.12*k2;
  const r=repere(cible[0]);
  const pos=V3.add(V3.add(cible,V3.add(V3.mul(r.n,Math.cos(th)*D),V3.mul(r.t,Math.sin(th)*D))),[0,alt,0]);
  return camera(pos,cible,mix(48,56,lisse(k)));
}
function sceneDE(ctx,f,o){
  const T=TT[f];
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
  if(f>=2260&&f<2272){ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='rgba(255,255,255,'+(0.18*(1-(f-2260)/12))+')';ctx.fillRect(0,0,W,H);ctx.restore();}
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
  const fin=f>=2940?1-lin(f,2970,3000):1;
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
    signature:(o&&o.signature)||'CASH CAR · [NOM DU COLLECTIF]',tSignature:f-2748,opacite:fin});
}

/* ===== LE MONTAGE ===== */
function rendre(ctx,f,o){
  o=o||{};f=Math.max(0,Math.min(2999,Math.floor(f)));
  ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.filter='none';
  if(f<750){sceneA(ctx,f);titre(ctx,f);}
  else if(f<NEON0)sceneB(ctx,f);
  else if(f<tn(11)){
    const p=planDe(f);carte(ctx,p[2],(f-p[0])/(p[1]-p[0]),f);
  }
  else sceneDE(ctx,f,o);
  /* le noir de la fin : la scène s'éteint (2 940–2 970), le logo après (2 970–3 000, dans logoDeLumiere) */
  if(f>=2940){const k=lin(f,2940,2970);ctx.save();ctx.fillStyle='rgba(0,0,0,'+k+')';ctx.fillRect(0,0,W,H);ctx.restore();
    if(f>=2940&&R.CH7&&R.CH7.logo&&k>0){const cam=camFinale(f);logoDeLumiere(ctx,f,cam,o);}}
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
  const mus=f<300?'(suspendue)':f<NEON0?'APESANTEUR mesure '+(Math.floor((f-300)/150)+1)+' temps '+(Math.floor(((f-300)%150)/37.5)+1):
    (f>=TARR&&f<2260)?'(coupée)':f<2626?'NÉON DRIVE temps '+Math.floor((f-NEON0)/NT):'accord final';
  const txt='image '+f+' / 3000   '+tc(f)+'   '+mus;
  ctx.font='12px '+POL;const w=ctx.measureText(txt).width;
  ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(W-w-48,H-52,w+24,32);ctx.fillStyle='#fff';ctx.fillText(txt,W-w-36,H-42);
  /* le temps qui bat */
  let surTemps=false;
  if(f>=300&&f<NEON0)surTemps=((f-300)%37.5)<3;else if(f>=NEON0&&f<2626&&!(f>=TARR&&f<2260))surTemps=((f-NEON0)%NT)<3;
  if(surTemps){ctx.fillStyle=PAL.rose;ctx.fillRect(W-36,H-80,16,16);}
  ctx.restore();
}

const API={rendre:rendre,PLANS:PLANS,tn:tn,TT:TT,W:W,H:H};
R.CH7=R.CH7||{};R.CH7.animatique=API;
})(typeof window!=='undefined'?window:globalThis);
