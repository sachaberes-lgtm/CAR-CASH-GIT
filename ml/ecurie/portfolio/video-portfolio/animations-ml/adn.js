/* ===== LES 129 REGLAGES D'UN PILOTE (25/12/2026) =====
   Un curseur = un reglage du pilote (marge, freinage, moment de sauter...), entre son minimum et son maximum. On suit la lignee du champion du Ryzen, 64 pilotes de pere en fils,
   au fil des generations : quand un enfant change un reglage, le curseur glisse et passe en or. Le petit trait gris garde la valeur du depart.
   Simplifie : les 312 forces des deux petits reseaux du pilote ne sont pas montrees ; le nom des reglages non plus. */
'use strict';
const F=require('./outils/film.js'),{cl,lisse,mel,mc,GRIS,OR,TXT}=F,fs=require('fs'),path=require('path');
const DUREE=14,COL=43,DX=37,X0=960-21*DX,YR=[330,590,850],HH=88,T0=2.4,T1=10.6;
function scene(dir){
  const D=JSON.parse(fs.readFileSync(path.join(dir,'lignee.json'),'utf8')),P=D.pas,n=P[0].v.length,GF=P[P.length-1].g,quand=g=>T0+(T1-T0)*g/GF,base=P[0].v;
  /* pour chaque reglage, la suite de ses changements : [instant, valeur] */
  const S=base.map((v,i)=>{const L=[];let p=v;for(const q of P.slice(1))if(q.v[i]!==p){L.push([quand(q.g),q.v[i]]);p=q.v[i];}return L;});
  if(process.env.VOIR)console.log(n+' reglages, '+P.length+' pilotes, '+S.filter(l=>l.length).length+' ont bouge un jour');
  return function dessiner(T,t){
    F.fond(T,.4);let nb=0;
    for(let i=0;i<n;i++){const x=X0+DX*(i%COL),yc=YR[i/COL|0],a=lisse(.2+.8*(i%COL)/COL,.8+.8*(i%COL)/COL,t);if(a<=0)continue;
      let v=base[i],der=-9,cib=base[i];for(const [q,w] of S[i]){if(t<q)break;v=mel(v,w,lisse(0,.55,t-q));cib=w;der=q;}
      const ch=cib!==base[i],o=ch?1:(der>0?1-lisse(.6,1.4,t-der):0);if(ch)nb++;const y=u=>yc+HH-2*HH*u,frais=der>0?1-lisse(.3,1.5,t-der):0;
      T.seg(x,yc-HH,x,yc+HH,1.1,GRIS,.34*a);if(o>0)T.seg(x-7,y(base[i]),x+7,y(base[i]),1.3,GRIS,.7*o*a);if(o>0&&Math.abs(v-base[i])>.004)T.seg(x,y(base[i]),x,y(v),1.5,OR,.5*o*a);
      T.seg(x-9,y(v),x+9,y(v),2.3,mc(GRIS,OR,o),(mel(.95,.8,o)+.3*frais)*a);}
    F.texte(T,"129 RÉGLAGES",130,104,5,TXT,.95*lisse(.1,.8,t));
    const g=Math.round(GF*cl((t-T0)/(T1-T0),0,1));F.texte(T,'GÉNÉRATION '+g,1790,112,4,GRIS,.95*lisse(1.6,2.2,t),1);
    F.texte(T,nb+' ONT CHANGÉ',130,986,4,OR,.95*lisse(T0+.2,T0+.9,t));
    return F.finir(T,t);
  };
}
F.lancer(__filename,DUREE,scene);
