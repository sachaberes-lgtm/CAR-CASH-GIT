/* ===== LE GESTE HUMAIN D'UNE TRACE (13/12/2026) =====
   Une trace est une course solo rejouée. Elle ne change pas de piste ni de survie (la distance e[1] et la mort restent celles
   de l'enregistrement : les classes E à S restent au même niveau). Deux choses que l'enregistrement ne montre pas, et qui se
   voient sans relancer le jeu :
     · LA CORDE : dans un virage (la caisse tourne), la caisse montrée se place vers l'intérieur, comme un joueur qui coupe.
     · LA FIGURE : un vol déjà dans la trace, assez long, et qui ne tourne pas déjà sur lui-même, fait un tour (roulis) et
       se repose dans l'attitude enregistrée. Pas de vol inventé : une classe qui ne décolle pas n'en gagne pas.
   Tout est pur : la trace n'est pas réécrite. */
'use strict';
const VOL_MIN=0.55, CORDE_YAW=0.45, CORDE_M=3.2;

function mulQ(a,b){
  const ax=a[0],ay=a[1],az=a[2],aw=a[3],bx=b[0],by=b[1],bz=b[2],bw=b[3];
  return [aw*bx+ax*bw+ay*bz-az*by, aw*by-ax*bz+ay*bw+az*bx, aw*bz+ax*by-ay*bx+az*bw, aw*bw-ax*bx-ay*by-az*bz];
}
function tourne(q,v){
  const x=q[0],y=q[1],z=q[2],w=q[3],vx=v[0],vy=v[1],vz=v[2];
  const ix=w*vx+y*vz-z*vy, iy=w*vy+z*vx-x*vz, iz=w*vz+x*vy-y*vx, iw=-x*vx-y*vy-z*vz;
  return [ix*w+iw*(-x)+iy*(-z)-iz*(-y), iy*w+iw*(-y)+iz*(-x)-ix*(-z), iz*w+iw*(-z)+ix*(-y)-iy*(-x)];
}
/* tours autour de l'axe avant de la caisse (0,0,1 dans son repère) : 0 aux deux bouts du vol, un tour plein au milieu */
function roulis(u){
  const a=Math.sin(Math.PI*Math.max(0,Math.min(1,u)))*Math.PI*2, h=a/2;
  return [0,0,Math.sin(h),Math.cos(h)];
}
function normQ(q){
  const n=Math.sqrt(q[0]*q[0]+q[1]*q[1]+q[2]*q[2]+q[3]*q[3])||1;
  return [q[0]/n,q[1]/n,q[2]/n,q[3]/n];
}
/* les vols déjà dans la trace : [début inclus, fin exclue], en indices de e. Calculé une fois. */
function vols(B){
  if(B._vols)return B._vols;
  const V=[],E=B.e,T=B.t;
  for(let i=0;i<E.length;){
    if(!E[i][10]){i++;continue;}
    let j=i+1; while(j<E.length&&E[j][10]&&E[j][0]===E[i][0])j++;
    const duree=(T[j-1]-T[i])/1000;
    let spin=0;
    for(let k=i+1;k<j;k++){
      const a=E[k-1],c=E[k],dot=Math.abs(a[5]*c[5]+a[6]*c[6]+a[7]*c[7]+a[8]*c[8]);
      spin+=2*Math.acos(Math.min(1,dot));
    }
    V.push({i:i,j:j,t0:T[i],t1:T[j-1],duree:duree,spin:spin,figure:duree>=VOL_MIN&&spin<2});
    i=j;
  }
  B._vols=V; return V;
}
/* le vol qui contient l'instant u (ms depuis le feu de la trace), ou null */
function volDe(B,u){
  const V=vols(B);
  for(let i=0;i<V.length;i++)if(u>=V[i].t0&&u<=V[i].t1)return V[i];
  return null;
}
/* yaw (rad/s) du nez autour de la verticale, du relevé a vers b, sur dt secondes. Positif = nez vers la gauche. */
function yaw(a,b,dt){
  if(!(dt>0.02))return 0;
  const qa=[a[5],a[6],a[7],a[8]],qb=[b[5],b[6],b[7],b[8]];
  const fa=tourne(qa,[0,0,1]),fb=tourne(qb,[0,0,1]);
  const cross=fa[2]*fb[0]-fa[0]*fb[2]; /* horizontale, Y en haut */
  const dot=fa[0]*fb[0]+fa[2]*fb[2];
  return Math.atan2(cross,dot)/dt;
}
/* pose interpolée + corde + figure. q = [qx,qy,qz,qw], p = [x,y,z]. Ne touche pas la distance. */
function habiller(B,u,a,b,f,q,p){
  const dt=(b&&a)?((B.t[B._k1]-B.t[B._k0])/1000):0;
  const w=a&&b?yaw(a,b,dt):0;
  let x=p[0],y=p[1],z=p[2],qq=q;
  if(Math.abs(w)>=CORDE_YAW&&a&&!a[10]){
    const droite=tourne(q,[1,0,0]);
    const m=Math.min(CORDE_M,(Math.abs(w)-CORDE_YAW)*6);
    const s=w>0?-1:1; /* intérieur du virage */
    x+=droite[0]*s*m; y+=droite[1]*s*m; z+=droite[2]*s*m;
  }
  const vol=volDe(B,u);
  if(vol&&vol.figure){
    const uu=(u-vol.t0)/Math.max(0.05,(vol.t1-vol.t0));
    qq=normQ(mulQ(q,roulis(uu)));
  }
  return {x:x,y:y,z:z,q:qq,corde:Math.abs(w)>=CORDE_YAW&&a&&!a[10],figure:!!(vol&&vol.figure)};
}
module.exports={VOL_MIN,CORDE_YAW,CORDE_M,mulQ,tourne,roulis,vols,volDe,yaw,habiller};
