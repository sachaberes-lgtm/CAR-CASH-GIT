/* ===== LA VILLE DU CODE (6/12/2026, session ch3 : à la place des plans réels du collectif ; Sacha : « On leur vend de l'art et de la beauté.
   On veut juste leur couper le souffle. ») =====
   Une tour par fichier du projet : les morceaux du jeu de part et d'autre d'une avenue rose (la route du jeu), puis, au-delà d'un vide, l'îlot
   doré du machine learning. Sur chaque façade s'allume le VRAI profil des lignes du fichier (donnees/ville-du-code.json, outils/ville-du-code.js) :
   un trait par paquet de lignes, aussi long que ses lignes, aligné à gauche comme du code. Une hauteur par fichier : la racine de son nombre de lignes.
   Une caméra de cinéma (points clés, spline d'Hermite en temps, visée, roulis). Rendu image par image, sans hasard ni horloge. Canvas 2D.
   Navigateur : window.Ville. */
(function(racine){
'use strict';
const V={};
const PAL={ciel:'#190d35',fond:'#0a0616',rose:'#ff3ec8',violet:'#b07bff',cyan:'#5ee6ff',or:'#ffd75e',orClair:'#fff3c0',face:'#0b0716'};
V.PAL=PAL;
/* la couleur des quartiers : le jeu dans les néons, le machine learning en or (la couleur de l'expert) */
const QUARTIERS={page:PAL.cyan,css:PAL.violet,interface:PAL.cyan,moteur:PAL.violet,rendu:PAL.cyan,maps:PAL.violet,gameplay:PAL.rose,voitures:PAL.rose,
  economie:PAL.cyan,missions:PAL.violet,son:PAL.cyan,racine:PAL.rose,bot:PAL.or,evolution:PAL.or,ecurie:PAL.or};

/* ---------- le plan de la ville ---------- */
const PAS=1.6,COTE=1,AVENUE=2.6,ENTRE=2.4,VIDE=16;
function hauteur(l){return .5+.3*Math.sqrt(l);}
V.plan=function(D){
  const T=[];let zG=0,zD=0;
  const quartiers=(tours,parRang,ml)=>{const ordre=[],par={};for(const t of tours){if(!par[t.quartier]){par[t.quartier]=[];ordre.push(t.quartier);}par[t.quartier].push(t);}
    for(const q of ordre){const L=par[q];
      /* le quartier le plus court en profondeur reçoit le suivant */
      const gauche=zG<=zD,z0=gauche?zG:zD,rangs=Math.ceil(L.length/parRang);
      L.forEach((t,i)=>{const c=i%parRang,r=Math.floor(i/parRang),x=(AVENUE+c*PAS)*(gauche?-1:1)+(gauche?-COTE:0),z=z0+r*PAS;
        T.push({x0:x,x1:x+COTE,z0:z,z1:z+COTE,h:hauteur(t.lignes),t:t,c:QUARTIERS[t.quartier]||PAL.violet,ml:ml,k:T.length});});
      if(gauche)zG+=rangs*PAS+ENTRE;else zD+=rangs*PAS+ENTRE;}};
  quartiers(D.jeu.tours,7,false);
  const finJeu=Math.max(zG,zD);zG=zD=finJeu+VIDE;
  quartiers(D.ml.tours,9,true);
  const fin=Math.max(zG,zD);
  return {tours:T,finJeu:finJeu,debutML:finJeu+VIDE,fin:fin};};

/* ---------- les vecteurs ---------- */
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
const lerp=(a,b,u)=>a+(b-a)*u,borne=(x,a,b)=>x<a?a:(x>b?b:x),lisse=(a,b,x)=>{const t=borne((x-a)/(b-a),0,1);return t*t*(3-2*t);};

/* ---------- la caméra : points clés {image, pos:[x,y,z], vise:[x,y,z], roulis (radians), focale (degrés)} ---------- */
function hermite(K,i,cle){
  let j=0;while(j<K.length-2&&i>K[j+1].image)j++;
  const a=K[j],b=K[j+1],t0=a.image,t1=b.image,u=borne((i-t0)/(t1-t0),0,1),d=t1-t0;
  const tan=(k)=>{const p=K[Math.max(0,k-1)],n=K[Math.min(K.length-1,k+1)];if(k===0||k===K.length-1)return cle(K[k]).map(()=>0);
    const pa=cle(p),pn=cle(n),dt=n.image-p.image;return pa.map((v,q)=>(pn[q]-v)/dt);};
  const pa=cle(a),pb=cle(b),ma=tan(j),mb=tan(j+1),h00=2*u*u*u-3*u*u+1,h10=u*u*u-2*u*u+u,h01=-2*u*u*u+3*u*u,h11=u*u*u-u*u;
  return pa.map((v,q)=>h00*v+h10*d*ma[q]+h01*pb[q]+h11*d*mb[q]);}
V.camera=function(K,i){
  if(i<=K[0].image)i=K[0].image;if(i>=K[K.length-1].image)i=K[K.length-1].image;
  const pos=hermite(K,i,k=>k.pos),vise=hermite(K,i,k=>k.vise),r=hermite(K,i,k=>[k.roulis||0,k.focale||55]);
  const av=norm(sub(vise,pos));
  /* le haut de référence passe du ciel (y) à l'avenue (z) quand la caméra regarde vers le sol : pas de retournement à la verticale */
  const m=lisse(.6,.97,-av[1]),hautRef=norm([0,1-m,m]);
  let dr=norm(cross(av,hautRef)),ht=cross(dr,av);
  const c=Math.cos(r[0]),s=Math.sin(r[0]);const dr2=dr.map((v,q)=>v*c+ht[q]*s),ht2=ht.map((v,q)=>ht[q]*c-dr[q]*s);
  return {pos:pos,av:av,dr:dr2,ht:ht2,focale:r[1]};};

/* ---------- la projection ---------- */
const PROCHE=.08;
function vers(cam,p){const d=sub(p,cam.pos);return [dot(d,cam.dr),dot(d,cam.ht),dot(d,cam.av)];}
function ecran(S,q){return [S.cx+S.f*q[0]/q[2],S.cy-S.f*q[1]/q[2]];}
/* un polygone en repère caméra, coupé au plan proche */
function couper(P){const o=[];for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],ia=a[2]>PROCHE,ib=b[2]>PROCHE;
  if(ia)o.push(a);if(ia!==ib){const u=(PROCHE-a[2])/(b[2]-a[2]);o.push([lerp(a[0],b[0],u),lerp(a[1],b[1],u),PROCHE]);}}return o;}
