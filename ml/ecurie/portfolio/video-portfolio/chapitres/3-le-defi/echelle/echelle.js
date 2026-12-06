/* ===== L'ÉCHELLE EN PIXEL (6/12/2026, session ch3 : « une échelle en pixel de 1 à 30, une petite voiture par barreau. Tout en haut, à part,
   une voiture dorée ») =====
   Le composant commun des chapitres 3, 6 et 7. Il ne lit ni le temps ni le hasard : l'image n°i se dessine toujours pareil (rendu image par
   image, sans écran). Tout ce qui bouge est écrit dans une PARTITION (des données) : les états des barreaux, l'expert, la caméra.
   Dans le navigateur : window.Echelle. Dans node : require('./echelle.js') (géométrie et états seulement, pas de dessin).
   Mode d'emploi, états, exemples pour ch6 et ch7 : LISEZ-MOI.md (même dossier). */
(function(racine){
'use strict';
const E={};

/* ---------- la palette (provisoire : celle du jeu, code/css ; remplacée par la charte commune quand elle arrive : Echelle.PALETTE = …) ---------- */
E.PALETTE={
  fond:'#0a0616',fondHaut:'#190d35',
  cyan:'#5ee6ff',violet:'#b07bff',rose:'#ff3ec8',
  or:'#ffd75e',orClair:'#fff3c0',orSombre:'#b5831c',
  eteint:'#2a2142',eteintTrait:'#3d3163',
  blanc:'#ffffff',
  police:'"Press Start 2P", monospace'
};

/* ---------- les dessins en pixel (une lettre = un pixel ; « . » = vide) ---------- */
/* b carrosserie, w vitre, r roue, l phare, a aileron */
E.VOITURE=[
  '......bbbbbbb......',
  '....bbwwwwbwwwbb...',
  '..bbbbbbbbbbbbbbbbl',
  'bbbbbbbbbbbbbbbbbbb',
  'bbbrrrbbbbbbbbrrrbb',
  '...rrr........rrr..'
];
E.VOITURE_EXPERT=[
  'aaa.................',
  'aaa....bbbbbbb......',
  '.a...bbwwwwbwwwbb...',
  '.bbbbbbbbbbbbbbbbbbl',
  'bbbbbbbbbbbbbbbbbbbb',
  'bbbbrrrbbbbbbbbrrrbb',
  '....rrr........rrr..'
];
/* les pixels du contour d'un dessin : ceux qui touchent un vide (ou le bord) */
function bord(dessin){
  const h=dessin.length,w=dessin[0].length,plein=(x,y)=>y>=0&&y<h&&x>=0&&x<w&&dessin[y][x]!=='.';
  const o=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(plein(x,y)&&(!plein(x-1,y)||!plein(x+1,y)||!plein(x,y-1)||!plein(x,y+1)))o.push([x,y]);
  return o;}
const BORDS=new Map();
function bordDe(d){if(!BORDS.has(d))BORDS.set(d,bord(d));return BORDS.get(d);}

/* ---------- les petits outils ---------- */
const borne=(x,a,b)=>x<a?a:(x>b?b:x);
const lin=(a,b,u)=>a+(b-a)*u;
const COURBES={
  lin:u=>u,
  doux:u=>u<.5?4*u*u*u:1-Math.pow(-2*u+2,3)/2,
  entree:u=>u*u*u,
  sortie:u=>1-Math.pow(1-u,3),
  ressort:u=>{const c=1.70158,d=c+1;return 1+d*Math.pow(u-1,3)+c*Math.pow(u-1,2);}
};
E.COURBES=COURBES;
/* un hasard FIXE : le même pour (a, b, c) à chaque rendu */
function hasard(a,b,c){let h=(a|0)*374761393+(b|0)*668265263+(c|0)*2147483647;h=(h^(h>>>13))*1274126177;h=h^(h>>>16);return ((h>>>0)%100000)/100000;}
function rvb(hex){const n=parseInt(hex.slice(1),16);return [(n>>16)&255,(n>>8)&255,n&255];}
function hex(c){return '#'+c.map(v=>borne(Math.round(v),0,255).toString(16).padStart(2,'0')).join('');}
function melange(a,b,u){const A=rvb(a),B=rvb(b);return hex([lin(A[0],B[0],u),lin(A[1],B[1],u),lin(A[2],B[2],u)]);}
E.melange=melange;

/* la couleur d'un barreau : cyan (1) → violet (milieu) → rose (dernier) */
E.couleur=function(n,N){const P=E.PALETTE,u=(n-1)/Math.max(1,(N||30)-1);return u<.5?melange(P.cyan,P.violet,u*2):melange(P.violet,P.rose,(u-.5)*2);};

/* ---------- la géométrie (dans un écran virtuel de 1920 × 1080 ; l'appelant met l'échelle de son canevas) ---------- */
/* opts.disposition : 'escalier' (par défaut : montée de gauche à droite, le texte en haut à gauche) ou 'colonne' (une échelle droite, au centre) */
E.geometrie=function(opts){
  opts=opts||{};const N=opts.barreaux||30,disp=opts.disposition||'escalier',B=[];
  let ex;
  if(disp==='colonne'){
    const xc=opts.x||960,yBas=opts.yBas||1010,yHaut=opts.yHaut||300,larg=opts.largeur||230,pas=(yBas-yHaut)/(N-1),P=2;
    for(let n=1;n<=N;n++){const y=yBas-(n-1)*pas;B.push({n:n,x:xc-larg/2,y:y,w:larg,h:4,P:P,vx:xc-19*P/2,vy:y-6*P});}
    const ye=yHaut-110;ex={x:xc-70,y:ye,w:140,h:6,P:3,vx:xc-20*3/2,vy:ye-7*3,rails:true};
    return {disposition:disp,N:N,barreaux:B,expert:ex,rails:{g:xc-larg/2,d:xc+larg/2,haut:yHaut-14,bas:yBas+30},boite:{x:xc-larg/2,y:ye-40,w:larg,h:yBas-ye+70}};
  }
  const x0=opts.x0||110,x1=opts.x1||1440,yBas=opts.yBas||1000,yHaut=opts.yHaut||300,dx=(x1-x0)/(N-1),dy=(yBas-yHaut)/(N-1),P=opts.P||2;
  /* une marche : son giron (x, y, w) et sa contremarche (h, à gauche, du giron d'avant au sien) ; la voiture posée au milieu du giron */
  for(let n=1;n<=N;n++){const x=Math.round(x0+(n-1)*dx),y=Math.round(yBas-(n-1)*dy),xs=Math.round(x0+n*dx);B.push({n:n,x:x,y:y,w:xs-x,h:Math.round(dy),contremarche:true,P:P,vx:x+dx/2-19*P/2+2,vy:y-6*P});}
  const xe=opts.xExpert||1690,ye=opts.yExpert||190,PE=opts.PExpert||4;
  ex={x:xe-80,y:ye,w:160,h:10,P:PE,vx:xe-20*PE/2,vy:ye-7*PE};
  return {disposition:disp,N:N,barreaux:B,expert:ex,vide:opts.vide!==false,pas:{dx:dx,dy:dy},boite:{x:x0,y:ye-30,w:xe+70-x0,h:yBas-ye+60}};
};

/* ---------- les états, lus dans la partition ----------
   partition.evenements : [{image, barreaux:[n…] | 'a-b' | 'tous', etat, duree?}, {image, expert:etat, duree?}]
   États : 'absent' (rien), 'eteint' (gris, en creux), 'contour' (le but : contour néon), 'allume' (plein, lumineux).
   Rend, pour chaque barreau et pour l'expert : {de, vers, debut, duree} — la transition en cours ou finie. */
function liste(sel,N){
  if(sel==='tous')return Array.from({length:N},(_,i)=>i+1);
  if(typeof sel==='number')return [sel];
  if(typeof sel==='string'){const m=/^(\d+)\s*-\s*(\d+)$/.exec(sel);if(m){const a=+m[1],b=+m[2],o=[];for(let n=Math.min(a,b);n<=Math.max(a,b);n++)o.push(n);return o;}return [+sel];}
  return sel||[];}
E.etats=function(partition,image){
  const N=(partition.geometrie&&partition.geometrie.barreaux)||30,dd=partition.dureeTransition||9;
  const vide=()=>({de:'absent',vers:'absent',debut:-1e9,duree:0});
  const B=Array.from({length:N},vide),X=vide();
  const ev=(partition.evenements||[]).slice().sort((a,b)=>a.image-b.image);
  /* un nouvel événement part de l'état d'arrivée du précédent (une transition coupée en route repart de son but : pas de saut visible
     tant que les événements d'un même barreau sont espacés d'au moins leur durée, ce que les partitions respectent) */
  const poser=(s,etat,e)=>{s.de=s.vers;s.vers=etat;s.debut=e.image;s.duree=e.duree!==undefined?e.duree:dd;};
  for(const e of ev){if(e.image>image)break;
    if(e.expert)poser(X,e.expert,e);
    if(e.barreaux!==undefined)for(const n of liste(e.barreaux,N))if(n>=1&&n<=N)poser(B[n-1],e.etat,e);
  }
  return {barreaux:B,expert:X};
};
/* une suite d'événements : un barreau par pas (la montée des chapitres 3 et 7). debut et pas en images (pas peut être une fonction n → image). */
E.suite=function(premier,dernier,debut,pas,etat,duree){
  const o=[];const sens=dernier>=premier?1:-1;let k=0;
  for(let n=premier;sens>0?n<=dernier:n>=dernier;n+=sens,k++){o.push({image:typeof pas==='function'?pas(n,k):Math.round(debut+k*pas),barreaux:[n],etat:etat,duree:duree});}
  return o;};

/* ---------- la caméra ----------
   partition.camera : [{image, zoom, cible:'tout'|'expert'|n (un barreau)|{x,y}, courbe?}] ; la courbe est celle du trajet qui ARRIVE à ce point. */
function cibleXY(c,geo){
  if(c===undefined||c==='tout')return {x:960,y:540};
  if(c==='expert')return {x:geo.expert.x+geo.expert.w/2,y:geo.expert.y-20};
  if(typeof c==='number'){const b=geo.barreaux[borne(c,1,geo.N)-1];return {x:b.x+b.w/2,y:b.y-10};}
  return c;}
E.camera=function(partition,image,geo){
  const K=(partition.camera||[]).slice().sort((a,b)=>a.image-b.image);
  if(!K.length)return {x:960,y:540,zoom:1};
  const pt=k=>{const c=cibleXY(k.cible,geo);return {x:c.x,y:c.y,zoom:k.zoom||1};};
  if(image<=K[0].image)return pt(K[0]);
  for(let i=1;i<K.length;i++)if(image<=K[i].image){const a=pt(K[i-1]),b=pt(K[i]),u=(COURBES[K[i].courbe]||COURBES.doux)((image-K[i-1].image)/Math.max(1,K[i].image-K[i-1].image));
    /* le zoom se mélange en logarithme : la vitesse apparente reste égale */
    return {x:lin(a.x,b.x,u),y:lin(a.y,b.y,u),zoom:Math.exp(lin(Math.log(a.zoom),Math.log(b.zoom),u))};}
  return pt(K[K.length-1]);};

/* ---------- le dessin ---------- */
/* un pixel du dessin, collé à la grille des pixels de l'écran (pas de jour entre deux pixels voisins) */
function carre(g,x0,y0,P,x,y){const a=Math.round(x0+x*P),b=Math.round(y0+y*P),c=Math.round(x0+(x+1)*P),d=Math.round(y0+(y+1)*P);g.fillRect(a,b,c-a,d-b);}

/* une voiture : etat (absent / eteint / contour / allume), u : l'avancement de la transition (0 → 1), de : l'état d'avant.
   seme : un nombre fixe (le numéro du barreau) pour le hasard des pixels. */
function voiture(g,dessin,x0,y0,P,couleurs,etat,de,u,seme,image){
  const h=dessin.length,w=dessin[0].length,bords=bordDe(dessin);
  const tons=e=>{
    if(e==='allume')return {b:couleurs.plein,w:couleurs.vitre,r:couleurs.roue,l:'#ffffff',a:couleurs.plein};
    if(e==='contour')return {trait:couleurs.trait};
    if(e==='eteint')return {trait:E.PALETTE.eteintTrait};
    return null;};
  const dessinerEtat=(e,filtre)=>{
    const t=tons(e);if(!t)return;
    if(t.trait){g.fillStyle=t.trait;for(const p of bords)if(!filtre||filtre(p[0],p[1]))carre(g,x0,y0,P,p[0],p[1]);return;}
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=dessin[y][x];if(c==='.')continue;if(filtre&&!filtre(x,y))continue;g.fillStyle=t[c]||t.b;carre(g,x0,y0,P,x,y);}};
  if(u>=1||de===etat){dessinerEtat(etat);return;}
  if(de==='absent'){ /* les pixels s'assemblent, au hasard fixe */
    dessinerEtat(etat,(x,y)=>hasard(seme,x,y*31)<u*1.25);return;}
  if(etat==='absent'){dessinerEtat(de,(x,y)=>hasard(seme,x,y*31)>=u);return;}
  if(etat==='allume'){ /* le remplissage monte du bas, après un éclair */
    const ligne=h*(1-COURBES.sortie(u));dessinerEtat(de);dessinerEtat(etat,(x,y)=>y>=ligne);
    if(u<.35){g.globalAlpha=(1-u/.35)*.9;g.fillStyle='#ffffff';for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(dessin[y][x]!=='.')carre(g,x0,y0,P,x,y);g.globalAlpha=1;}
    return;}
  if(etat==='eteint'){ /* un néon qui meurt : il clignote puis s'éteint */
    const allume=hasard(seme,image,7)>u*1.1;dessinerEtat(allume?de:etat);return;}
  dessinerEtat(u<.5?de:etat);}

E.voiture=voiture;   /* pour dessiner une voiture pixel hors de l'échelle (les fantômes de l'animatique) */

/* une marche (ou un barreau d'échelle) */
function marche(g,m,etat,de,u,couleur,seme,image){
  const P=E.PALETTE;
  /* une marche d'escalier : le corps sombre dessous, la contremarche et le giron en néon */
  const escalier=(e,larg,a)=>{
    if(e==='absent'||larg<=0)return;
    const trait=e==='eteint'?P.eteintTrait:couleur,corps=e==='allume'?melange(couleur,P.fond,.6):(e==='contour'?melange(couleur,P.fond,.86):'#0e0a1d');
    /* le corps : la couleur de la marche qui descend dans le noir (un dégradé par marche) */
    const d=g.createLinearGradient(0,m.y,0,m.y+(e==='allume'?420:260));d.addColorStop(0,corps);d.addColorStop(1,'#0b0718');
    g.globalAlpha=a;g.fillStyle=d;g.fillRect(m.x,m.y,larg+.5,1400);
    g.fillStyle=e==='eteint'?'#14102a':melange(trait,P.fond,.5);g.fillRect(m.x,m.y,2,m.h);   /* la contremarche, plus douce */
    g.fillStyle=trait;g.fillRect(m.x,m.y,larg,3);
    if(e==='allume'){g.fillStyle='#ffffff';g.globalAlpha=a*.7;g.fillRect(m.x,m.y,larg,1.2);}
    g.globalAlpha=1;};
  const plat=(e,larg,a)=>{
    if(e==='absent'||larg<=0)return;g.globalAlpha=a;
    if(e==='eteint'){g.fillStyle=P.eteint;g.fillRect(m.x,m.y,larg,m.h);}
    else if(e==='contour'){g.fillStyle=melange(couleur,P.fond,.55);g.fillRect(m.x,m.y,larg,m.h);g.fillStyle=couleur;g.fillRect(m.x,m.y,larg,2);}
    else{g.fillStyle=couleur;g.fillRect(m.x,m.y,larg,m.h);g.fillStyle='#ffffff';g.globalAlpha=a*.55;g.fillRect(m.x,m.y,larg,1.5);}
    g.globalAlpha=1;};
  const remplir=m.contremarche?escalier:plat;
  if(u>=1||de===etat){remplir(etat,m.w,1);return;}
  if(de==='absent'){const L=m.w*COURBES.sortie(u);remplir(etat,L,1);if(u<.6){g.globalAlpha=(1-u/.6)*.9;g.fillStyle='#ffffff';g.fillRect(m.x,m.y-1,L,5);g.globalAlpha=1;}return;}
  if(etat==='absent'){remplir(de,m.w*(1-u),1);return;}
  if(etat==='eteint'){remplir(hasard(seme,image,3)>u*1.1?de:etat,m.w,1);return;}
  remplir(de,m.w,1);remplir(etat,m.w,COURBES.sortie(u));}

/* le cache des calques (un par taille d'écran) */
const CALQUES=new Map();
function calque(nom,w,h){const k=nom+w+'x'+h;if(!CALQUES.has(k)){const c=(typeof OffscreenCanvas!=='undefined')?new OffscreenCanvas(w,h):Object.assign(document.createElement('canvas'),{width:w,height:h});CALQUES.set(k,c);}const c=CALQUES.get(k);const g=c.getContext('2d');g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);return {c:c,g:g};}

