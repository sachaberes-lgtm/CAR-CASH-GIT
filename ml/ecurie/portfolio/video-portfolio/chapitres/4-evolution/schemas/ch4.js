/* ===== CHAPITRE 4, L'EVOLUTION : LES SCHEMAS ANIMES ET L'ANIMATIQUE (2026-12-06, session ch4 : « l'ADN, la selection, la pose longue ») =====
   Une seule fonction, dessiner(ctx, f) : l'image f (0 a 3299) du chapitre, sur un canevas 1920x1080. Deterministe : la meme image donne
   toujours les memes pixels (aucun Math.random, aucune horloge) ; c'est ce qui permet de rendre image par image.
   Les nombres viennent tous de window.CH4 (donnees-anim.js, fait depuis la selection reelle). Les plans du studio (voiture, meute, route,
   pose longue) sont ici des MAQUETTES marquees comme telles : elles seront remplacees par les films du studio, et les schemas
   (ADN, grille, compteur, textes) seront poses par-dessus. ?couches=1 : seulement les schemas, fond transparent. */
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

let X=null, COUCHES=false, LEGER=false, PETIT=false;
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
function maquette(s){if(COUCHES)return;X.save();X.font='14px '+POLICE;X.fillStyle='rgba(244,240,255,.38)';X.textAlign='right';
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
/* les points d'ancrage des pieces a l'ecran (le studio donnera les vrais, image par image) */
function ancres(x,y,s,ex){return{p:[x+(ex*130+52)*s,y+(ex*70+26)*s],n:[x+(ex*-150-101)*s,y+ex*10*s],v:[x+(-ex*20-60)*s,y+(-ex*95-16)*s]};}

/* ===== P0 : LE TITRE ===== */
function titre(f){
  if(!COUCHES){X.fillStyle=C.noir;X.fillRect(0,0,W,H);}
  const s='4 · L\'ÉVOLUTION';
  const fin=59-f;let sy=1;if(f>=50)sy=lin(1,.04,doux(pas(50,58,f)));
  X.save();X.translate(W/2,H/2);X.scale(f>=50?lin(1,1.4,pas(50,58,f)):1,sy);
  texte(s,0,28,64,C.rose,f*1.1,fin+10,{centre:1,lueur:30,vite:1});
  X.restore();
  if(f>=50){X.globalAlpha=pas(50,56,f)*(1-pas(56,59,f));X.fillStyle=C.blanc;X.fillRect(W/2-500,H/2-2,1000,4);X.globalAlpha=1;}
}

/* ===== P1 a P6 : LA VOITURE, LA VUE ECLATEE, L'ADN ===== */
const NOMBRES=D.nombres, NR=Math.ceil(NOMBRES.length/2);
const ECART=46, VIT=7.2;   /* px entre deux barreaux de l'helice, px par image de defilement */
/* l'helice defile vers la droite ; le defilement est cale pour que la mutation passe au centre de l'ecran a l'image 862 */
const RANG_MUT=Math.floor(D.mutation.index/2), DEF_MUT=RANG_MUT*ECART-W/2;
function defil(f){return DEF_MUT+VIT*(862-Math.min(f,862));}
function famAllumee(f){return f>=750?'v':f>=600?'n':f>=450?'p':null;}
function adn(f,cx,cy,anc){
  const forme=sortie(pas(300,372,f)), lit=famAllumee(f), d=defil(f);
  const zoom=f>=862?lin(1,3.2,doux(pas(862,888,f))):1;
  const zx=W/2, zy=cy;
  X.save();X.translate(zx,zy);X.scale(zoom,zoom);X.translate(-zx,-zy);
  const r0=Math.max(0,Math.floor((d-80)/ECART)), r1=Math.min(NR-1,Math.ceil((d+W+80)/ECART));
  const pts=[];
  for(let r=r0;r<=r1;r++){
    const x=r*ECART-d, ph=r*.42+f*.035;
    for(let k=0;k<2;k++){
      const i=r*2+k;if(i>=NOMBRES.length)continue;
      const ang=ph+k*Math.PI, prof=(Math.cos(ang)+1)/2, yy=cy+Math.sin(ang)*118;
      /* l'arrivee : chaque nombre part d'un point disperse */
      const h1=hasard(i*7+3);const sx=h1()*W, sy=h1()*H;
      const px=lin(sx,x,forme), py=lin(sy,yy,forme);
      pts.push({i,r,k,x:px,y:py,prof});
    }
  }
  /* les barreaux */
  X.lineWidth=1.5;
  for(const p of pts)if(p.k===0){const q=pts.find(o=>o.r===p.r&&o.k===1);if(!q)continue;
    X.strokeStyle='rgba(244,240,255,'+(.08+.10*forme)+')';X.beginPath();X.moveTo(p.x,p.y);X.lineTo(q.x,q.y);X.stroke();}
  /* les nombres, du fond vers l'avant */
  pts.sort((a,b)=>a.prof-b.prof);
  for(const p of pts){
    const fam=NOMBRES[p.i][0], v=NOMBRES[p.i][1];
    let s=fmt(v);
    const estMut=p.i===D.mutation.index;
    /* le genome montre est celui du champion (la valeur APRES sa mutation de naissance) ; en P6b on revient a la valeur du parent, puis on mute */
    if(estMut&&f>=850&&f<870)s=fmt(D.mutation.avant);
    if(estMut&&f>=870&&f<876)s=glitch(fmt(D.mutation.apres),f);
    const allume=lit===fam, focus=1-.75*pas(846,862,f), base=(lit?(allume?1:.22):.62)*(estMut?1:focus);
    const a=estMut&&f>=846?1:(.25+.75*p.prof)*base*forme;
    const taille=Math.round(lin(12,22,p.prof)*(estMut&&f>=850?1.7:1));
    X.font=taille+'px '+POLICE;X.textAlign='center';
    const col=estMut&&f>=850?C.blanc:FAM[fam];
    X.globalAlpha=a;if((allume&&p.prof>.5)||(estMut&&f>=846)){lueur(col,estMut?24:12);}X.fillStyle=col;X.fillText(s,p.x,p.y+taille/2);sansLueur();
    if(allume&&anc&&p.prof>.55&&Math.abs(p.x-W/2)<520)p.fil=1;
  }
  X.globalAlpha=1;
  /* les fils : des nombres allumes vers la piece de la voiture */
  if(lit&&anc){
    const de=lit==='p'?450:lit==='n'?600:750, tf=sortie(pas(de+6,de+40,f)), [ax,ay]=anc[lit], col=FAM[lit];
    const fils=pts.filter(p=>p.fil).slice(-9);
    for(const p of fils){
      const mx=lin(p.x,ax,.5), my=lin(p.y,ay,.15)+60;
      X.strokeStyle=col;X.globalAlpha=.55*tf;X.lineWidth=1.6;lueur(col,10);
      X.beginPath();X.moveTo(p.x,p.y+12);
      const N=24, n=Math.floor(N*tf);
      for(let j=1;j<=n;j++){const t=j/N;const bx=(1-t)*(1-t)*p.x+2*(1-t)*t*mx+t*t*ax, by=(1-t)*(1-t)*(p.y+12)+2*(1-t)*t*my+t*t*ay;X.lineTo(bx,by);}
      X.stroke();
      /* une goutte de lumiere qui descend le fil */
      if(tf>=1){const t=((f-de)*.03+p.i*.17)%1;const bx=(1-t)*(1-t)*p.x+2*(1-t)*t*mx+t*t*ax, by=(1-t)*(1-t)*(p.y+12)+2*(1-t)*t*my+t*t*ay;
        X.globalAlpha=.95;X.fillStyle=C.blanc;X.fillRect(bx-3,by-3,6,6);}
    }
    sansLueur();X.globalAlpha=1;
    /* l'anneau sur la piece */
    const pul=.5+.5*Math.sin((f-de)*.25);X.strokeStyle=col;X.globalAlpha=tf*(.5+.4*pul);lueur(col,20);X.lineWidth=3;
    X.beginPath();X.arc(ax,ay,lin(70,46,tf),0,Math.PI*2);X.stroke();sansLueur();X.globalAlpha=1;
  }
  X.restore();
  /* le flash blanc de la mutation */
  if(f>=886){X.globalAlpha=pas(886,899,f);X.fillStyle=C.blanc;X.fillRect(0,0,W,H);X.globalAlpha=1;}
}
function fmt(v){if(v===null||v===undefined)return '·';const a=Math.abs(v);let s=a>=100?v.toFixed(0):a>=10?v.toFixed(1):a>=1?v.toFixed(2):v.toFixed(3);
  return s.replace(/^(-?)0\./,'$1.');}
function glitch(s,f){const h=hasard(f*13);const g='01#%$&@?';return s.split('').map(ch=>h()<.6?g[Math.floor(h()*g.length)]:ch).join('');}

function planVoiture(f){
  fondNuit();
  if(!COUCHES){/* le sol : une grille de perspective tres sombre */
    X.save();X.globalAlpha=.25;X.strokeStyle=C.violet;X.lineWidth=1;const hz=760;
    for(let i=-12;i<=12;i++){X.beginPath();X.moveTo(W/2+i*40,hz);X.lineTo(W/2+i*260,H);X.stroke();}
    for(let j=0;j<8;j++){const y=hz+Math.pow(j/8,2)*(H-hz)+((f*.6)%40)*(j/8);X.beginPath();X.moveTo(0,y);X.lineTo(W,y);X.stroke();}
    X.restore();}
  const ex=f<150?0:sortie(pas(150,230,f))*1+.06*Math.sin((f-150)*.03)*pas(150,230,f);
  const cx=W/2+40, cy=H*.62+Math.sin(f*.02)*6, s=lin(2.1,2.35,pas(60,899,f));
  const apparition=pas(60,96,f);
  const lit=famAllumee(f);
  if(!COUCHES)voiture(cx,cy,s,C.rose,{eclate:ex,alpha:apparition*(1-.8*pas(846,866,f)),ailes:lit==='v'?sortie(pas(750,790,f)):f>=150?.35*ex:0,
    nitro:lit==='n'?(.55+.45*Math.sin((f-600)*.35))*pas(600,612,f):0,volant:lit==='p'?Math.sin((f-450)*.12)*pas(450,470,f):0});
  if(f>=300)adn(f,W/2,300,ancres(cx,cy,s,ex));
  maquette('VOITURE : PLAN STUDIO (VUE ÉCLATÉE)');
  const F=D.familles;
  legende("L'ADN D'UN BOT",D.nNombres+' NOMBRES',f,312,446);
  legende('SE PLACER',F.placer+' GÈNES',f,456,596,C.cyan);
  legende('NITRO',F.nitro+' GÈNES',f,606,746,C.rose);
  legende('VOLER',F.voler+' GÈNES',f,756,856,C.violet);
}

/* ===== P7-P8 : LA MEUTE (maquette du plan studio) ===== */
function meute(f,g){
  fondNuit();
  const drone=f<1200, t=drone?pas(900,1200,f):pas(1200,1500,f);
  const hz=drone?lin(120,330,sortie(t)):470;
  if(!COUCHES){
    /* le ciel et la route en perspective */
    X.save();const g2=X.createLinearGradient(0,0,0,hz);g2.addColorStop(0,'#1d0f3d');g2.addColorStop(1,'#3a1650');X.fillStyle=g2;X.fillRect(0,0,W,hz);
    const larg=drone?lin(900,1500,sortie(t)):2600, cx=W/2+Math.sin(f*.01)*120;
    X.fillStyle='#120b24';X.beginPath();X.moveTo(cx-30,hz);X.lineTo(cx+30,hz);X.lineTo(cx+larg/2,H);X.lineTo(cx-larg/2,H);X.closePath();X.fill();
    X.strokeStyle=C.cyan;X.lineWidth=3;lueur(C.cyan,16);X.beginPath();X.moveTo(cx-30,hz);X.lineTo(cx-larg/2,H);X.moveTo(cx+30,hz);X.lineTo(cx+larg/2,H);X.stroke();sansLueur();
    X.strokeStyle='rgba(155,77,255,.4)';X.lineWidth=2;
    for(let j=0;j<14;j++){const u=((j/14+f*.012)%1);const y=hz+Math.pow(u,2.2)*(H-hz);const w=lin(60,larg,Math.pow(u,2.2));X.beginPath();X.moveTo(cx-w/2,y);X.lineTo(cx+w/2,y);X.stroke();}
    /* les 26 bots */
    const bots=D.grilles[g-1].bots;
    const liste=bots.map((b,i)=>{const h=hasard(i*31+7);return{b,i,lat:h()*2-1,av:h(),ph:h()*6,chute:b.renvoye?1100+Math.floor(h()*380):(h()<.25?1250+Math.floor(h()*230):1e9)};});
    liste.sort((a,b)=>a.av-b.av);
    for(const o of liste){
      const prof=drone?lin(.15,.95,o.av)*lin(.55,1,sortie(t)):lin(.25,1.05,o.av);
      let lat=o.lat+Math.sin(f*.03+o.ph)*.12;
      const y=hz+Math.pow(prof,2)*(H-hz)*.92, w=lin(60,larg,Math.pow(prof,2));
      let x=cx+lat*w*.42, s=lin(.12,.9,Math.pow(prof,2))*(drone?.7:1.1);
      let a=1;if(f>=o.chute){const u=pas(o.chute,o.chute+30,f);if(u>=1)continue;x+=Math.sign(lat||1)*u*300;a=1-u;
        pixels(x,y,s*60,FAM.v,u,o.i);}
      voiture(x,y,s,couleurBot(o.i,bots.length),{alpha:a,nitro:.4+.3*Math.sin(f*.2+o.ph)});
    }
    X.restore();
  }
  maquette('MEUTE DE 26 : PLAN STUDIO (CASTING : GÉNÉRATION '+g+')');
  legende('GÉNÉRATION '+g,D.totaux.surLaRoute+' BOTS · LA MÊME ROUTE',f,1050,1192);
}
function couleurBot(i,n){return hsl(Math.round((i*360/n+268)%360),90,62);}
/* une gerbe de pixels qui se defait (u de 0 a 1) */
function pixels(x,y,taille,coul,u,graine){
  const h=hasard(graine*97+5);X.save();X.fillStyle=coul;
  for(let k=0;k<26;k++){const ang=h()*Math.PI*2, v=lin(.3,1,h())*taille*2.4, px=x+Math.cos(ang)*v*u, py=y+Math.sin(ang)*v*u+u*u*taille;
    const c=Math.max(2,Math.round(lin(10,3,u)*h()+2));X.globalAlpha=(1-u)*(h()*.6+.4);X.fillRect(Math.round(px/4)*4,Math.round(py/4)*4,c,c);}
  X.restore();
}

/* ===== P9-P10 : LA GRILLE DE SELECTION ===== */
/* une case par place : 2 rangees de 13, dans l'ordre du classement */
function caseXY(rang){const col=rang%13,lig=Math.floor(rang/13);return[W/2+(col-6)*128,lig?640:410];}
/* une boucle de selection pour la grille g, entre les images a et b ; sous-etapes en fractions du temps */
function boucle(f,g,a,b,lente){
  const G=D.grilles[g-1], u=(f-a)/(b-a);
  const etapes=lente?{arrive:[0,.15],gris:[.25,.37],poussiere:[.37,.6],nait:[.5,.75]}:{arrive:[0,.22],gris:[.22,.42],poussiere:[.42,.7],nait:[.55,.92]};
  const prec=g>1?D.grilles[g-2]:null;
  /* les places d'ou partent les bots (le classement de la generation d'avant), pour le glissement vers le nouveau rang */
  const rangAvant={};if(prec&&!lente)prec.bots.forEach((x,i)=>{if(!x.renvoye)rangAvant[x.id]=i;});
  const libres=[];
  G.bots.forEach((bt,i)=>{
    const [tx,ty]=caseXY(i);let x=tx,y=ty,a1=1;
    const arr=pas(etapes.arrive[0],etapes.arrive[1],u);
    if(lente){const d=hasard(i*11)()*.5;const v=sortie(cl((arr-d)/(1-d+.0001),0,1));y=lin(-120,ty,v);a1=v;}
    else if(rangAvant[bt.id]!==undefined){const [sx,sy]=caseXY(rangAvant[bt.id]);const v=doux(arr);x=lin(sx,tx,v);y=lin(sy,ty,v);}
    else{a1=sortie(arr);}   /* un ne de la generation d'avant : il etait deja la, il prend sa place */
    const col=couleurBot(hashId(bt.id),26);
    if(bt.renvoye){
      const gr=pas(etapes.gris[0],etapes.gris[1],u), po=pas(etapes.poussiere[0],etapes.poussiere[1],u);
      if(po>=1){libres.push(i);return;}
      if(po>0){pixels(x,y,46,C.gris,po,i+g*40);libres.push(i);a1*=1-po;}
      voiture(x,y,.42,col,{gris:gr>.5?1:0,alpha:a1*(gr>.5?lin(1,.7,gr):1)});
    }else{
      voiture(x,y,.42,col,{alpha:a1});
      if(bt.champion||bt.temoin){X.save();X.globalAlpha=a1;X.strokeStyle=bt.champion?C.or:C.blanc;X.lineWidth=2;lueur(X.strokeStyle,12);
        X.beginPath();X.arc(x,y,54,0,Math.PI*2);X.stroke();sansLueur();X.restore();}
    }
    /* le rang, au-dessus */
    X.save();X.globalAlpha=a1*(bt.renvoye?.5:.8);X.font='14px '+POLICE;X.textAlign='center';X.fillStyle=C.blanc;X.fillText(String(i+1),x,y-58);X.restore();
  });
  /* les naissances : chaque parent se dedouble, l'enfant (teinte legerement changee) glisse vers une place liberee */
  const nt=pas(etapes.nait[0],etapes.nait[1],u);
  if(nt>0){
    const places=G.bots.map((x,i)=>x.renvoye?i:-1).filter(i=>i>=0);
    G.naissances.forEach((nn,k)=>{
      const [dx,dy]=caseXY(places[k%places.length]);
      const par=nn.parents.filter(p=>p>=0);if(!par.length)return;
      const v=doux(cl(nt*1.25-k*.05,0,1));
      for(const p of par){const [px,py]=caseXY(p);
        X.save();X.strokeStyle=C.blanc;X.globalAlpha=.35*(1-v);X.setLineDash([6,6]);X.beginPath();X.moveTo(px,py);X.lineTo(dx,dy);X.stroke();X.restore();}
      const [px,py]=caseXY(par[0]);
      const col=couleurBot(hashId(G.bots[par[0]].id),26);
      voiture(lin(px,dx,v),lin(py,dy,v)-Math.sin(v*Math.PI)*60,.42,decale(col,18+k*4),{alpha:cl(v*3,0,1)});
    });
  }
}
function hashId(id){let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;return h%26;}
function decale(c,dh){const m=/hsla\((\d+(?:\.\d+)?),/.exec(c);return m?c.replace(m[0],'hsla('+((+m[1]+dh)%360)+','):c;}
/* le compteur de generation (en haut a droite pendant la grille, au centre pendant la pose longue) */
function compteur(g,x,y,taille,a,impact){
  X.save();X.globalAlpha=a;X.font=taille+'px '+POLICE;X.textAlign='right';lueur(C.or,impact?40:20);X.fillStyle=C.or;
  X.fillText(String(g).padStart(3,'0'),x,y);X.font=Math.round(taille*.28)+'px '+POLICE;X.fillStyle=C.blanc;lueur(C.blanc,0);
  X.fillText('GÉNÉRATION',x,y-taille-14);X.restore();sansLueur();
}
const BOUCLES=[[1800,1875,2],[1875,1950,3],[1950,1988,4],[1988,2025,5],[2025,2062,6],[2062,2100,7]];
function genAff(f){if(f<1725)return 1;if(f<1800)return 2;for(const[a,b,g]of BOUCLES)if(f<b)return f>=b-4?g+1:g;return 8;}
function planGrille(f){
  fondNuit();
  if(f<1800)boucle(f,1,1500,1800,true);
  else for(const[a,b,g]of BOUCLES)if(f>=a&&f<b)boucle(f,g,a,b,false);
  /* le raccord vers P11 : le temoin grossit et devient la voiture GEN. 0 */
  if(f>=2070){const G=D.grilles[6];const i=G.bots.findIndex(x=>x.temoin);const [x,y]=caseXY(i);const v=entree(pas(2070,2099,f));
    X.globalAlpha=v;X.fillStyle=C.noir;X.fillRect(0,0,W,H);X.globalAlpha=1;voiture(lin(x,W/2,v),lin(y,H*.7,v),lin(.42,2.2,v),couleurGen(0),{});}
  const g=genAff(f), imp=f>=1725&&f<1735;
  if(f<2070)compteur(g,W-MARGE,200,72,pas(1500,1520,f),imp);
  legende('SÉLECTION',null,f,1575,1648,C.blanc);
  legende('MUTATION',null,f,1650,1723,C.cyan);
  legende('GÉNÉRATION SUIVANTE',null,f,1725,1798,C.or);
  if(f>=1800&&f<2062){/* la boucle s'emballe : les trois mots en rangee, le mot actif allume */
    const k=BOUCLES.find(([a,b])=>f>=a&&f<b);const u=(f-k[0])/(k[1]-k[0]);const act=u<.42?0:u<.7?1:2;
    const mots=['SÉLECTION','MUTATION','GÉNÉRATION SUIVANTE'];let x=MARGE;
    X.save();X.font='32px '+POLICE;for(let m=0;m<3;m++){X.globalAlpha=m===act?1:.25;X.fillStyle=m===act?[C.blanc,C.cyan,C.or][m]:C.gris;
      if(m===act)lueur(X.fillStyle,16);X.fillText(mots[m],x,BAS);sansLueur();x+=X.measureText(mots[m]+' · ').width;if(m<2){X.globalAlpha=.25;X.fillStyle=C.gris;X.fillText('·',x-X.measureText('· ').width,BAS);}}
    X.restore();}
}

/* ===== P11-P13 : L'EVOLUTION EN UN PLAN, LA POSE LONGUE (maquettes du studio) + LE COMPTEUR ===== */
const CINQ=[0,23,100,179,215];
/* la route 0 vue de haut : une longue courbe (maquette ; le studio donnera la vraie) */
function route(t){const x=lin(-200,W+200,t);return[x,H*.48+Math.sin(t*8.2-1.2)*250+Math.sin(t*13.7+1)*55];}
function palierGen(g){return D.suite[g][2]||D.suite[g][1];}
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
  if(f<2250){/* M15 : poursuite basse, maquette */
    fondNuit();const u=pas(2100,2250,f);
    if(!COUCHES){X.save();X.fillStyle='#120b24';X.beginPath();X.moveTo(W/2-40,420);X.lineTo(W/2+40,420);X.lineTo(W+400,H);X.lineTo(-400,H);X.closePath();X.fill();
      X.strokeStyle=C.cyan;X.lineWidth=3;lueur(C.cyan,14);X.beginPath();X.moveTo(W/2-40,420);X.lineTo(-400,H);X.moveTo(W/2+40,420);X.lineTo(W+400,H);X.stroke();sansLueur();X.restore();}
    CINQ.forEach((g,k)=>{const q=(palierGen(g)-PMIN)/(PMAX-PMIN);const av=k*.05+q*u*.35;const prof=lin(.95,.45,av);
      const x=W/2+(k-2)*lin(300,60,1-prof)*1.6, y=420+Math.pow(prof,2)*(H-420)*.9, s=lin(.3,1.2,Math.pow(prof,2));
      voiture(x,y,s,couleurGen(g),{nitro:.6});
      texte('GÉN. '+g,x,y-s*70,16,couleurGen(g),f-2112-k*4,2250-f,{centre:1,lueur:10});});
    maquette('CINQ GÉNÉRATIONS : PLAN STUDIO');
    return;
  }
  vueDuCiel(f);
}
/* la vue du ciel : M16 les cinq (accelere, trainees), puis la pose longue, puis l'oeuvre */
function vueDuCiel(f){
  const monte=doux(pas(2250,3000,f)), z=lin(1.9,.9,monte)*(1+.015*Math.sin(f*.004)), cxv=lin(W*.38,W/2,monte), cyv=H*.48;
  const zoomC=(x,y)=>[(x-cxv)*z+W/2,(y-cyv)*z+cyv];
  if(!COUCHES){fondNuit(.9);
    /* les nuages qui passent sous la camera */
    const h=hasard(4);X.save();for(let k=0;k<14;k++){const x=((h()*W*1.4+f*lin(2,6,h()))%(W*1.4))-W*.2,y=h()*H,r=lin(160,420,h());
      const g=X.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(120,90,200,'+(.05*monte)+')');g.addColorStop(1,'rgba(0,0,0,0)');X.fillStyle=g;X.fillRect(x-r,y-r,2*r,2*r);}X.restore();
    /* la route 0 */
    X.save();X.strokeStyle='rgba(46,230,255,.18)';X.lineWidth=Math.max(2,26*z);X.beginPath();for(let j=0;j<=160;j++){const[x,y]=zoomC(...route(j/160));j?X.lineTo(x,y):X.moveTo(x,y);}X.stroke();X.restore();}
  /* la pose longue : les generations deja passees au compteur */
  const gc=genPose(f);
  X.save();X.globalCompositeOperation=COUCHES?'source-over':'lighter';X.lineCap='round';
  if(f>=2400){
    for(let g=0;g<=gc;g++){const age=f-tPose(g);const a=cl(age/12,0,1);
      X.strokeStyle=couleurGen(g,.16*a+(age<20?.5*(1-age/20):0));X.lineWidth=lin(1.4,2.4,g/215)*Math.max(.8,z*.8);trainee(g,0,cl(age/40,0,1)*1.001+.0,zoomC);}
  }
  /* les cinq, accelerees (M16) puis qui restent dans l'image */
  CINQ.forEach((g,k)=>{const u=pas(2250,2400,f), q=(palierGen(g)-PMIN)/(PMAX-PMIN), jus=sortie(u)*lin(.45,1,q)+.02;
    X.strokeStyle=couleurGen(g,f<2400?.95:lin(.95,.5,pas(2400,2500,f)));X.lineWidth=lin(3,5,q)*z*.8;lueur(couleurGen(g),f<2400?18:6);
    const bout=trainee(g,9,jus,zoomC);sansLueur();
    if(f<2420){const [x,y]=zoomC(...route(Math.min(jus,lin(.35,1,q)*.999)));X.fillStyle=C.blanc;X.fillRect(x-5,y-5,10,10);
      texte('GÉN. '+g,x,y-22,14,couleurGen(g),f-2250,2420-f,{centre:1,lueur:8});}});
  X.restore();
  if(f<2400)maquette('CINQ GÉNÉRATIONS VUES DU CIEL : PLAN STUDIO');else maquette('POSE LONGUE : PLAN STUDIO (TRACÉS DU CASTING)');
  /* le compteur, au centre en haut, qui suit exactement les trainees posees */
  if(f>=2400&&f<3100){const fin=pas(3060,3100,f);compteur(gc,W/2+190,250,96,pas(2400,2420,f)*(1-fin),f>=3000&&f<3012);
    if(f>=3000&&f<3030){const u=pas(3000,3030,f);X.save();X.strokeStyle=C.or;X.globalAlpha=1-u;X.lineWidth=4;lueur(C.or,30);X.beginPath();X.arc(W/2+40,215,lin(60,420,sortie(u)),0,Math.PI*2);X.stroke();X.restore();sansLueur();}}
  legende('JOUR ET NUIT',D.totaux.jours+' JOURS',f,2412,2690,C.blanc);
  legende('~'+Math.round(D.totaux.debit24h/100)*100+' COURSES / HEURE',null,f,2712,2990,C.cyan);
  legende(D.totaux.generations+' GÉNÉRATIONS',milliers(D.totaux.courses)+' COURSES',f,3150,3300,C.or);
}
function milliers(n){return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');}
/* l'horaire de la pose longue : la generation g apparait a l'image tPose(g) ; lent puis de plus en plus vite, 215 a l'image 3000 */
const G0=8,GN=D.totaux.derniere;
function tPose(g){if(g<=G0)return 2400;const v=(g-G0)/(GN-G0);return 2400+600*Math.pow(v,1/2.2);}
function genPose(f){if(f<2400)return G0-1;if(f>=3000)return GN;const v=Math.pow((f-2400)/600,2.2);return Math.floor(G0+v*(GN-G0));}

/* ===== L'IMAGE f ===== */
function dessiner(ctx,f,o){
  X=ctx;COUCHES=!!(o&&o.couches);LEGER=!!(o&&o.leger);
  X.save();X.clearRect(0,0,W,H);if(!COUCHES){X.fillStyle=C.noir;X.fillRect(0,0,W,H);}
  if(f<60)titre(f);
  else if(f<900)planVoiture(f);
  else if(f<1500)meute(f,1);
  else if(f<2100)planGrille(f);
  else planEvolution(f);
  X.restore();
}
window.CH4ANIM={dessiner,W,H,IPS,N:3300,MESURE,genPose,tPose};
})();
