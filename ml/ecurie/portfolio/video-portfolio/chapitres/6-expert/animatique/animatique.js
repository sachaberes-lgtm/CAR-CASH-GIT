/* ===== CHAPITRE 6, L'EXPERT : L'ANIMATIQUE (6/12/2026, session ch6 : « une animatique a montrer a Sacha ») =====
   dessiner(ctx, f) dessine l'image f du chapitre (0 a 2 999) en 1920 x 1080, sans etat : chaque image se calcule seule (rendu dans n'importe quel
   ordre). Les graphismes (titre, mains, touches, barres, compteurs, echelle) sont ceux du chapitre, a la palette provisoire ; les plans du jeu
   (grotte, route, voitures) sont des PLANS DE REMPLACEMENT en attendant les films du studio. Les touches et la mort de la main humaine sont les VRAIES (touches-<graine>.js). Version 2 (6/12) : le jeu d'abord (Sacha).
   evenementsSon() rend les sons de l'animatique (tic-tac des decisions, chocs, note) pour la piste temoin. */
'use strict';
(function(){
const D=window.DECOUPAGE,T=window.TOUCHES;
const W=1920,H=1080,M=96;                         /* la marge de la grille : 96 px, le pas vertical : 24 px */
const C={rose:'#ff3ea5',violet:'#8a3bff',cyan:'#9fe8ff',or:'#ffd75e',rouge:'#ff2b2b',fond:'#0a0818',blanc:'#fff6fb'};
const POLICE='PS2P';
const cl=(x,a,b)=>Math.max(a,Math.min(b,x)),t01=(f,a,b)=>cl((f-a)/(b-a),0,1);
const lisse=x=>x*x*(3-2*x),eOut=x=>1-Math.pow(1-x,3),eIn=x=>x*x*x,eInOut=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const hash=i=>{const x=Math.sin(i*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return 'rgba('+(n>>16)+','+((n>>8)&255)+','+(n&255)+','+a+')';};

/* ---------- le texte pixel ---------- */
/* Press Start 2P n'a pas de majuscules accentuees (elle rend É en é) : on ecrit la lettre nue et on pose l'accent en pixels */
const ACCENTS={'É':['E','aigu'],'È':['E','grave'],'Ê':['E','circ'],'À':['A','grave'],'Ç':['C','cedille']};
function accent(c,sorte,x,y,px){const u=px/8;
  if(sorte==='aigu'){c.fillRect(x+4*u,y-px-3*u,2*u,u);c.fillRect(x+3*u,y-px-2*u,2*u,u);}
  if(sorte==='grave'){c.fillRect(x+2*u,y-px-3*u,2*u,u);c.fillRect(x+3*u,y-px-2*u,2*u,u);}
  if(sorte==='circ'){c.fillRect(x+3*u,y-px-3*u,u,u);c.fillRect(x+2*u,y-px-2*u,u,u);c.fillRect(x+4*u,y-px-2*u,u,u);}
  if(sorte==='cedille'){c.fillRect(x+3*u,y+u,2*u,u);c.fillRect(x+4*u,y+2*u,u,u);}}
function texte(c,s,x,y,px,col,o){
  o=o||{};const n=o.n===undefined?s.length:Math.floor(o.n);const brut=s.slice(0,cl(n,0,s.length));
  const vis=brut.replace(/[ÉÈÊÀÇ]/g,ch=>ACCENTS[ch][0]);
  const a0=c.globalAlpha;c.save();c.font=px+'px '+POLICE;c.textBaseline='alphabetic';c.textAlign=o.align||'left';c.globalAlpha=a0*(o.alpha===undefined?1:o.alpha);
  const poser=()=>{if(!/[ÉÈÊÀÇ]/.test(brut))return;const w=c.measureText(vis).width,x0=o.align==='center'?x-w/2:o.align==='right'?x-w:x;
    for(let i=0;i<brut.length;i++)if(ACCENTS[brut[i]])accent(c,ACCENTS[brut[i]][1],x0+c.measureText(vis.slice(0,i)).width,y,px);};
  if(o.glow!==false){c.shadowColor=col;c.shadowBlur=o.flou||px*.7;c.fillStyle=col;c.fillText(vis,x,y);poser();}
  c.shadowBlur=0;c.fillStyle=o.coeur||col;c.fillText(vis,x,y);poser();
  if(o.curseur&&n<s.length&&(Math.floor((o.f||0)/8)%2===0)){const w=c.measureText(vis).width;const x0=o.align==='center'?x+w/2:o.align==='right'?x:x+w;c.fillRect(x0+px*.2,y-px,px*.7,px);}
  c.restore();
}
const largeur=(c,s,px)=>{c.save();c.font=px+'px '+POLICE;const w=c.measureText(s).width;c.restore();return w;};

/* ---------- la grotte (plan de remplacement) : des anneaux de roche qui viennent vers la camera ---------- */
function grotte(c,x,y,w,h,avance,o){
  o=o||{};const cx=x+w*(o.fx===undefined?.5:o.fx),cy=y+h*(o.fy===undefined?.46:o.fy),N=26,R=Math.max(w,h)*.9;
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  const g=c.createRadialGradient(cx,cy,0,cx,cy,R);g.addColorStop(0,'#2a0f3e');g.addColorStop(.35,'#120a24');g.addColorStop(1,C.fond);c.fillStyle=g;c.fillRect(x,y,w,h);
  const a0=Math.floor(avance);
  for(let n=a0+N;n>=a0;n--){
    const z=(n-avance)/N;if(z<=0.001)continue;const s=1/(z*6+.12);const rr=R*.11*s;
    c.beginPath();
    for(let j=0;j<=16;j++){const jj=j%16,an=jj/16*Math.PI*2,bruit=.78+.34*hash(n*17+jj)+(jj>5&&jj<11?.12:0);
      const px=cx+Math.cos(an)*rr*bruit*1.25,py=cy+Math.sin(an)*rr*bruit*(an>0&&an<Math.PI?.62:1);j?c.lineTo(px,py):c.moveTo(px,py);}
    const prof=1-z,lum=Math.pow(prof,1.6);
    c.fillStyle=rgba(C.fond,.55*lum);c.fill();
    c.lineWidth=Math.max(1,6*lum);c.strokeStyle=rgba(n%5===0?C.rose:C.violet,.15+.75*lum*(o.lum||1));c.stroke();
  }
  /* la route au sol : deux lignes vers le point de fuite, et ses tirets */
  c.strokeStyle=rgba(C.cyan,.5*(o.lum||1));c.lineWidth=3;
  c.beginPath();c.moveTo(cx-6,cy+10);c.lineTo(x+w*.18,y+h);c.moveTo(cx+6,cy+10);c.lineTo(x+w*.82,y+h);c.stroke();
  for(let i=0;i<14;i++){const z=((i-avance*1.6)%14+14)%14/14;const s=1/(z*6+.12);const yy=cy+10+(h*.54)*s*.11;if(yy>y+h)continue;
    c.fillStyle=rgba(C.or,.25+.6*(1-z));c.fillRect(cx-2*s*.4,yy,4*s*.4,6*s*.3);}
  /* poussiere de vitesse */
  for(let i=0;i<60;i++){const z=((hash(i)*14-avance*2.2)%14+14)%14/14,an=hash(i+99)*Math.PI*2,s=1/(z*6+.12),d=R*.05*s;
    c.fillStyle=rgba(C.blanc,.5*(1-z));c.fillRect(cx+Math.cos(an)*d,cy+Math.sin(an)*d*.7,2+2*(1-z),2+2*(1-z));}
  if(o.voile){c.fillStyle=rgba(C.fond,o.voile);c.fillRect(x,y,w,h);}
  c.restore();
}

/* ---------- une voiture vue de derriere (remplacement) ---------- */
function voiture(c,x,y,s,col,o){
  o=o||{};c.save();c.translate(x,y);c.scale(s,s);if(o.rot)c.rotate(o.rot);
  c.shadowColor=col;c.shadowBlur=30;c.fillStyle=rgba(col,.25);c.beginPath();c.ellipse(0,26,120,14,0,0,Math.PI*2);c.fill();
  c.shadowBlur=18;c.fillStyle='#14102a';c.strokeStyle=col;c.lineWidth=4;
  c.beginPath();c.moveTo(-100,20);c.lineTo(-88,-18);c.lineTo(-50,-44);c.lineTo(50,-44);c.lineTo(88,-18);c.lineTo(100,20);c.closePath();c.fill();c.stroke();
  c.fillStyle=rgba(col,.35);c.fillRect(-44,-38,88,20);
  c.shadowColor=C.rouge;c.fillStyle=C.rouge;c.fillRect(-92,-6,36,10);c.fillRect(56,-6,36,10);
  if(o.nitro){const fl=o.nitro;c.shadowColor=C.cyan;c.shadowBlur=40;c.fillStyle=rgba(C.cyan,.85);
    c.beginPath();c.moveTo(-30,20);c.lineTo(0,20+90*fl);c.lineTo(30,20);c.fill();c.fillStyle=C.blanc;c.beginPath();c.moveTo(-12,20);c.lineTo(0,20+50*fl);c.lineTo(12,20);c.fill();}
  c.restore();
}

/* ---------- le clavier du bot : les cinq touches du jeu ---------- */
const BITS={G:1,D:2,B:4,N:8};
function fleche(c,x,y,u,dir){c.beginPath();const a=u*.22;
  if(dir==='H'){c.moveTo(x,y-a);c.lineTo(x+a,y+a*.6);c.lineTo(x-a,y+a*.6);}
  if(dir==='B'){c.moveTo(x,y+a);c.lineTo(x+a,y-a*.6);c.lineTo(x-a,y-a*.6);}
  if(dir==='G'){c.moveTo(x-a,y);c.lineTo(x+a*.6,y-a);c.lineTo(x+a*.6,y+a);}
  if(dir==='D'){c.moveTo(x+a,y);c.lineTo(x-a*.6,y-a);c.lineTo(x-a*.6,y+a);}
  c.closePath();c.fill();}
function touche(c,x,y,w,h,col,on,dir,u){
  const p=Math.max(2,Math.round(u/22));const dy=on?Math.round(u*.06):0;
  c.save();
  if(on){c.shadowColor=col;c.shadowBlur=u*.5;}
  c.fillStyle=on?col:rgba(col,.08);
  /* coins en escalier (pixel) */
  c.fillRect(x+p,y+dy,w-2*p,h);c.fillRect(x,y+p+dy,w,h-2*p);
  c.shadowBlur=0;
  if(!on){c.fillStyle=rgba(col,.55);c.fillRect(x+p,y,w-2*p,p);c.fillRect(x+p,y+h-p,w-2*p,p);c.fillRect(x,y+p,p,h-2*p);c.fillRect(x+w-p,y+p,p,h-2*p);
    c.fillStyle=rgba(col,.35);c.fillRect(x+p,y+h,w-2*p,p*2);}
  c.fillStyle=on?C.fond:rgba(col,.8);
  if(dir==='N'){c.font=Math.round(u*.2)+'px '+POLICE;c.textAlign='center';c.textBaseline='middle';c.fillText('ESPACE',x+w/2,y+h/2+dy+1);}
  else fleche(c,x+w/2,y+h/2+dy,u,dir);
  c.restore();
}
/* (x, y) = le coin haut gauche ; u = la taille d'une touche ; masque : bits G D B N (H : la fleche haut, absente de la trace) */
function clavier(c,x,y,u,masque,col,alpha){
  c.save();c.globalAlpha=alpha===undefined?1:alpha;const g=u*.14;
  touche(c,x+u+g,y,u,u,col,false,'H',u);
  touche(c,x,y+u+g,u,u,col,!!(masque&BITS.G),'G',u);touche(c,x+u+g,y+u+g,u,u,col,!!(masque&BITS.B),'B',u);touche(c,x+2*(u+g),y+u+g,u,u,col,!!(masque&BITS.D),'D',u);
  touche(c,x,y+2*(u+g),3*u+2*g,u*.62,col,!!(masque&BITS.N),'N',u);
  c.restore();
  return {l:3*u+2*g,h:2*(u+g)+u*.62,centre:{G:[x+u/2,y+u+g+u/2],D:[x+2*(u+g)+u/2,y+u+g+u/2],B:[x+u+g+u/2,y+u+g+u/2],N:[x+1.5*u+g,y+2*(u+g)+u*.31],H:[x+u+g+u/2,y+u/2]}};
}

/* ---------- les deux vraies courses (touches-<graine>.js) : le temps de jeu montre a l'image f ---------- */
const course=n=>T.courses[n];
function masqueA(n,g){const s=course(n).touches;return parseInt(s[cl(Math.floor(g),0,s.length-1)],16)||0;}
function derniereDecision(n,g){const d=course(n).decisions;let lo=0,hi=d.length-1,r=-1;while(lo<=hi){const m=(lo+hi)>>1;if(d[m]<=g){r=m;lo=m+1;}else hi=m-1;}return r;}
const DIST={};for(const n of ['humaine','robot']){const v=course(n).vitesse,d=[0];for(let i=1;i<v.length;i++)d[i]=d[i-1]+v[i]/60;DIST[n]=d;}
const distA=(n,g)=>DIST[n][cl(Math.floor(g),0,DIST[n].length-1)];
/* partie 1 : temps reel pendant le titre, ralenti x 0,25, rampe, temps reel ; le temps de jeu 0 = l'entree dans la grotte, a l'image du titre */
const VIT=[],GT=[];
(function(){let g=0;for(let f=0;f<D.tempsFort;f++){let v=0;
  if(f>=D.titre[0]&&f<D.ralenti[0])v=1;else if(f>=D.ralenti[0]&&f<D.rampe[0])v=D.vRalenti;else if(f>=D.rampe[0]&&f<D.rampe[1])v=D.vRalenti+(1-D.vRalenti)*eInOut(t01(f,D.rampe[0],D.rampe[1]));else if(f>=D.rampe[1])v=1;
  VIT[f]=v;GT[f]=g;g+=v;}
  /* on decale le depart pour que la vraie mort de la main humaine tombe a D.mortVoulue (sans toucher a sa course) */
  const G0=Math.max(0,course('humaine').mortImage-GT[D.mortVoulue]);for(let f=0;f<GT.length;f++)GT[f]+=G0;GT.G0=G0;})();
const gDe=f=>GT[cl(Math.floor(f),0,GT.length-1)];
/* l'image ou la main humaine meurt (sa vraie mort) */
const F_MORT=(function(){const m=course('humaine').mortImage;for(let f=0;f<GT.length;f++)if(GT[f]>=m)return f;return GT.length;})();
const secondes=(n,g)=>Math.max(0,(g-course(n).horloge)/60);
const enS=s=>s.toFixed(1).replace('.',',')+' s';

/* une moitie : la grotte de sa course, sa voiture, ses touches dessus, son titre, son chrono */
function moitie(c,f,x,w,robot,entree,gris){
  const n=robot?'robot':'humaine',col=robot?C.or:C.cyan;
  const mort=!robot&&f>=F_MORT;const g=mort?course(n).mortImage+D.apresMort.fige:gDe(f);
  c.save();c.beginPath();c.rect(x,0,w,H);c.clip();
  const cx=x+w/2;
  grotte(c,cx-480,0,960,H,distA(n,g)/90,{voile:.15,fy:.42});
  /* la voiture : elle glisse a gauche ou a droite selon les touches tenues sur la derniere demi-seconde */
  let dx=0;for(let j=0;j<30;j++){const m=masqueA(n,g-j);dx+=((m&BITS.G)?-1:0)+((m&BITS.D)?1:0);}
  const vx=cx+dx*5,vy=860;
  if(mort){ /* le choc */
    const t=f-F_MORT;for(let i=0;i<70;i++){const a=hash(i)*Math.PI*2,r=Math.min(t,D.apresMort.fige)*40+hash(i+3)*60;c.fillStyle=[C.or,C.rose,C.cyan][i%3];c.fillRect(vx+Math.cos(a)*r,vy-60+Math.sin(a)*r*.6,5,5);}
    voiture(c,vx,vy,1.3,col,{rot:.35});
  }else{voiture(c,vx,vy,1.3,col,{nitro:(masqueA(n,g)&BITS.N)?.7+.2*Math.sin(f):0});}
  c.save();c.globalAlpha=entree;
  const u=44;clavier(c,vx-(3*u+2*u*.14)/2,vy-150-2.62*u,u,mort?0:masqueA(n,g),col,1);
  c.restore();
  if(gris>0){c.save();c.globalCompositeOperation='saturation';c.fillStyle='rgba(0,0,0,'+gris+')';c.fillRect(x,0,w,H);c.restore();c.fillStyle=rgba(C.fond,.45*gris);c.fillRect(x,0,w,H);}
  if(mort&&f-F_MORT<8){c.strokeStyle=rgba(C.rouge,1-(f-F_MORT)/8);c.lineWidth=10;c.strokeRect(x+5,5,w-10,H-10);}   /* verdict v2b : un cadre rouge, pas de blanc */
  /* titre et chrono, sur la grille de la moitie */
  c.save();c.globalAlpha=entree;const xm=x+M*.75;
  texte(c,robot?'MAIN DE ROBOT':'MAIN HUMAINE',xm,M+24,32,col,{coeur:C.blanc});
  texte(c,(robot?'20':'10')+' DÉCISIONS / s',xm,M+72,20,rgba(C.blanc,.8),{glow:false});
  const v=VIT[cl(f,0,VIT.length-1)];if(!mort&&v<.995&&f>=D.ralenti[0])texte(c,'RALENTI × '+v.toFixed(2).replace('.',','),x+w-M*.75,M+24,20,rgba(C.blanc,.7),{glow:false,align:'right'});
  const s=secondes(n,mort?course(n).mortImage:g),ac=1-t01(f,D.moyenne[0]-10,D.moyenne[0]);
  if(ac>0){texte(c,enS(s),xm,H-M*.75,48,mort?C.rouge:col,{coeur:mort?C.rouge:C.blanc,alpha:ac});
  texte(c,'DANS LA GROTTE · PALIER 30',xm,H-M*.75-72,16,rgba(C.blanc,.6),{glow:false,alpha:ac});}
  c.restore();
  c.restore();
}

/* ---------- partie 1 ---------- */
function partie1(c,f){
  c.fillStyle=C.fond;c.fillRect(0,0,W,H);
  if(f<D.transition[1]){ /* verdict v2c : plus de carton BOT sur du noir ; l'entree se fait sur le jeu lui-meme, en gros pixels qui s'affinent (64 -> 1 px) */
    const o=moitie.tampon||(moitie.tampon=document.createElement('canvas'));o.width=W;o.height=H;const g=o.getContext('2d');
    moitie(g,D.titre[0],0,W,true,0,0);
    const b=Math.max(1,Math.round(64*Math.pow(1-t01(f,0,D.transition[1]),2))),pw=Math.ceil(W/b),ph=Math.ceil(H/b);
    const p2=moitie.petit||(moitie.petit=document.createElement('canvas'));p2.width=pw;p2.height=ph;const q=p2.getContext('2d');q.imageSmoothingEnabled=true;q.drawImage(o,0,0,pw,ph);
    c.imageSmoothingEnabled=false;c.drawImage(p2,0,0,pw*b,ph*b);c.imageSmoothingEnabled=true;
    return;}
  if(f<D.partage[0]){ /* le titre pixel sur la grotte, plein ecran sur la course de droite */
    moitie(c,f,0,W,true,0,0);c.fillStyle=rgba(C.fond,.4);c.fillRect(0,0,W,H);
    const p=f-D.titre[0],sortie=t01(f,D.titre[1]-12,D.titre[1]);
    c.save();if(sortie>0)c.globalAlpha=1-sortie;
    const s=D.nomTitre[D.pilote],px=s.length>10?80:96,larg=largeur(c,'6 · '+s,px),x0=(W-larg)/2,y0=H/2+px/2-60;const n=cl(p/2.2,0,s.length+4);
    texte(c,'6',x0,y0,px,C.or,{n:n>=1?1:0,flou:60});texte(c,'·',x0+largeur(c,'6 ',px),y0,px,C.violet,{n:n>=2?1:0});
    texte(c,s,x0+largeur(c,'6 · ',px),y0,px,C.rose,{n:n-2,flou:60,coeur:C.blanc});
    const tl=eOut(t01(p,6,30));c.fillStyle=C.rose;c.shadowColor=C.rose;c.shadowBlur=30;c.fillRect(W/2-larg/2*tl,y0+40,larg*tl,6);
    c.restore();return;}
  /* l'ecran partage, puis la fermeture de la moitie gauche apres la mort */
  const pe=eOut(t01(f,D.partage[0],D.partage[0]+12));
  const A=D.apresMort,ferme=eInOut(t01(f,F_MORT+A.attente,F_MORT+A.attente+A.fermeture)),gris=t01(f,F_MORT+A.fige,F_MORT+A.fige+A.gris);
  const wG=W/2*pe*(1-ferme);
  if(wG>1)moitie(c,f,0,wG,false,pe,gris);
  moitie(c,f,wG,W-wG,true,1,0);
  if(wG>1){c.save();c.shadowColor=C.blanc;c.shadowBlur=30;c.fillStyle=C.blanc;c.globalAlpha=Math.min(1,wG/40);c.fillRect(wG-2,0,4,H);c.restore();}
  /* les moyennes, posees sur la course qui tient */
  if(f>=D.moyenne[0]){const a=eOut(t01(f,D.moyenne[0],D.moyenne[0]+16))*(1-t01(f,D.silence1[0],D.silence1[0]+8));
    c.fillStyle=rgba(C.fond,.55*a);c.fillRect(0,H-300,W,300);
    texte(c,'EN MOYENNE, DANS LA GROTTE AU PALIER 30 :',W/2,H-210,24,rgba(C.blanc,.85),{align:'center',glow:false,alpha:a});
    const y=H-130,px=48,s1=String(D.vieHumaine).replace('.',',')+' s',s2=Math.floor(D.vieRobot/60)+' min '+String(Math.round(D.vieRobot%60)).padStart(2,'0'),lf=px*2.2,wl=largeur(c,s1,px)+lf+largeur(c,s2,px),x0=W/2-wl/2;
    texte(c,s1,x0,y,px,C.cyan,{alpha:a,coeur:C.blanc});
    c.save();c.globalAlpha=a;c.fillStyle=C.blanc;const ax=x0+largeur(c,s1,px)+px*.5,ay=y-px/2;c.fillRect(ax,ay-3,lf-px*1.3,6);c.beginPath();c.moveTo(ax+lf-px*.9,ay);c.lineTo(ax+lf-px*1.4,ay-16);c.lineTo(ax+lf-px*1.4,ay+16);c.fill();c.restore();
    texte(c,s2,x0+largeur(c,s1,px)+lf,y,px,C.or,{alpha:a,coeur:C.blanc});
    if(f>=D.moyenne[0]+50)texte(c,D.heuresCalcul+' h DE CALCUL',W/2,H-60,42,C.violet,{align:'center',alpha:a*eOut(t01(f,D.moyenne[0]+50,D.moyenne[0]+66)),coeur:C.blanc});}
  /* la demi-seconde de silence : la camera plonge vers l'avant */
  if(f>=D.silence1[0]){const z=eIn(t01(f,D.silence1[0],D.silence1[1]));c.save();c.globalAlpha=.6*z;c.drawImage(c.canvas,-W*z*.2,-H*z*.2,W*(1+z*.4),H*(1+z*.4));c.restore();c.fillStyle=rgba(C.fond,.5*z);c.fillRect(0,0,W,H);}
}


/* ---------- partie 2 : la route (plan de remplacement) ---------- */
function ciel(c,hz,teinte){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,C.fond);g.addColorStop(cl(hz/H,0,1)*.98,teinte||'#3a1250');g.addColorStop(Math.min(1,cl(hz/H,0,1)+.02),'#120a24');g.addColorStop(1,C.fond);c.fillStyle=g;c.fillRect(0,0,W,H);
  for(let i=0;i<120;i++){const x=hash(i)*W,y=hash(i+300)*hz;c.fillStyle=rgba(C.blanc,.2+.5*hash(i+600));c.fillRect(x,y,2,2);}}
function route(c,hz,avance,larg,cx){
  cx=cx===undefined?W/2:cx;larg=larg||1.0;
  c.save();c.fillStyle='#0e0820';c.beginPath();c.moveTo(cx-8,hz);c.lineTo(cx+8,hz);c.lineTo(cx+W*.62*larg,H);c.lineTo(cx-W*.62*larg,H);c.fill();
  c.shadowColor=C.rose;c.shadowBlur=20;c.strokeStyle=C.rose;c.lineWidth=5;c.beginPath();c.moveTo(cx-8,hz);c.lineTo(cx-W*.62*larg,H);c.moveTo(cx+8,hz);c.lineTo(cx+W*.62*larg,H);c.stroke();
  c.shadowBlur=0;
  for(let i=0;i<24;i++){const z=((i-avance)%24+24)%24/24,s=Math.pow(1-z,3),y=hz+(H-hz)*s;c.strokeStyle=rgba(C.violet,.15+.6*s);c.lineWidth=1+3*s;
    const dx=W*.62*larg*s;c.beginPath();c.moveTo(cx-dx,y);c.lineTo(cx+dx,y);c.stroke();}
  c.restore();
}
function lignesVitesse(c,n,force,f){c.save();for(let i=0;i<n;i++){const an=hash(i+f*.013)*Math.PI*2,r0=200+hash(i+40)*600,l=force*(80+hash(i+80)*260);
  c.strokeStyle=rgba(C.blanc,.08+.25*hash(i+5));c.lineWidth=2;c.beginPath();c.moveTo(W/2+Math.cos(an)*r0,H/2+Math.sin(an)*r0);c.lineTo(W/2+Math.cos(an)*(r0+l),H/2+Math.sin(an)*(r0+l));c.stroke();}c.restore();}

/* la touche en direct au-dessus d'une voiture : la course de robot en boucle (l'expert) ou humaine (les bots) */
function touchesDessus(c,x,y,robot,g,s){
  const n=robot?'robot':'humaine',L=course(n).touches.length,m=masqueA(n,((g%L)+L)%L);
  const u=34*(s||1);clavier(c,x-(3*u+2*u*.14)/2,y-2.62*u-2*u*.14,u,m,robot?C.or:C.cyan,.95);
}
/* le chrono, les figures, les raccourcis montres a l'instant f (PROVISOIRE : en attendant le rejeu de l'expert) */
function compteurs(f){
  if(!D.fin)return null;                                 /* pas de rejeu lu : rien d'invente */
  const P=D.plans,iDern=P.findIndex(p=>p.type==='portail');
  let t;
  const p0=P[0].i0,pD=P[iDern].i0,pT=P.find(p=>p.type==='tour').i0,pC=P[P.length-1].i0,R0=D.fin.finRoute0||43.23;
  /* (6/12, ch6) le temps de LA course filmee (expert-g6000481-complet) : la route 0 (0 -> 43,23 s, la scene des depassements), puis le reste en
     accelere jusqu'au dernier saut (770 s), puis la vraie mort (774,33 s) */
  if(f<pD)t=(f-p0)/(pD-p0)*R0;
  else if(f<pT)t=R0+eIn(t01(f,pD,pT))*(770-R0);
  else if(f<pC)t=770+(f-pT)/(pC-pT)*4.0;
  else t=Math.min(D.fin.chrono,774+(f-pC)/22*(D.fin.chrono-774));
  /* les figures : les vrais instants des figures payees ; les raccourcis n'ont pas d'instant dans la trajectoire : seulement au total, a la fin */
  const fig=(D.fin.figuresT||[]).filter(x=>x<=t).length;
  return {t:t,fig:fig,rac:null};
}
const chrono=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10%10);

function partie2(c,f){
  const P=D.plans,p=P.find(q=>f>=q.i0&&f<q.i1)||P[P.length-1],q=t01(f,p.i0,p.i1),g=f*1.0;
  c.fillStyle=C.fond;c.fillRect(0,0,W,H);
  const vit=p.type==='silence'?.25:1;
  switch(p.type){
    case 'lance':case 'nitro':{const hz=430;ciel(c,hz);route(c,hz,f*.9*vit);lignesVitesse(c,p.type==='nitro'?90:40,p.type==='nitro'?1.4:.7,f);
      const x=W/2+Math.sin(f/14)*60;voiture(c,x,860,1.6,C.or,{nitro:p.type==='nitro'?.9+.2*Math.sin(f):.4});touchesDessus(c,x,700,true,g);break;}
    case 'portail':{ /* il quitte la route 0 : un anneau de lumiere vient, la meute reste derriere */
      const hz=430-q*120;ciel(c,hz,'#2a0f44');route(c,hz,f*.9);lignesVitesse(c,50,.9,f);
      const z=1-eIn(q),rr=60+900*(1-z);c.save();c.shadowColor=C.cyan;c.shadowBlur=40;c.strokeStyle=rgba(C.cyan,.4+.6*(1-z));c.lineWidth=6+20*(1-z);c.beginPath();c.ellipse(W/2,hz+40+(H*.35)*(1-z),rr,rr*.7,0,0,Math.PI*2);c.stroke();c.restore();
      for(let b=0;b<3;b++){const s2=.5-q*.35;voiture(c,W/2+(b-1)*220,900+b*10+q*120,Math.max(.1,s2),C.cyan);}
      voiture(c,W/2,720-q*120,1.2-q*.4,C.or,{nitro:.8});touchesDessus(c,W/2,600-q*120,true,g,1-q*.3);break;}
    case 'depasse':{ /* travelling lateral : la route de profil, le bot recule, l'expert passe */
      const hz=560;ciel(c,hz,'#2a0f44');c.fillStyle='#0e0820';c.fillRect(0,hz+120,W,160);
      c.save();c.shadowColor=C.rose;c.shadowBlur=20;c.fillStyle=C.rose;c.fillRect(0,hz+118,W,6);c.fillRect(0,hz+276,W,6);c.restore();
      for(let i=0;i<20;i++){const xx=((i*140-f*38)%(W+280)+W+280)%(W+280)-140;c.fillStyle=rgba(C.violet,.6);c.fillRect(xx,hz+190,70,8);}
      const bx=W*.62-eInOut(q)*W*.55,ex=W*.08+eInOut(q)*W*.62;
      voitureProfil(c,bx,hz+200,1.2,C.cyan);touchesDessus(c,bx,hz+90,false,g);
      voitureProfil(c,ex,hz+215,1.25,C.or);touchesDessus(c,ex,hz+105,true,g);
      lignesVitesse(c,20,.5,f);break;}
    case 'defile':{ /* camera fixe au bord : les voitures viennent du fond et passent */
      const hz=470;ciel(c,hz);route(c,hz,0,1,W*.35);
      const z1=1-eIn(q)*.92,z2=1-eIn(cl(q*1.25,0,1));const s1=.25+1.6*(1-z1),s2=.25+1.9*(1-z2);
      const x1=W*.35+(W*.15)*(1-z1),y1=hz+(H-hz)*(1-z1)*.7+40,x2=W*.35+(W*.4)*(1-z2),y2=hz+(H-hz)*(1-z2)*.75+40;
      voiture(c,x1,y1,s1,C.cyan);touchesDessus(c,x1,y1-120*s1,false,g,s1*.8);
      voiture(c,x2,y2,s2,C.or,{nitro:.6});touchesDessus(c,x2,y2-120*s2,true,g,s2*.8);break;}
    case 'dessous':{ /* contre-plongee : deux bots en vol au-dessus, l'expert passe dessous */
      const hz=980;ciel(c,hz,'#4a1660');lignesVitesse(c,50,.9,f);
      for(let b=0;b<2;b++){const bx=W*(.3+.4*b)-q*W*.25,by=260+b*90;voiture(c,bx,by,.9,C.cyan,{rot:Math.PI+.2*Math.sin(f/20+b)});touchesDessus(c,bx,by-90,false,g+b*37);}
      const ex=W*.15+eInOut(q)*W*.7;voiture(c,ex,820,1.5,C.or,{nitro:.8});touchesDessus(c,ex,680,true,g);break;}
    case 'figure':{ /* orbite pendant une vrille */
      const hz=600-q*120;ciel(c,hz,'#3a1250');lignesVitesse(c,40,.8,f);
      const rot=eInOut(q)*Math.PI*2;voiture(c,W/2,H/2,1.5,C.or,{rot:rot,nitro:.6});touchesDessus(c,W/2,H/2-190,true,g);
      if(q>.85)texte(c,'+1',W/2+260,H/2-120,48,C.rose,{alpha:1-t01(q,.95,1)});break;}
    case 'raccourci':{ /* drone qui plonge : deux bouts de route, l'expert coupe par le vide */
      c.fillStyle='#090614';c.fillRect(0,0,W,H);const z=1+q*.5;c.save();c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2,-H/2);
      c.strokeStyle=C.rose;c.shadowColor=C.rose;c.shadowBlur=20;c.lineWidth=60;c.beginPath();c.moveTo(200,1100);c.bezierCurveTo(200,300,1700,900,1700,-20);c.stroke();
      c.strokeStyle='#0e0820';c.lineWidth=48;c.stroke();
      c.setLineDash([12,18]);c.strokeStyle=rgba(C.or,.8);c.lineWidth=4;c.beginPath();c.moveTo(380,900);c.lineTo(1520,180);c.stroke();c.setLineDash([]);
      const ex=380+(1520-380)*q,ey=900+(180-900)*q;voiture(c,ex,ey,.6,C.or,{rot:-.9});c.restore();
      touchesDessus(c,W/2+(ex-W/2)*z,H/2+(ey-H/2)*z-90,true,g);
      if(q>.8)texte(c,'+1',W/2+(ex-W/2)*z+120,H/2+(ey-H/2)*z,48,C.cyan,{alpha:1-t01(q,.95,1)});break;}
    case 'seul':{ /* poursuite haute tres large, le temps defile */
      const hz=300;ciel(c,hz,['#3a1250','#12304a','#4a2a10','#2a0f44'][Math.floor(q*4)%4]);route(c,hz,f*1.4,.7);lignesVitesse(c,60,1.2,f);
      voiture(c,W/2,760,.9,C.or,{nitro:.8});touchesDessus(c,W/2,660,true,g,.8);
      for(let b=0;b<4;b++){const a=t01(q,b*.25,b*.25+.06)*(1-t01(q,b*.25+.2,b*.25+.25));if(a>0){c.fillStyle=rgba(C.rose,a*.10);c.fillRect(0,0,W,H);}}break;}
    case 'tour':case 'silence':{const hz=480;ciel(c,hz,'#3a1250');const av=p.type==='silence'?(P.find(x=>x.type==='tour').i1-P.find(x=>x.type==='tour').i0)+(f-p.i0)*.25:f-p.i0;
      route(c,hz,(p.type==='silence'?p.i0+(f-p.i0)*.25:f)*.9);
      const ts=.4+av/60*1.1;c.save();c.shadowColor=C.violet;c.shadowBlur=30;c.fillStyle='#1c1238';c.strokeStyle=C.violet;c.lineWidth=4;
      const tw=180*ts,th=900*ts;c.fillRect(W/2+60*ts-tw/2,hz+60*ts-th,tw,th);c.strokeRect(W/2+60*ts-tw/2,hz+60*ts-th,tw,th);
      for(let i=0;i<12;i++){c.fillStyle=rgba(C.rose,.6);c.fillRect(W/2+60*ts-tw/2+10*ts,hz+60*ts-th+i*70*ts+20*ts,tw-20*ts,10*ts);}c.restore();
      voiture(c,W/2-40,860,1.5,C.or,{nitro:p.type==='silence'?.3:.8});touchesDessus(c,W/2-40,700,true,p.type==='silence'?p.i0+(f-p.i0)*.25:g);
      if(p.type==='silence'){c.fillStyle=rgba(C.fond,.25*q);c.fillRect(0,0,W,H);}break;}
    case 'crash':{crash(c,f,p);break;}
  }
  /* les compteurs, en bas a gauche (sauf pendant le crash, ou ils passent au centre) */
  const k=compteurs(f);
  if(p.type!=='crash'){const a=eOut(t01(f,P[0].i0,P[0].i0+18));c.save();c.translate(-(1-a)*500,0);
    texte(c,k?chrono(k.t):'--:--.-',M,H-M-64,56,C.blanc,{glow:true});   /* tirets : les vrais chiffres viendront du rejeu filme */
    texte(c,(k?String(k.fig).padStart(2,'0'):'--')+' FIGURES',M,H-M,42,C.rose);if(!k||k.rac!==null)texte(c,(k?String(k.rac).padStart(2,'0'):'--')+' RACCOURCIS',M+460,H-M,42,C.cyan);c.restore();}
}
function voitureProfil(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);c.shadowColor=col;c.shadowBlur=20;c.fillStyle='#14102a';c.strokeStyle=col;c.lineWidth=4;
  c.beginPath();c.moveTo(-130,20);c.lineTo(-120,-10);c.lineTo(-40,-20);c.lineTo(0,-44);c.lineTo(70,-44);c.lineTo(110,-14);c.lineTo(130,0);c.lineTo(130,20);c.closePath();c.fill();c.stroke();
  c.fillStyle=col;c.beginPath();c.arc(-80,22,16,0,Math.PI*2);c.arc(80,22,16,0,Math.PI*2);c.fill();
  c.shadowColor=C.cyan;c.shadowBlur=30;c.fillStyle=rgba(C.cyan,.8);c.beginPath();c.moveTo(-130,-4);c.lineTo(-230,6);c.lineTo(-130,14);c.fill();c.restore();}
