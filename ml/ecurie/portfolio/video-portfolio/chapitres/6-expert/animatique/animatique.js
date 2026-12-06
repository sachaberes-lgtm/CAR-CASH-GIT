/* ===== CHAPITRE 6, L'EXPERT : L'ANIMATIQUE (6/12/2026, session ch6 : « une animatique a montrer a Sacha ») =====
   dessiner(ctx, f) dessine l'image f du chapitre (0 a 2 999) en 1920 x 1080, sans etat : chaque image se calcule seule (rendu dans n'importe quel
   ordre). Les graphismes (titre, mains, touches, barres, compteurs, echelle) sont ceux du chapitre, a la palette provisoire ; les plans du jeu
   (grotte, route, voitures) sont des PLANS DE REMPLACEMENT en attendant les films du studio. Les touches sont les VRAIES (touches-11300301.js).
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
  c.save();c.font=px+'px '+POLICE;c.textBaseline='alphabetic';c.textAlign=o.align||'left';c.globalAlpha=o.alpha===undefined?1:o.alpha;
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

/* ---------- les mains en pixel ---------- */
/* le gant, doigt tendu vers le bas : v = la manchette, o = le gant, k = le pli des doigts replies, p = le pouce */
const MAIN=[
"..###########..",
"..#vvvvvvvvv#..",
"..#vvvvvvvvv#..",
"..###########..",
"..#ooooooooo#..",
".#ooooooooooo#.",
"#pp#ooooooooo#.",
"#ppp#okookooko#",
"#ppp#okookooko#",
".#pp#ooooooooo#",
"..##ooooooooo#.",
"...#ooo######..",
"...#ooo#.......",
"...#ooo#.......",
"...#ooo#.......",
"...#ooo#.......",
"...#ooo#.......",
"....###........"];
function main(c,x,y,px,robot,appui){
  /* (x, y) = le bout du doigt */
  const W0=MAIN[0].length,H0=MAIN.length,ox=x-5*px,oy=y-H0*px+appui*px*1.4;
  const P=robot?{'#':C.or,v:'#8a6a1c',o:'#3a3150',k:'#1c1830',p:'#4a4060'}:{'#':C.cyan,v:'#2f6f86',o:'#e8f8ff',k:'#9cc8d8',p:'#d2eef8'};
  c.save();
  for(let r=0;r<H0;r++)for(let q=0;q<W0;q++){const ch=MAIN[r][q];if(ch==='.')continue;
    let col=P[ch];
    if(robot&&ch==='o'&&r>=12&&r%2===1)col='#6a5420';            /* les phalanges du robot */
    if(robot&&ch==='o'&&(r===5||r===9)&&(q===4||q===11))col=C.or;  /* les rivets */
    c.fillStyle=col;c.fillRect(ox+q*px,oy+r*px,px,px);}
  /* l'eclat au bout du doigt quand il frappe */
  if(appui>.05){c.globalAlpha=appui;c.shadowColor=robot?C.or:C.cyan;c.shadowBlur=40;c.fillStyle=C.blanc;c.fillRect(ox+3*px,oy+(H0-1)*px,4*px,px);}
  c.restore();
}

/* ---------- le temps des deux courses dans la partie 1 : ralenti x 0,1, rampe, temps reel, arret ---------- */
const VIT=[],GT=[];
(function(){let g=0;for(let f=0;f<=D.reel[1];f++){let v=0;
  if(f>=D.partage[0]&&f<D.rampe[0])v=.1;else if(f>=D.rampe[0]&&f<D.rampe[1])v=.1+.9*eInOut(t01(f,D.rampe[0],D.rampe[1]));else if(f>=D.rampe[1]&&f<D.arretMains)v=1;
  VIT[f]=v;GT[f]=g;g+=v;}})();
