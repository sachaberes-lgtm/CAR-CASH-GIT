/* ===== L'EXPERT, ECRAN PARTAGE : LA MACHINE QUI SIMULE (25/12/2026, Sacha, transmis par la coordination : l'expert « avec son systeme de neurones a cote » ;
   ses reseaux ne decident de rien (5 606 touches sur 5 606 identiques, reseaux coupes) : on montre donc, reliees comme un reseau, les etapes de son VRAI calcul) =====
   Vingt fois par seconde, de haut en bas ; tout vient de outils/decisions-expert.js --traces, rien n'est invente :
     1. ce qu'il percoit      un rond par mesure de sa vue : la route a 8 distances, les bords, les pieces, la vitesse, la nitro ; en l'air : hauteur, cote, angle, montee, air restant ;
     2. ce qu'il simule       un rond par vol simule, avec son vrai trace vu de derriere la voiture. En l'air : ses 12 manoeuvres ; au sol, quand il pense a couper :
                              5 sorties par la gauche, 5 par la droite. L'arc autour du rond = sa note (tour complet = 100 ; au sol : 600 m de route gagnes). Rouge : ca finit mal. Or : la choisie ;
        sur la route          pas de simulation : le chemin vers la ligne qu'il vise, dans une fenetre ;
     3. son ordre             tourner, incliner (au sol : freiner), nitro : la force que le pilote demande ;
     4. ses touches           les vraies, image par image (la main obeit un peu apres l'ordre).
   Les liaisons sont celles du calcul : une simulation part des mesures de position, de vitesse et de nitro ; une manoeuvre commande les ordres ecrits dans sa loi (FACONS du pilote).
   Elles n'ont pas de poids : leur lumiere est la mesure du haut fois la note du bas.
   Simplifie : allumages lisses sur 0,1 a 0,2 s ; l'or d'un choix tient au moins 0,25 s, a cote du suivant ; l'ecran ne change pas pour une salve de simulations de moins de 0,8 s, ni pour un trou de moins de 0,4 s ; un trace qui tourne en rond s'arrete apres un peu plus d'un demi-tour ; « garder les memes touches » n'a pas de liaison vers les ordres.
   usage : comme expert-panneau.js (qui reste la version de secours) ; PANNEAU=expert-simulations.js pour expert-ecran-partage/assembler.sh. */
'use strict';
global.SANS_LANCER=1;const E=require('./expert-panneau');delete global.SANS_LANCER;
const F=require('./outils/film'),{cl,lisse,mel,mc,FOND,GRIS,OR,TXT,ROUGE,nor,sous,vec,sca,fond,texte,adoucir,lire,Toile}=F,{IDX,TOU,LT,DE,DUREE}=E;
const DIST=[30,60,100,150,220,300,400,550],X0=960,CX=1440,YE=158,R=55,MAL={choc:1,air:1,fond:1},BIEN={pose:1,portail:1,levre:1};
/* ----- 1. les mesures ----- */
const GR=[['ROUTE',8,28],['BORDS',2,28],['PIÈCES',3,28],['VITESSE',1,28],['NITRO',2,28],['EN L\'AIR',5,28]],ME=[];
{const la=GR.map(g=>Math.max((g[1]-1)*g[2],g[0].length*16)),ec=(870-la.reduce((a,b)=>a+b,0))/(GR.length-1);let x=CX-435;GR.forEach((g,k)=>{g.cx=x+la[k]/2;g.a=ME.length;for(let i=0;i<g[1];i++)ME.push({g:k,x:g.cx+(i-(g[1]-1)/2)*g[2]});x+=la[k]+ec;});}
const deGroupe=(...n)=>ME.map((m,i)=>i).filter(i=>n.includes(ME[i].g)),M_VOL=deGroupe(3,4,5),M_SORTIE=deGroupe(1,3,4),M_ROUTE=deGroupe(0,1,2,3),M_NITRO=deGroupe(3,4);
function mesures(d){const v=d.v,o=new Array(ME.length).fill(0),q=v.vol&&v.vol.proche,s=x=>cl(Math.abs(+x||0),0,1);
  if(!d.vol){(v.route||[]).slice(0,8).forEach((r,i)=>o[i]=s(r.virage/1.1));const l=cl(v.lat/v.demi,-1,1);o[8]=(1+l)/2;o[9]=(1-l)/2;
    for(const p of v.piecesDevant||[])if(p.d<240)o[p.lat>7?10:p.lat<-7?12:11]+=p.n/14;for(let i=10;i<13;i++)o[i]=cl(o[i],0,1);}
  o[13]=s(v.vitesse/700);o[14]=s(v.nitro);o[15]=s(v.reserve);
  if(d.vol){if(q){o[16]=s(q.haut/250);o[17]=s(q.lat/250);o[18]=s(q.axe/Math.PI);}o[19]=s(v.vol.monte/300);o[20]=s((v.vol.air||{}).reste/6);}
  return o;}