/* LE DESSIN D'UNE IMAGE.
   g : le contexte 2D du canevas final (n'importe quelle taille : tout est mis à l'échelle depuis 1920 × 1080).
   image : le numéro de l'image dans la partition. partition : voir LISEZ-MOI.md.
   Ne peint pas le fond (Echelle.fond le fait) : l'échelle se pose sur n'importe quoi.
   Rend {geo, cam, transform} : la transformation de la caméra, pour qu'un autre calque (la main de robot du chapitre 7) se dessine dans le même repère. */
E.dessiner=function(g,image,partition){
  const W=g.canvas.width,H=g.canvas.height,k=W/1920,P=E.PALETTE;
  const geo=partition._geo||(partition._geo=E.geometrie(partition.geometrie));
  const st=E.etats(partition,image),cam=E.camera(partition,image,geo);
  const z=cam.zoom*k,tx=W/2-cam.x*z,ty=H/2-cam.y*z;
  const net=calque('net',W,H),gn=net.g;
  gn.setTransform(z,0,0,z,tx,ty);gn.imageSmoothingEnabled=false;
  const resp=partition.respiration||88,av=s=>s.duree>0?borne((image-s.debut)/s.duree,0,1):1;

  /* les rails de la disposition « colonne » */
  if(geo.rails&&st.barreaux.some(b=>b.vers!=='absent'||b.de!=='absent')){const r=geo.rails;gn.fillStyle=P.eteintTrait;gn.fillRect(r.g-4,r.haut,4,r.bas-r.haut);gn.fillRect(r.d,r.haut,4,r.bas-r.haut);}

  /* les barreaux et leurs voitures */
  st.barreaux.forEach((s,i)=>{const m=geo.barreaux[i],n=i+1,u=av(s),col=E.couleur(n,geo.N);
    if(s.de==='absent'&&s.vers==='absent')return;
    marche(gn,m,s.vers,s.de,u,col,n,image);
    const chute=s.de==='absent'&&u<1?-(1-COURBES.ressort(u))*16:0;
    voiture(gn,E.VOITURE,m.vx,m.vy-2+chute,m.P,{plein:col,vitre:melange(col,'#ffffff',.65),roue:melange(col,P.fond,.7),trait:col},s.vers,s.de,u,n,image);
  });
  /* les numéros fixes (partition.numeros : [1, 10, 20, 30] par exemple), sous les marches posées */
  if(partition.numeros){gn.font='8px '+P.police;gn.textAlign='center';gn.textBaseline='top';
    for(const n of partition.numeros){const s=st.barreaux[n-1];if(!s||s.vers==='absent')continue;const m=geo.barreaux[n-1];gn.fillStyle=s.vers==='eteint'?P.eteintTrait:E.couleur(n,geo.N);gn.globalAlpha=av(s);gn.fillText(String(n),m.x+m.w/2,m.y+m.h+6);gn.globalAlpha=1;}}

  /* l'expert : un socle d'or à part, séparé de l'échelle par un vide pointillé */
  const X=st.expert;
  if(!(X.de==='absent'&&X.vers==='absent')){const m=geo.expert,u=av(X),or={plein:P.or,vitre:P.orClair,roue:P.orSombre,trait:P.or};
    const etatSocle=X.vers;
    /* le vide : trois points entre le dernier barreau et le socle */
    if(geo.disposition==='escalier'&&geo.vide){const d=geo.barreaux[geo.N-1],a={x:d.x+d.w+12,y:d.y-14},b={x:m.x-14,y:m.y+10};gn.fillStyle=X.vers==='allume'?melange(P.or,P.fond,.5):P.eteintTrait;
      for(let q=1;q<=3;q++){const v=q/4;gn.fillRect(Math.round(lin(a.x,b.x,v)),Math.round(lin(a.y,b.y,v)),4,4);}}
    /* le halo : un disque d'or très doux derrière l'expert allumé (il ne passe pas dans le calque net : il est peint à part, plus bas) */
    marche(gn,m,etatSocle,X.de,u,P.or,99,image);
    const chute=X.de==='absent'&&u<1?-(1-COURBES.ressort(u))*40:0;
    voiture(gn,E.VOITURE_EXPERT,m.vx,m.vy-2+chute,m.P,or,X.vers,X.de,u,99,image);
  }

  /* l'étiquette du barreau courant (le grand chiffre qui suit la montée : partition.compteur = {debut, fin}) */
  if(partition.compteur&&image>=partition.compteur.debut&&image<partition.compteur.fin){
    let dernier=0;st.barreaux.forEach((s,i)=>{if(s.vers!=='absent'&&s.debut<=image)dernier=Math.max(dernier,i+1);});
    if(dernier){const m=geo.barreaux[dernier-1],c=E.couleur(dernier,geo.N),s=st.barreaux[dernier-1],u=av(s);
      const sortie=partition.compteur.fin-image<10?(partition.compteur.fin-image)/10:1;
      gn.font='16px '+P.police;gn.textAlign='center';gn.textBaseline='bottom';gn.globalAlpha=sortie;gn.fillStyle=u<.4?'#ffffff':c;
      gn.fillText(String(dernier),m.x+m.w/2,m.vy-14-(1-COURBES.sortie(u))*6);gn.globalAlpha=1;}}

  /* le balayage (demande de ch6) : une lumière qui court le long des marches de..a et ne les allume pas ; elles frémissent à son passage, puis
     restent comme elles étaient. partition.balayage = {debut, fin, de, a, couleur?} (en images) ou {u: 0..1, de, a} (position donnée). */
  const Bl=partition.balayage;
  if(Bl){const u=Bl.u!==undefined?Bl.u:(image-Bl.debut)/Math.max(1,Bl.fin-Bl.debut);
    if(u>0&&u<1){const de=Bl.de||1,a=Bl.a||geo.N,pos=de+(a-de)*COURBES.doux(u),coul=Bl.couleur||'#ffffff';
      for(let n=Math.max(1,Math.floor(pos)-3);n<=Math.min(geo.N,Math.ceil(pos)+1);n++){const m=geo.barreaux[n-1],d=Math.abs(n-pos),f=Math.max(0,1-d/3)*(n<=pos?1:.5);
        if(f<=0)continue;gn.globalAlpha=f*.9;gn.fillStyle=coul;gn.fillRect(m.x,m.y,m.w,3);
        gn.globalAlpha=f*.5;bordDe(E.VOITURE).forEach(p=>carre(gn,m.vx,m.vy-2,m.P,p[0],p[1]));}
      const m=geo.barreaux[Math.min(geo.N,Math.max(1,Math.round(pos)))-1];gn.globalAlpha=.95;gn.fillStyle=coul;gn.fillRect(m.x+m.w/2-6,m.y-26,12,12);gn.globalAlpha=1;}}

  /* un calque de plus, dans le repère de l'échelle (la main de robot du chapitre 7) */
  if(partition.calqueDevant)partition.calqueDevant(gn,image,geo);

  /* la lueur : le calque net, flouté, ajouté en lumière ; puis le net par-dessus */
  const lueur=partition.lueur===undefined?1:partition.lueur;
  let respX=1;if(X.vers==='allume'&&partition.respire!==false)respX=.85+.15*Math.cos(2*Math.PI*(image-X.debut)/resp);
  g.save();g.setTransform(1,0,0,1,0,0);
  if(X.vers==='allume'){const m=geo.expert,a=(X.de==='allume'?1:av(X))*respX,cx=(m.x+m.w/2)*z+tx,cy=(m.y-14)*z+ty,R=260*z;
    const h=g.createRadialGradient(cx,cy,0,cx,cy,R);h.addColorStop(0,'rgba(255,215,94,'+(.28*a)+')');h.addColorStop(.4,'rgba(255,190,70,'+(.08*a)+')');h.addColorStop(1,'rgba(255,190,70,0)');
    g.fillStyle=h;g.fillRect(cx-R,cy-R,2*R,2*R);}
  if(lueur>0){g.globalCompositeOperation='lighter';
    g.filter='blur('+Math.max(1,Math.round(26*k*Math.sqrt(cam.zoom)))+'px)';g.globalAlpha=Math.min(1,.9*lueur*respX);g.drawImage(net.c,0,0);
    g.filter='blur('+Math.max(1,Math.round(9*k*Math.sqrt(cam.zoom)))+'px)';g.globalAlpha=Math.min(1,.9*lueur);g.drawImage(net.c,0,0);
    g.filter='blur('+Math.max(1,Math.round(2.5*k*Math.sqrt(cam.zoom)))+'px)';g.globalAlpha=Math.min(1,.6*lueur);g.drawImage(net.c,0,0);
    g.filter='none';g.globalAlpha=1;g.globalCompositeOperation='source-over';}
  g.drawImage(net.c,0,0);
  g.restore();
  return {geo:geo,cam:cam,transform:[z,0,0,z,tx,ty]};
};