const gDe=f=>GT[cl(Math.floor(f),0,GT.length-1)];
const course=n=>T.courses[n];
function masqueA(n,g){const s=course(n).touches;return parseInt(s[cl(Math.floor(g),0,s.length-1)],16)||0;}
function derniereDecision(n,g){const d=course(n).decisions;let lo=0,hi=d.length-1,r=-1;while(lo<=hi){const m=(lo+hi)>>1;if(d[m]<=g){r=m;lo=m+1;}else hi=m-1;}return r;}

/* un panneau de la partie 1 : la grotte de sa course, le titre, la main, le clavier, la bande des decisions */
function panneau(c,f,x,w,nom,robot,entree){
  const col=robot?C.or:C.cyan,n=robot?'robot':'humaine',g=gDe(f),v=VIT[cl(f,0,VIT.length-1)]||0;
  grotte(c,x,0,w,H,course(n).image0/3+g*.9*(robot?1.06:1),{voile:.55,fx:.5,fy:.4,lum:.8});
  c.save();c.globalAlpha=entree;
  const xm=x+M;
  texte(c,robot?'MAIN DE ROBOT':'MAIN HUMAINE',xm,M+48,40,col);
  /* l'etiquette de vitesse du temps, sous le titre */
  const tag=v>=.995?'TEMPS REEL':'RALENTI × '+(v<.105?'0,1':v.toFixed(2).replace('.',','));
  texte(c,tag,xm,M+96,20,rgba(C.blanc,.75),{glow:false});
  /* le compteur de decisions */
  const i=derniereDecision(n,g);
  texte(c,'DÉCISIONS',xm,M+144,20,rgba(col,.8),{glow:false});texte(c,String(Math.max(0,i+1)).padStart(4,'0'),xm+largeur(c,'DÉCISIONS ',20),M+144,20,col);
  /* le clavier, centre en bas du panneau */
  const u=104;
  const lk=3*u+2*u*.14,kx=x+(w-lk)/2,ky=600;
  const masque=masqueA(n,g),Kz=clavier(c,kx,ky,u,masque,col,1);
  /* la main : elle va vers la touche changee en dernier, et frappe a chaque decision */
  const dt=i>=0?(g-course(n).decisions[i]):99;const ecran=v>0?dt/v:99;const appui=i>=0?Math.max(0,1-ecran/7):0;
  let cible='B';const ordre=['N','G','D','B'];for(const k of ordre)if(masque&BITS[k]){cible=k;break;}
  /* position lissee : moyenne des touches tenues sur les 12 dernieres images d'ecran (sans etat : on la recalcule) */
  let sx=0,sy=0,nn=0;for(let j=0;j<12;j++){const gg=gDe(f-j),m=masqueA(n,gg);let ci='B';for(const k of ordre)if(m&BITS[k]){ci=k;break;}const p=Kz.centre[ci];sx+=p[0]*(12-j);sy+=p[1]*(12-j);nn+=12-j;}
  main(c,sx/nn,sy/nn-u*.42,9,robot,appui);
  /* la bande des decisions : une seconde de jeu, un trait par decision ; la ligne « maintenant » a droite */
  const bx=x+(w-720)/2,by=980,bw=720;
  c.fillStyle=rgba(col,.12);c.fillRect(bx,by-30,bw,36);
  const d=course(n).decisions;
  for(let j=Math.max(0,i-30);j<=i;j++){const age=g-d[j];if(age>60||age<0)continue;const xx=bx+bw*(1-age/60);
    const vif=v>0?Math.max(0,1-(age/v)/10):0;c.save();c.shadowColor=col;c.shadowBlur=vif*20;c.fillStyle=vif>0?C.blanc:col;c.globalAlpha=.45+.55*Math.max(vif,1-age/60);c.fillRect(Math.round(xx)-3,by-30,6,36);c.restore();}
  c.fillStyle=col;c.fillRect(bx+bw-2,by-40,4,56);
  texte(c,'1 SECONDE',bx,by+40,16,rgba(col,.7),{glow:false});texte(c,'MAINTENANT',bx+bw,by+40,16,rgba(col,.7),{glow:false,align:'right'});
  c.restore();
}