function poly(g,S,P){const Q=couper(P);if(Q.length<3)return false;g.beginPath();Q.forEach((q,i)=>{const e=ecran(S,q);if(i)g.lineTo(e[0],e[1]);else g.moveTo(e[0],e[1]);});g.closePath();return true;}
function segment(g,S,a,b){if(a[2]<=PROCHE&&b[2]<=PROCHE)return;if(a[2]<=PROCHE){const u=(PROCHE-a[2])/(b[2]-a[2]);a=[lerp(a[0],b[0],u),lerp(a[1],b[1],u),PROCHE];}
  else if(b[2]<=PROCHE){const u=(PROCHE-b[2])/(a[2]-b[2]);b=[lerp(b[0],a[0],u),lerp(b[1],a[1],u),PROCHE];}
  const p=ecran(S,a),q=ecran(S,b);g.moveTo(p[0],p[1]);g.lineTo(q[0],q[1]);}

/* ---------- le dessin ---------- */
const CAL=new Map();
function calque(nom,w,h){const k=nom+w+'x'+h;if(!CAL.has(k))CAL.set(k,Object.assign(document.createElement('canvas'),{width:w,height:h}));const c=CAL.get(k),g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.filter='none';g.clearRect(0,0,w,h);return {c:c,g:g};}
function rvba(hex,a){const n=parseInt(hex.slice(1),16);return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a.toFixed(3)+')';}
function hasard(a,b){let h=(a|0)*374761393+(b|0)*668265263;h=(h^(h>>>13))*1274126177;h=h^(h>>>16);return ((h>>>0)%100000)/100000;}