function crash(c,f,p){
  const choc=p.i0+22,gel=choc+60,fin=p.i1;
  const lent=f<choc?(f-p.i0)*.25:(choc-p.i0)*.25+(Math.min(f,gel)-choc)*.1;
  const orbite=eInOut(t01(f,gel,fin-30))*Math.PI/2;
  const hz=480;ciel(c,hz,'#3a1250');
  c.save();c.globalAlpha=Math.cos(orbite)*.8+.2;route(c,hz,2240*.9+lent*.9);c.restore();
  /* la tour, qui tourne avec la camera (largeur apparente) */
  const ts=1.9,tw=180*ts*(Math.cos(orbite)+.35*Math.sin(orbite)),th=900*ts,tx=W/2+Math.sin(orbite)*-260;
  c.save();c.shadowColor=C.violet;c.shadowBlur=40;c.fillStyle='#1c1238';c.strokeStyle=C.violet;c.lineWidth=5;c.fillRect(tx-tw/2,hz+120-th,tw,th);c.strokeRect(tx-tw/2,hz+120-th,tw,th);c.restore();
  if(f<choc){const s=1.5-(f-p.i0)/22*.5;voiture(c,W/2-40+(f-p.i0)*2,860-(f-p.i0)*12,s,C.or,{nitro:.5});touchesDessus(c,W/2-40+(f-p.i0)*2,700-(f-p.i0)*12,true,2230+(f-p.i0)*.25,s/1.5);}
  else{ /* les debris, figes puis vus en tournant */
    const tt=Math.min(f,gel)-choc,e=1-Math.pow(1-Math.min(1,tt/60),2);
    for(let i=0;i<160;i++){const a=hash(i)*Math.PI*2,b=(hash(i+500)-.3)*Math.PI,r=e*(60+hash(i+900)*520);
      const x3=Math.cos(a)*Math.cos(b)*r,y3=Math.sin(b)*r,z3=Math.sin(a)*Math.cos(b)*r;const xr=x3*Math.cos(orbite)-z3*Math.sin(orbite);
      const col=[C.or,C.rose,C.cyan,C.blanc][i%4];c.save();c.shadowColor=col;c.shadowBlur=14;c.fillStyle=col;const sz=3+hash(i+77)*9;c.fillRect(W/2-40+xr-sz/2,560-y3-sz/2,sz,sz);c.restore();}
    const oc=t01(f,choc,choc+18);if(oc<1){c.save();c.strokeStyle=rgba(C.or,1-oc);c.lineWidth=12*(1-oc)+2;c.shadowColor=C.or;c.shadowBlur=30;c.beginPath();c.ellipse(W/2-40,560,60+oc*900,30+oc*420,0,0,Math.PI*2);c.stroke();c.restore();}   /* l'onde du choc (verdict v2b : pas de flash blanc) */
    if(D.fin){const m=Math.floor(D.fin.chrono/60),sec=Math.floor(D.fin.chrono%60);
      /* (6/12, chef) les chiffres de 6000481 seulement avec « CETTE COURSE » ; chaque ligne >= 42 px (charte), le chiffre cle 96 px (>= 56) et >= 2 s (gel+20 -> 2520 : 3,2 s ; seconde chance : 2 s) */
      if(f>=gel+20){const a=eOut(t01(f,gel+20,gel+40));texte(c,'CETTE COURSE',W/2,H/2+150,42,C.cyan,{align:'center',alpha:a,coeur:C.blanc});
        texte(c,m+' MIN '+String(sec).padStart(2,'0'),W/2,H/2+260,96,C.or,{align:'center',alpha:a,coeur:C.blanc});}
      if(f>=gel+40){const a=eOut(t01(f,gel+40,gel+60));texte(c,D.fin.figures+' FIGURES · '+D.fin.raccourcis+' RACCOURCIS',W/2,H/2+340,42,C.rose,{align:'center',alpha:a,coeur:C.blanc});}
      if(D.fin.secondeChance&&D.fin.secondeChance.length&&f>=gel+92){const a=eOut(t01(f,gel+92,gel+108));const n=D.fin.secondeChance.length;
        texte(c,n+' SECONDE'+(n>1?'S':'')+' CHANCE'+(n>1?'S':'')+' PRISE'+(n>1?'S':''),W/2,H/2+412,42,C.blanc,{align:'center',alpha:a});}}
    else if(!PROPRE&&f>=gel+20){c.save();c.setLineDash([12,10]);c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2;c.strokeRect(W/2-420,H/2+170,840,220);c.font='20px Menlo, monospace';c.fillStyle='rgba(255,255,255,.55)';c.textAlign='center';
      c.fillText('chrono · figures · raccourcis : lus dans le rejeu filmé',W/2,H/2+270);c.fillText('(affichés seulement s\'ils sont vrais pour ce film)',W/2,H/2+302);c.restore();}
  }
}