/* ---------- les parties ---------- */
function partie1(c,f){
  c.fillStyle=C.fond;c.fillRect(0,0,W,H);
  if(f<D.transition[1]){ /* la derniere image du chapitre 5 (remplacement : le tampon BOT) qui se defait en gros pixels */
    const p=t01(f,0,D.transition[1]);c.fillStyle='#17122a';c.fillRect(0,0,W,H);
    c.save();c.translate(W/2,H/2);c.rotate(-.12);c.strokeStyle=C.rouge;c.lineWidth=16;c.strokeRect(-300,-130,600,260);c.restore();
    texte(c,'BOT',W/2,H/2+48,128,C.rouge,{align:'center'});
    texte(c,'(DERNIÈRE IMAGE DU CHAPITRE 5)',W/2,H-M,16,rgba(C.blanc,.4),{align:'center',glow:false});
    const b=Math.round(8+56*p);for(let yy=0;yy<H;yy+=b)for(let xx=0;xx<W;xx+=b)if(hash(xx*.37+yy*1.91+b)<eIn(p)*1.15){c.fillStyle=C.fond;c.fillRect(xx,yy,b,b);}
    return;}
  if(f<D.titre[1]){ /* le titre pixel du chapitre */
    const p=f-D.titre[0],sortie=t01(f,D.titre[1]-12,D.titre[1]);
    c.save();
    const s='L\'EXPERT',px=96,larg=largeur(c,'6 · '+s,px),x0=(W-larg)/2,y0=H/2+px/2;
    const n=cl(p/2.2,0,s.length+4);
    if(sortie>0){c.translate(0,0);c.globalAlpha=1-sortie;}
    texte(c,'6',x0,y0,px,C.or,{n:n>=1?1:0,flou:60});
    texte(c,'·',x0+largeur(c,'6 ',px),y0,px,C.violet,{n:n>=2?1:0});
    texte(c,s,x0+largeur(c,'6 · ',px),y0,px,C.rose,{n:n-2,flou:60,coeur:C.blanc});
    /* trait de lumiere sous le titre */
    const tl=eOut(t01(p,6,30));c.fillStyle=C.rose;c.shadowColor=C.rose;c.shadowBlur=30;c.fillRect(W/2-larg/2*tl,y0+40,larg*tl,6);
    /* sortie en tranches : chaque bande glisse */
    if(sortie>0){for(let b=0;b<12;b++){const dx=(hash(b+7)-.5)*400*sortie;c.drawImage(c.canvas,0,b*90,W,90,dx,b*90,W,90);}}
    c.restore();return;}
  /* l'ecran partage */
  const pe=eOut(t01(f,D.partage[0],D.partage[0]+24));
  const fin=f>=D.reel[1]-20?eIn(t01(f,D.reel[1]-20,D.reel[1])):0;
  const w=W/2;
  c.save();c.beginPath();c.rect(w-w*pe,0,w*pe,H);c.clip();panneau(c,f,0,w,'',false,pe*(1-fin));c.restore();
  c.save();c.beginPath();c.rect(w,0,w*pe,H);c.clip();panneau(c,f,w,w,'',true,pe*(1-fin));c.restore();
  /* le trait de lumiere au milieu */
  c.save();c.shadowColor=C.blanc;c.shadowBlur=30;c.fillStyle=C.blanc;c.globalAlpha=pe*(1-fin);c.fillRect(w-2,0,4,H*pe);c.restore();
  /* les chiffres : 10 / s et 20 / s */
  if(f>=D.reel[0]){const a=eOut(t01(f,D.reel[0],D.reel[0]+16))*(1-fin);
    texte(c,'10 / s',w/2,520,96,C.cyan,{align:'center',alpha:a,coeur:C.blanc});
    texte(c,'20 / s',w+w/2,520,96,C.or,{align:'center',alpha:a,coeur:C.blanc});}
  if(fin>0){c.fillStyle=rgba(C.fond,fin*.6);c.fillRect(0,0,W,H);}
}