/* ----- 2. les ronds : deux rangees de six ----- */
const CASES=[];for(let r=0;r<2;r++)for(let k=0;k<6;k++)CASES.push([CX-385+k*140+r*70,336+r*138]);
const VOL=['gauche','versRoute','cabre','planeCabre','plane','droite','viser','tenu','rien','pique','versRoutePlane','viserPlane'];
const SORTIES=[['rien',1],['versRoute',1],['plane',1],['plane',-1],['versRoute',-1],['rien',-1],['viser',1],['viserPlane',1],null,null,['viserPlane',-1],['viser',-1]],ICI=8;
/* les ordres que chaque loi peut donner (FACONS, pilote de l'expert) : t tourner, i incliner, n nitro */
const LOI={gauche:'t',droite:'t',cabre:'i',pique:'i',plane:'n',planeCabre:'in',versRoute:'ti',versRoutePlane:'tin',viser:'ti',viserPlane:'tin',rien:'',tenu:''};
/* ----- 3. les ordres ----- */
const ORD={t:[1130,664,['G','D']],i:[1290,664,['H','B']],n:[1618,664,['N']]},NORD={t:'TOURNER',i:'INCLINER',n:'NITRO'},FREIN='FREINER';

function preparer(dir){
  const P=E.preparer(dir,{tout:1}),Q=P.Q,n=Q.length,ser=f=>Q.map(f),sim=[];
  /* chaque vol simule a sa place : k le rond, note, choisi, l'image ou il part */
  for(const d of Q){const p=d.p||{};d.cases=[];sim.push(d.tr.filter(x=>x[0]!=='>'&&x.length>4).length);const pose=(k,r,or,note)=>d.cases.push({k,r,or,note,mal:MAL[r.issue]?1:0,im:d.v.image,v:d.vol?1:0});
    VOL.forEach((m,k)=>{if(d.vol){const r=(p.rayons||[]).find(z=>z[0]===m);let y=d.ray.find(z=>z.i>=0&&z.i===IDX[m]);
        if(m==='tenu'){const t=d.tr.find(z=>z[0]==='tenu'&&z.length>4);if(t)y={i:0,issue:t[1],k:t[2],p:t[3],e:t[4],n:tour(t)};}
        if(r&&y)pose(k,y,p.facon===m?1:0,cl(r[3]/100,0,1));return;}
      const s=SORTIES[k],y=s&&d.ray.find(z=>z.cle===s[0]+s[1]),L=s&&p.sorties&&p.sorties[s[1]>0?'gauche':'droite'],r=L&&L.r.find(z=>z[0]===s[0]);
      if(y)pose(k,y,y.pris?1:0,r&&r[1]==='portail'?cl((400-25*r[2])/600,.1,1):r&&BIEN[r[1]]&&r[4]!==false&&!r[5]?cl((+r[3]||0)/600,.12,1):.04);});}
  /* ce que l'on affiche (les donnees ne changent pas) : « simule » ou « vise » sans aller-retour rapide. Un trou de moins de 0,4 s (TROU, en decisions) entre deux salves de
     simulations est comble ; une salve isolee de moins de 0,8 s ne change pas l'ecran ; un vol ou un contact de moins de 0,3 s ne change pas les ronds */
  const suites=(L,v,max,bords)=>{for(let i=0;i<n;){let j=i;while(j<n&&L[j]===L[i])j++;if(L[i]===v&&j-i<=max&&(!bords||(i>0&&j<n)))L.fill(1-v,i,j);i=j;}return L;};
  const actif=suites(suites(ser(d=>d.vol||d.cases.length?1:0),0,+process.env.TROU||8,1),1,15,1),air=suites(suites(ser(d=>d.vol?1:0),0,4,1),1,5,0).map((x,i)=>x&&actif[i]);P.actif=actif;
  let der=-99;Q.forEach((d,i)=>{if(d.cases.length)der=i;else if(actif[i]&&i-der<=5)d.cases=Q[der].cases;d.sol=d.vol?(i&&Q[i-1].sol)||null:d;});   /* un trace reste au plus 0,25 s apres sa derniere simulation */
  const par=(f,s)=>VOL.map((_,k)=>adoucir(ser(d=>{const z=d.cases.find(z=>z.k===k);return z?f(z):0;}),s));
  /* l'or tient au moins 0,25 s : un choix plus bref reste allume, a cote du suivant ; l'ordre et le debut des choix sont les vrais */
  const or=v=>VOL.map((_,k)=>{const L=ser(d=>d.cases.some(z=>z.k===k&&z.or&&z.v===v)?1:0);for(let i=0;i<n;){if(!L[i]){i++;continue;}let j=i;while(j<n&&L[j])j++;for(;j<n&&j-i<5;j++)L[j]=1;i=j;}return adoucir(L,1.4);});
  P.pv=par(z=>z.v,2);P.nv=par(z=>z.v*z.note,3);P.cv=or(1);P.ps=par(z=>1-z.v,2.5);P.ns=par(z=>(1-z.v)*z.note,3);P.cs=or(0);P.mal=par(z=>z.mal,4);
  const mes=Q.map(mesures);P.m=ME.map((_,i)=>adoucir(mes.map(o=>o[i]),i>9&&i<13?4:2));
  P.V=adoucir(air,3);P.S=adoucir(actif,3);P.coupe=adoucir(ser(d=>!d.vol&&d.p&&d.p.sortie?1:0),1.6);
  /* l'ordre : au sol, le volant que la main tire de la ligne visee (la formule du pilote) */
  const tourner=d=>{const v=d.v,o=d.o;if(typeof o.volant==='number')return Math.abs(o.volant);if(typeof o.ligne!=='number')return 0;
    return cl(Math.abs(((+v.lacetRoute||0)+(cl((o.ligne-v.lat)/(.9*Math.max(6,v.vitesse)),-.4,.4)-(+v.cap||0))*3)/Math.max(.05,v.lacetMax||1)),0,1);};
  /* le petit titre au sol : il donne souvent des coups de frein de 0,05 a 0,2 s ; on ecrit ce qu'il fait SURTOUT pendant une demi-seconde (suivre ou freiner),
     et un titre dure au moins 0,6 s. En vol, et quand il coupe par le bord, rien ne change. Les touches gardent leur vrai rythme. */
  const au=P.choix.slice(),fr=au.map((c,i)=>{let a=0,k=0;for(let j=Math.max(0,i-5);j<=Math.min(n-1,i+5);j++)if(au[j]===E.SOL||au[j]===E.FREIN){k++;a+=au[j]===E.FREIN?1:0;}return k?a/k:0;});
  let etat=0;const nm=au.map((c,i)=>{if(c!==E.SOL&&c!==E.FREIN){etat=0;return c;}etat=fr[i]>.65?1:fr[i]<.4?0:etat;return etat?E.FREIN:E.SOL;});
  for(let i=0;i<n;){let j=i;while(j<n&&nm[j]===nm[i])j++;if(j-i<12&&(nm[i]===E.SOL||nm[i]===E.FREIN)&&i>0&&(nm[i-1]===E.SOL||nm[i-1]===E.FREIN))nm.fill(nm[i-1],i,j);i=j;}
  P.noms=[];nm.forEach((c,i)=>{const d=P.noms[P.noms.length-1],t=c<0?null:E.NOMS[c];if(d&&d.n===t&&d.b===i)d.b=i+1;else P.noms.push({n:t,a:i,b:i+1});});P.noms=P.noms.filter(z=>z.n&&z.b-z.a>=8);
  /* la lumiere des touches : la touche s'enfonce et remonte au vrai rythme (P.A) ; entre deux coups rapproches (moins de 0,3 s), elle garde les deux tiers
     de sa lumiere au lieu de clignoter ; apres un vrai relachement elle s'eteint en 0,15 s. Aucun appui n'est retire. */
  P.L={};for(const c of LT){const v=P.T[c],N9=v.length,L=P.L[c]=new Float32Array(N9);let a=0;for(let i=0;i<N9;){let j=i;while(j<N9&&v[j]===v[i])j++;const pont=!v[i]&&i>0&&j<N9&&j-i<18;
    for(let k=i;k<j;k++){a=v[k]?Math.min(1,Math.max(a,.3)+.16):Math.max(pont?Math.min(a,.68):0,a*Math.exp(-1/9));L[k]=a;}i=j;}}
  P.ord={t:adoucir(ser(tourner),1),i:adoucir(ser(d=>Math.abs(+d.o.manche||0)),2),n:adoucir(ser(d=>d.o.nitro?1:0),1)};
  /* combien de vols simules dans la seconde ecoulee (20 decisions) ; relu quatre fois par seconde */
  P.parSec=sim.map((_,i)=>{let a=0,n=0;for(let j=Math.max(0,i-19);j<=i;j++){a+=sim[j];n++;}return Math.round(a*20/n);});P.parSecL=adoucir(P.parSec,3);
  return P;}
