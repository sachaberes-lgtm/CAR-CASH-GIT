/* ===== LES DESSINS DU CHAPITRE 5 (6/12/2026, session ch5) =====
   Une seule fonction publique : dessiner(ctx, f) dessine l'image f (0 à 3 299) du chapitre, en 1920 × 1080, sans aucun état : la même image
   sort toujours pareille (le hasard est tiré d'un hachage), ce qui permet de rendre le chapitre image par image vers l'encodeur.
   Les plans à tourner (studio, train.html) sont des esquisses animées marquées « À TOURNER » ; tout le reste (cartons, clavier, compteurs,
   juge, fantôme, grille) est le graphisme du chapitre. Palette et police : provisoires, en attendant CHARTE-PRETE (charte-son). */
(function(racine){
'use strict';
const D=racine.DECOUPAGE,W=1920,H=1080;
const C={fond:'#0a0818',nuit:'#120c2a',rose:'#ff3ea5',violet:'#8a3bff',cyan:'#9fe8ff',or:'#ffd75e',rouge:'#ff2b2b',blanc:'#fff7ee',gris:'#4a4466',grisC:'#7d76a3'};
const POLICE='"Press Start 2P", monospace';
const M=96; /* marge de la grille du texte (px) ; tout texte tombe sur un multiple de 8 */
let FANTOME=null;
/* ---------- outils ---------- */
const hach=(i,s)=>{let x=Math.sin(i*127.1+(s||0)*311.7)*43758.5453;return x-Math.floor(x);};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const lis=x=>{x=cl(x,0,1);return x*x*(3-2*x);};
const sortie=x=>{x=cl(x,0,1);return 1-Math.pow(1-x,3);};
const rebond=x=>{x=cl(x,0,1);const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const g8=v=>Math.round(v/8)*8;
/* La police du jeu est réduite : ses majuscules accentuées sortent trop petites. On écrit la lettre de base et on pose l'accent en pixels
   (la police est à chasse fixe : un caractère = `taille` px de large, une grille de 8 × 8 pixels-unités). */
const ACCENTS={'À':['A','g'],'Â':['A','c'],'È':['E','g'],'É':['E','a'],'Ê':['E','c'],'Ë':['E','t'],'Î':['I','c'],'Ï':['I','t'],'Ô':['O','c'],'Ù':['U','g'],'Û':['U','c'],'Ç':['C','d']};
const MOTIF_ACCENT={g:[[2,-10],[3,-9]],a:[[4,-10],[3,-9]],c:[[3,-10],[4,-10],[2,-9],[5,-9]],t:[[2,-9],[5,-9]],d:[[3,1],[4,1],[4,2]]};
function texte(ctx,s,x,y,o){o=o||{};const t=o.taille||48;ctx.save();ctx.font=t+'px '+POLICE;ctx.textAlign='left';ctx.textBaseline='alphabetic';
  if(o.alpha!=null)ctx.globalAlpha=o.alpha;
  const base=[...s].map(ch=>ACCENTS[ch]?ACCENTS[ch][0]:ch).join('');const n=[...s].length,larg=n*t;
  let x0=g8(x);if(o.align==='center')x0=g8(x-larg/2);else if(o.align==='right')x0=g8(x-larg);const y0=g8(y),u=t/8;
  const peindre=(dx,dy,c)=>{ctx.fillStyle=c;ctx.fillText(base,x0+dx,y0+dy);
    [...s].forEach((ch,i)=>{const a=ACCENTS[ch];if(!a)return;for(const [px,py] of MOTIF_ACCENT[a[1]])ctx.fillRect(x0+dx+i*t+px*u,y0+dy+py*u,u,u);});};
  if(o.ombre!==false)peindre(t/8,t/8,'rgba(0,0,0,.55)');
  if(o.halo){ctx.shadowColor=o.halo;ctx.shadowBlur=o.flou||24;}
  peindre(0,0,o.couleur||C.blanc);
  if(o.halo){ctx.shadowBlur=0;peindre(0,0,o.couleur||C.blanc);}
  ctx.restore();}
/* un texte qui arrive lettre par lettre (machine à écrire pixel), à partir de l'image f0 */
function tape(ctx,s,x,y,f,f0,o){const n=cl(Math.floor((f-f0)/(o&&o.vitesse||2)),0,s.length);if(n>0)texte(ctx,s.slice(0,n),x,y,o);}
/* un pixel-bloc (le motif de tous les dessins) */
function bloc(ctx,x,y,t,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),t,t);}
/* dessine une grille de caractères (dessin pixel) : chaque ligne une chaîne, chaque lettre une couleur de la table */
function sprite(ctx,lignes,table,x,y,t){for(let j=0;j<lignes.length;j++)for(let i=0;i<lignes[j].length;i++){const k=lignes[j][i];if(table[k])bloc(ctx,x+i*t,y+j*t,t,table[k]);}}
function fondNuit(ctx,haut,bas){const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,haut||C.nuit);g.addColorStop(1,bas||C.fond);ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function grain(ctx,f,a){ctx.save();ctx.globalAlpha=a||.05;for(let i=0;i<220;i++){const x=hach(i,f)*W,y=hach(i+999,f)*H;ctx.fillStyle=i%2?'#fff':'#000';ctx.fillRect(x,y,2,2);}ctx.restore();}
function vignette(ctx){const g=ctx.createRadialGradient(W/2,H/2,H*.35,W/2,H/2,H*.95);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.6)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
function etiquette(ctx,s){ctx.save();ctx.globalAlpha=.75;ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(M-16,H-72-24,ctx.measureText?Math.min(W-2*M,s.length*12+48):600,40);ctx.restore();
  texte(ctx,'À TOURNER · '+s,M,H-64,{taille:12,couleur:C.grisC,ombre:false});}
/* ---------- l'esquisse d'un plan filmé : une route néon en perspective qui défile ---------- */
function route(ctx,f,o){
  const ciel=o.ciel||[C.nuit,'#2a0f3a'];fondNuit(ctx,ciel[0],ciel[1]);
  const hz=o.horizon||H*.42,v=o.vitesse||1,dx=o.virage||0;
  /* décor : étoiles ou parois */
  if(o.grotte){ctx.fillStyle='#1a0d08';for(let i=0;i<14;i++){const x=(i/14)*W,h=120+hach(i,3)*260;ctx.fillRect(x,0,W/14+2,h);ctx.fillRect(x,H-h*.6,W/14+2,h);}}
  else for(let i=0;i<90;i++){bloc(ctx,hach(i,1)*W,hach(i,2)*hz,2+(i%3),i%7?'rgba(255,255,255,.5)':C.cyan);}
  /* la dalle */
  ctx.save();const bas=H+40,larg=o.largeur||900;
  ctx.beginPath();ctx.moveTo(W/2+dx-18,hz);ctx.lineTo(W/2+dx+18,hz);ctx.lineTo(W/2+larg,bas);ctx.lineTo(W/2-larg,bas);ctx.closePath();
  const g=ctx.createLinearGradient(0,hz,0,bas);g.addColorStop(0,'#1b1036');g.addColorStop(1,'#2d1650');ctx.fillStyle=g;ctx.fill();
  /* les bords néon */
  ctx.strokeStyle=o.bord||C.rose;ctx.lineWidth=6;ctx.shadowColor=o.bord||C.rose;ctx.shadowBlur=20;
  ctx.beginPath();ctx.moveTo(W/2+dx-18,hz);ctx.lineTo(W/2-larg,bas);ctx.moveTo(W/2+dx+18,hz);ctx.lineTo(W/2+larg,bas);ctx.stroke();
  /* les traits qui défilent */
  ctx.shadowBlur=0;for(let k=0;k<14;k++){const p=((k+f*.06*v)%14)/14,z=p*p;const y=hz+(bas-hz)*z,w2=larg*z;
    ctx.fillStyle='rgba(159,232,255,'+(.15+.5*z)+')';ctx.fillRect(W/2+dx*(1-z)-w2*.02,y,w2*.04,6+20*z);}
  ctx.restore();}
/* la voiture de dos, en pixels */
function voitureDos(ctx,x,y,t,c,phare){const L=['..aaaaaa..','.aabbbbaa.','aaaaaaaaaa','arraaaarra','.kk....kk.'];
  sprite(ctx,L,{a:c,b:'#2b2350',r:phare?C.rouge:'#7a1020',k:'#000'},x-5*t,y-5*t,t);}
/* une explosion : flash, anneau, éclats ; p de 0 (impact) à 1 */
function explosion(ctx,x,y,p,taille,graine){if(p<0||p>1)return;ctx.save();
  if(p<.12){ctx.globalAlpha=1-p/.12;ctx.fillStyle=C.blanc;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;}
  const r=taille*sortie(p);ctx.strokeStyle=C.or;ctx.globalAlpha=1-p;ctx.lineWidth=12*(1-p)+2;ctx.shadowColor=C.or;ctx.shadowBlur=30;
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke();ctx.shadowBlur=0;
  for(let i=0;i<60;i++){const a=hach(i,graine)*Math.PI*2,v=.3+hach(i,graine+1)*.9,d=taille*1.4*v*sortie(p);
    const c=[C.or,C.rose,C.rouge,C.blanc][i%4];bloc(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d+p*p*taille*.6,cl(14*(1-p),2,14),c);}
  ctx.restore();}
/* ---------- les cartons GALÈRE N ---------- */
function carton(ctx,f,f0,f1,n){
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const lf=f-f0,dur=f1-f0;
  /* fond : un damier pixel qui s'effondre vers le bas (le « game over ») */
  for(let j=0;j<9;j++)for(let i=0;i<16;i++){const k=j*16+i,chute=cl((lf-4-hach(k,n)*14)/18,0,1);if(chute>=1)continue;
    const a=.07+.05*((i+j)%2);ctx.fillStyle='rgba(138,59,255,'+a*(1-chute)+')';ctx.fillRect(i*120,j*120+chute*chute*300,118,118);}
  const s=rebond(lf/10),cx=W/2,cy=H/2+40;
  ctx.save();ctx.translate(cx,cy);ctx.scale(s,s);
  /* la secousse sur l'impact (le son d'échec) */
  const sec=lf>6&&lf<16?(hach(lf,7)-.5)*14:0;
  texte(ctx,'GALÈRE',-384+sec,0,{taille:96,couleur:C.rose,halo:C.rose});
  /* le chiffre en or, qui tombe un peu après */
  const yN=lf<8?-400+lf*50:0;
  texte(ctx,String(n),256,yN+16,{taille:128,couleur:C.or,halo:C.or});
  ctx.restore();
  /* trois cœurs, le dernier se casse */
  for(let k=0;k<3;k++){const casse=k===2&&lf>12;const L=casse?['.rr.r..','rrr.rr.','rrr.rrr','.rr.rr.','..r.r..','...r...']:['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'];
    sprite(ctx,L,{r:casse?C.gris:C.rouge},cx-112+k*80,cy+96,8);}
  /* sortie : les pixels s'éteignent sur la dernière demi-seconde */
  if(dur-lf<8){ctx.fillStyle='rgba(0,0,0,'+(1-(dur-lf)/8)+')';ctx.fillRect(0,0,W,H);}
}
/* ---------- P0 : depuis le chapitre 4, puis le titre ---------- */
function ouverture(ctx,f){
  const fin=D.img(2),tr=D.img(.75);
  if(f<tr){ /* la dernière image du ch. 4 (esquisse) qui se défait en gros pixels */
    const g=ctx.createLinearGradient(0,0,W,H);g.addColorStop(0,'#2a0f4a');g.addColorStop(1,'#ff3ea5');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    texte(ctx,'(DERNIÈRE IMAGE DU CHAPITRE 4)',W/2,H/2,{taille:16,align:'center',couleur:C.blanc,alpha:.6});
    const p=f/tr,t=Math.max(8,Math.round(8+p*112/8)*8);
    for(let y=0;y<H;y+=t)for(let x=0;x<W;x+=t){if(hach(x*7+y,3)<p*1.15){ctx.fillStyle='#000';ctx.fillRect(x,y,t,t);}}
    return;}
  ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const lf=f-tr;
  tape(ctx,'05',W/2,H/2-56,lf,0,{taille:32,couleur:C.or,align:'center',halo:C.or,vitesse:1});
  tape(ctx,'LES GALÈRES',W/2,H/2+40,lf,3,{taille:80,couleur:C.rose,align:'center',halo:C.rose,vitesse:1});
  /* un trait qui barre sous le titre */
  const p=sortie((lf-10)/14);ctx.fillStyle=C.violet;ctx.fillRect(W/2-p*420,H/2+80,p*840,8);
  if(fin-f<6){ctx.fillStyle='rgba(0,0,0,'+(1-(fin-f)/6)+')';ctx.fillRect(0,0,W,H);}
}
/* ---------- galère 1 : les bots d'octobre dans la copie du jeu (esquisses) ---------- */
function g1(ctx,f,p){const lf=f-D.img(p.de),dur=D.img(p.a)-D.img(p.de),q=lf/dur;
  if(p.id==='P2'){route(ctx,f,{ciel:['#1e2a5a','#5a2a5a'],bord:C.cyan,vitesse:1.4});
    for(let k=0;k<7;k++){const x=W/2+(k-3)*170+Math.sin(f*.03+k)*20,y=H*.62+(k%2)*90+Math.cos(f*.02+k)*8,t=k%2?7:9;voitureDos(ctx,x,y,t,[C.rose,C.violet,C.or,C.cyan][k%4],true);}
    etiquette(ctx,'P2 · la meute du run de 300 générations (5799d5bb1), dans train.html');}
  else if(p.id==='P3'||p.id==='P4'||p.id==='P5'||p.id==='P6'){
    const angle={P3:0,P4:120,P5:-260,P6:60}[p.id];route(ctx,f,{ciel:['#1e2a5a','#5a2a5a'],bord:C.cyan,virage:angle,vitesse:1.2});
    const decol=p.id==='P3'?q:1;const x=W/2+angle*.6+(p.id==='P3'?q*520:0),y=H*.7-(p.id==='P3'?q*q*300:300+Math.sin(lf*.2)*10);
    const boom=p.id==='P3'?-1:(lf-(dur-D.IT*.4))/(D.IT*1.2);
    if(boom<0)voitureDos(ctx,x,y,10,p.id==='P5'?C.or:C.rose,true);
    /* la jauge d'air (le camembert de 6 s de train.html), qui se vide */
    if(p.id!=='P3'){const r=cl(1-(lf/dur)*1.15,0,1);ctx.save();ctx.fillStyle='rgba(0,0,0,.5)';ctx.beginPath();ctx.arc(W-M-56,M+56,56,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=r>.2?C.cyan:C.rouge;ctx.beginPath();ctx.moveTo(W-M-56,M+56);ctx.arc(W-M-56,M+56,48,-Math.PI/2,-Math.PI/2+r*Math.PI*2);ctx.fill();ctx.restore();
      texte(ctx,(r*6).toFixed(1),W-M-56,M+64,{taille:16,align:'center'});}
    /* le silence d'un temps avant l'impact du premier crash (P4) : l'image se fige et se désature */
    if(p.id==='P4'&&lf>dur-D.IT&&boom<0){ctx.fillStyle='rgba(10,8,24,.35)';ctx.fillRect(0,0,W,H);}
    explosion(ctx,x,y,boom,380,f>>3);
    etiquette(ctx,p.id+' · '+(p.id==='P3'?'une voiture sort par le bord':'elle ne revient pas : la jauge d\'air se vide, elle explose en l\'air'));}
  else if(p.id==='P7'){ /* le drone : vue de dessus, une route qui serpente, 24 points dont les sorties éclatent */
    fondNuit(ctx,'#0c1430','#1c0c2a');
    const pts=[];for(let i=0;i<=60;i++){const u=i/60;pts.push([M+u*(W-2*M),H/2+Math.sin(u*7+f*.004)*180+Math.sin(u*17)*40]);}
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#2d1650';ctx.lineWidth=70;ctx.beginPath();pts.forEach((q2,i)=>i?ctx.lineTo(q2[0],q2[1]):ctx.moveTo(q2[0],q2[1]));ctx.stroke();
    ctx.strokeStyle=C.cyan;ctx.lineWidth=4;ctx.shadowColor=C.cyan;ctx.shadowBlur=16;ctx.stroke();ctx.restore();
    for(let k=0;k<24;k++){const u0=(hach(k,4)*.5+lf*.0016*(1+hach(k,5)))%1,sortieF=(.15+hach(k,6)*.8)*dur;
      const i=Math.floor(u0*60),pt=pts[i];let x=pt[0],y=pt[1];const dl=lf-sortieF;
      if(dl>0){const dir=hach(k,8)>.5?1:-1;x+=dl*3;y+=dir*dl*4;const pb=(dl-30)/50;if(pb>1)continue;if(pb>0){explosionPetite(ctx,x,y,pb,k);continue;}}
      bloc(ctx,x-6,y-6,12,[C.rose,C.or,C.violet][k%3]);}
    texte(ctx,'300 GÉNÉRATIONS',M,M+48,{taille:56,couleur:C.blanc,halo:C.violet,alpha:cl((f-D.img(18))/6,0,1)});
    if(f>=D.img(22)){const cl0=(f-D.img(22))%20<10||f-D.img(22)>40;texte(ctx,'FIGURES : 0',M,M+48+88,{taille:56,couleur:cl0?C.rouge:C.blanc,halo:C.rouge});}
    etiquette(ctx,'P7 · drone haut : les sorties éclatent l\'une après l\'autre');}
}
function explosionPetite(ctx,x,y,p,g){ctx.save();ctx.globalAlpha=1-p;for(let i=0;i<14;i++){const a=hach(i,g)*6.283,d=40*sortie(p)*(.4+hach(i,g+3));bloc(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d,6,i%2?C.or:C.rouge);}ctx.restore();}
/* ---------- galère 2 : la mine ---------- */
function grotte(ctx,f,p){const lf=f-D.img(p.de),dur=D.img(p.a)-D.img(p.de),q=lf/dur;
  const ralenti=p.id==='P10'&&lf<D.IT*1.0;const ff=ralenti?D.img(p.de)+lf*.25:f;
  route(ctx,ff,{ciel:['#120806','#2a1208'],grotte:1,bord:'#ff8a1f',vitesse:p.id==='P12'?1.2:2.2,virage:p.id==='P12'?Math.sin(q*3)*120:q*q*500});
  let v;if(p.id==='P9')v=438.9+q*(536-438.9);else if(p.id==='P10')v=536;else v=536-sortie(q*1.6)*(536-400);
  const crash=p.id==='P10'?(lf-D.IT)/(D.IT*2):-1;
  if(crash<0)voitureDos(ctx,W/2+(p.id==='P10'?q*260:0),H*.72,11,C.or,true);
  explosion(ctx,W/2+300,H*.66,crash,460,77);
  if(ralenti){ctx.fillStyle='rgba(10,8,24,.3)';ctx.fillRect(0,0,W,H);}
  /* le compteur de vitesse vivant (provisoire : il lira la course) */
  if(crash<.1){texte(ctx,Math.round(v)+'',W-M,M+72,{taille:72,align:'right',couleur:v>500?C.rouge:C.cyan,halo:v>500?C.rouge:C.cyan});
    texte(ctx,'M/S',W-M,M+112,{taille:16,align:'right',couleur:C.grisC});}
  if(p.id==='P9')texte(ctx,'PALIER 30',M,M+40,{taille:24,couleur:C.or,alpha:cl(lf/10,0,1)});
  if(p.id==='P12'){touche(ctx,W-M-96,H-M-120,96,'↓',true,C.or,0);}
  if(p.id==='P10'&&f>=D.img(40))tape(ctx,'LE FREIN N\'EXISTAIT PAS',W/2,H-M-40,f,D.img(40),{taille:40,align:'center',couleur:C.blanc,halo:C.rose,vitesse:1});
  etiquette(ctx,{P9:'P9 · pilote d\'élite SANS frein, grotte au palier 30 (graine à choisir par casting)',P10:'P10 · ralenti d\'un temps, puis la roche',P12:'P12 · même graine, AVEC frein : il passe'}[p.id]);}
/* une touche de clavier pixel, en relief ; allumee : 0 ou 1, ou un nombre entre les deux (l'allumage) */
function touche(ctx,x,y,t,lettre,allumee,couleur,pointille,largeur){const w=largeur||t;ctx.save();
  const a=allumee===true?1:(+allumee||0),haut=a>0?4:12;
  ctx.fillStyle='#05040c';ctx.fillRect(x,y+12,w,t);
  ctx.fillStyle=a>0?couleur:'#2a2540';ctx.fillRect(x,y+12-haut,w,t);
  if(a>0){ctx.shadowColor=couleur;ctx.shadowBlur=40*a;ctx.fillRect(x,y+12-haut,w,t);ctx.shadowBlur=0;}
  ctx.fillStyle=a>0?'rgba(255,255,255,.35)':'rgba(255,255,255,.08)';ctx.fillRect(x+8,y+12-haut+8,w-16,8);
  if(pointille&&a<=0){ctx.strokeStyle=C.grisC;ctx.lineWidth=4;ctx.setLineDash([12,10]);ctx.strokeRect(x+6,y+12-haut+6,w-12,t-12);ctx.setLineDash([]);}
  const FL={'↑':['...o...','..ooo..','.ooooo.','ooooooo','..ooo..','..ooo..','..ooo..'],'↓':['..ooo..','..ooo..','..ooo..','ooooooo','.ooooo.','..ooo..','...o...'],
    '←':['...o...','..oo...','.oooooo','ooooooo','.oooooo','..oo...','...o...'],'→':['...o...','...oo..','oooooo.','ooooooo','oooooo.','...oo..','...o...']};
  const col=a>0?'#120c2a':C.grisC;
  if(FL[lettre]){const pu=Math.round(t/16);sprite(ctx,FL[lettre],{o:col},x+w/2-3.5*pu,y+12-haut+t/2-3.5*pu,pu);}
  else texte(ctx,lettre,x+w/2,y+12-haut+t/2+t*.18,{taille:Math.round(t*.2/8)*8,align:'center',couleur:col,ombre:false});
  ctx.restore();}
function clavier(ctx,f,p){const lf=f-D.img(p.de);fondNuit(ctx,'#0e0a22','#05040c');
  /* un halo derrière le clavier */
  const g=ctx.createRadialGradient(W/2,H/2+60,40,W/2,H/2+60,700);g.addColorStop(0,'rgba(138,59,255,.25)');g.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  const t=160,cx=W/2,cy=H/2-40;const allume=f>=D.img(46);
  /* le motif des touches (PROVISOIRE : sera lu dans le rejeu du bot sans frein, les 3 s avant la mine) */
  const k=Math.floor(lf/7);const gauche=hach(k,11)<.35,droite=!gauche&&hach(k,12)<.4,nitro=hach(Math.floor(lf/20),13)<.8;
  touche(ctx,cx-t*1.5-24,cy+t+24,t,'←',gauche&&!allume,C.cyan);
  const pa=allume?sortie((f-D.img(46))/6):0;
  touche(ctx,cx-t/2,cy+t+24,t,'↓',pa,C.or,true);
  touche(ctx,cx+t/2+24,cy+t+24,t,'→',droite&&!allume,C.cyan);
  touche(ctx,cx-t/2,cy,t,'↑',!allume,C.cyan);
  touche(ctx,cx+t*1.5+72,cy+t+24,t,'NITRO',nitro&&!allume,C.rose,false,t*1.8);
  texte(ctx,'FREIN',cx,cy+t*2+112,{taille:24,align:'center',couleur:allume?C.or:C.grisC,halo:allume?C.or:null});
  /* le « ding » : un anneau d'or */
  if(allume){const q=(f-D.img(46))/30;if(q<1){ctx.save();ctx.globalAlpha=1-q;ctx.strokeStyle=C.or;ctx.lineWidth=8;ctx.beginPath();ctx.arc(cx,cy+t+24+t/2,t*.7+q*300,0,6.283);ctx.stroke();ctx.restore();}}
  etiquette(ctx,'P11 · touches provisoires : elles seront lues dans le rejeu');}
/* les seize mines de chaque pilote, dans l'ordre des graines i = 0 à 15 (essai.js compter, ml/ecurie/etude/frein-avant-la-mine) */
const MINES={sans:[0,0,1,0,1,1,0,0,0,0,0,0,1,0,0,0],avec:[1,1,1,1,1,1,0,1,0,0,1,0,1,1,1,1]};
function compteurs(ctx,f,p){fondNuit(ctx,'#0e0a22','#05040c');const b=(f-D.img(p.de))/D.IT; /* en temps */
  const cols=[{n:'SANS FREIN',m:MINES.sans,x:W*.27},{n:'AVEC FREIN',m:MINES.avec,x:W*.73}];
  for(const c of cols){texte(ctx,c.n,c.x,M+80,{taille:32,align:'center',couleur:c.n==='AVEC FREIN'?C.or:C.blanc});
    let pass=0;for(let i=0;i<16;i++){const tI=.5+i*.32,vis=b>=tI;const x=c.x-2*120+(i%4)*120+20,y=M+160+Math.floor(i/4)*132;
      ctx.fillStyle='#1b1533';ctx.fillRect(x-48,y,96,96);
      if(vis){const ok=c.m[i];if(ok)pass++;const s=rebond((b-tI)*3);const col=ok?C.or:C.rouge;ctx.save();ctx.translate(x,y+48);ctx.scale(s,s);
        if(ok)sprite(ctx,['....oo','...oo.','o.oo..','ooo...','.o....'],{o:col},-24,-20,8);else sprite(ctx,['x...x','.x.x.','..x..','.x.x.','x...x'],{x:col},-20,-20,8);ctx.restore();}}
    const total=c.m.reduce((a,v)=>a+v,0);
    if(b>=6)texte(ctx,(b>=6?total:pass)+'/16',c.x,H-M-24,{taille:72,align:'center',couleur:c.n==='AVEC FREIN'?C.or:C.rouge,halo:c.n==='AVEC FREIN'?C.or:C.rouge,alpha:cl((b-6)*2,0,1)});}
}
/* ---------- galère 3 : le juge ---------- */
const JUGE=['.....wwwwww.....','....wwwwwwww....','...wwssssssww...','...wwsessesww...','...wwssssssww...','....wsrrrrsw....','.....ssssss.....',
  '...kkkkkkkkkk...','..kkkkkwwkkkkk..','.kkkkkkwwkkkkkk.','.kkkkkkwwkkkkkk.','.kkkkkkkkkkkkkk.','.kkkkkkkkkkkkkk.','.kkkkkkkkkkkkkk.'];
const BOTS=['MAIN LENTE','TÉMOIN','CHAMPION','FLÈCHE TENUE','RÉACTION ×2','SANS RÉACTION','PILOTE D\'ÉLITE'];
const TAMPONS=[66,68,70,71,72,73,74]; /* en temps du chapitre */
function vignette2(ctx,x,y,nom,f,coul){ctx.fillStyle='#000';ctx.fillRect(x-8,y-8,336,236);ctx.fillStyle=coul||C.violet;ctx.fillRect(x-4,y-4,328,228);
  ctx.save();ctx.beginPath();ctx.rect(x,y,320,180);ctx.clip();ctx.translate(x,y);ctx.scale(320/W,180/H);route(ctx,f+x,{ciel:['#1e2a5a','#5a2a5a'],bord:C.cyan,largeur:700,vitesse:1.6});voitureDos(ctx,W/2,H*.72,22,C.rose,true);ctx.restore();
  texte(ctx,nom,x+160,y+212,{taille:16,align:'center',couleur:'#120c2a',ombre:false});}
function tampon(ctx,x,y,p,mot,coul){if(p<0)return;const s=p<.15?2.2-8*p:1;ctx.save();ctx.translate(x,y);ctx.rotate(-.18);ctx.scale(s,s);ctx.globalAlpha=cl(p*6,0,1);
  ctx.strokeStyle=coul;ctx.lineWidth=10;ctx.strokeRect(-130,-56,260,112);texte(ctx,mot,0,24,{taille:56,align:'center',couleur:coul,ombre:false});ctx.restore();}
function juge(ctx,f,p){fondNuit(ctx,'#14102e','#07060f');const bc=f/D.IT;
  /* le tapis */
  ctx.fillStyle='#1d1838';ctx.fillRect(0,H*.62,W,140);for(let i=0;i<24;i++){ctx.fillStyle='#2c2552';ctx.fillRect(((i*100-f*6)%2400+2400)%2400-200,H*.62+60,60,12);}
  /* le juge, à droite, et sa loupe */
  const jx=W-M-420,jy=H*.62-470;sprite(ctx,JUGE,{w:'#e8e4f2',s:'#f0c9a8',e:'#120c2a',r:'#b03050',k:'#16122a'},jx,jy,28);
  if(p.id==='P15'){
    texte(ctx,'LE JUGE RECONNAÎT TOUS LES BOTS',M,M+56,{taille:40,couleur:C.blanc,halo:C.violet,alpha:cl((f-D.img(64))/8,0,1)});
    for(let k=0;k<BOTS.length;k++){const tb=TAMPONS[k],arrive=tb-1.6,x=W*.55-(bc-arrive)*D.IT*7.5;if(x<-400||x>W+20)continue;
      const xx=bc>=tb?x:Math.max(x,W*.33);const xv=bc>=tb?W*.33-(bc-tb)*D.IT*12:xx;
      vignette2(ctx,xv,H*.62-200,BOTS[k],f,C.violet);tampon(ctx,xv+160,H*.62-110,(bc-tb)*D.IT/20,'BOT',C.rouge);}
    loupe(ctx,W*.33+160,H*.62-110,f);
  }else{ /* P16 : Léo */
    const arr=sortie((bc-76)/1.5),x=W+40-arr*(W+40-W*.33);vignette2(ctx,x,H*.62-200,'LÉO · VRAI JOUEUR',f,C.cyan);
    const pench=cl((bc-78)/1,0,1);loupe(ctx,W*.33+160+pench*10,H*.62-110-pench*20,f,1+pench*.5);
    tampon(ctx,x+160,H*.62-110,(bc-80)*D.IT/20,'BOT',C.rouge);
    if(bc>=79&&bc<80){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(0,0,W,H);}
    if(bc>=80)tape(ctx,'ET AUSSI LÉO',M,M+56,f,D.img(80),{taille:56,couleur:C.rouge,halo:C.rouge,vitesse:1});}
  etiquette(ctx,p.id==='P15'?'P15 · vignettes : 2 s de vraie course de chaque barreau de l\'échelle':'P16 · vignette de Léo : relevés de sa partie (pas de rejeu)');}
function loupe(ctx,x,y,f,s){s=s||1;ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.strokeStyle='#c9bdf0';ctx.lineWidth=18;ctx.beginPath();ctx.arc(0,0,110,0,6.283);ctx.stroke();
  ctx.fillStyle='rgba(159,232,255,.12)';ctx.fill();ctx.strokeStyle='#6b4a2a';ctx.lineWidth=30;ctx.beginPath();ctx.moveTo(78,78);ctx.lineTo(190,190);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-60,-70,24,24);ctx.restore();}
/* ---------- le fantôme de Sacha : les vraies hauteurs, en traînées de lumière ---------- */
function fantome(ctx,f,p){fondNuit(ctx,'#0a0a24','#05040c');const lf=f-D.img(p.de),t=lf/D.IPS;
  /* étoiles fixes */
  for(let i=0;i<120;i++)bloc(ctx,hach(i,21)*W,hach(i,22)*H*.7,2,'rgba(255,255,255,'+(.2+.5*hach(i,23))+')');
  const yRoute=H*.78,ech=7.2; /* 1 m de haut = 7,2 px : 75 m tient sous le haut de l'image */
  ctx.save();ctx.strokeStyle=C.violet;ctx.lineWidth=6;ctx.shadowColor=C.violet;ctx.shadowBlur=24;ctx.beginPath();ctx.moveTo(0,yRoute);ctx.lineTo(W,yRoute);ctx.stroke();ctx.restore();
  if(!FANTOME){texte(ctx,'(données du fantôme non chargées)',W/2,H/2,{taille:16,align:'center'});return;}
  const pistes=[{d:FANTOME.sacha,c:C.rose,nom:'SACHA'},{d:FANTOME.temoin,c:C.cyan,nom:'BOT'}];
  const xTete=W*.62;
  for(const pi of pistes){const P=pi.d.P;/* position au temps t : interpolée entre deux relevés (10 par seconde) */
    const at=tt=>{let i=0;while(i<P.length-2&&P[i+1][0]<tt)i++;const a=P[i],b=P[i+1],u=cl((tt-a[0])/((b[0]-a[0])||1),0,1);return [a[1]+(b[1]-a[1])*u,a[3]+(b[3]-a[3])*u,a[4]];};
    const now=at(t),pxm=W*.62/ Math.max(1,at(Math.min(t,6.5))[0]||1);
    /* la traînée : les 2,5 dernières secondes, de plus en plus fines */
    ctx.save();ctx.lineCap='round';
    for(let k=60;k>0;k--){const t0=t-k*.042,t1=t-(k-1)*.042;if(t0<0)continue;const a=at(t0),b=at(t1);
      const xa=xTete-(now[0]-a[0])*.9,xb=xTete-(now[0]-b[0])*.9;
      ctx.strokeStyle=pi.c;ctx.globalAlpha=(1-k/60)*.9;ctx.lineWidth=14*(1-k/60)+2;ctx.shadowColor=pi.c;ctx.shadowBlur=30;
      ctx.beginPath();ctx.moveTo(xa,yRoute-a[1]*ech-8);ctx.lineTo(xb,yRoute-b[1]*ech-8);ctx.stroke();}
    ctx.restore();
    const y=yRoute-now[1]*ech-8;ctx.save();ctx.globalAlpha=pi.nom==='SACHA'?.75:1;
    /* la voiture, de profil ; en figure (mode 2) elle tourne */
    ctx.translate(xTete,y);if(now[2]===2)ctx.rotate(t*9);sprite(ctx,['..aaaa...','.abbbaaa.','aaaaaaaaa','.k....k..'],{a:pi.c,b:'#120c2a',k:'#000'},-36,-24,8);ctx.restore();
    if(f>=D.img(84))texte(ctx,pi.nom+'  '+Math.round(now[1])+' M',xTete+72,y+8,{taille:24,couleur:pi.c,halo:pi.c,alpha:cl((f-D.img(84))/8,0,1)});}
  if(f>=D.img(90))texte(ctx,'VOL MÉDIAN : '+FANTOME.mediane_vol_pose_m.sacha+' M  ·  '+FANTOME.mediane_vol_pose_m.temoin+' M',M,M+40,{taille:24,couleur:C.blanc,alpha:cl((f-D.img(90))/8,0,1)});
  texte(ctx,'hauteurs réelles, relevées 10 fois par seconde : Sacha, partie du 23/11 ; le bot témoin, graine 6000259',M,H-M+16,{taille:12,couleur:C.grisC,ombre:false});}
/* ---------- cent morts ---------- */
function grilleMorts(ctx,f){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  const G=D.grille(),bc=f/D.IT;let n=0;while(n<100&&G[n]<=bc)n++;
  /* la caméra recule : le côté visible passe de 1 à 2, 4 puis 10, en douceur sur un demi-temps */
  const cote=D.coteGrille(Math.max(1,n));let coteAv=cote;for(const c of [1,2,4,10]){if(c<cote)coteAv=c;}
  const tChg={2:G[1],4:G[4],10:G[16]}[cote]||G[0];const u=lis((bc-tChg)/.5);const cv=cote===1?1:coteAv+(cote-coteAv)*u;
  const tw=W/cv,th=H/cv;
  /* le centre de la caméra, en cases : sur la première case quand elle est seule, puis au milieu de la grille (entre la 5e et la 6e) */
  const c0=caseDe(0),centre=cote===1?[c0[0]+.5,c0[1]+.5]:cote===2?[c0[0]+.5+(5-c0[0]-.5)*u,c0[1]+.5+(5-c0[1]-.5)*u]:[5,5];
  for(let k=0;k<n;k++){const [ci,cj]=caseDe(k);const x=W/2+(ci-centre[0])*tw,y=H/2+(cj-centre[1])*th;if(x>W||y>H||x+tw<0||y+th<0)continue;
    crashVignette(ctx,x,y,tw,th,k,bc-G[k]);}
  if(cv>1.01){ctx.strokeStyle='#000';ctx.lineWidth=Math.max(3,16/cv);for(let i=0;i<=10;i++){const x=W/2+(i-centre[0])*tw,y=H/2+(i-centre[1])*th;
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}}
  /* le compteur */
  const fin=bc>=114.5;
  ctx.save();ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(W-M-360,M-8,360+24,104);ctx.restore();
  texte(ctx,'MORTS',W-M-336,M+40,{taille:24,couleur:C.grisC});
  texte(ctx,String(n),W-M,M+72,{taille:fin?72:56,align:'right',couleur:fin?C.rouge:C.blanc,halo:fin?C.rouge:null});
  if(fin){tampon(ctx,W/2,H/2,(bc-114.5)*D.IT/20,'100',C.rouge);}
  if(n<6)etiquette(ctx,'P18 · cent vrais crashs filmés (casting choisit, studio tourne)');}
/* les 100 cases : un ordre en spirale depuis le centre de la grille 10 × 10 */
const ORDRE=(function(){const L=[];for(let j=0;j<10;j++)for(let i=0;i<10;i++)L.push([i,j]);
  /* les 4 premières forment le 2 × 2 du centre, les 16 premières le 4 × 4 du centre */
  const d=c=>Math.max(Math.abs(c[0]-4.5),Math.abs(c[1]-4.5));L.sort((a,b)=>d(a)-d(b)||hach(a[0]*10+a[1],5)-hach(b[0]*10+b[1],5));return L;})();
const caseDe=k=>ORDRE[k];
function crashVignette(ctx,x,y,w,h,k,age){ /* esquisse : un ciel, une route, la voiture, puis l'explosion à l'arrivée de la case */
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.translate(x,y);ctx.scale(w/W,h/H);
  const ciels=[['#1e2a5a','#5a2a5a'],['#120806','#2a1208'],['#0c2a2a','#123a30'],['#2a0c2a','#5a1a3a']];
  route(ctx,Math.floor(age*28)+k*50,{ciel:ciels[k%4],grotte:k%4===1,bord:[C.rose,'#ff8a1f',C.cyan,C.or][k%4],vitesse:1.5,virage:(hach(k,9)-.5)*600});
  if(age<.02)voitureDos(ctx,W/2,H*.7,14,C.or,true);
  explosion(ctx,W/2+(hach(k,1)-.5)*500,H*.62,age/1.6,500,k);
  ctx.restore();}
/* ---------- l'aiguillage ---------- */
function dessiner(ctx,f){f=cl(Math.floor(f),0,D.TOTAL-1);ctx.save();ctx.imageSmoothingEnabled=false;
  const bc=(f-D.PHASE)/D.IT;let p=D.PLANS.find(q=>bc>=q.de-1e-9&&bc<q.a);if(!p)p=D.PLANS[D.PLANS.length-1];
  /* le plan se lit à l'image près : p est celui dont l'image de début est passée */
  for(const q of D.PLANS)if(f>=D.img(q.de)&&f<D.img(q.a))p=q;
  switch(p.id){
    case 'P0':ouverture(ctx,f);break;
    case 'P1':carton(ctx,f,D.img(2),D.img(4),1);break;
    case 'P8':carton(ctx,f,D.img(30),D.img(32),2);break;
    case 'P14':carton(ctx,f,D.img(62),D.img(64),3);break;
    case 'P2':case 'P3':case 'P4':case 'P5':case 'P6':case 'P7':g1(ctx,f,p);break;
    case 'P9':case 'P10':case 'P12':grotte(ctx,f,p);break;
    case 'P11':clavier(ctx,f,p);break;
    case 'P13':compteurs(ctx,f,p);break;
    case 'P15':case 'P16':juge(ctx,f,p);break;
    case 'P17':fantome(ctx,f,p);break;
    default:grilleMorts(ctx,f);}
  if(p.type.indexOf('film')===0||p.id==='P17'){vignette(ctx);}
  grain(ctx,f,.04);ctx.restore();return p;}
racine.DESSINS={dessiner,poserFantome:d=>{FANTOME=d;},C,W,H};
})(typeof window!=='undefined'?window:this);