const duree=s=>s<60?Math.floor(s)+' s':Math.floor(s/60)+' min '+String(Math.floor(s%60)).padStart(2,'0');
function barre(c,x,y,w,h,part,col,mort,eclat){
  const seg=24,gap=4,nSeg=Math.floor(w/(seg+gap));
  for(let i=0;i<nSeg;i++){const plein=(i+1)/nSeg<=part+1e-9,demi=!plein&&i/nSeg<part;
    c.save();if(plein||demi){c.shadowColor=mort?C.rouge:col;c.shadowBlur=12+eclat*40;c.fillStyle=mort?C.rouge:col;c.globalAlpha=demi?.5:1;}else{c.fillStyle=rgba(col,.1);}
    c.fillRect(x+i*(seg+gap),y,seg,h);c.restore();}
}
function partie2(c,f){
  const avance=f*.25;
  const asp=t01(f,D.aspiration[0],D.aspiration[1]);
  grotte(c,0,0,W,H,avance+eIn(asp)*6,{voile:.35});
  c.save();
  if(asp>0){c.translate(W/2,H*.46);c.scale(1+eIn(asp)*.6,1+eIn(asp)*.6);c.translate(-W/2,-H*.46);c.globalAlpha=1-eIn(asp);}
  const ent=eOut(t01(f,D.grotteTexte[0],D.grotteTexte[0]+20));
  texte(c,'DANS LA GROTTE AU PALIER 30',M,M+72,48,C.rose,{n:(f-D.grotteTexte[0])/2,curseur:true,f:f,alpha:ent,coeur:C.blanc});
  /* les deux barres : pleine longueur = 2 min 30 */
  const plein=150,x=M,w=W-2*M-360,bh=64;
  const tj=Math.max(0,(f-D.barres[0])/60*D.echelleJeu);
  const apparait=eOut(t01(f,D.barres[0]-30,D.barres[0]));
  c.globalAlpha*=apparait;
  const th=Math.min(tj,D.vieHumaine),tr=Math.min(tj,D.vieRobot);
  const fH=D.barres[0]+D.vieHumaine/D.echelleJeu*60,fR=D.barres[0]+D.vieRobot/D.echelleJeu*60;
  const mortH=f>=fH,eH=mortH?Math.max(0,1-(f-fH)/18):0,eR=f>=fR?Math.max(0,1-(f-fR)/24):0;
  const secH=mortH&&f-fH<8?(hash(f)-.5)*14:0;
  texte(c,'MAIN HUMAINE · LE MEILLEUR',x,420,24,C.cyan,{glow:false});
  c.save();c.translate(secH,0);barre(c,x,444,w,bh,th/plein,C.cyan,mortH,eH);c.restore();
  texte(c,duree(th),x+w+40,444+bh-10,48,mortH?C.rouge:C.cyan,{coeur:C.blanc});
  texte(c,'MAIN DE ROBOT · L\'EXPERT',x,624,24,C.or,{glow:false});
  barre(c,x,648,w,bh,tr/plein,C.or,false,eR+(f>=D.tenue[0]?.25*(.5+.5*Math.sin(f/9)):0));
  texte(c,duree(tr),x+w+40,648+bh-10,48,C.or,{coeur:C.blanc});
  /* les graduations en minutes */
  for(let m=0;m<=2;m++){const xx=x+w*(m*60/plein);c.fillStyle=rgba(C.blanc,.35);c.fillRect(xx,744,2,14);texte(c,m+' MIN',xx,790,16,rgba(C.blanc,.45),{glow:false,align:m?'center':'left'});}
  if(f>=D.calcul[0])texte(c,'291 h DE CALCUL',x,920,40,C.violet,{n:(f-D.calcul[0])/2.5,curseur:true,f:f,coeur:C.blanc});
  c.restore();
}

