/* ===== UN PREMIER BOT, ECRAN PARTAGE : SON VRAI RESEAU S'ALLUME (25/12/2026, plan M2 de la video portfolio) =====
   A gauche, le film du vrai jeu (studio) ; ici, la moitie droite, a la vitesse reelle, calee image par image sur la MEME course.
   Le bot : le champion d'octobre (ml/reel, 20/10/2026, generation 43). Son reseau tient SEUL le volant : ses liaisons de sortie coupees, il tombe a 63 m.
   Tout vient de outils/octobre.js (10 decisions par seconde) :
     en haut     ses 15 entrees ; en l'air, neuf autres capteurs s'ajoutent aux six du sol ;
     au milieu   ses 16 neurones, plus ou moins actifs ;
     en bas      SES TOUCHES : les vraies, image par image.
   Une liaison : epaisse si elle est forte ; en or quand elle pousse vraiment, a cet instant, vers ce qui s'allume au bout.
   Simplifie : les 304 liaisons y sont toutes, mais pas les 20 reglages propres aux neurones ; la sortie « volant » est dessinee comme deux touches (elle
   pousse a gauche ou a droite) ; une liaison vers une touche relachee reste pale ; la lumiere est lissee sur 0,1 s ; une touche relachee s'eteint en 0,1 s.
   usage : DE=6 DUREE=10 node reseau-panneau.js --donnees <dossier avec reseau.json (neurones/… d'octobre.js)> --sortie panneau.mp4 [--coeurs 2] [--image 60 --png im%d.png]
   Avec le sons.json du film dans <dossier>, le bandeau du haut porte le compteur du jeu. Assemblage : expert-ecran-partage/assembler.sh. */
'use strict';
const fs=require('fs'),path=require('path');
const F=require('./outils/film'),{cl,lisse,mel,mc,FOND,GRIS,OR,TXT,fond,texte,adoucir,lire}=F;
const DE=+(process.env.DE||6),DUREE=+(process.env.DUREE||10),X0=960,CX=1440,NI=15,NH=16,PAS=6;
const K9=104,E9=12,KX=1062,KY=806,TOU={H:[KX+K9+E9,KY,K9,K9],G:[KX,KY+K9+E9,K9,K9],B:[KX+K9+E9,KY+K9+E9,K9,K9],D:[KX+2*(K9+E9),KY+K9+E9,K9,K9],N:[KX+3*K9+2*E9+44,KY+K9+E9,360,K9]},LT=Object.keys(TOU);
/* les touches : la sortie qui les commande, et dans quel sens */
const SOR={G:[0,1],D:[0,-1],H:[1,1],N:[2,1],B:[3,1]};
/* les entrees, rangees par ce qu'elles regardent */
const GR=[['ROUTE',[5,6,2]],['VITESSE',[0,3]],['VIDE',[1]],['EN VOL',[4,7,8,9,10,11,12,13,14]]],YE=190,YN=480;
const XE=[];{const la=GR.map(g=>Math.max((g[1].length-1)*(g[1].length>5?38:46),g[0].length*16)),ec=62;let x=CX-(la.reduce((a,b)=>a+b,0)+ec*(GR.length-1))/2;
  GR.forEach((g,k)=>{const p=g[1].length>5?38:46;g.cx=x+la[k]/2;g[1].forEach((e,i)=>XE[e]=g.cx+(i-(g[1].length-1)/2)*p);x+=la[k]+ec;});}

