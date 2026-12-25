/* ===== L'EXPERT, ECRAN PARTAGE : LE PANNEAU DE DROITE (25/12/2026, Sacha : « on voit les touches sur le clavier avec l'espace et les fleches, et
   le systeme de neurones qui s'active, comment il reflechit ») =====
   A gauche, le film du vrai jeu (studio) ; ici, la moitie droite, a la vitesse reelle, calee image par image sur la MEME course.
   CE N'EST PAS UN RESEAU DE NEURONES, et le panneau ne le dit pas : les deux petits reseaux de l'expert ont toutes leurs sorties a zero, les couper ne
   change aucune touche (outils/decisions-expert.js --reseaux coupes). Ce qui est dessine est ce qui decide vraiment :
     1re rangee  CE QU'IL VOIT      : 6 nombres lus par le pilote ;
     2e rangee   CE QU'IL IMAGINE   : les manoeuvres qu'il compare. En vol, il simule chacune jusqu'a la pose ou au choc et lui donne une note : l'eclat du
                                      point est cette note (100 = une pose droite). Au sol : suivre la route, freiner, ou couper par un bord ;
     en bas      SES TOUCHES        : les vraies touches, image par image.
   Une liaison existe seulement si le code du pilote se sert de cette valeur pour cette manoeuvre ; elle s'allume quand la manoeuvre est examinee.
   Simplifie : les valeurs (20 par seconde) sont lissees sur 0,1 s et une touche relachee s'eteint en un peu plus de 0,1 s, pour que rien ne clignote ;
   « planer » reunit deux manoeuvres, « viser plus bas » aussi.
   usage : node expert-panneau.js --donnees <dossier avec expert-decisions.json.gz> --sortie panneau.mp4 [--coeurs 2] [--image 60 --png im%d.png]
   DE=340 DUREE=96.5 : la fenetre de la course (s). Avec le sons.json du film dans <dossier>, le bandeau du haut porte aussi le compteur du jeu.
   Le tout s'assemble par expert-ecran-partage/assembler.sh. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const F=require('./outils/film'),{cl,lisse,mel,cloche,mc,FOND,GRIS,OR,TXT,texte,larg,adoucir,lire}=F;
const DE=+(process.env.DE||340),DUREE=+(process.env.DUREE||96.5),X0=960,CX=1440;
/* ----- la 2e rangee : de gauche a droite, comme les manoeuvres ; sol = au sol ; t = les touches qu'elle commande (releve de ses ordres) ; v = ce que le code lit pour elle (indices de VOIT) ----- */
const VOIT=['ROUTE','BORD','PIÈCES','VITESSE','NITRO','AIR'];
const MAN=[
  {n:'COUPER À GAUCHE',t:'GDN',sol:1,v:[0,1,3],g:[[-1,.9],[-1,.2],[-.6,-.5],[.2,-.9]]},
  {n:'VIRER À GAUCHE',t:'G',f:['gauche'],v:[0,3,5],g:[[.5,1],[.4,.1],[-.2,-.5],[-1,-.7]]},
  {n:'PIQUER',t:'H',f:['pique'],v:[0,3,5],g:[[-.9,-.8],[-.1,-.6],[.5,0],[.8,.9]]},
  {n:'REVENIR SUR LA ROUTE',t:'GDHB',f:['versRoute'],v:[0,3,5],g:[[-.9,-.7],[.3,-.9],[.7,0],[-.1,.8]]},
  {n:'SUIVRE LA ROUTE',t:'GDN',sol:1,v:[0,1,2,3,4],g:[[0,1],[.35,.35],[-.35,-.35],[0,-1]]},
  {n:'FREINER',t:'GDB',sol:1,v:[0,3],g:[[-.8,.55],[.8,.55],[0,.55],[0,-.8]]},
  {n:'TOUT DROIT',t:'',f:['rien'],v:[0,3,5],g:[[0,1],[0,.3],[0,-.3],[0,-1]]},
  {n:'REVENIR AVEC LA NITRO',t:'GDHBN',f:['versRoutePlane'],v:[0,3,4,5],g:[[.9,-.7],[-.3,-.9],[-.7,0],[.1,.8]]},
  {n:'PLANER',t:'BN',f:['plane','planeCabre'],v:[0,3,4,5],g:[[-1,.4],[-.3,-.2],[.4,-.3],[1,-.2]]},
  {n:'LEVER LE NEZ',t:'B',f:['cabre'],v:[0,3,5],g:[[-.9,.8],[-.1,.6],[.5,0],[.8,-.9]]},
  {n:'VISER PLUS BAS',t:'GDHBN',f:['viser','viserPlane'],v:[0,3,5],g:[[-1,-.7],[-.2,-.6],[.3,.1],[.4,1]]},
  {n:'VIRER À DROITE',t:'D',f:['droite'],v:[0,3,5],g:[[-.5,1],[-.4,.1],[.2,-.5],[1,-.7]]},
  {n:'COUPER À DROITE',t:'GDN',sol:1,v:[0,1,3],g:[[1,.9],[1,.2],[.6,-.5],[-.2,-.9]]}];
