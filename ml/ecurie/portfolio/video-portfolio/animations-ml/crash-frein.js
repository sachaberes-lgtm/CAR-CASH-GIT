/* ===== SANS FREIN, PUIS AVEC FREIN (25/12/2026) =====
   Deux vraies courses de l'etude « freiner avant la mine » (30/11/2026) : la meme grotte (graine 7000645, palier 30), le meme pilote, d'abord sans jamais demander
   le frein, puis avec la regle du frein. La route, les deux trajectoires, les instants de freinage, la vitesse et le contour de la roche viennent du jeu.
   Simplifie : vu de haut, au ralenti (2,6 fois plus lent, le meme pour les deux), la voiture dessinee 9 fois plus grande ; la roche est coupee a hauteur de voiture.
   A savoir : avec le frein il passe CETTE mine ; il finit par s'ecraser 8 km plus loin. Sur 16 departs : 4 passages sans frein, 12 avec. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT,ROUGE,plus,nor,sous,vec}=F,fs=require('fs'),path=require('path');
const DUREE=16.5,RAL=1/2.6,S0=1040,GROS=9;
function scene(dir){
  const D=JSON.parse(fs.readFileSync(path.join(dir,'frein.json'),'utf8')),M=new F.Monde(D.route),caisse=F.voiture(dir,2600);
  const A=M.pt(1290,0,0),Z=M.pt(2330,0,0),mil=A.map((v,k)=>(v+Z[k])/2),u=nor([Z[0]-A[0],0,Z[2]-A[2]]),g=[-u[2],0,u[0]],oe=plus(plus(mil,[0,1,0],1180),g,560);
  M.camera(oe,plus(mil,g,20),g.map(x=>-x),2260,930,650);
  const mur=[];for(let s=900;s<=2990;s+=5){const x=(s-900)/25,i=Math.min(D.roche.length-2,x|0),f=lisse(0,1,x-i);mur.push([s,mel(D.roche[i][1],D.roche[i+1][1],f),mel(D.roche[i][2],D.roche[i+1][2],f)]);}
  const MG=mur.map(m=>M.prc(M.pt(m[0],m[1],3))),MD=mur.map(m=>M.prc(M.pt(m[0],-m[2],3)));
  /* une course : poses filmees au ralenti a partir de S0 */
  const course=P=>{const i0=P.findIndex(p=>p.s>=S0),Q=P.slice(i0),pos=[0,1,2].map(k=>F.adoucir(Q.map(p=>p.car[12+k]),1.2)),v=F.adoucir(Q.map(p=>p.v),3),b=F.adoucir(Q.map(p=>p.b),2);
    let fin=Q.length-1;for(let i=1;i<Q.length;i++)if(Math.hypot(...[0,1,2].map(k=>Q[i].car[12+k]-Q[i-1].car[12+k]))<.01&&Q.slice(i,i+6).every(q=>Math.abs(q.car[12]-Q[i].car[12])<.01)){fin=i-1;break;}
    return {n:fin,p:x=>pos.map(L=>F.lire(L,Math.min(x,fin))),v:x=>F.lire(v,Math.min(x,fin)),b:x=>F.lire(b,Math.min(x,fin)),car:x=>F.pose(Q,Math.min(x,fin))};};
  const C1=course(D.sans),C2=course(D.avec),E1=17,E2=24,T1=.7,CR=T1+(C1.n-E1)/60/RAL,T2=CR+2.3,VM=1090;
  if(process.env.VOIR)console.log('choc a',CR.toFixed(2),'s ; depart 2 a',T2.toFixed(2),'; images',C1.n,C2.n,'bout',M.prc(C1.p(C1.n)).map(Math.round),[C1,C2].map(C=>Array.from({length:Math.ceil(C.n/15)+1},(_,k)=>k*15+':'+Math.round(M.prc(C.p(k*15))[0])).join(' ')));
  const auto=(T,C,x,o)=>{const m=C.car(x).slice(),p=C.p(x),av=nor([p[0]-C.p(Math.max(0,x-2))[0]||m[8],0,p[2]-C.p(Math.max(0,x-2))[2]||m[10]]),h=[0,1,0],dr=vec(h,av);const mm=[...dr.map(k=>k*GROS),0,...h.map(k=>k*GROS),0,...av.map(k=>k*GROS),0,p[0]-av[0]*17,p[1]+2,p[2]-av[2]*17,1];M.auto(T,caisse,mm,Object.assign({lum:nor([-.3,1,.25]),gain:1.5},o));};
  const trait=(T,C,x,c,i,s)=>{let a=null;for(let k=0;k<=x;k+=1.5){const q=M.prc(C.p(Math.min(k,x)));if(a)T.seg(a[0],a[1],q[0],q[1],s,c,i);a=q;}if(a){const q=M.prc(C.p(x));T.seg(a[0],a[1],q[0],q[1],s,c,i);}};
  const ROCHE=F.hex('#15111f');
  return function dessiner(T,t){
    const d=T.d;T.gros.fill(0);for(let i=0;i<d.length;i+=3){d[i]=ROCHE[0];d[i+1]=ROCHE[1];d[i+2]=ROCHE[2];}
    /* la grotte : le creux sombre entre les deux parois, puis la route */
    for(let i=0;i+1<mur.length;i++)T.quad([MG[i][0],MG[i][1],MD[i][0],MD[i][1],MD[i+1][0],MD[i+1][1],MG[i+1][0],MG[i+1][1]],F.FOND.map(x=>x*.45),1);
    for(const L of [MG,MD])for(let i=0;i+1<L.length;i++)T.seg(L[i][0],L[i][1],L[i+1][0],L[i+1][1],1.7,GRIS,.85);
    const rh=D.route.rh;for(let s=905;s<2980;s+=6){const a=M.prc(M.pt(s,-rh,0)),b=M.prc(M.pt(s,rh,0)),c=M.prc(M.pt(s+6,rh,0)),e=M.prc(M.pt(s+6,-rh,0));T.quad([a[0],a[1],b[0],b[1],c[0],c[1],e[0],e[1]],[.019,.0165,.034],1);}
    for(let s=905;s<2980;s+=6)for(const l of [-rh,rh]){const a=M.prc(M.pt(s,l,0)),b=M.prc(M.pt(s+6,l,0));T.seg(a[0],a[1],b[0],b[1],1.2,GRIS,.9);}
    for(let s=912;s<2980;s+=36){const a=M.prc(M.pt(s,0,0)),b=M.prc(M.pt(s+14,0,0));T.seg(a[0],a[1],b[0],b[1],1,GRIS,.45);}
    const x1=cl(E1+(t-T1)*60*RAL,E1,C1.n),x2=cl(E2+(t-T2)*60*RAL,E2,C2.n),un=1-lisse(CR+1.4,CR+2,t),deux=lisse(CR+1.6,CR+2.2,t),choc=lisse(CR,CR+.35,t);
    /* la premiere : sans frein */
    trait(T,C1,x1,mc(TXT,GRIS,choc),mel(.8,.55,1-un),1.8);
    if(choc>0){const q=M.prc(C1.p(C1.n));for(const z of [[-9,-9,9,9],[-9,9,9,-9]])T.seg(q[0]+z[0],q[1]+z[1],q[0]+z[2],q[1]+z[3],2.2,ROUGE,.9*(1-un));}
    if(un>.01)auto(T,C1,x1,{i:un,teinte:[GRIS,choc*.85],gain:mel(1.5,.8,choc),ombre:un});
    /* la seconde : avec frein */
    if(deux>0){const b=C2.b(x2)*(x2>E2?1:0);trait(T,C2,x2,OR,.85,1.9);auto(T,C2,x2,{feux:b,ombre:1,i:1});}
    /* les mots : le titre, la vitesse, le frein */
    F.texte(T,'SANS FREIN',150,120,5,TXT,.95*lisse(.2,.8,t)*un);F.texte(T,'AVEC FREIN',150,120,5,TXT,.95*deux);
    const v=mel(C1.v(x1)*(1-choc),C2.v(x2),deux),app=lisse(.4,1,t),y=205,b=deux*C2.b(x2)*(x2>E2?1:0);F.texte(T,'VITESSE',150,y-4,3,TXT,.75*app);
    T.seg(345,y+7,745,y+7,3,GRIS,.35*app);if(v>5)T.seg(345,y+7,345+400*v/VM,y+7,4.4,mc(TXT,OR,deux),.85*app);
    T.disque(163,272,13,mc(F.FOND,ROUGE,b),1,deux*.95);T.anneau(163,272,13,1.2,mc(GRIS,ROUGE,b),.9*deux);F.texte(T,'FREIN',196,261,3,mc(GRIS,TXT,b),.95*deux);
    return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