/* une façade : le profil des lignes du fichier, en traits, de haut en bas ; A,B,C,D = bas-gauche, bas-droite, haut-droite, haut-gauche (repère caméra) */
function facade(g,S,A,B,C,D,t,coul,image,brume,k,hPx){
  const pr=t.t.profil,R=pr.length,lignesVisibles=Math.max(1,Math.min(R,Math.floor(hPx/2.2)));
  const pasR=R/lignesVisibles,marge=.1;
  /* la bande qui monte : une lecture du fichier qui passe (chaque tour à son rythme, fixe) */
  const bande=((hasard(t.k,3)+image/(150+90*hasard(t.k,5)))%1.3)-.15;
  g.lineWidth=Math.max(.6,Math.min(3.2,.5*hPx/lignesVisibles));
  g.strokeStyle=rvba(coul,.85*brume);g.beginPath();
  const blancs=[];
  for(let r=0;r<lignesVisibles;r++){let s=0,n=0;for(let q=Math.floor(r*pasR);q<Math.floor((r+1)*pasR)||n===0;q++){s+=pr[Math.min(R-1,q)];n++;}
    const L=s/n/100;if(L<.02)continue;
    const v=1-marge-(1-2*marge)*(r+.5)/lignesVisibles,u0=.12,u1=u0+.76*Math.min(1,L);
    const P0=[0,1,2].map(q=>lerp(lerp(A[q],B[q],u0),lerp(D[q],C[q],u0),v)),P1=[0,1,2].map(q=>lerp(lerp(A[q],B[q],u1),lerp(D[q],C[q],u1),v));
    if(Math.abs(v-bande)<.05)blancs.push([P0,P1]);else segment(g,S,P0,P1);}
  g.stroke();
  if(blancs.length){g.strokeStyle=rvba('#ffffff',.95*brume);g.beginPath();for(const b of blancs)segment(g,S,b[0],b[1]);g.stroke();}}