/* ---------- partie 3 : la route (plan de remplacement) ---------- */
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
  const P=D.plans,iDern=P.findIndex(p=>p.type==='seul');
  let t;
  const p0=P[0].i0,pD=P[iDern].i0,pT=P[iDern].i1,pC=P[P.length-1].i0;
  if(f<pD)t=62+(f-p0)/(pD-p0)*46;                         /* la route 0 : de 62 a 108 s */
  else if(f<pT)t=108+eIn(t01(f,pD,pT))*(690-108);           /* le reste de la course, en accelere */
  else if(f<pC)t=690+(f-pT)/(pC-pT)*9.3;
  else t=Math.min(D.chronoFin,699.3+(f-pC)/22*.3);
  let fig=0,rac=0;
  for(const p of P){if(f<p.i0)break;if(p.type==='figure')fig++;if(p.type==='raccourci')rac++;}
  if(f>=pD){const a=f>=pT?1:eIn(t01(f,pD,pT));fig=fig+Math.round((D.figuresFin-fig)*a);rac=rac+Math.round((D.raccourcisFin-rac)*a);}
  return {t:t,fig:fig,rac:rac};
}
const chrono=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t%60)).padStart(2,'0')+'.'+Math.floor(t*10%10);

function partie3(c,f){
  const P=D.plans,p=P.find(q=>f>=q.i0&&f<q.i1)||P[P.length-1],q=t01(f,p.i0,p.i1),g=f*1.0;
  c.fillStyle=C.fond;c.fillRect(0,0,W,H);
  const vit=p.type==='silence'?.25:1;
  switch(p.type){
    case 'lance':case 'nitro':{const hz=430;ciel(c,hz);route(c,hz,f*.9*vit);lignesVitesse(c,p.type==='nitro'?90:40,p.type==='nitro'?1.4:.7,f);
      const x=W/2+Math.sin(f/14)*60;voiture(c,x,860,1.6,C.or,{nitro:p.type==='nitro'?.9+.2*Math.sin(f):.4});touchesDessus(c,x,700,true,g);break;}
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
      for(let b=0;b<4;b++){const a=t01(q,b*.25,b*.25+.06)*(1-t01(q,b*.25+.2,b*.25+.25));if(a>0){c.fillStyle=rgba(C.blanc,a*.35);c.fillRect(0,0,W,H);}}break;}
    case 'tour':case 'silence':{const hz=480;ciel(c,hz,'#3a1250');const av=p.type==='silence'?(P.find(x=>x.type==='tour').i1-P.find(x=>x.type==='tour').i0)+(f-p.i0)*.25:f-p.i0;
      route(c,hz,(p.type==='silence'?2226+(f-2226)*.25:f)*.9);
      const ts=.4+av/60*1.1;c.save();c.shadowColor=C.violet;c.shadowBlur=30;c.fillStyle='#1c1238';c.strokeStyle=C.violet;c.lineWidth=4;
      const tw=180*ts,th=900*ts;c.fillRect(W/2+60*ts-tw/2,hz+60*ts-th,tw,th);c.strokeRect(W/2+60*ts-tw/2,hz+60*ts-th,tw,th);
      for(let i=0;i<12;i++){c.fillStyle=rgba(C.rose,.6);c.fillRect(W/2+60*ts-tw/2+10*ts,hz+60*ts-th+i*70*ts+20*ts,tw-20*ts,10*ts);}c.restore();
      voiture(c,W/2-40,860,1.5,C.or,{nitro:p.type==='silence'?.3:.8});touchesDessus(c,W/2-40,700,true,p.type==='silence'?2226+(f-2226)*.25:g);
      if(p.type==='silence'){c.fillStyle=rgba(C.fond,.25*q);c.fillRect(0,0,W,H);}break;}
    case 'crash':{crash(c,f,p);break;}
  }
  /* les compteurs, en bas a gauche (sauf pendant le crash, ou ils passent au centre) */
  const k=compteurs(f);
  if(p.type!=='crash'){const a=eOut(t01(f,P[0].i0,P[0].i0+18));c.save();c.translate(-(1-a)*500,0);
    texte(c,chrono(k.t),M,H-M-56,40,C.blanc,{glow:true});
    texte(c,String(k.fig).padStart(2,'0')+' FIGURES',M,H-M,24,C.rose);texte(c,String(k.rac).padStart(2,'0')+' RACCOURCIS',M+360,H-M,24,C.cyan);c.restore();}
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
    const fl=Math.max(0,1-(f-choc)/10);if(fl>0){c.fillStyle=rgba(C.blanc,fl);c.fillRect(0,0,W,H);}
    if(f>=gel+20){const a=eOut(t01(f,gel+20,gel+40));texte(c,'11 min 40',W/2,H/2+260,96,C.or,{align:'center',alpha:a,coeur:C.blanc});}
    if(f>=gel+60){const a=eOut(t01(f,gel+60,gel+80));texte(c,'33 FIGURES · 18 RACCOURCIS',W/2,H/2+360,32,C.rose,{align:'center',alpha:a,coeur:C.blanc});}
  }
  if(f>=D.blanc[0]){c.fillStyle=rgba(C.blanc,t01(f,D.blanc[0]-1,D.blanc[1]-1));c.fillRect(0,0,W,H);}
}