const NM=MAN.length,DE_FACON={};MAN.forEach((m,i)=>(m.f||[]).forEach(f=>DE_FACON[f]=i));
const Y1=205,Y2=470,XV=VOIT.map((_,i)=>CX+(i-2.5)*146),XM=MAN.map((_,i)=>CX+(i-(NM-1)/2)*68);
/* ----- le clavier : fleches a gauche, espace a droite ; x, y, largeur, hauteur ----- */
const K9=104,E9=12,KX=1062,KY=798,TOU={H:[KX+K9+E9,KY,K9,K9],G:[KX,KY+K9+E9,K9,K9],B:[KX+K9+E9,KY+K9+E9,K9,K9],D:[KX+2*(K9+E9),KY+K9+E9,K9,K9],N:[KX+3*K9+2*E9+44,KY+K9+E9,360,K9]};
const LT=Object.keys(TOU);

function preparer(dir){
  const J=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir,'expert-decisions.json.gz')))),i0=Math.round((DE-1.5)*60),i1=Math.round((DE+DUREE+1.5)*60);
  if(!J.dit.memes_touches)throw new Error('les touches ne sont pas celles du rejeu');
  const Q=J.decisions.filter(d=>d.v.image>=i0&&d.v.image<=i1);
  if(!Q.length||Q[0].v.image>i0+3||Q[Q.length-1].v.image<i1-3)throw new Error('decisions absentes de la fenetre '+DE+' + '+DUREE);
  const base=Q[0].v.image,V=VOIT.map(()=>[]),N=MAN.map(()=>[]),C=MAN.map(()=>[]),choix=[],mode=[];
  for(const d of Q){const v=d.v,p=d.p||{},vol=v.mode==='vol',px=vol&&v.vol&&v.vol.proche,note=new Array(NM).fill(0);let ch=-1;
    const b=vol?0:cl((Math.abs(v.lat||0)/(v.demi||28)-.25)/.7,0,1);
    const val=[vol?(px?Math.exp(-Math.hypot(Math.max(0,Math.abs(px.lat)-(v.demi||28)),px.haut)/70):0):cl(.18+((p.k&&p.k.force)||0)/.7,0,1),b,vol?0:(p.k&&p.k.but!=null?1:0),cl((v.vitesse||0)/900,0,1),cl((v.nitro||0)+(v.reserve||0),0,1),vol?cl(((v.vol&&v.vol.air&&v.vol.air.reste!=null?v.vol.air.reste:(v.vol||{}).reste)||0)/6,0,1):0];
    if(vol){for(const r of p.rayons||[]){const i=DE_FACON[r[0]];if(i!==undefined)note[i]=Math.max(note[i],cl(r[3]/100,0,1));}ch=DE_FACON[p.facon]!==undefined?DE_FACON[p.facon]:-1;}
    else{const frein=d.o.manche===1,s=p.sortie;note[4]=frein?.45:.9;note[5]=frein?.9:0;
      for(const [c,i] of [['gauche',0],['droite',12]]){const X=p.sorties&&p.sorties[c];if(!X)continue;let m=.10;for(const r of X.r)if((r[1]==='pose'||r[1]==='portail')&&r[4]&&!r[5])m=Math.max(m,r[1]==='portail'?.8:.2+.7*cl((r[3]||0)/600,0,1));note[i]=m;}
      ch=s?(s.cote>0?0:12):frein?5:4;}
    V.forEach((L,i)=>L.push(val[i]));N.forEach((L,i)=>L.push(note[i]));C.forEach((L,i)=>L.push(i===ch?1:0));choix.push(ch);mode.push(vol?1:0);}
  /* le nom de la manoeuvre choisie : jamais au-dela de son choix ; un choix de moins de 0,4 s, illisible, ne s'ecrit pas */
  const seg=[];choix.forEach((c,i)=>{const d=seg[seg.length-1];if(d&&d.c===c)d.b=i+1;else seg.push({c,a:i,b:i+1});});
  const noms=[];for(const s of seg){if(s.c<0||s.b-s.a<8)continue;const d=noms[noms.length-1];if(d&&d.c===s.c&&s.a-d.b<4)d.b=s.b;else noms.push({c:s.c,a:s.a,b:s.b});}
  /* les touches : enfoncee ou non a chaque image ; la lueur monte en 2 images et s'eteint en un peu plus de 0,1 s */
  const n=i1-i0+1,T={},A={},etat=Object.assign({},J.tenues_au_debut);let k=0;for(const c of LT){T[c]=new Uint8Array(n);A[c]=new Float32Array(n);}
  for(let f=(J.de-3)*60;f<=i1;f++){while(k<J.touches.length&&J.touches[k][0]<=f){etat[J.touches[k][1]]=J.touches[k][2]?1:0;k++;}if(f>=i0)for(const c of LT)T[c][f-i0]=etat[c]?1:0;}
  for(const c of LT){let a=0;for(let i=0;i<n;i++){a=T[c][i]?Math.min(1,a+.5):a*Math.exp(-1/7);A[c][i]=a;}}
  /* le compteur du jeu : la colonne km/h du sons.json du film tourne (le chiffre que le jeu ecrit), relu 5 fois par seconde pour rester lisible */
  const fs9=path.join(dir,'sons.json');let kmh=null;
  if(fs.existsSync(fs9)){const I=JSON.parse(fs.readFileSync(fs9,'utf8')).voitures[0].images;let d=0;kmh=[];for(let i=0;i<I.length;i+=12){if(+I[i][3]>=0)d=Math.round(+I[i][3]);kmh.push(d);}}
  const palier=f=>{let n=null;for(const x of J.paliers){if(x[0]>f)break;n=x[1];}return n;};
  return {base,i0,kmh,palier,V:V.map(L=>adoucir(L,2.4)),N:N.map(L=>adoucir(L,2.2)),C:C.map(L=>adoucir(L,1.8)),M:adoucir(mode,2),noms,T,A,dit:J.dit};}

