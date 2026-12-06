/* ===== LES DESSINS DU CHAPITRE 5 (6/12/2026, session ch5 ; revus après la consigne de Sacha : « il faut qu'on montre le jeu ») =====
   dessiner(ctx, f) dessine l'image f (0 à 3 299) en 1920 × 1080, sans état (le hasard vient d'un hachage) : le même code posera les
   surimpressions sur les films du studio, image par image.
   Ici, à la place des films pas encore tournés : de VRAIES IMAGES DU JEU (captures de train.html pour la galère 1, captures du jeu du
   chapitre 2 pour le reste), animées en lent travelling et marquées « À TOURNER ». Par-dessus : les SURIMPRESSIONS du chapitre, légères
   (bandeaux GALÈRE, textes, compteurs, touche ↓, tampons BOT, hauteurs du fantôme, compteur de morts). Palette et police provisoires. */
(function(racine){
'use strict';
const D=racine.DECOUPAGE,W=1920,H=1080;
const C={fond:'#0a0818',nuit:'#120c2a',rose:'#ff3ea5',violet:'#8a3bff',cyan:'#9fe8ff',or:'#ffd75e',rouge:'#ff2b2b',blanc:'#fff7ee',gris:'#4a4466',grisC:'#aea5d8'};
const POLICE='"Press Start 2P", monospace',M=96;
let FANTOME=null,IMG={};
/* ---------- outils ---------- */
const hach=(i,s)=>{let x=Math.sin(i*127.1+(s||0)*311.7)*43758.5453;return x-Math.floor(x);};
const cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const lis=x=>{x=cl(x,0,1);return x*x*(3-2*x);};
const sortie=x=>{x=cl(x,0,1);return 1-Math.pow(1-x,3);};
const rebond=x=>{x=cl(x,0,1);const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
const g8=v=>Math.round(v/8)*8;
/* La police du jeu est réduite : ses majuscules accentuées sortent trop petites. On écrit la lettre de base et on pose l'accent en pixels. */
const ACCENTS={'À':['A','g'],'Â':['A','c'],'È':['E','g'],'É':['E','a'],'Ê':['E','c'],'Î':['I','c'],'Ô':['O','c'],'Ù':['U','g'],'Û':['U','c'],'Ç':['C','d']};
const MOTIF_ACCENT={g:[[2,-10],[3,-9]],a:[[4,-10],[3,-9]],c:[[3,-10],[4,-10],[2,-9],[5,-9]],d:[[3,1],[4,1],[4,2]]};
function texte(ctx,s,x,y,o){o=o||{};const t=o.taille||48;ctx.save();ctx.font=t+'px '+POLICE;ctx.textAlign='left';ctx.textBaseline='alphabetic';
  if(o.alpha!=null)ctx.globalAlpha=o.alpha;
  const car=[...s],base=car.map(ch=>ACCENTS[ch]?ACCENTS[ch][0]:ch).join(''),larg=car.length*t;
  let x0=g8(x);if(o.align==='center')x0=g8(x-larg/2);else if(o.align==='right')x0=g8(x-larg);const y0=g8(y),u=t/8;
  const peindre=(dx,dy,c)=>{ctx.fillStyle=c;ctx.fillText(base,x0+dx,y0+dy);
    car.forEach((ch,i)=>{const a=ACCENTS[ch];if(!a)return;for(const [px,py] of MOTIF_ACCENT[a[1]])ctx.fillRect(x0+dx+i*t+px*u,y0+dy+py*u,u,u);});};
  if(o.ombre!==false)peindre(t/8,t/8,'rgba(0,0,0,.6)');
  if(o.halo){ctx.shadowColor=o.halo;ctx.shadowBlur=o.flou||24;}
  peindre(0,0,o.couleur||C.blanc);if(o.halo){ctx.shadowBlur=0;peindre(0,0,o.couleur||C.blanc);}
  ctx.restore();}
function tape(ctx,s,x,y,f,f0,o){const n=cl(Math.floor((f-f0)/((o&&o.vitesse)||1)),0,[...s].length);if(n>0)texte(ctx,[...s].slice(0,n).join(''),x,y,o);}
function bloc(ctx,x,y,t,c){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),t,t);}
function sprite(ctx,L,table,x,y,t){for(let j=0;j<L.length;j++)for(let i=0;i<L[j].length;i++){const k=L[j][i];if(table[k])bloc(ctx,x+i*t,y+j*t,t,table[k]);}}
/* ---------- le jeu (en attendant les films) : une vraie capture, en lent travelling ---------- */
function jeu(ctx,nom,f,o){o=o||{};const im=IMG[nom];
  ctx.save();if(o.miroir){ctx.translate(W,0);ctx.scale(-1,1);}
  if(im&&im.width){const z=(o.zoom||1.06)+(o.zoomV||.0004)*f,s=Math.max(W/im.width,H/im.height)*z;const dx=(o.panX||0)*f,dy=(o.panY||0)*f;
    ctx.drawImage(im,W/2-im.width*s/2+dx+(o.ox||0),H/2-im.height*s/2+dy+(o.oy||0),im.width*s,im.height*s);}
  else{ctx.fillStyle='#1b1036';ctx.fillRect(0,0,W,H);}
  ctx.restore();
  if(o.fige){ctx.fillStyle='rgba(10,8,24,.28)';ctx.fillRect(0,0,W,H);}}
let PLAN_ID='';
/* ===== LE MODE PROPRE (6/12/2026, ch5 : la chef, « pas de noir à l'entrée, pas de texte d'annotation dans ce qui sert au film de travail ») =====
   Par défaut l'animatique est propre : ni « À TOURNER · … », ni fondu depuis le noir (l'image 0 est déjà la capture du jeu).
   Les annotations de travail reviennent avec ?annotations=1 (index.html → DESSINS.poserAnnotations(true)). */
let ANNOT=false;
function aTourner(ctx,s){if(!ANNOT)return;s=PLAN_ID+' · '+s;ctx.save();ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(M-12,H-60-22,Math.min(W-2*M+24,[...s].length*10+140),34);ctx.restore();
  texte(ctx,'À TOURNER · '+s,M,H-56,{taille:8,couleur:C.grisC,ombre:false});}
/* une explosion de jeu (esquisse, le film aura la vraie) */
/* la jauge d'air d'une voiture en vol (règle de l'entraînement : 6 s, AIR_MAX de train.html) ; t = secondes en l'air */
function jaugeAir(ctx,t){const x=M,y=M+8,w=360,h=24,r=cl(1-t/6,0,1);ctx.save();ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(x-8,y-8,w+16,h+56);
  texte(ctx,'AIR',x,y+16,{taille:16,couleur:C.grisC});ctx.fillStyle='#2a2440';ctx.fillRect(x+72,y,w-72,h);
  ctx.fillStyle=r<.25&&(Math.floor(t*6)%2)?C.blanc:(r<.25?C.rouge:C.cyan);ctx.fillRect(x+72,y,(w-72)*r,h);
  texte(ctx,(6-Math.min(6,t)).toFixed(1).replace('.',',')+' S',x+w,y+48,{taille:16,align:'right',couleur:r<.25?C.rouge:C.blanc});ctx.restore();}
/* la petite bouffée pixel posée sur une voiture qui disparaît (le jeu d'entraînement la fait juste s'effacer) ; p de 0 à 1 */
function pouf(ctx,x,y,p,g){if(p<0||p>1)return;ctx.save();for(let i=0;i<14;i++){const a=hach(i,g)*6.283,d=8+60*sortie(p)*(.5+hach(i,g+3)*.5);
  bloc(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d-p*30,cl(10*(1-p),2,10),[C.blanc,C.grisC,C.rose][i%3]);}ctx.restore();}
function explosion(ctx,x,y,p,taille,g){if(p<0||p>1)return;ctx.save();

  const r=taille*sortie(p);const gr=ctx.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,240,200,'+(1-p)+')');gr.addColorStop(.4,'rgba(255,120,40,'+(.8*(1-p))+')');gr.addColorStop(1,'rgba(255,40,80,0)');
  ctx.fillStyle=gr;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();
  for(let i=0;i<40;i++){const a=hach(i,g)*6.283,v=.3+hach(i,g+1)*.9,d=taille*1.3*v*sortie(p);bloc(ctx,x+Math.cos(a)*d,y+Math.sin(a)*d+p*p*taille*.5,cl(12*(1-p),2,12),[C.or,C.rose,C.rouge,C.blanc][i%4]);}
  ctx.restore();}