/* ---------- partie 4 : l'echelle (remplacement de celle de ch3) ---------- */
function partie4(c,f){
  c.fillStyle=C.fond;c.fillRect(0,0,W,H);
  const vient=eOut(t01(f,D.echelleVient[0],D.echelleVient[1]));
  const x=1180,lw=520,y0=968,pas=25,bh=13;
  c.save();c.globalAlpha=vient;
  /* les montants */
  c.fillStyle=rgba(C.violet,.35);c.fillRect(x-14,y0-30*pas-10,6,30*pas+30);c.fillRect(x+lw+8,y0-30*pas-10,6,30*pas+30);
  const bal=t01(f,D.balayage[0],D.balayage[1]);
  for(let n=1;n<=30;n++){const y=y0-n*pas;
    const tAll=D.barreaux[0]+(n-1)*20,on=n<=6&&f>=tAll,eclat=on?Math.max(0,1-(f-tAll)/14):0;
    let col=rgba(C.blanc,.08);c.save();
    if(on){c.shadowColor=C.cyan;c.shadowBlur=14+eclat*40;col=C.cyan;}
    /* le balayage : une lueur qui passe sur 7 a 29 sans rien allumer */
    if(n>=7&&n<=29&&bal>0&&bal<1){const pos=7+bal*22.99,d=Math.abs(n-pos);if(d<1.5)col=rgba(C.blanc,.08+.22*(1-d/1.5));}
    c.fillStyle=col;c.fillRect(x,y,lw,bh);c.restore();
    if(on){c.save();c.globalAlpha*=t01(f,tAll,tAll+10);voiture(c,x+lw+70,y+6,.16,C.cyan);c.restore();}
    if(n%5===0||n===1)texte(c,String(n),x-40,y+bh,16,rgba(C.blanc,on?.9:.35),{glow:false,align:'right'});
  }
  /* l'expert, a part, tout en haut */
  const ye=y0-30*pas-80,eOn=f>=D.expertAllume[0],ee=eOn?Math.max(0,1-(f-D.expertAllume[0])/24):0;
  c.save();if(eOn){c.shadowColor=C.or;c.shadowBlur=20+ee*60;}c.fillStyle=eOn?C.or:rgba(C.or,.12);c.fillRect(x,ye,lw,bh+8);c.restore();
  if(eOn){c.save();c.globalAlpha*=t01(f,D.expertAllume[0],D.expertAllume[0]+12);voiture(c,x+lw+70,ye+8,.2,C.or);c.restore();}
  texte(c,'EXPERT',x-40,ye+bh+4,16,eOn?C.or:rgba(C.or,.3),{glow:false,align:'right'});
  c.restore();
  if(f>=D.texteNiveaux)texte(c,'MAIN HUMAINE :',M,560,40,C.cyan,{n:(f-D.texteNiveaux)/2,coeur:C.blanc}),
    texte(c,'NIVEAUX 1 À 6',M,624,40,C.cyan,{n:(f-D.texteNiveaux)/2-14,coeur:C.blanc});
  if(f>=D.texteRien)texte(c,'ENTRE LES DEUX :',M,752,40,C.blanc,{n:(f-D.texteRien)/2,glow:false}),
    texte(c,'RIEN',M,816,40,C.rose,{n:(f-D.texteRien)/2-16,coeur:C.blanc});
  if(f<D.echelleVient[0]+8){c.fillStyle=rgba(C.blanc,1-t01(f,D.echelleVient[0],D.echelleVient[0]+8));c.fillRect(0,0,W,H);}
}

