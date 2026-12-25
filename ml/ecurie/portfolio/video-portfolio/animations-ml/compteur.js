/* ===== UN POINT = UNE COURSE (25/12/2026) =====
   Les 135 379 courses de l'evolution du Ryzen (419 generations, 17,6 jours de calcul, sur un seul PC). On part d'une course, puis on recule : chaque course est un vrai point, aucun
   n'est multiplie. Simplifie : le rythme (de plus en plus vite) est celui du recul de la camera, pas celui du calcul ; la place d'un point ne veut rien dire.
   Ces courses sont jouees dans le simulateur rapide du projet, pas dans le navigateur. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,GRIS,OR,TXT,W,H}=F,fs=require('fs'),path=require('path');
const DUREE=13,CX=960,CY=600,LARG=1530,HAUT=800,T0=1.6,T1=9.8,SG=.6;
function scene(dir){
  const D=JSON.parse(fs.readFileSync(path.join(dir,'lignee.json'),'utf8')),N=D.courses.reduce((a,b)=>a+b,0);
  /* les cases, du centre vers le bord, par cadres de meme forme que l'image */
  const r=LARG/HAUT,nx=Math.ceil(Math.sqrt(N*r)/2*1.16),ny=Math.ceil(Math.sqrt(N/r)/2*1.16),Q=[];let z=7;const alea=()=>(z=(z*16807)%2147483647)/2147483647;for(let y=-ny;y<=ny;y++)for(let x=-nx;x<=nx;x++){const c=Math.max(Math.abs(x)/r,Math.abs(y));Q.push([c*(1+.13*alea()),alea(),x,y]);};
  Q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const PX=new Float32Array(N),PY=new Float32Array(N);for(let i=0;i<N;i++){PX[i]=Q[i][2];PY[i]=Q[i][3];}const pasF=3,pas0=150;
  if(process.env.VOIR)console.log(N+' points, pas final '+pasF.toFixed(2)+' px, '+D.jours.toFixed(1)+' jours');
  return function dessiner(T,t){
    F.fond(T,.4);const k=lisse(T0,T1,t),l=Math.log(N)*k,ex=Math.exp(l)*(1+.03*k),nb=Math.max(1,Math.min(N,Math.round(Math.exp(l)))),nd=Math.max(1,Math.min(N,Math.ceil(ex))),p=pas0*Math.pow(pasF/pas0,Math.pow(k,1.0)),app=lisse(.2,1,t),R=p*.30,d=T.d,g=mel(.85,.42,lisse(12,3.2,p))*app;
    if(p>7){for(let i=0;i<nd;i++){const x=CX+PX[i]*p,y=CY+PY[i]*p;if(x<-R||x>W+R||y<-R||y>H+R)continue;T.disque(x,y,R,OR,g*(i?cl((ex-i)/Math.max(1,nb*.03),0,1):1),1);}}
    else{const s=Math.max(.62,R*SG),q=1/(2*s*s),e=Math.ceil(s*2.6),cr=OR[0]*g,cv=OR[1]*g,cb=OR[2]*g;
      for(let i=0;i<nd;i++){const al=cl((ex-i)/(nb*.03),0,1),x=CX+PX[i]*p,y=CY+PY[i]*p,xi=Math.round(x),yi=Math.round(y);if(xi<e||yi<e||xi>=W-e||yi>=H-e)continue;
        for(let b=-e;b<=e;b++){const dy=yi+b-y,gy=Math.exp(-dy*dy*q);let o=((yi+b)*W+xi-e)*3;for(let a=-e;a<=e;a++,o+=3){const dx=xi+a-x,w=al*gy*Math.exp(-dx*dx*q);d[o]+=cr*w;d[o+1]+=cv*w;d[o+2]+=cb*w;}}}}
    const m=String(nb).replace(/\B(?=(\d{3})+$)/g,' ');F.texte(T,m+(nb>1?' COURSES':' COURSE'),130,84,6,TXT,.95*app);
    F.texte(T,'EN 18 JOURS, SUR UN PC',1790,100,4,OR,.95*lisse(T1,T1+.7,t),1);
    return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
