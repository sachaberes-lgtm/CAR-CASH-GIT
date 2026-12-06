/* ===== CHAPITRE 4, L'EVOLUTION : LES SCHEMAS ANIMES ET L'ANIMATIQUE (2026-12-06, session ch4 : « l'ADN, la selection, la pose longue ») =====
   Une seule fonction, dessiner(ctx, f) : l'image f (0 a 3299) du chapitre, sur un canevas 1920x1080. Deterministe : la meme image donne
   toujours les memes pixels (aucun Math.random, aucune horloge) ; c'est ce qui permet de rendre image par image.
   Les nombres viennent tous de window.CH4 (donnees-anim.js, fait depuis la selection reelle). Les plans du studio (voiture, meute, route,
   pose longue) sont ici des MAQUETTES marquees comme telles : elles seront remplacees par les films du studio, et les schemas
   (ADN, mots, compteur, etiquettes) seront poses par-dessus. v2 (6/12 nuit) : le jeu d'abord ; la v1 (vue eclatee, grille 2D) est dans git. ?couches=1 : seulement les schemas, fond transparent. */
(function(){
'use strict';
const W=1920,H=1080,IPS=60,MESURE=150,TEMPS=37.5;
/* ===== LA CHARTE PROVISOIRE (a remplacer par celle de charte-son, en ce seul endroit) ===== */
const C={noir:'#05030c',nuit:'#0b0820',rose:'#ff2e88',violet:'#9b4dff',cyan:'#2ee6ff',or:'#ffc53d',blanc:'#f4f0ff',gris:'#6b6780'};
const FAM={p:C.cyan,n:C.rose,v:C.violet,r:'#d9b25a',f:C.gris};   /* placer, nitro, voler, reseau (tete sol), fige */
const POLICE='"Press Start 2P", monospace';
const MARGE=96, BAS=968;   /* la grille : marge gauche et ligne de base du texte de plan */
const D=window.CH4;

/* ===== OUTILS ===== */
const cl=(x,a,b)=>x<a?a:x>b?b:x, lin=(a,b,t)=>a+(b-a)*t, pas=(a,b,x)=>cl((x-a)/(b-a),0,1);
const doux=t=>t*t*(3-2*t), sortie=t=>1-Math.pow(1-t,3), entree=t=>t*t*t, ressort=t=>1-Math.pow(2,-10*t)*Math.cos(t*10.5);
function hasard(g){let a=g>>>0;return function(){a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296;};}
function hsl(h,s,l,a){return 'hsla('+h+','+s+'%,'+l+'%,'+(a==null?1:a)+')';}
function teinte(c){const m={[C.cyan]:186,[C.rose]:335,[C.violet]:268,[C.or]:42};return m[c]==null?0:m[c];}
/* la couleur d'une generation : violet (0) -> rose -> cyan -> or (215) */
function couleurGen(g,a){const t=cl(g/215,0,1);const cles=[[0,268,85,62],[.35,330,95,60],[.7,188,95,58],[1,44,100,60]];
  let i=0;while(i<cles.length-2&&t>cles[i+1][0])i++;const A=cles[i],B=cles[i+1],u=(t-A[0])/(B[0]-A[0]);
  let h1=A[1],h2=B[1];if(Math.abs(h2-h1)>180)h2+=h2<h1?360:-360;return hsl(((lin(h1,h2,u)%360)+360)%360,lin(A[2],B[2],u),lin(A[3],B[3],u),a);}

let X=null, COUCHES=false, LEGER=false, PETIT=false, REEL=false, FILM=false;   /* FILM : rendu pour le film (verdict E2/C : plus de « MAQUETTE » en haut a droite) */
   /* REEL : posees sur les vraies images du jeu (pas de formes de remplacement) */
/* LEGER (lecture en direct) : pas de halo sur les petites voitures, le flou d'ombre est ce qui coute */
function lueur(c,b){if(LEGER&&PETIT)return;X.shadowColor=c;X.shadowBlur=b;}
function sansLueur(){X.shadowBlur=0;X.shadowColor='transparent';}
/* le texte pixel : apparait lettre a lettre (une lettre par image), s'efface en glissant ; t = images depuis l'entree, fin = images avant la sortie */
function texte(s,x,y,taille,coul,t,fin,o){
  o=o||{};if(t<0||fin<0)return;
  const n=Math.min(s.length,Math.floor(t*(o.vite||1.6))+1), sortieA=fin<10?fin/10:1;
  X.save();X.font=taille+'px '+POLICE;X.textBaseline='alphabetic';X.textAlign=o.centre?'center':'left';
  X.globalAlpha=sortieA*(o.alpha==null?1:o.alpha);lueur(coul,o.lueur==null?18:o.lueur);X.fillStyle=coul;
  const dx=(1-sortieA)*-12;
  if(o.centre){X.fillText(s.slice(0,n),x+dx,y);}
  else{X.fillText(s.slice(0,n),x+dx,y);
    if(n<s.length){const w=X.measureText(s.slice(0,n)).width;X.fillStyle=C.blanc;X.fillRect(x+w+4,y-taille,taille*.7,taille);}}
  X.restore();
}
/* le texte de plan, toujours au meme endroit : en bas a gauche, sur la grille */
function legende(s,sous,f,de,a,coul){if(f<de||f>=a)return;texte(s,MARGE,BAS,48,coul||C.blanc,f-de,a-f);
  if(sous)texte(sous,MARGE,BAS+40,16,C.gris,f-de-8,a-f,{lueur:0});}
function maquette(s){if(COUCHES||FILM)return;X.save();X.font='14px '+POLICE;X.fillStyle='rgba(244,240,255,.38)';X.textAlign='right';
  X.fillText('MAQUETTE · '+s,W-MARGE,72);X.restore();}
function fondNuit(a){if(COUCHES)return;const g=X.createRadialGradient(W/2,H*.55,80,W/2,H*.55,W*.75);g.addColorStop(0,'#140c2e');g.addColorStop(1,C.noir);
  X.globalAlpha=a==null?1:a;X.fillStyle=g;X.fillRect(0,0,W,H);X.globalAlpha=1;}

/* ===== LA VOITURE (maquette vectorielle, trois-quarts), en quatre pieces : caisse, train avant, reacteur, ailes ===== */
function voiture(x,y,s,coul,o){
  o=o||{};const ex=o.eclate||0,ail=o.ailes||0,nit=o.nitro||0,vol=o.volant||0,gris=o.gris||0,alpha=o.alpha==null?1:o.alpha;
  PETIT=s<.95;X.save();X.translate(x,y);X.scale(s,s);X.globalAlpha=alpha;
  const c=gris?C.gris:coul;
  /* les ailes (derriere) */
  X.save();X.translate(-ex*20,-ex*95);
  if(ail>0){X.globalAlpha=alpha*cl(ail*1.5,0,1);lueur(c,14);X.fillStyle=hsl(teinte(c)||268,70,25,.85);X.strokeStyle=c;X.lineWidth=2.5;
    for(const sgn of[-1,1]){X.beginPath();X.moveTo(-30,0);X.lineTo(-30-90*ail,sgn*-6-40*ail*(sgn<0?1:.35));X.lineTo(40,sgn*-2);X.closePath();X.fill();X.stroke();}}
  X.restore();
  /* le reacteur */
  X.save();X.translate(-ex*150,ex*10);
  lueur(c,10);X.fillStyle='#1a1430';X.strokeStyle=c;X.lineWidth=2.5;X.beginPath();X.roundRect(-118,-14,34,28,6);X.fill();X.stroke();
  if(nit>0){const g=X.createLinearGradient(-118,0,-118-150*nit,0);g.addColorStop(0,'rgba(255,255,255,'+.95*nit+')');g.addColorStop(.25,hsl(335,100,62,.9*nit));g.addColorStop(1,hsl(268,100,60,0));
    lueur(C.rose,30);X.fillStyle=g;X.beginPath();X.moveTo(-118,-11);X.quadraticCurveTo(-118-150*nit*.6,-16,-118-150*nit,0);X.quadraticCurveTo(-118-150*nit*.6,16,-118,11);X.fill();}
  X.restore();
  /* le train avant */
  X.save();X.translate(ex*130,ex*70);lueur(c,8);
  for(const[wx,wy]of[[52,26],[52,-26]]){X.save();X.translate(wx,wy);X.rotate(vol*.45);X.fillStyle='#0d0a1a';X.strokeStyle=c;X.lineWidth=2.5;X.beginPath();X.roundRect(-14,-7,28,14,4);X.fill();X.stroke();X.restore();}
  X.strokeStyle=c;X.lineWidth=2;X.beginPath();X.moveTo(52,-20);X.lineTo(52,20);X.stroke();
  X.restore();
  /* les roues arriere et la caisse */
  X.save();X.translate(ex*-30,ex*-10);lueur(c,8);
  for(const[wx,wy]of[[-58,28],[-58,-28]]){X.fillStyle='#0d0a1a';X.strokeStyle=c;X.lineWidth=2.5;X.beginPath();X.roundRect(wx-15,wy-8,30,16,4);X.fill();X.stroke();}
  lueur(c,22);const g=X.createLinearGradient(-90,-30,90,30);g.addColorStop(0,hsl(teinte(c)||268,gris?0:60,gris?30:22));g.addColorStop(1,hsl(teinte(c)||268,gris?0:80,gris?18:12));
  X.fillStyle=g;X.strokeStyle=c;X.lineWidth=3;X.beginPath();
  X.moveTo(-92,-24);X.lineTo(40,-28);X.lineTo(98,-12);X.lineTo(104,0);X.lineTo(98,12);X.lineTo(40,28);X.lineTo(-92,24);X.lineTo(-100,0);X.closePath();X.fill();X.stroke();
  X.fillStyle=hsl(195,90,70,.55);X.strokeStyle=C.blanc;X.lineWidth=1.5;X.beginPath();X.moveTo(-20,-15);X.lineTo(30,-13);X.lineTo(44,0);X.lineTo(30,13);X.lineTo(-20,15);X.closePath();X.fill();X.stroke();
  X.strokeStyle=C.blanc;X.globalAlpha=alpha*.5;X.lineWidth=1.5;X.beginPath();X.moveTo(-88,0);X.lineTo(-30,0);X.stroke();
  X.restore();
  X.restore();sansLueur();PETIT=false;
}
/* ===== LES MAQUETTES DU JEU (a remplacer par les films du studio) : une route en perspective ===== */
function routePersp(hz,larg,cx,f,vit){
  if(COUCHES)return;
  X.save();const g2=X.createLinearGradient(0,0,0,hz);g2.addColorStop(0,'#1d0f3d');g2.addColorStop(1,'#3a1650');X.fillStyle=g2;X.fillRect(-W,0,3*W,hz);
  X.fillStyle='#120b24';X.beginPath();X.moveTo(cx-30,hz);X.lineTo(cx+30,hz);X.lineTo(cx+larg/2,H);X.lineTo(cx-larg/2,H);X.closePath();X.fill();
  X.strokeStyle=C.cyan;X.lineWidth=3;lueur(C.cyan,16);X.beginPath();X.moveTo(cx-30,hz);X.lineTo(cx-larg/2,H);X.moveTo(cx+30,hz);X.lineTo(cx+larg/2,H);X.stroke();sansLueur();
  X.strokeStyle='rgba(155,77,255,.4)';X.lineWidth=2;
  for(let j=0;j<14;j++){const u=((j/14+f*(vit||.012))%1);const y=hz+Math.pow(u,2.2)*(H-hz);const w=lin(60,larg,Math.pow(u,2.2));X.beginPath();X.moveTo(cx-w/2,y);X.lineTo(cx+w/2,y);X.stroke();}
  X.restore();
}

/* ===== A1 : L'ENTREE (raccord avec la ligne rose du chapitre 3) + LE TITRE ===== */
function entreeA1(f){
  if(!COUCHES){X.fillStyle=C.noir;X.fillRect(0,0,W,H);
    /* le bord neon de la route, a l'horizontale au milieu de l'ecran : la ligne ou finit le chapitre 3 */
    X.save();lueur('#ff3ec8',26);X.fillStyle='#ff3ec8';X.fillRect(0,537,W,6);X.fillStyle='#fff';X.fillRect(0,539,W,2);X.restore();sansLueur();
    X.fillStyle='rgba(18,11,36,'+(.85*pas(0,40,f))+')';X.fillRect(0,543,W,H-543);
    /* le champion la traverse en trombe (file) */
    const u=pas(18,62,f);if(u>0&&u<1){const x=lin(-500,W+500,doux(u));
      for(let k=0;k<8;k++){X.globalAlpha=.25-k*.03;X.fillStyle=C.rose;X.fillRect(x-200-k*90,500+k*4,180,6);}X.globalAlpha=1;
      voiture(x,505,1.5,C.rose,{nitro:1});}
    maquette('A1 · LE JEU : FIXE AU RAS DE LA ROUTE, LE CHAMPION PASSE');}
  /* le titre de chapitre (composant de la charte a venir), pose sur le plan, 1 s */
  if(f>=28&&f<92){X.save();texte("4 · L'ÉVOLUTION",W/2,430,56,C.blanc,(f-28)*1.2,91-f,{centre:1,lueur:26,vite:1});X.restore();}
}

/* ===== A2 : L'ADN EN SURIMPRESSION SUR LE CHAMPION EN VOL ===== */
const NOMBRES=D.nombres, NR=Math.ceil(NOMBRES.length/2), ECART=40;
function helice(f,de,cy,amp,alpha){
  const forme=sortie(pas(de,de+36,f)), d=(f-de)*6.5+300;
  const r0=Math.max(0,Math.floor((d-80)/ECART)), r1=Math.min(NR-1,Math.ceil((d+W+80)/ECART)), pts=[];
  for(let r=r0;r<=r1;r++){const x=r*ECART-d, ph=r*.42+f*.04;
    for(let k=0;k<2;k++){const i=r*2+k;if(i>=NOMBRES.length)continue;const ang=ph+k*Math.PI, prof=(Math.cos(ang)+1)/2;
      const h1=hasard(i*7+3);const px=lin(h1()*W,x,forme), py=lin(cy+(h1()-.5)*400,cy+Math.sin(ang)*amp,forme);pts.push({i,r,k,x:px,y:py,prof});}}
  X.save();X.lineWidth=1.2;
  for(const p of pts)if(p.k===0){const q=pts.find(o=>o.r===p.r&&o.k===1);if(!q)continue;X.strokeStyle='rgba(244,240,255,'+(.1*forme*alpha)+')';X.beginPath();X.moveTo(p.x,p.y);X.lineTo(q.x,q.y);X.stroke();}
  pts.sort((a,b)=>a.prof-b.prof);
  for(const p of pts){const fam=NOMBRES[p.i][0], col=FAM[fam], taille=Math.round(lin(11,19,p.prof));
    X.font=taille+'px '+POLICE;X.textAlign='center';X.globalAlpha=(.2+.8*p.prof)*forme*alpha;if(p.prof>.6)lueur(col,10);X.fillStyle=col;X.fillText(fmt(NOMBRES[p.i][1]),p.x,p.y+taille/2);sansLueur();}
  X.restore();
}
function fmt(v){if(v===null||v===undefined)return '·';const a=Math.abs(v);let s=a>=100?v.toFixed(0):a>=10?v.toFixed(1):a>=1?v.toFixed(2):v.toFixed(3);
  return s.replace(/^(-?)0\./,'$1.');}
function adnA2(f){
  if(!COUCHES){fondNuit();const ang=(f-150)*.012;voiture(W/2+Math.sin(ang)*60,690,2.2,C.rose,{ailes:1,nitro:.5});
    maquette('A2 · LE JEU : ORBITE AUTOUR DU CHAMPION EN VOL');}
  helice(f,150,250,85,.8*(1-pas(288,299,f)));
  legende("L'ADN D'UN BOT",D.nNombres+' NOMBRES',f,162,297);
}

/* ===== A3-A5 : SE PLACER, NITRO, VOLER, sur trois gestes du champion ===== */
function gestesA(f){
  const F=D.familles;
  if(!COUCHES){fondNuit();
    if(f<412){routePersp(430,2400,W/2+Math.sin(f*.05)*160,f);voiture(W/2+Math.sin((f-300)*.06)*260,830,1.6,C.rose,{volant:Math.cos((f-300)*.06),nitro:.3});
      maquette('A3 · LE JEU : POURSUITE, IL SERRE LA CORDE');}
    else if(f<525){routePersp(470,2600,W/2,f,.03);voiture(W/2,820,1.7,C.rose,{nitro:.6+.4*Math.sin(f*.5)});maquette('A4 · LE JEU : LA NITRO, CAMERA LACHEE');}
    else{const u=pas(525,600,f);routePersp(lin(470,700,u),2600,W/2,f,.02);voiture(W/2,lin(820,560,sortie(u)),lin(1.7,2.1,u),C.rose,{ailes:sortie(pas(535,570,f)),nitro:.8});
      maquette('A5 · LE JEU : DECOLLAGE, LES AILES');}}
  legende('SE PLACER',F.placer+' GÈNES',f,302,410,C.cyan);
  legende('NITRO',F.nitro+' GÈNES',f,414,523,C.rose);
  legende('VOLER',F.voler+' GÈNES',f,527,599,C.violet);
}

/* ===== B : LA GENERATION 1, PUIS LA SELECTION DANS LE JEU (temps fige, les 6 renvoyes se desagregent) ===== */
function meuteB(f){
  const gel=f>=1200, fm=gel?1199:f, drone=fm<900, t=drone?pas(600,900,fm):pas(900,1200,fm);
  const hz=drone?lin(120,330,sortie(t)):470, larg=drone?lin(900,1500,sortie(t)):2600, cx=W/2+Math.sin(fm*.01)*120;
  const pan=gel?(f-1200)*.8:0;
  if(!COUCHES){fondNuit();X.save();X.translate(-pan,0);routePersp(hz,larg,cx,fm);
    const bots=D.grilles[0].bots;
    const liste=bots.map((b,i)=>{const h=hasard(i*31+7);return{b,i,lat:h()*2-1,av:h(),ph:h()*6,chute:!b.renvoye&&h()<.15?960+Math.floor(h()*200):1e9};});
    liste.sort((a,b)=>a.av-b.av);
    for(const o of liste){
      const prof=drone?lin(.15,.95,o.av)*lin(.55,1,sortie(t)):lin(.25,1.05,o.av);
      const lat=o.lat+Math.sin(fm*.03+o.ph)*.12, y=hz+Math.pow(prof,2)*(H-hz)*.92, w=lin(60,larg,Math.pow(prof,2));
      let x=cx+lat*w*.42, s=lin(.12,.9,Math.pow(prof,2))*(drone?.7:1.1), a=1;
      if(fm>=o.chute){const u=pas(o.chute,o.chute+30,fm);if(u>=1)continue;x+=Math.sign(lat||1)*u*300;a=1-u;}
      let col=couleurBot(o.i,bots.length);
      if(gel&&!o.b.renvoye)col=decale(col,Math.round(15*pas(1275,1310,f)));
      if(o.b.renvoye&&gel){const gr=pas(1238,1250,f), po=pas(1250,1310,f);if(po>=1)continue;
        if(po>0)pixels(x,y,s*60,C.gris,po,o.i);voiture(x,y,s,col,{gris:gr>.5?1:0,alpha:a*(1-po)});}
      else voiture(x,y,s,col,{alpha:a,nitro:gel?0:.4+.3*Math.sin(fm*.2+o.ph)});
    }
    X.restore();
    maquette(drone?'B1 · LE JEU : LA GENERATION 1 (26 BOTS), DRONE':gel?'B3 · LE JEU : TEMPS FIGE, LES 6 RENVOYES SE DESAGREGENT':'B2 · LE JEU : AU RAS DU SOL');}
  legende('GÉNÉRATION 1',D.totaux.surLaRoute+' BOTS',f,750,896);
  legende('SÉLECTION',null,f,1202,1273,C.blanc);
  legende('MUTATION',null,f,1275,1348,C.cyan);
}
function couleurBot(i,n){return hsl(Math.round((i*360/n+268)%360),90,62);}
function decale(c,dh){const m=/hsla\((\d+(?:\.\d+)?),/.exec(c);return m?c.replace(m[0],'hsla('+((+m[1]+dh)%360)+','):c;}
/* une gerbe de pixels qui se defait (u de 0 a 1) */
function pixels(x,y,taille,coul,u,graine){
  const h=hasard(graine*97+5);X.save();X.fillStyle=coul;
  for(let k=0;k<26;k++){const ang=h()*Math.PI*2, v=lin(.3,1,h())*taille*2.4, px=x+Math.cos(ang)*v*u, py=y+Math.sin(ang)*v*u+u*u*taille;
    const c=Math.max(2,Math.round(lin(10,3,u)*h()+2));X.globalAlpha=(1-u)*(h()*.6+.4);X.fillRect(Math.round(px/4)*4,Math.round(py/4)*4,c,c);}
  X.restore();
}

/* ===== C : LE MEME PASSAGE, GENERATION APRES GENERATION ===== */
const ETAPES=[[1350,1575,D.cinq[0].gen],[1575,1725,D.cinq[1].gen],[1725,1838,D.cinq[2].gen],[1838,1913,D.cinq[3].gen],[1913,2100,D.cinq[4].gen]];   /* 1, 10, 51, 100, 215 */
function etapeDe(f){for(const e of ETAPES)if(f>=e[0]&&f<e[1])return e;return ETAPES[ETAPES.length-1];}
function passageC(f){
  const [a,b,g]=etapeDe(f), u=(f-a)/(b-a), q=ETAPES.findIndex(e=>e[0]===a)/4;
  if(!COUCHES){fondNuit();
    /* la meme camera a chaque etape : un virage a droite en perspective */
    const cx=W/2+lin(-200,260,u);routePersp(420,2500,cx,f,.015);
    const wob=(1-q)*Math.sin(u*14+g)*220, x=lin(W*.42,W*.62,u)+wob, y=lin(900,640,u);
    let rot=0;if(g===215&&u>.45&&u<.85)rot=doux(pas(.45,.85,u))*Math.PI*2;
    X.save();X.translate(x,y);X.rotate(rot);voiture(0,0,lin(1.6,1,u),couleurGen(g),{nitro:lin(.2,1,q),ailes:u>.4?1:0});X.restore();
    maquette('C · LE JEU : LA COURSE MEDIANE DE LA GENERATION '+g+', JUSQU A SA 1RE MORT');}
  /* (verdict film de travail v1) plus de compteur en haut a droite pendant C : la legende « GÉN. N · UNE COURSE » est le seul compte */
  /* aucun classement de vitesse (verdict chef 5 h 20), aucune conclusion tiree d'une seule course (verdict v2b) */
  const c=D.cinq.find(x=>x.gen===g);
  /* (chef, CASTING-evolution-12-PRET) la course la plus proche de la mediane de la generation, et son vrai temps : « CETTE COURSE » */
  const m=D.douze&&D.douze.gens&&D.douze.gens.find(x=>x.gen===g), pm=m&&m.proche&&m.proche.premiere_mort_s;
  /* (verdict E2/C) les lignes sous GÉN. N a 42 px, avec halo ; une phrase par ligne */
  const lignes=(a===1350?['LE MEILLEUR DE CHAQUE GÉNÉRATION']:[]).concat(pm!=null?['CETTE COURSE : 1RE MORT À '+(pm+1e-6).toFixed(1).replace('.',',')+' s']:['UNE COURSE']);
  if(f>=a+6&&f<b-2){const y0=BAS+16-lignes.length*58;texte('GÉN. '+c.gen,MARGE,y0,56,couleurGen(c.gen),f-a-6,b-2-f);
    lignes.forEach((l,i)=>texte(l,MARGE,y0+62+i*58,42,C.blanc,f-a-14-i*8,b-2-f,{lueur:14,vite:3}));}
}

/* (verdict chef v2b, 6/12) plus de « TOMBE À / FINIT » : sur une seule graine, c'etait choisir l'image qui conclut. Chaque plan C sera
   la course de sa generation la plus proche de sa mediane (casting, demande v4) ; a l'ecran : la generation, et « UNE COURSE » en petit. */
/* le compteur de generation (en haut a droite pendant C, au centre pendant la pose longue) */
function compteur(g,x,y,taille,a,impact){
  X.save();X.globalAlpha=a;X.font=taille+'px '+POLICE;X.textAlign='right';lueur(C.or,impact?40:20);X.fillStyle=C.or;
  X.fillText('GÉN. '+g,x,y);X.restore();sansLueur();   /* sans zero devant, comme le titre (verdict film de travail v1) */
}

/* ===== D-E : L'EVOLUTION EN UN PLAN, LA MONTEE, LA POSE LONGUE (maquettes du studio) + LE COMPTEUR ===== */
const CINQ=D.cinq.map(c=>c.gen);   /* 1, 10, 50, 100, 215 */
/* la route 0 vue de haut : une longue courbe (maquette ; le studio donnera la vraie) */
function route(t){const x=lin(-200,W+200,t);return[x,H*.48+Math.sin(t*8.2-1.2)*250+Math.sin(t*13.7+1)*55];}
function palierGen(g){return D.suite[g][2]||D.suite[g][1];}   /* (forme de remplacement des traces) */
const PMAX=Math.max(...D.suite.map(s=>s[2]||s[1])), PMIN=Math.min(...D.suite.map(s=>s[2]||s[1]));
/* une trainee : la route 0 parcourue jusqu'a une fraction donnee, avec un ecart lateral qui ondule (maquette) */
function trainee(g,k,jusque,zoomC){
  const h=hasard(g*7919+k*31+1), q=(palierGen(g)-PMIN)/(PMAX-PMIN);
  const amp=lin(70,8,q), ph=h()*6, fr=lin(2,7,h()), loin=lin(.35,1,q)*lin(.85,1,h());
  const fin=Math.min(jusque,loin), N=Math.max(2,Math.floor(fin*160));
  X.beginPath();
  for(let j=0;j<=N;j++){const t=j/160;const [x,y]=route(t);const e=Math.sin(t*fr*6.28+ph)*amp*(.4+.6*Math.sin(t*3+ph));
    const [X1,Y1]=zoomC(x,y+e);j?X.lineTo(X1,Y1):X.moveTo(X1,Y1);}
  X.stroke();
  return fin<loin?null:zoomC(...route(fin));
}
function planEvolution(f){
  if(!COUCHES){X.fillStyle=C.noir;X.fillRect(0,0,W,H);}
  if(f<2400){/* D1 : les cinq ensemble, poursuite basse (maquette) */
    const u=pas(2100,2400,f);
    if(!COUCHES){fondNuit();routePersp(420,2800,W/2,f,.02);}
    CINQ.forEach((g,k)=>{const q=k/4, av=k*.05+q*u*.35, prof=lin(.95,.45,av);
      const x=W/2+(k-2)*lin(300,60,1-prof)*1.6, y=420+Math.pow(prof,2)*(H-420)*.9, s=lin(.3,1.2,Math.pow(prof,2));
      if(!COUCHES)voiture(x,y,s,couleurGen(g),{nitro:.6});
      if(!REEL)texte('GÉN. '+g,x,y-s*70,16,couleurGen(g),f-2112-k*4,2232-f,{centre:1,lueur:10});});
    legende('LE MEILLEUR DE CHAQUE GÉNÉRATION',null,f,2250,2396,C.blanc);
    maquette('D1 · LE JEU : LES CINQ ENSEMBLE SUR LA ROUTE 0');
    return;
  }
  vueDuCiel(f);
}
/* la vue du ciel, un seul plan de 15 s : D2 la camera monte en laissant les cinq tracer (2400-2549), puis E la pose longue,
   la camera redescend lentement vers la route pendant que les traces s'ajoutent (verdict v1 : « fais-la vivre ») */
function vueDuCiel(f){
  const monte=doux(pas(2400,2550,f)), desc=doux(pas(2550,3299,f));
  const z=lin(1.9,.85,monte)*lin(1,1.3,desc), cxv=lin(W*.38,W/2,monte)+desc*60, cyv=H*.48;
  const zoomC=(x,y)=>[(x-cxv)*z+W/2,(y-cyv)*z+cyv];
  if(!COUCHES){fondNuit(.9);
    const h=hasard(4);X.save();for(let k=0;k<14;k++){const x=((h()*W*1.4+f*lin(2,6,h()))%(W*1.4))-W*.2,y=h()*H,r=lin(160,420,h());
      const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(120,90,200,'+(.05*monte*(1-desc*.6))+')');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);}X.restore();
    X.save();X.strokeStyle='rgba(46,230,255,.18)';X.lineWidth=Math.max(2,26*z);X.beginPath();for(let j=0;j<=160;j++){const[x,y]=zoomC(...route(j/160));j?X.lineTo(x,y):X.moveTo(x,y);}X.stroke();X.restore();}
  /* la pose longue : une trace par pilote de tete NOUVEAU, generation apres generation ; le compteur avance a chaque generation */
  const gc=genPose(f);
  X.save();X.globalCompositeOperation=COUCHES?'source-over':'lighter';X.lineCap='round';
  if(f>=2550&&!REEL){
    for(let g=1;g<=gc;g++){if(!D.suite[g][4])continue;const age=f-tPose(g);const a=cl(age/12,0,1);
      X.strokeStyle=couleurGen(g,.2*a+(age<20?.5*(1-age/20):0));X.lineWidth=lin(1.4,2.4,g/215)*Math.max(.8,z*.8);trainee(g,0,cl(age/40,0,1)*1.001,zoomC);}
  }
  /* les cinq de D1, qui tracent pendant la montee puis restent dans l'image */
  if(!REEL)CINQ.forEach((g,k)=>{const u=pas(2400,2550,f), q=k/4, jus=sortie(u)*lin(.45,1,q)+.02;
    X.strokeStyle=couleurGen(g,f<2550?.95:lin(.95,.5,pas(2550,2650,f)));X.lineWidth=lin(3,5,q)*z*.8;lueur(couleurGen(g),f<2550?18:6);
    trainee(g,9,jus,zoomC);sansLueur();
    if(f<2560){const [x,y]=zoomC(...route(Math.min(jus,lin(.35,1,q)*.999)));X.fillStyle=C.blanc;X.fillRect(x-5,y-5,10,10);}});
  X.restore();
  if(f<2550)maquette('D2 · LE JEU : LA MONTEE (CAMERA MONTEE)');else maquette('E · LE JEU : LA POSE LONGUE (TRACES DU CASTING)');
  if(f>=2550&&f<3100){const fin=D.douze&&D.douze.courseEntiere?pas(3000,3010,f):pas(3060,3100,f);compteur(gc,W/2+390,250,96,pas(2550,2570,f)*(1-fin),f>=3000&&f<3012);
    if(f>=3000&&f<3030){const u=pas(3000,3030,f);X.save();X.strokeStyle=C.or;X.globalAlpha=1-u;X.lineWidth=4;lueur(C.or,30);X.beginPath();X.arc(W/2+40,215,lin(60,420,sortie(u)),0,Math.PI*2);X.stroke();X.restore();sansLueur();}}
  legende('JOUR ET NUIT',Math.floor(D.totaux.heures)+' HEURES',f,2575,2740,C.blanc);
  legende(milliers(D.totaux.courses)+' COURSES',D.totaux.debit24h+' COURSES / HEURE · GÉNÉRATIONS 0 À '+D.totaux.derniere,f,2750,2996,C.cyan);
  if(f>=3000)graphique(f);
}
/* ===== E2 : LE GRAPHIQUE DES 12 GRAINES (verdicts chef 5 h 20, v2b, mesure v1 : la COURSE ENTIERE, sans plafond, regime max) =====
   Pour chaque generation des cinq : le temps avant la PREMIERE mort (regle du chef : conditions egales), mediane sur les 12 graines (barre),
   du plus court au plus long (trait fin). Donnees : D.douze.gens = [{gen, med, min, max}] en secondes, tirees de evolution-12-graines.json
   du casting par faire-donnees-anim.js. Sans cette mesure : rien. Aucun mot de progres (« de mieux en mieux ») : les barres parlent. */
function graphique(f){
  const G=D.douze;if(!G||!G.gens||!G.courseEntiere)return;
  /* (verdict E2/C) les barres poussent une a une (0,25 s chacune) ; le graphique tient, s'efface, puis la phrase en or, SEULE, au moins 2 s */
  const T0=3010, TS=3166, TP=3176, a=pas(T0,T0+10,f), N=G.graines||12, out=1-pas(TS,TS+8,f);   /* phrase seule de 3176 a 3299 : 2,07 s */
  const S=Math.ceil(Math.max(...G.gens.map(r=>r.max))/50)*50;
  X.save();X.globalAlpha=.82*a;X.fillStyle=C.noir;X.fillRect(0,0,W,H);X.restore();
  if(f<TS+8){
    texte('SECONDES AVANT LA PREMIÈRE MORT',MARGE,170,44,C.blanc,f-T0-4,TS+8-f,{vite:3});
    const x0=MARGE+300, L=W-x0-MARGE-60, h=72, pasY=112, y0=240;
    G.gens.forEach((r,k)=>{const y=y0+k*pasY, d=T0+8+k*15, u=sortie(pas(d,d+15,f)), col=couleurGen(r.gen), yb=y+h-6;
      texte('GÉN. '+r.gen,MARGE,y+40,34,col,f-d+4,TS+8-f,{lueur:12,vite:4});
      X.save();X.globalAlpha=a*u*.6*out;X.strokeStyle=C.blanc;X.lineWidth=2;X.beginPath();
      X.moveTo(x0+L*r.min/S,yb);X.lineTo(x0+L*r.max/S,yb);X.moveTo(x0+L*r.min/S,yb-8);X.lineTo(x0+L*r.min/S,yb+8);
      X.moveTo(x0+L*r.max/S,yb-8);X.lineTo(x0+L*r.max/S,yb+8);X.stroke();X.restore();
      X.save();X.globalAlpha=a*out;lueur(col,18);X.fillStyle=col;X.fillRect(x0,y,L*r.med/S*u,48);sansLueur();X.restore();
      if(u>.98)texte(Math.round(r.med)+' s',x0+L*r.med/S+20,y+38,30,C.blanc,f-d-15,TS+8-f,{lueur:10,vite:4});});
    const yl=y0+5*pasY+60;
    texte('MÉDIANE · '+N+' GRAINES',MARGE,yl,42,C.blanc,f-T0-40,TS+8-f,{lueur:12,vite:3});
    texte('TRAIT : DE LA PLUS COURTE À LA PLUS LONGUE',MARGE,yl+58,42,C.blanc,f-T0-48,TS+8-f,{lueur:12,vite:3});}
  /* la phrase autorisee par le chef : calculee, dite seulement si le rapport est proche d'un entier ; jamais « ca monte a chaque generation » */
  const g1=G.gens.find(r=>r.gen===1), gz=G.gens.find(r=>r.gen===D.totaux.derniere);
  if(g1&&gz&&f>=TP){const q=gz.med/g1.med, k=Math.round(q);
    if(k>=2&&Math.abs(q-k)<.1){texte('GÉN. '+gz.gen+' TIENT '+k+' FOIS',W/2,H/2-20,64,C.or,f-TP,3300-f+10,{lueur:24,vite:3,centre:true});
      texte('PLUS LONGTEMPS QUE GÉN. 1',W/2,H/2+70,64,C.or,f-TP-10,3300-f+10,{lueur:24,vite:3,centre:true});}}
}
function milliers(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
/* l'horaire de la pose longue : la generation g (1 a 215) passe au compteur a l'image tPose(g) ; lent puis de plus en plus vite, 215 a l'image 3000 */
const G0=1,GN=D.totaux.derniere,P0=2550,P1=3000;
function tPose(g){if(g<=G0)return P0;const v=(g-G0)/(GN-G0);return P0+(P1-P0)*Math.pow(v,1/2.2);}
function genPose(f){if(f<P0)return 0;if(f>=P1)return GN;const v=Math.pow((f-P0)/(P1-P0),2.2);return Math.floor(G0+v*(GN-G0));}

/* ===== L'IMAGE f ===== */
function dessiner(ctx,f,o){
  X=ctx;REEL=!!(o&&o.reel);FILM=!!(o&&o.film);COUCHES=REEL||!!(o&&o.couches);LEGER=!!(o&&o.leger);
  X.save();X.clearRect(0,0,W,H);if(!COUCHES){X.fillStyle=C.noir;X.fillRect(0,0,W,H);}
  if(f<150)entreeA1(f);
  else if(f<300)adnA2(f);
  else if(f<600)gestesA(f);
  else if(f<1350)meuteB(f);
  else if(f<2100)passageC(f);
  else planEvolution(f);
  X.restore();
}
window.CH4ANIM={dessiner,W,H,IPS,N:3300,MESURE,genPose,tPose,couleurGen,CINQ};
})();