/* l'image : g (canevas 1920 × 1080 ou plus), la ville (V.plan), la caméra (V.camera), opts {ml (0 → 1 : l'îlot d'or s'allume), raccord (0 → 1)} */
V.dessiner=function(g,image,ville,cam,opts){
  opts=opts||{};const W=g.canvas.width,H=g.canvas.height,k=W/1920;
  const S={cx:W/2,cy:H/2,f:(H/2)/Math.tan(cam.focale*Math.PI/360)};
  const sc=calque('scene',W,H),gs=sc.g;
  const rac=opts.raccord||0,eteint=1-lisse(0,.55,rac);
  /* le ciel et les étoiles : peints directement (hors du bloom), et ils s'éteignent au raccord */
  g.save();g.setTransform(1,0,0,1,0,0);
  const d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,'#160a2e');d.addColorStop(1,'#07040f');g.fillStyle=d;g.fillRect(0,0,W,H);
  for(let i=0;i<180;i++){const dir=norm([Math.cos(hasard(i,1)*6.283)*3,.25+hasard(i,2)*2,Math.sin(hasard(i,1)*6.283)*3]),q=[dot(dir,cam.dr),dot(dir,cam.ht),dot(dir,cam.av)];
    if(q[2]<=.05)continue;const e=ecran(S,q);g.fillStyle=hasard(i,4)<.2?PAL.violet:'#ffffff';g.globalAlpha=(.15+.4*hasard(i,6))*eteint;const s=Math.max(1,Math.round(2*k));g.fillRect(Math.round(e[0]),Math.round(e[1]),s,s);}
  g.globalAlpha=1-eteint;g.fillStyle='#05030b';g.fillRect(0,0,W,H);g.globalAlpha=1;g.restore();
  /* la grille du sol */
  const zMax=ville.fin+30;gs.lineWidth=Math.max(1,k);gs.strokeStyle=rvba(PAL.violet,.08*eteint);gs.beginPath();
  for(let x=-60;x<=60;x+=4)segment(gs,S,vers(cam,[x,0,-40]),vers(cam,[x,0,zMax]));
  for(let z=-40;z<=zMax;z+=4)segment(gs,S,vers(cam,[-60,0,z]),vers(cam,[60,0,z]));gs.stroke();
  /* le vide entre le jeu et l'îlot : une ligne d'or pointillée au sol, qui relie */
  /* les tours, de la plus lointaine à la plus proche */
  const L=[];for(const t of ville.tours){const c=vers(cam,[(t.x0+t.x1)/2,t.h/2,(t.z0+t.z1)/2]);if(c[2]<-t.h-2)continue;
    const dist=Math.hypot(c[0],c[1],c[2]);L.push({t:t,d:dist,c:c});}
  L.sort((a,b)=>b.d-a.d);
  const brumeLoin=opts.brume||120;
  for(const o of L){const t=o.t,brume=Math.exp(-Math.max(0,o.d-10)/brumeLoin)*eteint*(t.ml?(opts.ml===undefined?1:.25+.75*opts.ml):1);
    if(brume<.02)continue;
    const p=(x,y,z)=>vers(cam,[x,y,z]);
    const b0=p(t.x0,0,t.z0),b1=p(t.x1,0,t.z0),b2=p(t.x1,0,t.z1),b3=p(t.x0,0,t.z1),h0=p(t.x0,t.h,t.z0),h1=p(t.x1,t.h,t.z0),h2=p(t.x1,t.h,t.z1),h3=p(t.x0,t.h,t.z1);
    const faces=[[b0,b1,h1,h0,[0,0,-1],[(t.x0+t.x1)/2,t.h/2,t.z0]],[b1,b2,h2,h1,[1,0,0],[t.x1,t.h/2,(t.z0+t.z1)/2]],[b2,b3,h3,h2,[0,0,1],[(t.x0+t.x1)/2,t.h/2,t.z1]],[b3,b0,h0,h3,[-1,0,0],[t.x0,t.h/2,(t.z0+t.z1)/2]]];
    for(const F of faces){if(dot(F[4],sub(cam.pos,F[5]))<=0)continue;
      gs.fillStyle=PAL.face;gs.globalAlpha=Math.min(1,brume*1.6);if(poly(gs,S,[F[0],F[1],F[2],F[3]]))gs.fill();gs.globalAlpha=1;
      /* la hauteur de la façade à l'écran : assez grande pour y écrire les lignes ? */
      const tout=[F[0],F[1],F[2],F[3]].every(q=>q[2]>PROCHE);
      let hPx=0;if(tout){const a=ecran(S,F[0]),b=ecran(S,F[3]),c=ecran(S,F[1]),e=ecran(S,F[2]);hPx=Math.max(Math.hypot(a[0]-b[0],a[1]-b[1]),Math.hypot(c[0]-e[0],c[1]-e[1]));}
      if(hPx>6)facade(gs,S,F[0],F[1],F[2],F[3],t,t.c,image,brume,k,hPx);
      else if(hPx>0){gs.fillStyle=rvba(t.c,.35*brume);if(poly(gs,S,[F[0],F[1],F[2],F[3]]))gs.fill();}
      /* les arêtes verticales, au néon */
      gs.strokeStyle=rvba(t.c,.55*brume);gs.lineWidth=Math.max(1,1.2*k);gs.beginPath();segment(gs,S,F[0],F[3]);segment(gs,S,F[1],F[2]);gs.stroke();}
    /* le toit : un carré de lumière */
    if(cam.pos[1]>t.h){gs.fillStyle=rvba(t.c,.5*brume);if(poly(gs,S,[h0,h1,h2,h3]))gs.fill();gs.strokeStyle=rvba('#ffffff',.6*brume);gs.lineWidth=Math.max(1,1.5*k);gs.stroke();}
  }
  /* l'avenue : la route rose du jeu (deux bords et des tirets), dessinée par-dessus le sol, sous la lueur */
  const larg=.55;gs.lineWidth=Math.max(1.5,(3+6*rac)*k);
  gs.strokeStyle=PAL.rose;gs.beginPath();segment(gs,S,vers(cam,[-larg,0,-400]),vers(cam,[-larg,0,zMax+400]));segment(gs,S,vers(cam,[larg,0,-400]),vers(cam,[larg,0,zMax+400]));gs.stroke();
  gs.strokeStyle=rvba('#ffffff',.8*eteint);gs.lineWidth=Math.max(1,2*k);gs.beginPath();for(let z=-40;z<zMax;z+=3)segment(gs,S,vers(cam,[0,0,z]),vers(cam,[0,0,z+1.2]));gs.stroke();
  /* la lueur (le bloom), puis la scène nette */
  g.save();g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.drawImage(sc.c,0,0);
  g.globalCompositeOperation='lighter';g.filter='blur('+Math.round(22*k)+'px)';g.globalAlpha=.9;g.drawImage(sc.c,0,0);
  g.filter='blur('+Math.round(6*k)+'px)';g.globalAlpha=.6;g.drawImage(sc.c,0,0);g.filter='none';g.restore();
};

if(typeof module!=='undefined'&&module.exports)module.exports=V;else racine.Ville=V;
})(typeof window!=='undefined'?window:globalThis);