function preparer(dir){
  const J=JSON.parse(fs.readFileSync(path.join(dir,'reseau.json'),'utf8')),S=J.serie,w=J.w,b2=NI*NH+NH,i0=Math.round(DE*60),n=Math.round(DUREE*60)+1;
  const COUPE=J.coupe==='sorties';if(J.coupe&&!COUPE)throw new Error('coupure inconnue : '+J.coupe);   /* coupe : les 64 liaisons neurones -> touches valent zero, on n'en dessine que les bouts */
  if(S[S.length-1].f<i0+n-PAS)throw new Error('la course s\'arrete avant la fin de la fenetre');
  /* le controle : les touches relues dans le fichier sont bien celles que le reseau calcule */
  for(const d of S)for(const k of LT){const [o,s]=SOR[k],v=d.o[o]*s,att=k==='G'||k==='D'?v>.33:v>0;if(!!d.k[k]!==att&&Math.abs(v-(k==='G'||k==='D'?.33:0))>2e-4)throw new Error('touche '+k+' differente du calcul a l\'image '+d.f);}
  const eN=[],nT=[],ent=[],neu=[];
  for(let j=0;j<NH;j++){neu.push(S.map(d=>Math.abs(d.h[j])));for(let i=0;i<NI;i++)eN.push({i,j,p:Math.abs(w[j*NI+i]),l:S.map(d=>Math.max(0,w[j*NI+i]*d.x[i]*Math.sign(d.h[j])))});
    for(const k of LT){const [o,s]=SOR[k];nT.push({k,j,p:Math.abs(w[b2+o*NH+j]),l:S.map(d=>Math.max(0,w[b2+o*NH+j]*d.h[j]*s))});}}
  for(let i=0;i<NI;i++)ent.push(S.map(d=>Math.abs(d.x[i])));
  const haut=L=>{const v=L.flatMap(q=>q.l).filter(x=>x>0).sort((a,b)=>a-b);return v[Math.floor(v.length*.97)];},mE=haut(eN),mT=haut(nT),pE=Math.max(...eN.map(q=>q.p)),pT=Math.max(...nT.map(q=>q.p));
  for(const q of eN){q.l=adoucir(q.l.map(x=>Math.min(1,x/mE)),1);q.p/=pE;}for(const q of nT){q.l=COUPE?q.l.map(()=>0):adoucir(q.l.map(x=>Math.min(1,x/mT)),1);q.p=COUPE?.35:q.p/pT;}
  /* les neurones ranges pour que les traits se croisent le moins : selon les touches vers lesquelles ils poussent en moyenne */
  const cX=k=>TOU[k][0]+TOU[k][2]/2,som=L=>L.reduce((a,b)=>a+b,0),bar=[...Array(NH).keys()].map(j=>{let a=0,b=0;for(const q of nT)if(q.j===j){const v=som(q.l);a+=v*cX(q.k);b+=v;}return a/(b||1);});
  const XN=[];[...Array(NH).keys()].sort((a,b)=>bar[a]-bar[b]).forEach((j,r)=>XN[j]=CX+(r-(NH-1)/2)*54);
  /* les touches, image par image : meme lueur que le panneau de l'expert */
  const T={},A={};for(const c of LT){T[c]=new Uint8Array(n);A[c]=new Float32Array(n);let a=0;for(let f=Math.max(0,i0-60);f<i0+n;f++){const v=S[Math.min(S.length-1,Math.floor(f/PAS))].k[c];a=v?Math.max(.75,Math.min(1,a+.5)):a*Math.exp(-1/7);if(f>=i0){T[c][f-i0]=v;A[c][f-i0]=a;}}}
  const fs9=path.join(dir,'sons.json');let kmh=null;
  if(fs.existsSync(fs9)){const I=JSON.parse(fs.readFileSync(fs9,'utf8')).voitures[0].images;let d=0;kmh=[];for(let i=0;i<I.length;i+=12){if(+I[i][3]>=0)d=Math.round(+I[i][3]);kmh.push(d);}}
  return {COUPE,eN,nT,XN,T,A,kmh,i0,ent:ent.map(L=>adoucir(L,1)),neu:neu.map(L=>adoucir(L,1)),vol:adoucir(S.map(d=>d.x[4]),3)};}