function scene(dir){
  const P=preparer(dir);
  const trait=(T,x0,y0,x1,y1,l,rep)=>{const c=[0,1,2].map(k=>GRIS[k]*rep*(1-.6*l)+OR[k]*l*.52);T.seg(x0,y0,x1,y1,.8+1.7*l,c,1);};
  const rect=(T,x,y,w,h,c,i)=>T.quad([x,y,x+w,y,x+w,y+h,x,y+h],c.map(q=>q*i),i);
  /* un mot pose sur les liaisons : elles s'effacent derriere lui */
  const ecrit=(T,m,x,y,i)=>{const l=larg(m,3);for(let k=0;k<5;k++)rect(T,x-l/2-26+k*4,y-16+k*3,l+52-k*8,56-k*6,mc(FOND,FOND,0),.42*i);texte(T,m,x,y,3,TXT,.94*i,.5);};
  const cadre=(T,x,y,w,h,e,c,i)=>{T.seg(x,y,x+w,y,e,c,i);T.seg(x+w,y,x+w,y+h,e,c,i);T.seg(x+w,y+h,x,y+h,e,c,i);T.seg(x,y+h,x,y,e,c,i);};
  const FL={G:[[16,0,-16,0],[-16,0,-4,-12],[-16,0,-4,12]],D:[[-16,0,16,0],[16,0,4,-12],[16,0,4,12]],H:[[0,16,0,-16],[0,-16,-12,-4],[0,-16,12,-4]],B:[[0,-16,0,16],[0,16,-12,4],[0,16,12,4]]};
  return function dessiner(T,t){
    F.fond(T,.6);
    const f=(DE+t)*60,q=(f-P.base)/3,fi=cl(Math.round(f)-P.i0,0,P.T.G.length-1);
    const v=P.V.map(L=>lire(L,q)),n=P.N.map(L=>lire(L,q)),c=P.C.map(L=>lire(L,q)),a=LT.map(k=>P.A[k][fi]);
    /* ce que chaque manoeuvre recoit de ce qu'il voit : la valeur lue, si la manoeuvre est examinee ; la manoeuvre choisie ressort */
    MAN.forEach((m,j)=>m.v.forEach(i=>trait(T,XV[i],Y1+31,XM[j],Y2-20,cl(v[i]*(.16*n[j]+.84*c[j]*Math.max(.5,n[j])),0,1),.11)));
    /* de la manoeuvre choisie vers les touches enfoncees */
    MAN.forEach((m,j)=>LT.forEach((k,i)=>{if(!m.t.includes(k))return;const l=c[j]*a[i];if(l>.012||c[j]>.05)trait(T,XM[j],Y2+20,TOU[k][0]+TOU[k][2]/2,TOU[k][1]-3,l,.10*c[j]);}));
    VOIT.forEach((m,i)=>{F.rond(T,XV[i],Y1,30,v[i]);if(v[i]>.02)T.disque(XV[i],Y1,30*.80*Math.sqrt(v[i]),OR,.62,0);texte(T,m,XV[i],Y1-62,2,mc(GRIS,TXT,.35+.65*v[i]),.95,.5);});
    MAN.forEach((m,j)=>{const x=XM[j],l=cl(n[j]*.75,0,1);F.rond(T,x,Y2,21,cl(Math.max(l,c[j]),0,1));
      const g=m.g,s=11.5,co=mc(mc(GRIS,OR,l),TXT,.8*c[j]),L=[];for(let k=0;k<3;k++)L.push([x+g[k][0]*s,Y2+g[k][1]*s,x+g[k+1][0]*s,Y2+g[k+1][1]*s]);T.dessin(L,1.25,co,.55+.45*Math.max(l,c[j]));
      if(c[j]>.02)T.anneau(x,Y2,27,1.6,OR,.9*c[j]);});
    for(const s of P.noms){const i=lisse(s.a-1,s.a+2.2,q)*(1-lisse(s.b-2.2,s.b+1,q));if(i>.01)ecrit(T,MAN[s.c].n,cl(XM[s.c],X0+40+larg(MAN[s.c].n,3)/2,1880-larg(MAN[s.c].n,3)/2),Y2+50,i);}
    ecrit(T,"CE QU'IL IMAGINE",CX,Y2+150,1);
    /* les touches : le dessin s'enfonce avec la vraie touche */
    LT.forEach((k,i)=>{const [x,y,w,h]=TOU[k],e=5*a[i],l=a[i];rect(T,x,y+7,w,h,mc(FOND,GRIS,.16),1);rect(T,x,y+e,w,h,mc(mc(FOND,GRIS,.10),OR,.50*l),1);cadre(T,x,y+e,w,h,1.5,mc(GRIS,OR,l),.75+.25*l);
      if(k==='N')texte(T,'ESPACE',x+w/2,y+e+h/2-13,4,mc(mc(GRIS,TXT,.35),FOND,lisse(.28,.45,l)),1,.5);else T.dessin(FL[k].map(z=>[x+w/2+z[0],y+e+h/2+z[1],x+w/2+z[2],y+e+h/2+z[3]]),2.6,mc(GRIS,TXT,.45+.55*l),1);});
    texte(T,"CE QU'IL VOIT",CX,64,3,TXT,.92,.5);
    T.seg(X0,0,X0,1080,1.5,GRIS,.45);
    /* le bandeau pose en haut du film (assembler.sh le decoupe : 960 x 92) */
    const pal=P.palier(f);if(pal!=null)texte(T,'PALIER '+pal,40,34,3,OR,1,0);
    if(P.kmh&&P.kmh.length){const k=String(P.kmh[cl(Math.floor(t*60/12),0,P.kmh.length-1)]).replace(/\B(?=(\d{3})+$)/g,' ');texte(T,k+' KM/H',920,34,3,TXT,1,1);}
    T.seg(0,91,X0,91,1.5,GRIS,.45);
    return F.finir(T,t);};}
module.exports={preparer,MAN,VOIT};
F.lancer(__filename,DUREE,scene);