/* ---------- surimpressions ---------- */
/* le bandeau GALÈRE N : une bande sombre qui s'ouvre sur deux temps, avec le son d'échec */
function bandeau(ctx,f,f0,n){const lf=f-f0,dur=Math.round(2*D.IT);if(lf<0||lf>=dur)return;
  const ouv=sortie(lf/6),ferm=lf>dur-8?(dur-lf)/8:1,h=200*ouv*ferm,y=H*.5-h/2;
  ctx.save();ctx.fillStyle='rgba(8,6,20,.78)';ctx.fillRect(0,y,W,h);ctx.fillStyle=C.rose;ctx.fillRect(0,y,W,4);ctx.fillRect(0,y+h-4,W,4);ctx.restore();
  if(h<120)return;
  const sec=lf>4&&lf<14?Math.round((hach(lf,7)-.5)*12):0;
  texte(ctx,'GALÈRE',W/2-352+sec,H/2+40,{taille:80,couleur:C.rose,halo:C.rose});
  texte(ctx,String(n),W/2+232,H/2+48+(lf<8?-(8-lf)*30:0),{taille:104,couleur:C.or,halo:C.or});
  for(let k=0;k<3;k++){const casse=k===2&&lf>10;sprite(ctx,casse?['.rr.r..','rrr.rr.','rrr.rrr','.rr.rr.','..r.r..','...r...']:['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:casse?C.gris:C.rouge},W/2+400+k*64,H/2-28,6);}}
function bas(ctx,s,f,f0,o){o=o||{};if(f<f0)return;ctx.save();ctx.globalAlpha=cl((f-f0)/6,0,1);const g=ctx.createLinearGradient(0,H-300,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(0,H-300,W,300);ctx.restore();
  tape(ctx,s,M,H-M-40-(o.monte||0),f,f0,{taille:o.taille||40,couleur:o.couleur||C.blanc,halo:o.halo});}
function vitesse(ctx,v){texte(ctx,String(Math.round(v)),W-M,M+72,{taille:64,align:'right',couleur:v>500?C.rouge:C.cyan,halo:v>500?C.rouge:C.cyan});
  texte(ctx,'M/S',W-M,M+112,{taille:16,align:'right',couleur:C.grisC});}
/* la touche FREIN pixel ; a de 0 (grise, en pointillé) à 1 (allumée) */
function toucheBas(ctx,x,y,t,a){ctx.save();const haut=a>0?3:8;ctx.globalAlpha=.92;
  ctx.fillStyle='#05040c';ctx.fillRect(x,y+8,t,t);ctx.fillStyle=a>0?C.or:'#2a2540';ctx.fillRect(x,y+8-haut,t,t);
  if(a>0){ctx.shadowColor=C.or;ctx.shadowBlur=40*a;ctx.fillRect(x,y+8-haut,t,t);ctx.shadowBlur=0;}
  if(a<=0){ctx.strokeStyle=C.grisC;ctx.lineWidth=3;ctx.setLineDash([8,7]);ctx.strokeRect(x+5,y+8-haut+5,t-10,t-10);ctx.setLineDash([]);}
  const pu=Math.round(t/14);sprite(ctx,['..ooo..','..ooo..','..ooo..','ooooooo','.ooooo.','..ooo..','...o...'],{o:a>0?'#120c2a':C.grisC},x+t/2-3.5*pu,y+8-haut+t/2-3.5*pu,pu);
  ctx.restore();texte(ctx,'FREIN',x+t/2,y+t+48,{taille:16,align:'center',couleur:a>0?C.or:C.grisC});}
function tampon(ctx,x,y,p,mot,coul,ech){if(p<0)return;const s=(p<.15?2.4-9*p:1)*(ech||1);ctx.save();ctx.translate(x,y);ctx.rotate(-.16);ctx.scale(s,s);ctx.globalAlpha=cl(p*6,0,1)*.92;
  ctx.strokeStyle=coul;ctx.lineWidth=10;ctx.strokeRect(-140,-60,280,120);ctx.lineWidth=4;ctx.strokeRect(-126,-46,252,92);texte(ctx,mot,0,28,{taille:56,align:'center',couleur:coul,ombre:false});ctx.restore();}
/* les seize mines de chaque pilote, graines i = 0 à 15 (node ml/ecurie/etude/frein-avant-la-mine/essai.js compter) */
const MINES={sans:[0,0,1,0,1,1,0,0,0,0,0,0,1,0,0,0],avec:[1,1,1,1,1,1,0,1,0,0,1,0,1,1,1,1]};
function rangee(ctx,nom,m,y,f,f0,couleurOk){if(f<f0)return;const b=(f-f0)/D.IT;
  texte(ctx,nom,M,y+36,{taille:24,couleur:C.blanc});let n=0;
  for(let i=0;i<16;i++){const ti=i*.12;if(b<ti)continue;const ok=m[i];if(ok)n++;const x=M+400+i*64,s=rebond((b-ti)*4);
    ctx.save();ctx.translate(x+24,y+20);ctx.scale(s,s);ctx.fillStyle=ok?couleurOk:'rgba(255,43,43,.85)';ctx.fillRect(-20,-20,40,40);
    if(!ok){ctx.fillStyle='#120c2a';ctx.fillRect(-12,-3,24,6);}ctx.restore();}
  const or=couleurOk===C.or;texte(ctx,n+'/16',M+400+16*64+32,y+40,{taille:32,couleur:or?C.or:C.blanc,halo:or?C.or:null});}
/* ---------- les plans ---------- */
function plan(ctx,f,p){PLAN_ID=p.id;const lf=f-D.img(p.de),dur=D.img(p.a)-D.img(p.de),q=lf/dur,b=(f-D.PHASE)/D.IT;
  switch(p.id){
  case 'P0':jeu(ctx,'train-15000',f,{zoom:1.15,panX:-.4});
    if(ANNOT&&f<10){ctx.fillStyle='rgba(0,0,0,'+(1-f/10)+')';ctx.fillRect(0,0,W,H);}
    tape(ctx,'05',M,M+40,f,D.img(.25),{taille:24,couleur:C.or,halo:C.or});tape(ctx,'LES GALÈRES',M,M+112,f,D.img(.25)+3,{taille:56,couleur:C.blanc,halo:C.rose});
    aTourner(ctx,'la meute d\'octobre (train.html), plan large');break;
  /* galère 1 : UNE course (graine 44) en temps réel ; temps de course = 29,46 s + temps du film. Décollages et morts : galere1/trace-44.json */
  case 'P1':jeu(ctx,'train-4000',lf,{zoom:1.25,panX:.6,panY:-.4});bandeau(ctx,f,D.img(2),1);
    if(b>=4)texte(ctx,'OCT. 2026',W-M,M+24,{taille:16,align:'right',couleur:C.grisC});aTourner(ctx,'caméra au bord : la n° 20 glisse hors de la route');break;
  case 'P2':jeu(ctx,'train-9000',lf,{zoom:1.3,panX:-.3});aTourner(ctx,'autre angle : les autres suivent au même endroit');break;
  case 'P3':{jeu(ctx,'train-22000',lf,{zoom:1.35,ox:-300,oy:120});const tc=29.46+f/D.IPS;jaugeAir(ctx,cl(tc-31.10,0,6));
    aTourner(ctx,'elle tombe dans le vide ; jauge d\'air (6 s)');break;}
  case 'P4':{jeu(ctx,'train-22000',lf,{zoom:1.02,zoomV:.0003});const tc=29.46+f/D.IPS;
    const MORTS=[37.12,37.42,37.67,37.68,38.00,38.08,38.08,38.17,38.25,38.28];
    MORTS.forEach((tm,k)=>pouf(ctx,W*(.25+hach(k,9)*.5),H*(.45+hach(k,10)*.3),(tc-tm)*D.IPS/24,k));
    bas(ctx,'300 GÉNÉRATIONS',f,D.img(12),{monte:72,taille:48});
    if(f>=D.img(19)){const cli=(f-D.img(19))%16<8&&f-D.img(19)<48;texte(ctx,'FIGURES : 0',M,H-M-40,{taille:48,couleur:cli?C.blanc:C.rouge,halo:C.rouge});}
    aTourner(ctx,'caméra haute : la meute tombe, les voitures disparaissent à 6 s d\'air');break;}
  case 'P5':jeu(ctx,'a4-grotte',lf,{zoom:1.08,zoomV:.001});bandeau(ctx,f,D.img(21),2);
    if(b>=23){vitesse(ctx,438.9+q*(536-438.9));texte(ctx,'PALIER 30',M,M+24,{taille:16,couleur:C.or});}
    aTourner(ctx,'pilote d\'élite SANS frein, course naturelle (casting), vers la mine');break;
  case 'P6':{const ral=lf<D.IT;jeu(ctx,'b05',ral?lf*.25:D.IT*.25+(lf-D.IT),{zoom:1.15,zoomV:.002,fige:ral});
    if(lf<D.IT*1.1)vitesse(ctx,536);explosion(ctx,W*.55,H*.55,(lf-D.IT)/70,700,8);
    bas(ctx,'IL NE FREINAIT JAMAIS',f,D.img(31),{taille:40});aTourner(ctx,'ralenti interpolé du studio au bord de la mine, puis la roche');break;}
  case 'P7':jeu(ctx,'a4-grotte',dur-lf,{zoom:1.2,miroir:1});ctx.save();ctx.fillStyle='rgba(90,80,140,.12)';ctx.fillRect(0,0,W,H);ctx.restore();
    toucheBas(ctx,W-M-112,H-M-220,112,0);sprite(ctx,['o...o...','oo..oo..','ooo.ooo.','oooooooo','ooo.ooo.','oo..oo..','o...o...'].map(l=>l.split('').reverse().join('')),{o:(f>>3)%2?C.blanc:C.grisC},M,M,6);
    aTourner(ctx,'retour arrière, même approche, caméra de côté');break;
  case 'P8':{jeu(ctx,'a4-grotte',lf,{zoom:1.1,zoomV:.0006,panX:.2});const a=sortie((f-D.img(37))/5);toucheBas(ctx,W-M-112,H-M-220,112,a);
    if(lf<30){ctx.save();ctx.globalAlpha=1-lf/30;ctx.strokeStyle=C.or;ctx.lineWidth=6;ctx.beginPath();ctx.arc(W-M-56,H-M-156,60+lf*8,0,6.283);ctx.stroke();ctx.restore();}
    vitesse(ctx,536-sortie(q*1.6)*(536-400));aTourner(ctx,'même graine AVEC frein : la touche s\'allume, 400 m/s, il passe la mine');break;}
  case 'P9':{jeu(ctx,'b05',lf,{zoom:1.05,panY:-.25});ctx.save();const g=ctx.createLinearGradient(0,H-330,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.7)');ctx.fillStyle=g;ctx.fillRect(0,H-330,W,330);ctx.restore();
    rangee(ctx,'SANS FREIN',MINES.sans,H-M-170,f,D.img(47),C.cyan);rangee(ctx,'AVEC FREIN',MINES.avec,H-M-90,f,D.img(49),C.or);
    aTourner(ctx,'il file, la caméra monte au-dessus de la grotte');break;}
  case 'P10':{const noms=['b01','b03','b07','a2-ville','b11','a5-canyon','b13'],qui=['MAIN LENTE','TÉMOIN','CHAMPION DU RYZEN','FLÈCHE TENUE','RÉACTION ×2','SANS RÉACTION','PILOTE D\'ÉLITE'];
    const kk=b<55?0:Math.min(6,Math.floor(b-54));jeu(ctx,noms[kk],f-D.img(b<55?53:54+kk),{zoom:1.12});bandeau(ctx,f,D.img(53),3);
    if(b>=55){texte(ctx,qui[kk],W-M,M+24,{taille:16,align:'right',couleur:C.grisC});tampon(ctx,W*.68,H*.4,(b-(54+kk)-.45)*D.IT/22,'BOT',C.rouge);}
    bas(ctx,'LE JUGE RECONNAÎT TOUS LES BOTS',f,D.img(55),{taille:32});aTourner(ctx,'une vraie course par barreau de l\'échelle, une coupe par temps');break;}
  case 'P11':{jeu(ctx,'a1-nuages',lf,{zoom:1.1,zoomV:.0008});
    const u=cl((b-63)/3,0,1),hy=Math.sin(u*Math.PI);ctx.save();ctx.globalAlpha=.55;ctx.fillStyle=C.cyan;ctx.shadowColor=C.cyan;ctx.shadowBlur=30;ctx.fillRect(W*.5-60,H*.62-hy*260,120,48);ctx.restore();
    texte(ctx,'LÉO · VRAI JOUEUR',W*.5,H*.62-hy*260-32,{taille:16,align:'center',couleur:C.cyan,alpha:cl((b-62)*2,0,1)});
    texte(ctx,'SA VRAIE COURSE, POSÉE SUR LA MÊME ROUTE',W-M,M+24,{taille:12,align:'right',couleur:C.grisC});
    if(b>=67&&b<68){ctx.fillStyle='rgba(0,0,0,.25)';ctx.fillRect(0,0,W,H);}
    tampon(ctx,W*.5,H*.42,(b-68)*D.IT/22,'BOT',C.rouge,1.3);bas(ctx,'ET AUSSI LÉO',f,D.img(68),{taille:48,couleur:C.rouge,halo:C.rouge});
    aTourner(ctx,'fantôme de Léo (sa course du 24/11) sur la route 0 de la graine 6000740');break;}
  case 'P12':fantome(ctx,f,p);break;
  default:grilleMorts(ctx,f);}
}
/* le fantôme de Sacha : les deux courses AUX MÊMES SECONDES (départ commun), vue de côté qui suit. Abscisse et hauteur réelles, 10 relevés
   par seconde (donnees/fantome.json). Sacha s'envole et coupe 3,2 km ; le bot saute 54 m avec la meute puis roule. Le film : le studio, sur la route 0 de 6000740. */
function fantome(ctx,f,p){const lf=f-D.img(p.de),t=lf/D.IPS;jeu(ctx,'b09',lf,{zoom:1.08,panX:-.15});
  ctx.save();ctx.fillStyle='rgba(10,8,36,.3)';ctx.fillRect(0,0,W,H);ctx.restore();
  if(!FANTOME){texte(ctx,'(données du fantôme non chargées)',W/2,H/2,{taille:16,align:'center'});return;}
  const at=(P,tt)=>{let i=0;while(i<P.length-2&&P[i+1][0]<tt)i++;const a=P[i],b2=P[i+1],u=cl((tt-a[0])/((b2[0]-a[0])||1),0,1);return [a[1]+(b2[1]-a[1])*u,a[3]+(b2[3]-a[3])*u,a[4]];};
  const S=FANTOME.sacha,B=FANTOME.temoin,s0S=S.P[0][1],s0B=B.P[0][1]; /* abscisses relatives au début de la fenêtre ; on remet l'écart réel */
  const ecart0=(FANTOME.ecart0_m||0);
  const nS=at(S.P,t),nB=at(B.P,t),xS=nS[0]+ecart0,xB=nB[0];const cam=(xS+xB)/2,KX=.26,KY=1.45,yRoute=H*.66;
  const sx=v=>W/2+(v-cam)*KX,sy=h=>yRoute-h*KY;
  ctx.save();ctx.strokeStyle=C.violet;ctx.lineWidth=6;ctx.shadowColor=C.violet;ctx.shadowBlur=20;ctx.beginPath();ctx.moveTo(0,yRoute);ctx.lineTo(W,yRoute);ctx.stroke();ctx.restore();
  const pistes=[{P:S.P,d:ecart0,c:C.rose,nom:'SACHA',fant:1},{P:B.P,d:0,c:C.cyan,nom:'BOT'}];
  for(const pi of pistes){ctx.save();ctx.lineCap='round';
    for(let k=90;k>0;k--){const t0=t-k*.05,t1=t-(k-1)*.05;if(t0<0)continue;const a=at(pi.P,t0),b2=at(pi.P,t1);
      ctx.strokeStyle=pi.c;ctx.globalAlpha=(1-k/90)*.85;ctx.lineWidth=12*(1-k/90)+2;ctx.shadowColor=pi.c;ctx.shadowBlur=26;
      ctx.beginPath();ctx.moveTo(sx(a[0]+pi.d),sy(a[1]));ctx.lineTo(sx(b2[0]+pi.d),sy(b2[1]));ctx.stroke();}
    ctx.restore();const n=at(pi.P,t),x=sx(n[0]+pi.d),y=sy(n[1]);ctx.save();ctx.globalAlpha=pi.fant?.65:1;ctx.translate(x,y);
    sprite(ctx,['..aaaa...','.abbbaaa.','aaaaaaaaa','.k....k..'],{a:pi.c,b:'#120c2a',k:'#000'},-36,-28,8);ctx.restore();
    if(f>=D.img(70))texte(ctx,pi.nom+'  '+Math.max(0,Math.round(n[1]))+' M',x,y-48,{taille:20,align:'center',couleur:pi.c,halo:pi.c,alpha:cl((f-D.img(70))/8,0,1)});}
  const av=(xS-xB)/1000;if(f>=D.img(81))texte(ctx,'+'+av.toFixed(1).replace('.',',')+' KM',sx(xS),sy(0)+72,{taille:24,align:'center',couleur:C.rose,halo:C.rose,alpha:cl((f-D.img(81))/8,0,1)});
  bas(ctx,'VOL MÉDIAN : '+FANTOME.mediane_vol_pose_m.sacha+' M · '+FANTOME.mediane_vol_pose_m.temoin+' M',f,D.img(83),{taille:24});
  texte(ctx,'SA VRAIE COURSE, POSÉE SUR LA MÊME ROUTE',W-M,M+24,{taille:12,align:'right',couleur:C.grisC});
  aTourner(ctx,'route 0 de 6000740, mêmes secondes : fantôme de Sacha (23/11, 19 h 44) et bot témoin');}
/* ---------- cent morts ---------- */
const VIGN=['b01','b02','b03','b04','b05','b06','b07','b08','b09','b10','b11','b12','b13','a1-nuages','a2-ville','a3-jade','a4-grotte','a5-canyon','a6-orbite','train-4000','train-9000','train-22000'];
const ORDRE=(function(){const L=[];for(let j=0;j<10;j++)for(let i=0;i<10;i++)L.push([i,j]);const d=c=>Math.max(Math.abs(c[0]-4.5),Math.abs(c[1]-4.5));
  L.sort((a,b)=>d(a)-d(b)||hach(a[0]*10+a[1],5)-hach(b[0]*10+b[1],5));return L;})();
function grilleMorts(ctx,f){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);const G=D.grille(),bc=(f-D.PHASE)/D.IT;let n=0;while(n<100&&G[n]<=bc)n++;
  /* les 4 premiers crashs en plein écran (un chasse l'autre) ; ensuite la caméra recule AU RYTHME des crashs : côté visible = √(cases posées),
     pour que l'écran reste plein (les cases arrivent anneau par anneau autour du centre) */
  const cote=D.coteGrille(Math.max(1,n));const nc=n>=100?100:n-1+lis((bc-G[Math.max(0,n-1)])/Math.max(.01,(G[n]||G[99])-G[Math.max(0,n-1)]));
  const u=lis((bc-G[D.PLEIN])/.5);const cv=n<=D.PLEIN?1:1+(Math.sqrt(Math.max(4,nc))-1)*Math.min(1,u+(n>D.PLEIN+1?1:0)),tw=W/cv,th=H/cv;
  const cd=ORDRE[Math.max(0,Math.min(n,D.PLEIN)-1)],uc=n<=D.PLEIN?0:u,centre=[cd[0]+.5+(5-(cd[0]+.5))*uc,cd[1]+.5+(5-(cd[1]+.5))*uc];
  for(let k=0;k<n;k++){const [ci,cj]=ORDRE[k];const x=W/2+(ci-centre[0])*tw,y=H/2+(cj-centre[1])*th;if(x>W||y>H||x+tw<0||y+th<0)continue;
    const age=(bc-G[k])*D.IT;ctx.save();ctx.beginPath();ctx.rect(x,y,tw,th);ctx.clip();ctx.translate(x,y);ctx.scale(tw/W,th/H);
    jeu(ctx,VIGN[(k*7)%VIGN.length],age,{zoom:1.15+hach(k,3)*.3,miroir:k%2,panX:.5});explosion(ctx,W*(.35+hach(k,1)*.3),H*(.4+hach(k,2)*.2),(age-8)/50,560,k);ctx.restore();}
  if(cv>1.01){ctx.strokeStyle='#000';ctx.lineWidth=Math.max(3,16/cv);for(let i=0;i<=10;i++){const x=W/2+(i-centre[0])*tw,y=H/2+(i-centre[1])*th;
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}}
  const fin=bc>=D.PLANS[D.PLANS.length-1].de;ctx.save();ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(W-M-344,M-12,368,104);ctx.restore();
  texte(ctx,'MORTS',W-M-320,M+40,{taille:24,couleur:C.grisC});texte(ctx,String(n),W-M,M+72,{taille:fin?64:48,align:'right',couleur:fin?C.rouge:C.blanc,halo:fin?C.rouge:null});
  if(fin)tampon(ctx,W/2,H/2,(bc-D.PLANS[D.PLANS.length-1].de)*D.IT/20,'100',C.rouge,1.4);
  if(n<=D.PLEIN)aTourner(ctx,'cent vrais crashs (casting/scenes/cent-crashs.json), les 6 plus beaux en plein écran');}
function grain(ctx,f){ctx.save();ctx.globalAlpha=.035;for(let i=0;i<200;i++){ctx.fillStyle=i%2?'#fff':'#000';ctx.fillRect(hach(i,f)*W,hach(i+999,f)*H,2,2);}ctx.restore();}
function dessiner(ctx,f){f=cl(Math.floor(f),0,D.TOTAL-1);ctx.save();ctx.imageSmoothingEnabled=true;let p=D.PLANS[D.PLANS.length-1];
  for(const q of D.PLANS)if(f>=D.img(q.de)&&f<D.img(q.a))p=q;plan(ctx,f,p);grain(ctx,f);ctx.restore();return p;}
racine.DESSINS={dessiner,poserFantome:d=>{FANTOME=d;},poserImages:o=>{IMG=o;},poserAnnotations:v=>{ANNOT=!!v;},VIGN,C,W,H};
})(typeof window!=='undefined'?window:this);
