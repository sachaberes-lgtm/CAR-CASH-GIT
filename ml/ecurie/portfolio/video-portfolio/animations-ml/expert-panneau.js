/* ===== L'EXPERT, ECRAN PARTAGE : LE PANNEAU DE DROITE (25/12/2026, Sacha : « on voit les touches sur le clavier avec l'espace et les fleches [...]
   comment il reflechit » ; puis, valide par Sacha : les trajectoires qu'il imagine et celle qu'il choisit, a la place d'un reseau de neurones) =====
   A gauche, le film du vrai jeu (studio) ; ici, la moitie droite, a la vitesse reelle, calee image par image sur la MEME course.
   Tout vient de outils/decisions-expert.js --traces (20 decisions par seconde) :
     la route      la vraie piste du jeu, vue de derriere la voiture ; les pieces qu'il voit devant lui ;
     en vol        le TRACE de chaque manoeuvre que son simulateur joue jusqu'a la pose ou au choc. Plus il la note bien, plus elle est claire ;
                   celles qui finissent mal sont rouges ; celle qu'il choisit est en or. Les barres = leurs notes (pleine = 100) ;
     au sol        en or, le chemin vers la ligne qu'il vise ; quand il pense a couper, les vols qu'il imagine depuis chaque bord ;
     en bas        SES TOUCHES : les vraies, image par image.
   Simplifie : entre deux decisions, les traces se fondent l'un dans l'autre et l'or passe d'une manoeuvre a l'autre en 0,1 s ; une touche relachee
   s'eteint en un peu plus de 0,1 s ; quatre traces rouges au plus ; un trace qui tourne en rond s'arrete apres un peu plus d'un demi-tour ; la voiture est un point ; le chemin au sol est la loi de conduite du pilote (rejoindre sa ligne en 0,9 s),
   pas un trace simule ; la manoeuvre « garder les memes touches » n'est pas dessinee (elle double toujours une autre).
   usage : node expert-panneau.js --donnees <dossier avec expert-decisions.json.gz> --sortie panneau.mp4 [--coeurs 2] [--image 60 --png im%d.png]
   DE=340 DUREE=96.5 : la fenetre de la course (s). Avec le sons.json du film dans <dossier>, le bandeau du haut porte aussi le compteur du jeu.
   Le tout s'assemble par expert-ecran-partage/assembler.sh. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const F=require('./outils/film'),{cl,lisse,mel,mc,FOND,GRIS,OR,TXT,ROUGE,nor,sous,plus,vec,sca,fond,texte,larg,adoucir,lire}=F;
const DE=+(process.env.DE||340),DUREE=+(process.env.DUREE||96.5),X0=960,CX=1440,W=1920,H=1080,BAS=700;
const MAN=[['gauche','VIRER À GAUCHE'],['versRoute','REVENIR SUR LA ROUTE'],['versRoutePlane','REVENIR AVEC LA NITRO'],['viser','VISER PLUS BAS'],['viserPlane','VISER PLUS BAS'],['rien','TOUT DROIT'],
  ['plane','PLANER'],['planeCabre','PLANER'],['cabre','LEVER LE NEZ'],['pique','PIQUER'],['droite','VIRER À DROITE']],NM=MAN.length,IDX={};MAN.forEach((m,i)=>IDX[m[0]]=i);
const SOL=NM,FREIN=NM+1,COUPE=NM+2,NOMS=MAN.map(m=>m[1]).concat(['SUIVRE LA ROUTE','FREINER','COUPER PAR LE BORD']);
const MAL={choc:1,air:1,fond:1},BIEN={pose:1,portail:1,levre:1};
/* ----- le clavier : fleches a gauche, espace a droite ; x, y, largeur, hauteur ----- */
const K9=104,E9=12,KX=1062,KY=806,TOU={H:[KX+K9+E9,KY,K9,K9],G:[KX,KY+K9+E9,K9,K9],B:[KX+K9+E9,KY+K9+E9,K9,K9],D:[KX+2*(K9+E9),KY+K9+E9,K9,K9],N:[KX+3*K9+2*E9+44,KY+K9+E9,360,K9]};
const LT=Object.keys(TOU);
/* la piste relevee : dix nombres par point (place, cote, haut, trou) */
class Piste{constructor(p){this.p=p;this.n=p.pts.length/10;this.pas=p.pas;this.demi=p.demi;this.L=p.L;}
  pt(s,lat,h=0){const x=cl(s/this.pas,0,this.n-1.001),i=x|0,t=x-i,o=[0,0,0],a=this.p.pts;for(let k=0;k<3;k++){const v=j=>a[j*10+k]+a[j*10+3+k]*lat+a[j*10+6+k]*h;o[k]=mel(v(i),v(i+1),t);}return o;}
  trou(s){return this.p.pts[Math.round(cl(s/this.pas,0,this.n-1))*10+9];}}