/* le fond commun : nuit violette, un dégradé et une poussière d'étoiles fixe (qui suit la caméra de loin : parallaxe 0,2) */
E.fond=function(g,image,partition){
  const W=g.canvas.width,H=g.canvas.height,k=W/1920,P=E.PALETTE;
  const geo=partition?(partition._geo||(partition._geo=E.geometrie(partition.geometrie))):null,cam=partition?E.camera(partition,image,geo):{x:960,y:540,zoom:1};
  const d=g.createLinearGradient(0,0,0,H);d.addColorStop(0,P.fondHaut);d.addColorStop(1,P.fond);g.fillStyle=d;g.fillRect(0,0,W,H);
  const px=(cam.x-960)*.2*k,py=(cam.y-540)*.2*k;
  for(let i=0;i<140;i++){const x=((hasard(i,1,5)*2200-140)*k-px),y=((hasard(i,2,5)*1240-80)*k-py),t=hasard(i,3,5);
    g.fillStyle=t<.15?P.violet:(t<.25?P.cyan:'#ffffff');g.globalAlpha=.12+.35*hasard(i,4,5)*(.75+.25*Math.sin(image/40+i));const s=Math.max(1,Math.round((t<.3?3:2)*k));g.fillRect(Math.round(x),Math.round(y),s,s);}
  g.globalAlpha=1;};