/* ---------- l'image f ---------- */
const PROPRE=/[?&]propre=1/.test(location.search);
function dessiner(c,f){
  c.save();
  if(f<720)partie1(c,f);else if(f<1440)partie2(c,f);else if(f<2520)partie3(c,f);else partie4(c,f);
  c.restore();
  /* le grain et le vignettage communs */
  c.save();const v=c.createRadialGradient(W/2,H/2,H*.45,W/2,H/2,H*1.05);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(0,0,0,.55)');c.fillStyle=v;c.fillRect(0,0,W,H);c.restore();
  if(!PROPRE){
    const s=(D.debutGlobal+f)/60,mm=Math.floor(s/60),ss=(s%60).toFixed(2).padStart(5,'0');
    c.save();c.font='18px Menlo, monospace';c.textAlign='right';c.fillStyle='rgba(255,255,255,.55)';
    c.fillText('ANIMATIQUE CH6 · image '+String(f).padStart(4,'0')+' · '+mm+':'+ss,W-24,32);
    if(f>=1440&&f<2520){const p=D.plans.find(q=>f>=q.i0&&f<q.i1)||D.plans[D.plans.length-1];c.textAlign='left';
      c.fillText('PLAN STUDIO À VENIR · '+p.nom+' · '+p.cam+' · images '+p.i0+'–'+(p.i1-1)+' · compteurs provisoires',24,32);}
    else if(f<720||f>=2520){c.textAlign='left';c.fillText(f<720&&f>=70?'fond : plan studio à venir · touches réelles (graine 11300301, même cerveau)':f>=2520?'échelle de remplacement (composant de ch3 à venir)':'',24,32);}
    c.restore();}
}

/* ---------- les sons de la piste temoin : [image (decimale), sorte, voie -1..1] ---------- */
function evenementsSon(){
  const E=[];
  for(const [n,voie] of [['humaine',-.7],['robot',.7]]){const d=course(n).decisions;
    for(const g of d){ /* l'image d'ecran ou le temps de jeu atteint g */
      for(let f=D.partage[0];f<D.arretMains;f++)if(GT[f]<=g&&GT[f+1]>g&&VIT[f]>0){E.push([f+(g-GT[f])/VIT[f],n==='robot'?'tic2':'tic1',voie]);break;}}}
  E.push([D.titre[0],'titre',0]);
  E.push([D.barres[0]+D.vieHumaine/D.echelleJeu*60,'clac',0]);E.push([D.barres[0]+D.vieRobot/D.echelleJeu*60,'ding',0]);
  const cr=D.plans[D.plans.length-1];E.push([cr.i0+22,'choc',0]);
  E.push([D.echelleVient[0],'grave',0]);
  for(let n=1;n<=6;n++)E.push([D.barreaux[0]+(n-1)*20,'note'+n,0]);E.push([D.expertAllume[0],'or',0]);
  for(const p of D.plans)if(p.i0<cr.i0)E.push([p.i0,'coupe',0]);
  return E.sort((a,b)=>a[0]-b[0]);
}
window.ANIMATIQUE={W:W,H:H,dessiner:dessiner,evenementsSon:evenementsSon};
})();