function preparer(dir,o={}){   /* o.tout : garder toutes les manoeuvres (expert-simulations.js, une case par manoeuvre) */
  const J=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir,'expert-decisions.json.gz')))),i0=Math.round((DE-1.5)*60),i1=Math.round((DE+DUREE+1.5)*60);
  if(!J.dit.memes_touches)throw new Error('les touches ne sont pas celles du rejeu');
  const Q=J.decisions.filter(d=>d.v.image>=i0&&d.v.image<=i1);
  if(!Q.length||Q[0].v.image>i0+3||Q[Q.length-1].v.image<i1-3)throw new Error('decisions absentes de la fenetre '+DE+' + '+DUREE);
  if(!Q[0].c)throw new Error('traces absents : decisions-expert.js --traces');
  const base=Q[0].v.image,N=NOMS.map(()=>[]),C=NOMS.map(()=>[]),choix=[],vol=[];
  for(const d of Q){const v=d.v,p=d.p||{},enVol=v.mode==='vol',note=new Array(NOMS.length).fill(0);let ch=-1;
    d.vol=enVol;d.ray=[];
    if(enVol){for(const r of p.rayons||[]){const i=IDX[r[0]];if(i!==undefined)note[i]=cl(r[3]/100,0,1);}ch=IDX[p.facon]!==undefined?IDX[p.facon]:-1;
      const vus={};for(const x of d.tr){const i=IDX[x[0]];if(x.length<5||i===undefined||vus[i])continue;vus[i]=1;d.ray.push({i,cle:i,issue:x[1],k:x[2],p:x[3],e:x[4]});}
      /* une manoeuvre qui demande les touches deja tenues n'est pas rejouee par le simulateur : c'est le trace de « tenu » */
      const te=d.tr.find(x=>x[0]==='tenu');if(te)for(const r of p.rayons||[]){const i=IDX[r[0]];if(i!==undefined&&!vus[i]){vus[i]=1;d.ray.push({i,cle:i,issue:r[1],k:te[2],p:te[3],e:te[4]});}}}
    else{ch=p.sortie?COUPE:d.o.manche===1?FREIN:SOL;let cote=0;
      for(const x of d.tr){if(x[0]==='>'){cote=x[2]?(x[1]===1?1:x[1]===2?-1:0):0;continue;}if(!cote||x.length<5||IDX[x[0]]===undefined)continue;
        d.ray.push({i:-1,cote,cle:x[0]+cote,issue:x[1],k:x[2],p:x[3],e:x[4],pris:!!(p.sortie&&p.sortie.cote===cote&&p.sortie.facon===x[0])});}}
    N.forEach((L,i)=>L.push(note[i]));C.forEach((L,i)=>L.push(i===ch?1:0));choix.push(ch);vol.push(enVol?1:0);}
  /* rester lisible : quatre traces rouges au plus a la fois (les memes d'une decision a l'autre tant qu'ils restent rouges) ; un trace non choisi qui
     tourne en rond s'efface apres un peu plus d'un demi-tour, sans croix, puisque son point de chute n'est plus montre */
  let gardes=[];for(const d of Q){const R=d.ray.filter(r=>MAL[r.issue]&&!r.pris&&!(r.i>=0&&r.i===IDX[(d.p||{}).facon])),cles=R.map(r=>r.cle);gardes=gardes.filter(c=>cles.includes(c));for(const c of cles)if((o.tout||gardes.length<4)&&!gardes.includes(c))gardes.push(c);
    d.ray=d.ray.filter(r=>!R.includes(r)||gardes.includes(r.cle));
    for(const r of d.ray){r.n=0;if(BIEN[r.issue]||r.pris)continue;let tour=0,p=null;const nb=Math.ceil(r.k/6);for(let k=1;k<nb&&k*3+2<r.p.length;k++){const s=nor([0,1,2].map(z=>r.p[k*3+z]-r.p[k*3-3+z]));if(p)tour+=Math.acos(cl(sca(p,s),-1,1));p=s;if(tour>3.6){r.n=k;break;}}}}
  /* le nom de la manoeuvre choisie : jamais au-dela de son choix ; un choix de moins de 0,4 s, illisible, ne s'ecrit pas */
  const seg=[];choix.forEach((c,i)=>{const d=seg[seg.length-1],n=c<0?null:NOMS[c];if(d&&d.n===n)d.b=i+1;else seg.push({n,a:i,b:i+1});});
  const noms=[];for(const s of seg){if(!s.n||s.b-s.a<8)continue;const d=noms[noms.length-1];if(d&&d.n===s.n&&s.a-d.b<4)d.b=s.b;else noms.push({n:s.n,a:s.a,b:s.b});}
  /* une figure : son nom a cote de la voiture, de l'ordre du pilote jusqu'a ce que le jeu la dise finie */
  const figs=[];Q.forEach((d,i)=>{const e=d.v.vol&&d.v.vol.figure&&d.v.vol.figure.enCours>0,g=d.o.geste==='figure',z=figs[figs.length-1];
    if(g&&!(z&&z.b>=i)){const ev=J.evenements.find(x=>x[1]==='fig'&&x[0]*60>=d.v.image&&x[0]*60<d.v.image+60);if(ev)figs.push({n:String(ev[2]).toUpperCase(),a:i,b:i+8});}
    else if(e&&z&&i-z.b<=2)z.b=i+1;});
  /* la camera : derriere la voiture, dans son sens de marche, son toit en haut ; lissee sur 0,5 s, jamais a travers un portail */
  const cam=[],G=[];let a=0;for(let i=1;i<=Q.length;i++)if(i===Q.length||Q[i].piste!==Q[i-1].piste){G.push([a,i]);a=i;}
  for(const [a,b] of G){const S=Q.slice(a,b),L=k=>S.map(d=>{const c=d.c,n=Math.hypot(c[6],c[7],c[8])||1;return k<3?c[3+k]:c[3+k]/n;}),A=[0,1,2,3,4,5].map(k=>adoucir(L(k),6));
    for(let i=0;i<S.length;i++)cam.push({u:[A[0][i],A[1][i],A[2][i]],d:[A[3][i],A[4][i],A[5][i]],bord:Math.min(i,S.length-1-i),g:a,f:b});}
  /* les touches : enfoncee ou non a chaque image ; la lueur est aux trois quarts des la premiere image, pleine a la deuxieme, et s'eteint en un peu plus de 0,1 s */
  const n=i1-i0+1,T={},A={},etat=Object.assign({},J.tenues_au_debut);let k=0;for(const c of LT){T[c]=new Uint8Array(n);A[c]=new Float32Array(n);}
  for(let f=(J.de-3)*60;f<=i1;f++){while(k<J.touches.length&&J.touches[k][0]<=f){etat[J.touches[k][1]]=J.touches[k][2]?1:0;k++;}if(f>=i0)for(const c of LT)T[c][f-i0]=etat[c]?1:0;}
  for(const c of LT){let a=0;for(let i=0;i<n;i++){a=T[c][i]?Math.max(.75,Math.min(1,a+.5)):a*Math.exp(-1/7);A[c][i]=a;}}
  /* le compteur du jeu : la colonne km/h du sons.json du film tourne (le chiffre que le jeu ecrit), relu 5 fois par seconde pour rester lisible */
  const fs9=path.join(dir,'sons.json');let kmh=null;
  if(fs.existsSync(fs9)){const I=JSON.parse(fs.readFileSync(fs9,'utf8')).voitures[0].images;let d=0;kmh=[];for(let i=0;i<I.length;i+=12){if(+I[i][3]>=0)d=Math.round(+I[i][3]);kmh.push(d);}}
  const palier=f=>{let n=null;for(const x of J.paliers){if(x[0]>f)break;n=x[1];}return n;};
  return {base,i0,kmh,palier,Q,cam,choix,noms,figs,T,A,dit:J.dit,pistes:J.pistes.map(p=>new Piste(p)),N:N.map(L=>adoucir(L,2)),C:C.map(L=>adoucir(L,1.6)),V:adoucir(vol,3)};}

