/* ===== LES CONTACTS ENTRE CAISSES, BOTS COMPRIS (13/12/2026) =====
   Le serveur n'arbitrait un choc que si un JOUEUR le déclarait. Deux bots rejouent une course solo : personne ne déclare,
   ils se traversent (le client les écarte en douceur, sans coup). Ici le serveur voit les poses qu'il relaie déjà.
   Une paire au sol, sur la même piste, à moins de PORTEE mètres : un choc, puis rien pendant REPOS ms.
   Un bot touché est décalé de COUP mètres vers l'extérieur, une fraction de seconde (sa distance de course ne bouge pas :
   il ne gagne ni ne perd de place). Un joueur touché reçoit le message « choc » habituel, et sa voiture le joue. */
'use strict';
const PORTEE=3.4, REPOS=900, COUP=2.4, DUREE=700;

function dist2(a,b){
  const dx=a[2]-b[2],dy=a[3]-b[3],dz=a[4]-b[4];
  return dx*dx+dy*dy+dz*dz;
}
/* poses : [{id, bot, e}] au même instant. etat.paires : cle → heure du dernier choc. Rend les chocs neufs. */
function chercher(poses,etat,maintenant){
  const neuf=[];
  etat.paires=etat.paires||{};
  for(let i=0;i<poses.length;i++)for(let j=i+1;j<poses.length;j++){
    const A=poses[i],B=poses[j];
    if(!A.e||!B.e||A.e.length<11||B.e.length<11)continue;
    if(A.e[0]!==B.e[0]||A.e[10]||B.e[10])continue;
    if(dist2(A.e,B.e)>PORTEE*PORTEE)continue;
    const cle=A.id<B.id?A.id+'|'+B.id:B.id+'|'+A.id;
    if(etat.paires[cle]&&maintenant-etat.paires[cle]<REPOS)continue;
    etat.paires[cle]=maintenant;
    let dx=B.e[2]-A.e[2],dy=B.e[3]-A.e[3],dz=B.e[4]-A.e[4];
    let L=Math.sqrt(dx*dx+dy*dy+dz*dz);
    if(L<0.25){
      /* même point (départ, ou deux traces l'une sur l'autre) : on les écarte sur le côté de la première caisse */
      const q=[A.e[5],A.e[6],A.e[7],A.e[8]||1],x=q[0],y=q[1],z=q[2],w=q[3];
      const vx=1,vy=0,vz=0;
      const ix=w*vx+y*vz-z*vy,iy=w*vy+z*vx-x*vz,iz=w*vz+x*vy-y*vx,iw=-x*vx-y*vy-z*vz;
      dx=ix*w+iw*(-x)+iy*(-z)-iz*(-y); dy=iy*w+iw*(-y)+iz*(-x)-ix*(-z); dz=iz*w+iw*(-z)+ix*(-y)-iy*(-x);
      L=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;
    }
    neuf.push({a:A.id,b:B.id,botA:!!A.bot,botB:!!B.bot,nx:dx/L,ny:dy/L,nz:dz/L,cle:cle});
  }
  return neuf;
}
/* une copie de e, décalée du coup en cours (nul si le coup est fini). La distance e[1] n'est pas touchée. */
function decaler(e,coup,maintenant){
  if(!coup||maintenant>=coup.fin)return e;
  const u=Math.max(0,1-(maintenant-coup.debut)/DUREE);
  const o=e.slice();
  o[2]=Math.round((e[2]+coup.nx*COUP*u)*100)/100;
  o[3]=Math.round((e[3]+coup.ny*COUP*u)*100)/100;
  o[4]=Math.round((e[4]+coup.nz*COUP*u)*100)/100;
  return o;
}
function poser(coups,choc,maintenant){
  const fin=maintenant+DUREE;
  if(choc.botA)coups[choc.a]={debut:maintenant,fin:fin,nx:-choc.nx,ny:-choc.ny,nz:-choc.nz};
  if(choc.botB)coups[choc.b]={debut:maintenant,fin:fin,nx:choc.nx,ny:choc.ny,nz:choc.nz};
}
module.exports={PORTEE,REPOS,COUP,DUREE,chercher,decaler,poser};