function tour(t){let a=0,p=null;if(BIEN[t[1]])return 0;for(let k=1;k<Math.ceil(t[2]/6)&&k*3+2<t[3].length;k++){const s=nor([0,1,2].map(z=>t[3][k*3+z]-t[3][k*3-3+z]));if(p)a+=Math.acos(cl(sca(p,s),-1,1));p=s;if(a>3.6)return k;}return 0;}

/* la camera : loin et haut pour les ronds (le trace tient dedans), pres de la voiture pour la fenetre : recul, hauteur, point regarde devant, focale, centre */
const V=(n,d)=>(process.env[n]||d).split(',').map(Number),LOIN=V('LOIN','430,430,330,108'),PRES=V('PRES','170,95,420,430');
function scene(dir){
  const P=preparer(dir),petit=new Toile(128,128),base=new Float32Array(128*128*3),grand=new Toile(880,360);
  const rect=(T,x,y,w,h,c,i)=>T.quad([x,y,x+w,y,x+w,y+h,x,y+h],c.map(q=>q*i),i),cadre=(T,x,y,w,h,e,c,i)=>{T.seg(x,y,x+w,y,e,c,i);T.seg(x+w,y,x+w,y+h,e,c,i);T.seg(x+w,y+h,x,y+h,e,c,i);T.seg(x,y+h,x,y,e,c,i);};
  const FL={G:[[16,0,-16,0],[-16,0,-4,-12],[-16,0,-4,12]],D:[[-16,0,16,0],[16,0,4,-12],[16,0,4,12]],H:[[0,16,0,-16],[0,-16,-12,-4],[0,-16,12,-4]],B:[[0,-16,0,16],[0,16,-12,4],[0,16,12,4]]};
  /* poser une petite vue dans une fenetre aux coins ronds */
  const poser=(T,S,cx,cy,w,h,r,a)=>{const x0=Math.round(cx-w/2),y0=Math.round(cy-h/2),dx=(S.w-w)/2,dy=(S.h-h)/2;w=Math.round(w);h=Math.round(h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){const ex=Math.max(0,r-Math.min(x+.5,w-x-.5)),ey=Math.max(0,r-Math.min(y+.5,h-y-.5)),k=cl(r+.5-Math.hypot(ex,ey),0,1)*a;if(k<=0)continue;
      const o=((y0+y)*T.w+x0+x)*3,q=(Math.round(y+dy)*S.w+Math.round(x+dx))*3;for(let z=0;z<3;z++)T.d[o+z]=mel(T.d[o+z],S.d[q+z],k);}};
  const contour=(T,cx,cy,w,h,r,e,c,i)=>{const L=[],n=10,a=w/2-r,b=h/2-r;for(const [sx,sy,d] of [[1,-1,-.5],[1,1,0],[-1,1,.5],[-1,-1,1]])for(let k=0;k<=n;k++){const u=(d+k/n*.5)*Math.PI;L.push([cx+sx*a+r*Math.cos(u),cy+sy*b+r*Math.sin(u)]);}
    T.dessin(L.map((p,k)=>[...p,...L[(k+1)%L.length]]).filter(s=>Math.hypot(s[2]-s[0],s[3]-s[1])>.05),e,c,i);};
  const arc=(T,x,y,r,part,e,c,i)=>{const n=Math.max(1,Math.ceil(56*part)),L=[];let p=null;for(let k=0;k<=n;k++){const u=-Math.PI/2+2*Math.PI*part*k/n,m=[x+r*Math.cos(u),y+r*Math.sin(u)];if(p)L.push([...p,...m]);p=m;}T.dessin(L,e,c,i);};
  /* une liaison du haut vers le bas, ligne par ligne : une courbe en S sans raccord */
  const lien=(T,x0,y0,x1,y1,e,c,i)=>{if(i<.004)return;const D=x1-x0,H9=y1-y0,d=T.d;for(let y=Math.ceil(y0);y<=y1;y++){const u=(y-y0)/H9,x=x0+D*u*u*(3-2*u),pe=D*6*u*(1-u)/H9;let z=e,k=i;if(z<.62){k*=z/.62;z=.62;}z*=Math.sqrt(1+pe*pe);
    const m=z*3,q=1/(2*z*z);for(let X=Math.max(0,Math.ceil(x-m));X<=Math.min(T.w-1,x+m);X++){const v=k*Math.exp(-(X-x)*(X-x)*q),o=(y*T.w+X)*3;d[o]+=c[0]*v;d[o+1]+=c[1]*v;d[o+2]+=c[2]*v;}}};
  return function dessiner(T,t){
    fond(T,.6);const lum=[],lum2=[],f=(DE+t)*60,q=cl((f-P.base)/3,0,P.Q.length-1.001),i=q|0,fr=q-i,fi=cl(Math.round(f)-P.i0,0,P.T.G.length-1),a={},b={};for(const k of LT){a[k]=P.A[k][fi];b[k]=P.L[k][fi];}
    const env=lire(P.V,q),x9=Math.max(env,lire(P.S,q)),se=x9-env,rg=lisse(.42,.95,x9),rv=lisse(.2,.8,env)*rg,ra=lisse(.2,.8,se)*rg,au=1-lisse(.2,.7,env),co=lire(P.coupe,q),m=P.m.map(L=>lire(L,q)),L12=[...Array(12).keys()];
    /* ----- la vue de derriere la voiture, la meme pour tous les ronds ----- */
    const A=P.Q[i],B=P.Q[i+1],suite=A.piste===B.piste,U=suite?fr:0,mix=(x,y)=>x.map((z,k)=>mel(z,y[k],U)),ca=P.cam[i],cb=suite?P.cam[i+1]:ca,Pi=P.pistes[A.piste];
    const v=mix(A.c.slice(0,3),(suite?B:A).c.slice(0,3)),av=nor(mix(ca.d,cb.d)),up=nor(mix(ca.u,cb.u)),s=mel(A.v.s,suite?B.v.s:A.v.s,U);
    const dt=vec(av,up),ha=nor(vec(nor(dt),av)),vis=lisse(0,3,Math.min(ca.bord+(ca.g===0?9:0),ca.f===P.Q.length?9:ca.f-1-q));let pn=null,S=[];
    const camera=([rec,hau,dev])=>{const oe=v.map((x,k)=>x-av[k]*rec+ha[k]*hau),but=v.map((x,k)=>x+av[k]*dev),ax=nor(sous(but,oe)),dr=nor(vec(ax,ha)),hh=vec(dr,ax);pn=p=>{const w=sous(p,oe),z=sca(w,ax);return z<6?null:[sca(w,dr)/z,sca(w,hh)/z,z];};
      const L=[];S=[];for(let d=-700;d<4200;d+=d<400?16:d<1500?32:64){const x=s+d;if(x<0||x>Pi.L-8)continue;L.push({g:pn(Pi.pt(x,-Pi.demi)),r:pn(Pi.pt(x,Pi.demi)),tr:Pi.trou(x)});}
    for(let k=0;k<L.length-1;k++){const p=L[k],r=L[k+1];if(p.g&&p.r&&r.g&&r.r&&!p.tr&&!r.tr)S.push([p,r]);}S.sort((x,y)=>y[0].g[2]-x[0].g[2]);};
    const W2=[[A,1-U]];if(suite)W2.push([B,U]);
    /* un trace se fond dans le suivant sur 0,2 s (quatre decisions, poids en cloche) */
    const W4=[[i-1,(1-U)**3/6],[i,(3*U**3-6*U*U+4)/6],[i+1,(-3*U**3+3*U*U+3*U+1)/6],[i+2,U**3/6]].filter(z=>P.Q[z[0]]&&P.Q[z[0]].piste===A.piste),som=W4.reduce((a,z)=>a+z[1],0);for(const z of W4){z[0]=P.Q[z[0]];z[1]/=som;}
    const vue=(t9,cx,cy,foc)=>{const x=p=>cx+foc*p[0],y=p=>cy-foc*p[1];t9.x=x;t9.y=y;t9.foc=foc;};
    const route=(t9,fo,cl9)=>{for(let o=0;o<t9.d.length;o+=3){t9.d[o]=FOND[0]*1.15;t9.d[o+1]=FOND[1]*1.15;t9.d[o+2]=FOND[2]*1.15;}
      for(const [p,r] of S){const pr=lisse(45,135,Math.min(p.g[2],p.r[2],r.g[2],r.r[2])),k=Math.exp(-Math.max(0,p.g[2]-150)/1300)*vis*pr;
        t9.quad([t9.x(p.g),t9.y(p.g),t9.x(p.r),t9.y(p.r),t9.x(r.r),t9.y(r.r),t9.x(r.g),t9.y(r.g)],[.0092,.008,.0172].map(x=>x*(.4+.6*k)*pr*fo*cl9),.92*vis*pr);
        for(const z of ['g','r'])t9.seg(t9.x(p[z]),t9.y(p[z]),t9.x(r[z]),t9.y(r[z]),cl(.35*t9.foc/p[z][2],.7,2),GRIS,(.15*vis*pr+.6*k)*fo*Math.min(1.5,cl9));}};
    const trace=(t9,im,r,w,fo,c,ep)=>{const pts=[v],dep=f-im,bout=r.pris?0:r.n,TR=[];for(let k=0;k*6<r.k&&(!bout||k<bout);k++)if(k*6>dep+1)pts.push([r.p[k*3],r.p[k*3+1],r.p[k*3+2]]);if(!bout)pts.push(r.e);let p9=null;const n9=pts.length-1;
      for(let k=0;k<n9;k++){const a=pts[Math.max(0,k-1)],b=pts[k],e=pts[k+1],g=pts[Math.min(n9,k+2)];for(let j=k?1:0;j<=2;j++){const u=j/2,u2=u*u,u3=u2*u,z=pn([0,1,2].map(z=>.5*(2*b[z]+(e[z]-a[z])*u+(2*a[z]-5*b[z]+4*e[z]-g[z])*u2+(3*b[z]-a[z]-3*e[z]+g[z])*u3)));
        const p=z?[t9.x(z),t9.y(z)]:null;if(p&&p9&&Math.hypot(p[0]-p9[0],p[1]-p9[1])>.05)TR.push([p9[0],p9[1],p[0],p[1]]);p9=p;}}
      t9.dessin(TR.map(l=>l.map(x=>cl(x,-300,430))),ep,c,fo*w*vis);
      if(p9&&!bout)t9.disque(p9[0],p9[1],2.6,c,fo*w*vis,0);};
    /* au sol : vers la ligne qu'il vise, en 0,9 s, comme la loi de ses doigts */
    const ligne=(t9,fo,ep)=>{const a9=A.sol,b9=suite&&B.sol?B.sol:a9;if(!a9||f-a9.v.image>18)return;const L9=D=>(D.o.ligne||0),li=mel(L9(a9),L9(b9),U),l0=mel(a9.v.lat,b9.v.lat,U),dd=suite?Math.max(100,(B.v.s-A.v.s)*20):300,sg=A.v.dessous?-1:1,TR=[];let p9=null;
      for(let k=0;k<=30;k++){const u=k*.09,p=pn(Pi.pt(s+dd*u,(li+(l0-li)*Math.exp(-u/.9))*sg,.5*sg)),z=p?[t9.x(p),t9.y(p)]:null;if(z&&p9&&Math.hypot(z[0]-p9[0],z[1]-p9[1])>.05&&Math.abs(z[0]-t9.w/2)<700)TR.push([...p9,...z]);p9=z;}t9.dessin(TR,ep,OR,.8*fo*vis);};
    const auto=(t9,r)=>{const p=pn(v);if(p)t9.disque(t9.x(p),t9.y(p),r,TXT,vis,vis);};
    /* ----- la fenetre de la route : un rond parmi les autres quand il simule des sorties, grande quand il ne fait que conduire ----- */
    const g=1-lisse(.03,.6,x9),[ix,iy]=CASES[ICI],fx=mel(ix,CX,g),fy=mel(iy,412,g),fw=mel(2*R,760,g),fh=mel(2*R,306,g),frd=mel(R,34,g);
    /* ----- les liaisons, sous les ronds ----- */
    const bas=.055,etat=L12.map(k=>({pv:lire(P.pv[k],q)*rv,nv:lire(P.nv[k],q),cv:lire(P.cv[k],q)*rv,ps:lire(P.ps[k],q)*ra,ns:lire(P.ns[k],q),cs:lire(P.cs[k],q)*ra}));
    const relier=(L,x,y,n,c,w)=>{for(const j of L){const z=m[j],l=z*(.10+.55*n)*(1-c),o=Math.pow(z,.8)*c*.62;lien(T,ME[j].x,YE+9,x,y,.8+.5*n,[0,1,2].map(k=>GRIS[k]*(bas+.10*n)*w+TXT[k]*.42*l*w),1);if(o*w>.01){lien(T,ME[j].x,YE+9,x,y,1.3,OR,o*w);lum.push(()=>lien(T,ME[j].x,YE+9,x,y,1.3,OR,.5*o*w));}}};
    L12.forEach(k=>{const [x,y]=CASES[k],e=etat[k];if(e.pv>.01)relier(M_VOL,x,y-R,e.nv,cl(e.cv,0,1),e.pv);if(e.ps>.01&&k!==ICI)relier(M_SORTIE,x,y-R,e.ns,cl(e.cs,0,1),e.ps);});
    if(au>.01){const c=1-co;for(const j of M_ROUTE){const w=ME[j].g<2?1-g:1,x=mel(fx,fx+(ME[j].x-fx)*.62,g);lien(T,ME[j].x,YE+9,x,fy-fh/2,1.1,OR,Math.pow(m[j],.8)*.5*au*c*w);lien(T,ME[j].x,YE+9,x,fy-fh/2,.8,GRIS,bas*1.6*au*w);}
      for(const j of M_NITRO)lien(T,ME[j].x,YE+9,ORD.n[0],ORD.n[1]-13,1.1,mc(GRIS,OR,lire(P.ord.n,q)),au*(.10+.42*m[j]*lire(P.ord.n,q)));}
    const versOrdre=(k,loi,n,c,w)=>{const [x,y]=CASES[k];for(const o of loi){const [ox,oy]=ORD[o],l=c*lire(P.ord[o],q);lien(T,x,y+R,ox,oy-13,.8,GRIS,(bas*1.5+.10*n)*w);if(l>.02){lien(T,x,y+R,ox,oy-13,1.7,OR,.85*l*w);lum.push(()=>lien(T,x,y+R,ox,oy-13,1.7,OR,.5*l*w));}}};
    L12.forEach(k=>{const e=etat[k];if(e.pv>.01)versOrdre(k,LOI[VOL[k]],e.nv,cl(e.cv/(rv||1),0,1),e.pv);if(e.ps>.01&&SORTIES[k])versOrdre(k,LOI[SORTIES[k][0]].includes('n')?'tn':'t',e.ns,cl(e.cs/(ra||1),0,1),e.ps);});
    if(au>.01){const l=lire(P.ord.t,q)*(1-co);lien(T,fx,fy+fh/2,ORD.t[0],ORD.t[1]-13,.8,GRIS,.10*au);lien(T,fx,fy+fh/2,ORD.t[0],ORD.t[1]-13,1.7,OR,.85*l*au);const b=lire(P.ord.i,q);lien(T,fx,fy+fh/2,ORD.i[0],ORD.i[1]-13,.8,GRIS,.07*au);if(b>.02)lien(T,fx,fy+fh/2,ORD.i[0],ORD.i[1]-13,1.7,OR,.85*b*au);}
    /* de l'ordre aux touches */
    for(const o of 'tin'){const [x,y,K]=ORD[o];for(const k of K){const [kx,ky,kw]=TOU[k];lien(T,x,y+13,kx+kw/2,ky+5*a[k],.9,GRIS,.16);if(b[k]>.02){lien(T,x,y+13,kx+kw/2,ky+5*a[k],2,OR,.85*b[k]);lum.push(()=>lien(T,x,y+13,kx+kw/2,ky+5*a[k],2,OR,.45*b[k]));}}}
    /* ----- les ronds ----- */
    camera(LOIN);vue(petit,64,64,LOIN[3]);route(petit,1,1.3);base.set(petit.d);
    L12.forEach(k=>{const [x,y]=CASES[k],e=etat[k],pr=cl(e.pv+e.ps,0,1),n=(e.nv*e.pv+e.ns*e.ps)/(pr||1),c=cl(e.cv+e.cs,0,1);
      const vu9=rg;if(vu9<.01)return;T.disque(x,y,R,FOND,vu9,vu9);T.anneau(x,y,R,.9,GRIS,.16*vu9);if(pr<.01)return;
      const mal=cl(lire(P.mal[k],q)/(pr||1),0,1),ct=mc(mc(TXT,ROUGE,mal),OR,c),ft=mel(mel(.34+.66*Math.sqrt(n),.5,mal),1.15,c);petit.d.set(base);
      for(const [D,w] of W4)for(const z of D.cases)if(z.k===k)trace(petit,z.im,z.r,w,ft,ct,mel(1.35,2.1,c));
      auto(petit,4);poser(T,petit,x,y,2*R-2,2*R-2,R-1,pr*mel(.42+.58*Math.sqrt(n),1,c));
      T.anneau(x,y,R,1.1,mc(GRIS,OR,c),pr*(.25+.5*c));if(n>.01)arc(T,x,y,R+1.5,cl(n,0,.999),mel(2.1,1.7,mal*(1-c)),ct,pr*mel(mel(.75,.5,mal),1,c));
      if(c>.02)lum2.push(()=>{T.anneau(x,y,R+1.5,2,OR,.55*c*pr);});});
    if(au>.01){camera([0,1,2].map(k=>mel(LOIN[k],PRES[k],g)));vue(grand,440,180-mel(0,34,g),mel(LOIN[3],PRES[3],g));route(grand,1,mel(1.3,2.2,g));if(g>.05)for(const [D,w] of W2)if(!D.vol)for(const p of D.v.piecesDevant||[]){const z=pn(Pi.pt(D.v.s+p.d,p.lat*(D.v.dessous?-1:1),1.5*(D.v.dessous?-1:1)));if(z)grand.disque(grand.x(z),grand.y(z),cl(2.6*grand.foc/z[2],1.1,4),OR,.40*w*vis*g,0);}
      /* un trait en travers de la route tous les 100 m : le defilement est celui de la voiture */
      if(g>.05)for(let k=Math.ceil((s-150)/100);k*100<s+1500;k++){const x=k*100;if(x<0||x>Pi.L-8||Pi.trou(x))continue;const a9=pn(Pi.pt(x,-Pi.demi)),b9=pn(Pi.pt(x,Pi.demi));if(a9&&b9)grand.seg(grand.x(a9),grand.y(a9),grand.x(b9),grand.y(b9),cl(.5*grand.foc/a9[2],.7,1.6),GRIS,.5*g*vis*Math.exp(-Math.max(0,x-s)/600)*lisse(-150,-60,x-s));}
      ligne(grand,1.05*(1-.7*co),mel(2,2.6,g));auto(grand,mel(4,7,g));poser(T,grand,fx,fy,fw-2,fh-2,frd,au);contour(T,fx,fy,fw,fh,frd,1.2,mc(GRIS,OR,1-co),au*.7);
      /* ce qu'il mesure de la route, relie a l'endroit mesure : les 8 distances (30 a 550 m) et les deux bords */
      if(g>.05){const sg=A.v.dessous?-1:1,ou=(d,lat)=>{const x=s+d;if(x>Pi.L-8)return null;const z=pn(Pi.pt(x,lat*sg));if(!z)return null;const X=grand.x(z)-440+fx,Y=grand.y(z)-180+fy;return Math.abs(X-fx)<fw/2-12&&Math.abs(Y-fy)<fh/2-8?[X,Y]:null;};
        for(const j of deGroupe(0,1)){const z=j<8?ou(DIST[j],0):ou(45,j===8?Pi.demi:-Pi.demi);if(!z)continue;const l=g*au*vis*(1-co);lien(T,ME[j].x,YE+9,z[0],z[1]-4,1,OR,l*(.13+.55*Math.pow(m[j],.8)));T.disque(z[0],z[1],3.6,OR,l*(.35+.6*m[j]),l);}}}
    /* ----- les mesures ----- */
    ME.forEach((z,j)=>{const l=m[j]*(z.g<3?au:z.g===5?env:1);T.disque(z.x,YE,9,mc(FOND,OR,.08+.75*l),1,1);T.anneau(z.x,YE,9,1.1,mc(GRIS,OR,l),.5+.5*l);});
    GR.forEach((z,k)=>{const w=k<3?au:k===5?env:1;texte(T,z[0],z.cx,YE-40,2,mc(GRIS,TXT,mel(.1,.9,w)),mel(.55,1,w),.5);});
    /* ----- les ordres ----- */
    for(const o of 'tin'){const [x,y]=ORD[o],l=lire(P.ord[o],q);T.disque(x,y,13,mc(FOND,OR,.08+.80*l),1,1);T.anneau(x,y,13,1.3,mc(GRIS,OR,l),.6+.4*l);const w=o==='i'?lisse(.5,.9,env):1;texte(T,NORD[o],o==='t'?x-24:x+24,y-7,2,mc(GRIS,TXT,mel(.45,1,l)),w,o==='t'?1:0);if(o==='i')texte(T,FREIN,x+24,y-7,2,mc(GRIS,TXT,mel(.45,1,l)),1-lisse(.1,.5,env));}
    /* ----- les textes ----- */
    const si=lisse(.35,.65,env+se);texte(T,"CE QU'IL SIMULE",CX,34,3,TXT,.92*lisse(.5,1,si),.5);texte(T,"CE QU'IL VISE",CX,34,3,TXT,.92*(1-lisse(0,.5,si)),.5);
    for(const z of P.noms){const g9=lisse(z.a,z.a+2,q)*(1-lisse(z.b-2,z.b,q));if(g9>.01)texte(T,z.n,CX,74,2,mc(TXT,OR,.75),.96*g9,.5);}
    const nb=P.parSec[Math.floor(i/5)*5],vu=lire(P.S,q)*lisse(5,30,lire(P.parSecL,q));if(vu>.01&&nb&&(t>.6||P.actif[i])){texte(T,nb+' SIMULATIONS',1886,744,2,TXT,.92*vu,1);texte(T,'PAR SECONDE',1886,768,2,mc(GRIS,TXT,.5),.92*vu,1);}
    /* ----- les touches : comme expert-panneau.js ----- */
    LT.forEach(k=>{const [x,y,w,h]=TOU[k],e=5*a[k],l=b[k];T.quad([x,y+e,x+w,y+e,x+w,y+h+7,x,y+h+7],[0,1,2].map(z=>FOND[z]),1);rect(T,x,y+7,w,h,mc(FOND,GRIS,.16),1);rect(T,x,y+e,w,h,mc(mc(FOND,GRIS,.10),OR,.62*l),1);cadre(T,x,y+e,w,h,1.5,mc(GRIS,OR,l),.75+.25*l);
      if(k==='N')texte(T,'ESPACE',x+w/2,y+e+h/2-13,4,l>.4?FOND:mc(GRIS,TXT,mel(.35,1,cl(l/.3,0,1))),1,.5);else T.dessin(FL[k].map(z=>[x+w/2+z[0],y+e+h/2+z[1],x+w/2+z[2],y+e+h/2+z[3]]),2.6,mc(GRIS,TXT,.45+.55*l),1);});
    T.seg(X0,0,X0,1080,1.5,GRIS,.45);
    const pal=P.palier(f);if(pal!=null)texte(T,'PALIER '+pal,40,34,3,OR,1,0);
    if(P.kmh&&P.kmh.length){const k=String(P.kmh[cl(Math.floor(t*60/12),0,P.kmh.length-1)]).replace(/\B(?=(\d{3})+$)/g,' ');texte(T,k+' KM/H',920,34,3,TXT,1,1);}
    T.seg(0,91,X0,91,1.5,GRIS,.45);
    return F.finirNet(T,t,()=>{for(const z of lum)z();if(rg>.01)for(const [x,y] of CASES)T.disque(x,y,R,FOND,0,rg);for(const z of lum2)z();for(const k of LT){const [x,y,w,h]=TOU[k];if(b[k]>.02)rect(T,x,y+5*a[k],w,h,OR,.5*b[k]);}},LT.map(k=>[TOU[k][0],TOU[k][1]+5*a[k],TOU[k][2],TOU[k][3]]));};}
module.exports={preparer};
F.lancer(__filename,DUREE,scene);