/* ---------- partie 3 : l'echelle (remplacement de celle de ch3), en surimpression sur un plan du jeu ---------- */
/* le plan du jeu dessous : un drone qui s'eleve au-dessus de la route 0, la meute a main humaine qui roule (remplacement) */
function meuteDuCiel(c,f){
  const t=f-D.echelleVient[0],hz=120+t*.12;ciel(c,hz,'#2a0f44');route(c,hz,f*.5,.55-t*.0004);
  for(let b=0;b<8;b++){const z=.12+.1*b+.02*Math.sin(f/40+b),s=Math.pow(1-z,2),y=hz+(H-hz)*s,x=W/2+(hash(b+11)-.5)*W*.55*s;voiture(c,x,y,.25+.8*s,C.cyan);}
  c.fillStyle=rgba(C.fond,.3);c.fillRect(0,0,W,H);      /* verdict v2b : la meute reste visible et belle sous l'echelle */
}
/* l'echelle de ch3 (chapitres/3-le-defi/echelle/echelle.js), en images du chapitre : apparait eteinte, 1 a 6 s'allument, l'expert, le balayage */
const ECH=window.Echelle,PART=ECH?{
  balayage:{debut:D.balayage[0],fin:D.balayage[1],de:7,a:29},
  evenements:[{image:D.barreaux[0]-50,barreaux:'tous',etat:'eteint',duree:30},{image:D.barreaux[0]-50,expert:'eteint',duree:30}]
    .concat(ECH.suite(1,6,D.barreaux[0],20,'allume',12)).concat([{image:D.expertAllume[0],expert:'allume',duree:14}]),
  numeros:[1,6,30]}:null;