const RECUL=+(process.env.RECUL||150),HAUT=+(process.env.HAUT||120),DEVANT=+(process.env.DEVANT||420),FOC=+(process.env.FOC||620),CYS=+(process.env.CYS||300);
function scene(dir){
  const P=preparer(dir);
  const rect=(T,x,y,w,h,c,i)=>T.quad([x,y,x+w,y,x+w,y+h,x,y+h],c.map(q=>q*i),i);
  const cadre=(T,x,y,w,h,e,c,i)=>{T.seg(x,y,x+w,y,e,c,i);T.seg(x+w,y,x+w,y+h,e,c,i);T.seg(x+w,y+h,x,y+h,e,c,i);T.seg(x,y+h,x,y,e,c,i);};
  const FL={G:[[16,0,-16,0],[-16,0,-4,-12],[-16,0,-4,12]],D:[[-16,0,16,0],[16,0,4,-12],[16,0,4,12]],H:[[0,16,0,-16],[0,-16,-12,-4],[0,-16,12,-4]],B:[[0,-16,0,16],[0,16,-12,4],[0,16,12,4]]};
  return function dessiner(T,t){
    fond(T,.6);const lum=[];                                       /* lum : ce qui a le droit de rayonner (la trajectoire choisie) */
    const f=(DE+t)*60,q=cl((f-P.base)/3,0,P.Q.length-1.001),i=q|0,fr=q-i,fi=cl(Math.round(f)-P.i0,0,P.T.G.length-1);
    const c=P.C.map(L=>lire(L,q)),n=P.N.map(L=>lire(L,q)),a=LT.map(k=>P.A[k][fi]),env=lire(P.V,q);
    /* ----- la scene ----- */
    const A=P.Q[i],B=P.Q[i+1],suite=A.piste===B.piste,U=suite?fr:0,mix=(x,y)=>x.map((z,k)=>mel(z,y[k],U)),ca=P.cam[i],cb=suite?P.cam[i+1]:ca,Pi=P.pistes[A.piste];
    const v=mix(A.c.slice(0,3),(suite?B:A).c.slice(0,3)),av=nor(mix(ca.d,cb.d)),up=nor(mix(ca.u,cb.u)),s=mel(A.v.s,suite?B.v.s:A.v.s,U);
    const dt=vec(av,up),ha=nor(vec(nor(dt),av)),oe=v.map((x,k)=>x-av[k]*RECUL+ha[k]*HAUT),but=v.map((x,k)=>x+av[k]*DEVANT),ax=nor(sous(but,oe)),dr=nor(vec(ax,ha)),hh=vec(dr,ax);
    const pj=p=>{const w=sous(p,oe),z=sca(w,ax);return z<6?null:[CX+FOC*sca(w,dr)/z,CYS-FOC*sca(w,hh)/z,z];};
    const vis=lisse(0,3,Math.min(ca.bord+(ca.g===0?9:0),ca.f===P.Q.length?9:ca.f-1-q));            /* un portail : la scene s'efface et revient en 0,3 s */
    if(vis>.01){
      const L=[];for(let d=-160;d<4200;d+=d<400?16:d<1500?32:64){const x=s+d;if(x<0||x>Pi.L-8)continue;L.push({d,g:pj(Pi.pt(x,-Pi.demi)),r:pj(Pi.pt(x,Pi.demi)),tr:Pi.trou(x)});}
      const S=[];for(let k=0;k<L.length-1;k++){const p=L[k],r=L[k+1];if(p.g&&p.r&&r.g&&r.r&&!p.tr&&!r.tr)S.push([p,r]);}S.sort((x,y)=>y[0].g[2]-x[0].g[2]);
      for(const [p,r] of S){const pr=lisse(45,135,Math.min(p.g[2],p.r[2],r.g[2],r.r[2])),k=Math.exp(-Math.max(0,p.g[2]-150)/1300)*vis*pr;   /* un morceau de route qui frole la camera s'efface */
        T.quad([p.g[0],p.g[1],p.r[0],p.r[1],r.r[0],r.r[1],r.g[0],r.g[1]],[.0092,.008,.0172].map(x=>x*(.4+.6*k)*pr),.92*vis*pr);
        for(const z of ['g','r'])T.seg(p[z][0],p[z][1],r[z][0],r[z][1],cl(.35*FOC/p[z][2],.8,2),GRIS,.15*vis*pr+.6*k);}
      const W2=[[A,1-U]];if(suite)W2.push([B,U]);
      /* les pieces qu'il voit devant lui */
      for(const [D,w] of W2)if(!D.vol)for(const p of D.v.piecesDevant||[]){const m=pj(Pi.pt(D.v.s+p.d,p.lat*(D.v.dessous?-1:1),1.5*(D.v.dessous?-1:1)));if(m)T.disque(m[0],m[1],cl(2.6*FOC/m[2],1.2,5),OR,.40*w*vis,0);}
      const trace=(D,r,w,i9,co,ep,entier)=>{const pts=[v],pas=6,dep=(f-D.v.image),bout=!entier&&r.n;for(let k=0;k*pas<r.k&&(!bout||k<bout);k++)if(k*pas>dep+1||r.i<0)pts.push([r.p[k*3],r.p[k*3+1],r.p[k*3+2]]);if(r.i<0)pts.shift();if(!bout)pts.push(r.e);
        /* courbe passant par les points (un tous les 1/10 s), qui palit avec le temps imagine */
        let av9=null;const n9=pts.length-1;for(let k=0;k<n9;k++){const a=pts[Math.max(0,k-1)],b=pts[k],e=pts[k+1],g=pts[Math.min(n9,k+2)],m9=k<20?3:2;
          for(let j=k?1:0;j<=m9;j++){const u=j/m9,u2=u*u,u3=u2*u,m=pj([0,1,2].map(z=>.5*(2*b[z]+(e[z]-a[z])*u+(2*a[z]-5*b[z]+4*e[z]-g[z])*u2+(3*b[z]-a[z]-3*e[z]+g[z])*u3)));
            const fo=i9*w*vis*mel(1,.3,lisse(8,45,k+u))*(r.i<0?1:mel(.15,1,lisse(0,2,k+u)))*(bout?1-lisse(n9-5,n9,k+u):1);if(m&&av9)T.seg(av9[0],av9[1],m[0],m[1],ep,co,av9[3],fo);if(m)m[3]=fo;av9=m;}}return av9;};
      /* les manoeuvres imaginees : d'abord toutes, puis la choisie par-dessus */
      for(const or of [0,1])for(const [D,w] of W2)for(const r of D.ray){
        if(r.i>=0){const z=c[r.i],mal=MAL[r.issue];
          if(!or){const m=trace(D,r,w,(mal?.30:.12+.42*n[r.i])*(1-z),mal?ROUGE:TXT,1.1);if(m&&!mal&&BIEN[r.issue])T.anneau(m[0],m[1],6,1.1,TXT,.7*w*vis*(1-z));if(m&&mal&&!r.n)T.dessin([[m[0]-5,m[1]-5,m[0]+5,m[1]+5],[m[0]-5,m[1]+5,m[0]+5,m[1]-5]],1.1,ROUGE,.6*w*vis);}
          else if(z>.02){const m=trace(D,r,w,.95*z,OR,2.4,1);lum.push(()=>trace(D,r,w,.95*z,OR,2.4,1));if(m){T.anneau(m[0],m[1],10,1.8,OR,.9*z*w*vis);T.disque(m[0],m[1],4.5,OR,.9*z*w*vis,0);}}}
        else{const mal=MAL[r.issue];if(!or&&!r.pris)trace(D,r,w,mal?.22:.34,mal?ROUGE:TXT,1.1);if(or&&r.pris){trace(D,r,w,.95,OR,2.4,1);lum.push(()=>trace(D,r,w,.95,OR,2.4,1));}}}
      /* au sol : vers la ligne qu'il vise, en 0,9 s, comme la loi de ses doigts */
      const sol=1-env;if(sol>.02&&!A.vol){const L9=D=>(D.o.ligne||0),li=mel(L9(A),suite&&!B.vol?L9(B):L9(A),U),l0=mel(A.v.lat,suite&&!B.vol?B.v.lat:A.v.lat,U),dd=suite&&!B.vol?Math.max(100,(B.v.s-A.v.s)*20):300,sg=A.v.dessous?-1:1;
        let p9=null;for(let k=0;k<=24;k++){const u=k*.09,m=pj(Pi.pt(s+dd*u,(li+(l0-li)*Math.exp(-u/.9))*sg,.5*sg));if(m&&p9)T.seg(p9[0],p9[1],m[0],m[1],2.4,OR,.85*sol*vis*(1-k/27));p9=m;}}
      const m=pj(v);if(m){T.disque(m[0],m[1],9,TXT,1*vis,1);T.anneau(m[0],m[1],15,1.6,TXT,.7*vis);}
    }
    /* la scene s'arrete au bord gauche du panneau et se fond dans le fond vers le bas */
    const borner=F9=>{for(let y=0;y<H;y++){const k=y<160?1-lisse(92,160,y):y<BAS-90?0:lisse(BAS-90,BAS,y);for(let x=0;x<(k>0?W:X0);x++){const o=(y*W+x)*3,g=x<X0?1:k;for(let z=0;z<3;z++)T.d[o+z]=mel(T.d[o+z],F9[z],g);}}};borner(FOND);
    /* ----- les notes : une barre par manoeuvre, seulement en vol ----- */
    if(env>.02)for(let k=0;k<NM;k++){const x=CX+(k-(NM-1)/2)*34,h=6+58*n[k];rect(T,x-9,BAS+4-h,18,h,mc(mc(FOND,GRIS,.55),OR,c[k]),env*(.5+.5*Math.max(c[k],n[k])));}
    texte(T,"CE QU'IL IMAGINE",CX,40,3,TXT,.92,.5);
    for(const z of P.noms){const g=lisse(z.a,z.a+2,q)*(1-lisse(z.b-2,z.b,q));if(g>.01)texte(T,z.n,CX,BAS+30,3,mc(TXT,OR,.55),.96*g,.5);}
    for(const z of P.figs){const g=lisse(z.a,z.a+2,q)*(1-lisse(z.b-1,z.b+2,q));if(g>.01){const x=CX+44,y=CYS+302,l=F.larg(z.n,3);for(let Y=y-14;Y<y+38;Y++)for(let X=x-14;X<x+l+14;X++){const m9=.92*g*lisse(0,12,Math.min(X-x+14,x+l+14-X))*lisse(0,12,Math.min(Y-y+14,y+38-Y)),o=(Y*W+X)*3;for(let q9=0;q9<3;q9++)T.d[o+q9]=mel(T.d[o+q9],FOND[q9],m9);}texte(T,z.n,x,y,3,TXT,.96*g,0);}}
    /* ----- les touches : le dessin s'enfonce avec la vraie touche ----- */
    LT.forEach((k,j)=>{const [x,y,w,h]=TOU[k],e=5*a[j],l=a[j];rect(T,x,y+7,w,h,mc(FOND,GRIS,.16),1);rect(T,x,y+e,w,h,mc(mc(FOND,GRIS,.10),OR,.62*l),1);cadre(T,x,y+e,w,h,1.5,mc(GRIS,OR,l),.75+.25*l);
      if(k==='N')texte(T,'ESPACE',x+w/2,y+e+h/2-13,4,l>.4?FOND:mc(GRIS,TXT,mel(.35,1,cl(l/.3,0,1))),1,.5);else T.dessin(FL[k].map(z=>[x+w/2+z[0],y+e+h/2+z[1],x+w/2+z[2],y+e+h/2+z[3]]),2.6,mc(GRIS,TXT,.45+.55*l),1);});
    T.seg(X0,0,X0,1080,1.5,GRIS,.45);
    /* le bandeau pose en haut du film (assembler.sh le decoupe : 960 x 92) */
    const pal=P.palier(f);if(pal!=null)texte(T,'PALIER '+pal,40,34,3,OR,1,0);
    if(P.kmh&&P.kmh.length){const k=String(P.kmh[cl(Math.floor(t*60/12),0,P.kmh.length-1)]).replace(/\B(?=(\d{3})+$)/g,' ');texte(T,k+' KM/H',920,34,3,TXT,1,1);}
    T.seg(0,91,X0,91,1.5,GRIS,.45);
    return F.finirNet(T,t,()=>{for(const z of lum)z();borner([0,0,0]);LT.forEach((k,j)=>{const [x,y,w,h]=TOU[k];if(a[j]>.02)rect(T,x,y+5*a[j],w,h,OR,.5*a[j]);});},LT.map((k,j)=>[TOU[k][0],TOU[k][1]+5*a[j],TOU[k][2],TOU[k][3]]));};}
module.exports={SOL,COUPE,FREIN,preparer,MAN,NOMS,IDX,TOU,LT,DE,DUREE};
if(!global.SANS_LANCER)F.lancer(__filename,DUREE,scene);