/* la forme courte (demande de ch6) : un état fixe, sans transition ni caméra.
   etat = {allumes:[1..6], contours:[…], eteints:'tous' (par défaut : les autres), expert:true|'contour'|false, balayage:0..1, balayageDe:7, balayageA:29}
   Le reste de la partition (camera, lueur, calqueDevant…) peut s'ajouter dans etat.partition. */
E.simple=function(g,etat,image){
  etat=etat||{};const N=30,ev=[{image:0,barreaux:'tous',etat:'eteint',duree:0}];
  if(etat.contours)ev.push({image:0,barreaux:etat.contours,etat:'contour',duree:0});
  if(etat.allumes)ev.push({image:0,barreaux:etat.allumes,etat:'allume',duree:0});
  ev.push({image:0,expert:etat.expert===true?'allume':(etat.expert||'eteint'),duree:0});
  const p=Object.assign({evenements:ev},etat.partition||{});
  if(etat.balayage!==undefined)p.balayage={u:etat.balayage,de:etat.balayageDe||7,a:etat.balayageA||29};
  p._geo=E.geometrie(p.geometrie);void N;
  E.fond(g,image||0,p);return E.dessiner(g,image||0,p);};

if(typeof module!=='undefined'&&module.exports)module.exports=E;else racine.Echelle=E;
})(typeof window!=='undefined'?window:globalThis);