function partie3(c,f){
  meuteDuCiel(c,f);
  if(ECH){c.save();c.globalAlpha=.6*eOut(t01(f,D.barreaux[0]-50,D.barreaux[0]-20));ECH.dessiner(c,f,PART);c.restore();c.setTransform(1,0,0,1,0,0);}
  /* verdict v2c : 48 px (au moins 40), une phrase par ligne, chaque ligne seule a l'ecran 3 s avant la suivante (composant de la charte a venir) */
  if(f>=D.texteNiveaux)texte(c,'MAIN HUMAINE : NIVEAUX 1 À 6',M,M+130,48,C.cyan,{n:(f-D.texteNiveaux)/2,coeur:C.blanc});
  if(f>=D.texteRien){texte(c,'ENTRE LES DEUX :',M,M+230,48,C.blanc,{n:(f-D.texteRien)/2,glow:false});
    texte(c,'RIEN',M+largeur(c,'ENTRE LES DEUX : ',48),M+230,48,C.rose,{n:(f-D.texteRien)/2-17,coeur:C.blanc});}
}

/* ---------- l'image f ---------- */
const PROPRE=/[?&]propre=1/.test(location.search);
function dessiner(c,f){
  c.save();
  if(f<D.tempsFort)partie1(c,f);else if(f<D.finPartie2)partie2(c,f);else partie3(c,f);
  c.restore();
  c.save();const v=c.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*1.05);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=v;c.fillRect(0,0,W,H);c.restore();
  if(!PROPRE){
    const s=(D.debutGlobal+f)/60,mm=Math.floor(s/60),ss=(s%60).toFixed(2).padStart(5,'0');
    c.save();c.font='18px Menlo, monospace';c.fillStyle='rgba(255,255,255,.6)';c.textAlign='right';
    c.fillText('ANIMATIQUE CH6 · image '+String(f).padStart(4,'0')+' · '+mm+':'+ss,W-24,32);c.textAlign='left';
    let l='';
    if(f<D.tempsFort)l='JEU FILMÉ À VENIR · grotte palier 30 · touches et mort RÉELLES (graines '+T.courses.humaine.graine+' / '+T.courses.robot.graine+')';
    else if(f<D.finPartie2){const p=D.plans.find(q=>f>=q.i0&&f<q.i1)||D.plans[D.plans.length-1];l='JEU FILMÉ À VENIR · '+p.nom+' · '+p.cam+' · images '+p.i0+'–'+(p.i1-1)+' · '+(D.fin?'chiffres : '+D.fin.source:'chiffres : à lire dans le rejeu du secours')+' · pilote '+D.pilote;}
    else l='JEU FILMÉ À VENIR : drone au-dessus de la meute · échelle de ch3 à venir, en surimpression';
    c.fillText(l,24,H-14);c.restore();}
}