function scene(dir){
  const P=preparer(dir),rect=(T,x,y,w,h,c,i)=>T.quad([x,y,x+w,y,x+w,y+h,x,y+h],c.map(q=>q*i),i);
  const cadre=(T,x,y,w,h,e,c,i)=>{T.seg(x,y,x+w,y,e,c,i);T.seg(x+w,y,x+w,y+h,e,c,i);T.seg(x+w,y+h,x,y+h,e,c,i);T.seg(x,y+h,x,y,e,c,i);};
  const FL={G:[[16,0,-16,0],[-16,0,-4,-12],[-16,0,-4,12]],D:[[-16,0,16,0],[16,0,4,-12],[16,0,4,12]],H:[[0,16,0,-16],[0,-16,-12,-4],[0,-16,12,-4]],B:[[0,-16,0,16],[0,16,-12,4],[0,16,12,4]]};
  return function dessiner(T,t){
    fond(T,.6);const lum=[],f=(DE+t)*60,q=f/PAS,fi=cl(Math.round(f)-P.i0,0,P.T.G.length-1),a={};for(const k of LT)a[k]=P.A[k][fi];
    /* une courbe en S, du haut vers le bas (T.liaison ne sait tracer que de gauche a droite) */
    const vo=lire(P.vol,q),lien=(x0,y0,x1,y1,p,l,g=1,bout=0)=>{const b=(.05+.20*Math.pow(p,1.4))*g,ep=.7+1.9*Math.pow(p,1.5),c=[0,1,2].map(k=>GRIS[k]*b*(1-.7*l)+OR[k]*.62*l),n=14;let xa=x0,ya=y0;for(let k=1;k<=n;k++){const u=k/n,x=mel(x0,x1,u*u*(3-2*u)),y=mel(y0,y1,u);if(bout&&k>5&&k<12){xa=x;ya=y;continue;}T.seg(xa,ya,x,y,ep,c,bout?(k<=5?1-(k-1)/5:(k-11)/3)*1.4:1);if(l>.25)lum.push([xa,ya,x,y,ep,.62*(l-.25)/.75]);xa=x;ya=y;}};
    for(const z of P.eN){const l=lire(z.l,q);lien(XE[z.i],YE+11,P.XN[z.j],YN-15,z.p,Math.pow(l,1.3)*(.35+.65*lire(P.neu[z.j],q)),z.i===4||z.i>6?mel(.4,1,vo):1);}
    /* une liaison finit sur sa touche ; celle du bas passe derriere celle du haut, ses traits aussi */
    for(const z of P.nT){const [x,y,w]=TOU[z.k],l=lire(z.l,q);lien(P.XN[z.j],YN+15,x+w/2+(z.k==='N'?(z.j-7.5)*9:(z.j-7.5)*3),y+5*a[z.k],z.p,Math.pow(l,1.2)*(.16+.84*a[z.k]),1,P.COUPE);}
    for(let i=0;i<NI;i++){const v=lire(P.ent[i],q);T.disque(XE[i],YE,10,mc(FOND,OR,.10+.75*v),1,1);T.anneau(XE[i],YE,10,1.2,mc(GRIS,OR,v),.55+.45*v);}
    for(let j=0;j<NH;j++){const v=Math.pow(lire(P.neu[j],q),1.6);T.disque(P.XN[j],YN,14,mc(FOND,OR,.08+.80*v),1,1);T.anneau(P.XN[j],YN,14,1.3,mc(GRIS,OR,v),.6+.4*v);}
    GR.forEach((g,k)=>texte(T,g[0],g.cx,YE-48,2,mc(GRIS,TXT,k===3?mel(.15,.9,vo):.9),k===3?mel(.6,1,vo):1,.5));
    texte(T,"CE QU'IL VOIT",CX,40,3,TXT,.92,.5);
    LT.forEach(k=>{const [x,y,w,h]=TOU[k],e=5*a[k],l=a[k];T.quad([x,y+e,x+w,y+e,x+w,y+h+7,x,y+h+7],[0,1,2].map(z=>FOND[z]),1);rect(T,x,y+7,w,h,mc(FOND,GRIS,.16),1);rect(T,x,y+e,w,h,mc(mc(FOND,GRIS,.10),OR,.62*l),1);cadre(T,x,y+e,w,h,1.5,mc(GRIS,OR,l),.75+.25*l);
      if(k==='N')texte(T,'ESPACE',x+w/2,y+e+h/2-13,4,l>.4?FOND:mc(GRIS,TXT,mel(.35,1,cl(l/.3,0,1))),1,.5);else T.dessin(FL[k].map(z=>[x+w/2+z[0],y+e+h/2+z[1],x+w/2+z[2],y+e+h/2+z[3]]),2.6,mc(GRIS,TXT,.45+.55*l),1);});
    T.seg(X0,0,X0,1080,1.5,GRIS,.45);
    if(P.kmh&&P.kmh.length){const k=String(P.kmh[cl(Math.floor(t*60/12),0,P.kmh.length-1)]).replace(/\B(?=(\d{3})+$)/g,' ');texte(T,k+' KM/H',920,34,3,TXT,1,1);}
    T.seg(0,91,X0,91,1.5,GRIS,.45);
    return F.finirNet(T,t,()=>{for(const z of lum)T.seg(z[0],z[1],z[2],z[3],z[4],OR,z[5]);for(const k of LT){const [x,y,w,h]=TOU[k];if(a[k]>.02)rect(T,x,y+5*a[k],w,h,OR,.5*a[k]);}},LT.map(k=>[TOU[k][0],TOU[k][1]+5*a[k],TOU[k][2],TOU[k][3]]));};}
module.exports={preparer};
F.lancer(__filename,DUREE,scene);