/* ---------- les sons de la piste temoin : [image (decimale), sorte, voie -1..1] ---------- */
function evenementsSon(){
  const E=[];
  for(const [n,voie] of [['humaine',-.7],['robot',.7]]){const d=course(n).decisions;
    for(const g of d)for(let f=D.partage[0];f<D.moyenne[0];f++){if(n==='humaine'&&f>=F_MORT)break;
      if(GT[f]<=g&&GT[f+1]>g&&VIT[f]>0){E.push([f+(g-GT[f])/VIT[f],n==='robot'?'tic2':'tic1',voie]);break;}}}
  E.push([D.titre[0],'titre',0]);E.push([F_MORT,'choc',-.6]);
  const cr=D.plans[D.plans.length-1];E.push([cr.i0+22,'choc',0]);
  E.push([D.echelleVient[0],'grave',0]);
  for(let n=1;n<=6;n++)E.push([D.barreaux[0]+(n-1)*20,'note'+n,0]);E.push([D.expertAllume[0],'or',0]);
  return E.sort((a,b)=>a[0]-b[0]);
}
const cr0=D.plans[D.plans.length-1].i0;
window.ANIMATIQUE={W:W,H:H,dessiner:dessiner,evenementsSon:evenementsSon,F_MORT:F_MORT,
  sonParams:{nappe:[F_MORT+20,D.silence1[0]],battement:[D.tempsFort,cr0-30],temps:D.temps}};
})();
