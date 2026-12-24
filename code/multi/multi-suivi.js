/* ===== LE SUIVI DES RIVAUX, LE LONG DE LA ROUTE (24/12/2026, grande optimisation, Sacha : « les bots ils marchent pas très bien, des fois ils clignotent, des fois ils freezent ») =====
   AVANT (MULTI.montrer, multi-coeur.js) : entre deux poses reçues (une toutes les 66 ms, vieilles de 0,1 à 0,2 s), chaque rival était prolongé EN LIGNE DROITE. À 130 m/s dans un virage
   ou sur une bosse, il sortait de sa route, puis la pose suivante le ramenait : mesuré hors ligne (outils/multi/banc-lissage.cjs) 5,5 m d'écart au 95e centile au sol, et un à-coup à chaque pose.
   MAINTENANT :
   · AU SOL, une pose est lue dans le repère de la ROUTE (distance le long de la piste, écart de côté, hauteur, orientation par rapport à elle) et c'est LÀ qu'elle est prolongée : la
     caisse suit la courbe, la pente et le dévers. Sa vitesse est celle qu'elle annonce (e[9]), corrigée par la distance vraiment parcourue.
   · EN VOL, sa trajectoire garde sa courbure (les trois dernières poses).
   · Quand la pose d'APRÈS est déjà là (un serveur récent envoie les bots un peu en avance, champ « av » de la connexion), rien n'est deviné : on passe par les poses, en courbe.
   · L'écart entre l'ancien trajet et le neuf fond par un RESSORT AMORTI : la place ET la vitesse sont continues (avant : la vitesse sautait à chaque pose).
   · Sans pose neuve, la caisse ralentit en douceur au lieu de se figer net.
   Aucune image en moins, aucun dessin de plus. `?sans=suivi` : l'ancien suivi, au pixel près. Banc : outils/multi/banc-lissage.cjs. */
const SUIVI={on:!/[?&]sans=[^&]*suivi/.test(location.search)&&!/[?&]present=0/.test(location.search),W:18,ROT:80,TENUE:.5,FREIN:.35,TENUER:1.5,FREINR:.7,ACC:60,ACCV:160,SAUTV:.35,LAT:.35,KR:.12,KV:.17,ROTR:1.5,ROTV:2.5};
if(SUIVI.on){
const SF={p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},SM=new THREE.Matrix4(),SQ=new THREE.Quaternion(),SQ1=new THREE.Quaternion(),SQ2=new THREE.Quaternion(),SQI=new THREE.Quaternion();
const reperer=function(sv){ frameAt(sv,SF); SM.makeBasis(SF.b,SF.n,SF.t); SQ.setFromRotationMatrix(SM); };
/* une pose dans le repère de la route : {s, la, h, q (orientation par rapport à la route), sur (elle roule dessus)} ; false si la route est loin. Gardé sur la pose. */
const surRoute=function(B,graine){
  if(B.r!==undefined&&B.rL===L&&B.rN===NP)return B.r;
  const e=B.e,i=dalleProche(e[2],e[3],e[4],1,3600,graine>=0&&graine<NP?graine:-1); B.rL=L; B.rN=NP;
  if(i<0)return B.r=false;
  const q=pts[i],t=T[i]; let sv=i/(NP-1)*L+((e[2]-q.x)*t.x+(e[3]-q.y)*t.y+(e[4]-q.z)*t.z);
  frameAt(sv,SF); sv+=(e[2]-SF.p.x)*SF.t.x+(e[3]-SF.p.y)*SF.t.y+(e[4]-SF.p.z)*SF.t.z; sv=Math.max(0,Math.min(L-.02,sv));
  reperer(sv); const dx=e[2]-SF.p.x,dy=e[3]-SF.p.y,dz=e[4]-SF.p.z;
  const la=dx*SF.b.x+dy*SF.b.y+dz*SF.b.z,h=dx*SF.n.x+dy*SF.n.y+dz*SF.n.z,re=dx*SF.t.x+dy*SF.t.y+dz*SF.t.z;
  SQ1.set(e[5],e[6],e[7],e[8]).normalize(); SQ2.copy(SQ).conjugate().multiply(SQ1);
  return B.r={i:i,s:sv,la:la,h:h,q:[SQ2.x,SQ2.y,SQ2.z,SQ2.w],sur:!e[10]&&Math.abs(la)<ROAD_HALF+3&&h>-THICK-3&&h<6&&Math.abs(re)<3};
};
/* deux poses de suite sont-elles séparées par un saut (portail, réapparition) ? même règle que presentsur, un peu plus large en vol */
/* (24/12/2026, équipe survivant) LE VOL RAPIDE N'EST PAS UN SAUT : en vol, la vitesse annoncée e[9] n'est que la vitesse à plat. Un rival qui plonge ou monte à plus de 250 m/s passait
   pour une téléportation : figé une demi-pose, puis 17 à 30 m plus loin, à chaque pose. Entre deux poses EN VOL, le seuil est de 900 m/s (la plus grande vitesse en vol mesurée dans les
   139 courses enregistrées : 730). Au sol, une caisse qui glisse de côté annonce presque 0 : si elle va comme juste avant, ce n'est pas un saut non plus. `?sans=volrapide` : comme avant. */
const VOL_RAPIDE=/[?&]sans=[^&]*volrapide/.test(location.search)?0:900;
const saute=function(P,N){
  if(P.e[0]!==N.e[0])return true;
  const d=(N.ts-P.ts)/1000; if(!(d>.01))return true;
  const va=Math.max(+P.e[9]||0,+N.e[9]||0),vl=(P.e[10]||N.e[10])?Math.min(1500,Math.max(P.e[10]&&N.e[10]&&VOL_RAPIDE||250,1.7*va+40)):1.25*va+20,dx=(N.e[2]-P.e[2])/d,dy=(N.e[3]-P.e[3])/d,dz=(N.e[4]-P.e[4])/d,v2=dx*dx+dy*dy+dz*dz;
  if(!N.v0)N.v0=[dx,dy,dz]; /* son allure depuis la pose d'avant (des nombres, pas la pose : sinon chacune retiendrait toutes les précédentes) */
  if(v2<=vl*vl+4/(d*d))return false;
  /* la même allure que juste avant (à un tiers près) : une glissade de côté ou un tonneau, moteur presque à l'arrêt, pas un saut */
  const w=VOL_RAPIDE?P.v0:null; if(w){ const ex=dx-w[0],ey=dy-w[1],ez=dz-w[2]; if(ex*ex+ey*ey+ez*ez<.12*v2)return false; }
  return true;
};
/* la durée prolongée : telle quelle jusqu'à TENUE s, puis un freinage doux (jamais d'arrêt net). Sur la ROUTE (qui guide la caisse), on tient trois fois plus longtemps : un trou de réseau
   d'une seconde, courant en 4G, ne fige plus personne ; le ressort rattrape les quelques mètres d'écart au retour. */
const tenue=function(h,r){ const T9=r?SUIVI.TENUER:SUIVI.TENUE,F9=r?SUIVI.FREINR:SUIVI.FREIN; return h<T9?Math.max(-.07,h):T9+F9*(1-Math.exp(-(h-T9)/F9)); };
/* ----- les trois trajets : 'I' entre deux poses, 'R' le long de la route, 'V' dans le ciel ----- */
const neuf=function(){ return {g:'',ts:0,a:null,b:null,c:null,vx:0,vy:0,vz:0,ax:0,ay:0,az:0,m0:[0,0,0],m1:[0,0,0],s:0,vs:0,as:0,la:0,vla:0,h:0,vh:0,q0:[0,0,0,1],q1:[0,0,0,1],k:0,cap:0}; };
const pente=function(o,p,a,b){ /* la vitesse au passage de a (Catmull-Rom, intervalles inégaux) */
  const d2=(b.ts-a.ts)/1000; if(!p||saute(p,a)){ for(let i=0;i<3;i++)o[i]=(b.e[2+i]-a.e[2+i])/d2; return; }
  const d1=(a.ts-p.ts)/1000; for(let i=0;i<3;i++){ const v1=(a.e[2+i]-p.e[2+i])/d1,v2=(b.e[2+i]-a.e[2+i])/d2; o[i]=(v1*d2+v2*d1)/(d1+d2); }
};
const trajet=function(M,B,i,graine){ /* remplit M pour l'image : i = la dernière pose dont l'heure est passée */
  const a=B[i],b=B[i+1]||null,p=B[i-1]||null; M.a=a; M.b=b; M.c=B[i+2]||null; M.ts=a.ts; M.k=0; M.ax=M.ay=M.az=0; M.cap=0;
  if(b){
    if(saute(a,b)){ M.g='S'; M.vx=M.vy=M.vz=0; return; }
    M.g='I'; pente(M.m0,p,a,b); if(M.c&&!saute(b,M.c))pente(M.m1,a,b,M.c); else for(let j=0;j<3;j++)M.m1[j]=(b.e[2+j]-a.e[2+j])/((b.ts-a.ts)/1000)*2-M.m0[j];
    M.vx=M.m0[0]; M.vy=M.m0[1]; M.vz=M.m0[2]; return;
  }
  const e=a.e,rp=p&&!saute(p,a),r=surRoute(a,graine),d=rp?(a.ts-p.ts)/1000:0; let vx=0,vy=0,vz=0;
  if(rp&&d>.02&&d<.45){ vx=(e[2]-p.e[2])/d; vy=(e[3]-p.e[3])/d; vz=(e[4]-p.e[4])/d; }
  M.vx=vx; M.vy=vy; M.vz=vz;
  if(r&&r.sur){
    M.g='R'; M.s=r.s; M.la=r.la; M.h=r.h; M.vs=M.as=M.vla=0; M.q1[0]=r.q[0]; M.q1[1]=r.q[1]; M.q1[2]=r.q[2]; M.q1[3]=r.q[3];
    const v0=+e[9]||0,s1=p&&rp?surRoute(p,r.i):null;
    if(s1&&d>.02&&d<.45){
      const dv=(r.s-s1.s)/d,vm=(v0+(+p.e[9]||0))/2; /* le long de la route : mesurée, annoncée */
      if(vm>5&&Math.abs(dv)>.5*vm&&Math.abs(dv)<1.5*vm){ const k=Math.max(.85,Math.min(1.15,dv/vm)),kk=dv<0?-k:k; M.vs=v0*(Math.abs(dv/vm)<.8||Math.abs(dv/vm)>1.2?dv/vm:kk); M.as=p.e[10]?0:Math.max(-SUIVI.ACC,Math.min(SUIVI.ACC,(v0-(+p.e[9]||0))/d))*(dv<0?-1:1); }
      else M.vs=dv;
      /* de côté : sur deux intervalles quand on les a (une pose est arrondie au centimètre, son heure à la milliseconde) */
      const p2=i>1&&!saute(B[i-2],p)?B[i-2]:null,s2=p2?surRoute(p2,r.i):null; let vl=(r.la-s1.la)/d; if(s2&&s2.sur&&s1.sur){ const d2=(a.ts-p2.ts)/1000; vl=(vl*2+(r.la-s2.la)/d2)/3; }
      M.vla=s1.sur?Math.max(-60,Math.min(60,vl)):0;
      if(s1.sur){ M.q0[0]=s1.q[0]; M.q0[1]=s1.q[1]; M.q0[2]=s1.q[2]; M.q0[3]=s1.q[3]; M.k=1/d; }
    }
    return;
  }
  M.g='V';
  if(rp&&d>.02&&d<.45){
    M.q0[0]=p.e[5]; M.q0[1]=p.e[6]; M.q0[2]=p.e[7]; M.q0[3]=p.e[8]; M.k=1/d;
    const p2=i>1&&!saute(B[i-2],p)?B[i-2]:null,d1=p2?(p.ts-p2.ts)/1000:0;
    if(p2&&d1>.02&&d1<.45&&!p.e[10]===!e[10]&&!p2.e[10]===!e[10]){
      const g=2/(d1+d); let ax=(vx-(p.e[2]-p2.e[2])/d1)*g,ay=(vy-(p.e[3]-p2.e[3])/d1)*g,az=(vz-(p.e[4]-p2.e[4])/d1)*g; const m=Math.sqrt(ax*ax+ay*ay+az*az),f=m>SUIVI.ACCV?(m>4*SUIVI.ACCV?0:SUIVI.ACCV/m):1;
      M.ax=ax*f; M.ay=ay*f; M.az=az*f; M.vx=vx+M.ax*d/2; M.vy=vy+M.ay*d/2; M.vz=vz+M.az*d/2; }
  }
  M.q1[0]=e[5]; M.q1[1]=e[6]; M.q1[2]=e[7]; M.q1[3]=e[8];
};
const PL=[0,0,0],PV=[0,0,0],PX=[0,0,0];
const placer=function(M,t,o,rot){ /* la place à l'heure t dans o ; rot : aussi l'orientation, dans SQI */
  const a=M.a.e;
  if(M.g==='S'){ const x=M.b.e[0]!==a[0]||(t-M.a.ts)<.5*(M.b.ts-M.a.ts)?a:M.b.e; /* (24/12/2026) un portail : la pose d'après est dans la piste SUIVANTE, sa place ne veut rien dire dans la mienne (la caisse se montrait deux images sur ma ligne de départ) */ o[0]=x[2]; o[1]=x[3]; o[2]=x[4]; if(rot)SQI.set(x[5],x[6],x[7],x[8]).normalize(); return; }
  if(M.g==='I'){
    const b=M.b.e,d=(M.b.ts-M.a.ts)/1000,uu=(t-M.a.ts)/1000/d,u=Math.max(0,Math.min(1,uu)),u2=u*u,u3=u2*u,h0=2*u3-3*u2+1,h1=u3-2*u2+u,h2=-2*u3+3*u2,h3=u3-u2;
    for(let j=0;j<3;j++)o[j]=h0*a[2+j]+h1*d*M.m0[j]+h2*b[2+j]+h3*d*M.m1[j]+(uu>1?(uu-1)*d*M.m1[j]:uu<0?uu*d*M.m0[j]:0); /* au-delà des deux poses : tout droit, à la vitesse du bout */
    if(rot){ SQI.set(a[5],a[6],a[7],a[8]).normalize(); SQ2.set(b[5],b[6],b[7],b[8]).normalize(); SQI.slerp(SQ2,u); }
    return;
  }
  const h=tenue((t-M.ts)/1000,M.g==='R');
  if(M.g==='R'){
    const hA=Math.max(0,Math.min(h,.25)),sv=Math.max(0,Math.min(L-.02,M.s+M.vs*h+M.as*hA*(h-hA/2))),la=M.la+M.vla*SUIVI.LAT*(1-Math.exp(-Math.max(0,h)/SUIVI.LAT));
    reperer(sv);
    const lb=Math.max(-ROAD_HALF-3,Math.min(ROAD_HALF+3,la));
    o[0]=SF.p.x+SF.b.x*lb+SF.n.x*M.h; o[1]=SF.p.y+SF.b.y*lb+SF.n.y*M.h; o[2]=SF.p.z+SF.b.z*lb+SF.n.z*M.h;
    if(rot){ SQ1.set(M.q1[0],M.q1[1],M.q1[2],M.q1[3]); if(M.k){ SQ2.set(M.q0[0],M.q0[1],M.q0[2],M.q0[3]); SQ2.slerp(SQ1,1+Math.min(SUIVI.ROTR,Math.max(0,Math.min(SUIVI.KR,h))*M.k)); SQ1.copy(SQ2).normalize(); } SQI.copy(SQ).multiply(SQ1).normalize(); }
    return;
  }
  const hA=Math.max(0,Math.min(h,.25)),kA=hA*(h-hA/2);
  o[0]=a[2]+M.vx*h+M.ax*kA; o[1]=a[3]+M.vy*h+M.ay*kA; o[2]=a[4]+M.vz*h+M.az*kA;
  if(rot){ SQI.set(M.q1[0],M.q1[1],M.q1[2],M.q1[3]); if(M.k){ SQ2.set(M.q0[0],M.q0[1],M.q0[2],M.q0[3]); SQ2.slerp(SQI,1+Math.min(SUIVI.ROTV,Math.max(0,Math.min(SUIVI.KV,h))*M.k)); SQI.copy(SQ2).normalize(); } }
};
/* pas sous la route à l'atterrissage (botsatterrit, 14/12) : la même règle que l'ancien suivi */
const pasDessous=function(A,M,o){
  if(M.g!=='V'||!(M.vy<-3))return; const x=o[0],y=o[1],w=o[2],i9=dalleProche(x,y,w,1,2500,A._bi9!=null?A._bi9:-1); A._bi9=i9>=0?i9:null; if(i9<0)return;
  const p9=pts[i9],n9=Nn[i9],t9=T[i9],e=M.a.e,dx=x-p9.x,dy=y-p9.y,dz=w-p9.z,h9=dx*n9.x+dy*n9.y+dz*n9.z,g9=dx*t9.x+dy*t9.y+dz*t9.z,hL9=(e[2]-p9.x)*n9.x+(e[3]-p9.y)*n9.y+(e[4]-p9.z)*n9.z,b9=Math.min(0,hL9);
  if(hL9>-.5&&h9<b9-.3&&h9>-THICK-30&&dx*dx+dy*dy+dz*dz-h9*h9-g9*g9<(ROAD_HALF+1.5)*(ROAD_HALF+1.5)){ const k9=b9-h9; o[0]+=n9.x*k9; o[1]+=n9.y*k9; o[2]+=n9.z*k9; MULTI.mes.poses9=(MULTI.mes.poses9|0)+1; }
};
MULTI.av=/[?&]sans=[^&]*avancebots/.test(location.search)?0:1; /* dit au serveur en entrant : ce jeu sait lire les bots envoyés en avance (`?sans=avancebots` : non) */
MULTI.montrerAvant=MULTI.montrer;
MULTI.montrer=function(t){
  const z=runStats.zones|0;
  /* C'EST MON LIEN QUI SE TAIT (plus rien reçu de personne depuis 0,7 s) : les rivaux ne disparaissent pas tous d'un coup au bout de PERIME pour revenir ensemble ; ils restent là le temps que
     le lien revienne (le lien muet est refait au bout de 3,5 s), et encore 1,5 s après son retour, que leurs poses arrivent */
  if(Date.now()-(MULTI._recuA||0)>700)SUIVI.tolA=t+1500; const per=t<(SUIVI.tolA||0)?6000:MULTI.PERIME;
  for(const id in MULTI.autres){
    const A=MULTI.autres[id],B=A.tampon; while(B.length>4&&B[3].ts<=t)B.shift();
    const n=B.length; let i=n-1; while(i>0&&B[i].ts>t)i--;
    const a=n?B[i]:null; A.pose=a?a.e:null;
    const vis=A.vivant&&n>0&&t-B[n-1].ts<per&&a.e[0]===z;
    if(vis){
      if(!A.sj)A.sj={m:[neuf(),neuf()],k:0,e:[0,0,0],v:[0,0,0],q:new THREE.Quaternion(),t:0,vu:false};
      const S=A.sj,dt=S.t?Math.max(0,(t-S.t)/1000):0; let M=S.m[S.k]; const suite=S.vu&&A.disp&&dt<.5;
      /* le ressort avance d'une image (solution exacte, amortissement critique) */
      if(suite){ const w=SUIVI.W,x=Math.exp(-w*dt); for(let j=0;j<3;j++){ const c=S.v[j]+w*S.e[j]; S.v[j]=(S.v[j]-w*c*dt)*x; S.e[j]=(S.e[j]+c*dt)*x; } S.q.slerp(MULTI._qid||(MULTI._qid=new THREE.Quaternion()),1-Math.exp(-dt*1000/SUIVI.ROT)); }
      const b=B[i+1]||null,c=B[i+2]||null;
      if(!suite||M.a!==a||M.b!==b||M.c!==c){
        const N=S.m[1-S.k]; trajet(N,B,i,M.a&&M.a.r?M.a.r.i:-1);
        if(suite){
          placer(M,t,PX,true); pasDessous(A,M,PX); SQ1.copy(S.q).multiply(SQI); /* l'orientation montrée à cette heure par l'ancien trajet */ const o0=PX[0]+S.e[0],o1=PX[1]+S.e[1],o2=PX[2]+S.e[2],q1x=SQ1.x,q1y=SQ1.y,q1z=SQ1.z,q1w=SQ1.w;
          placer(M,t+8,PV,false); const w0=(PV[0]-PX[0])/.008,w1=(PV[1]-PX[1])/.008,w2=(PV[2]-PX[2])/.008;
          placer(N,t,PL,true); pasDessous(A,N,PL); const q2x=SQI.x,q2y=SQI.y,q2z=SQI.z,q2w=SQI.w; placer(N,t+8,PV,false);
          const ex=o0-PL[0],ey=o1-PL[1],ez=o2-PL[2],lim=Math.max(MULTI.SAUT,(M.g==='V'||N.g==='V'?SUIVI.SAUTV:.2)*Math.sqrt(w0*w0+w1*w1+w2*w2));
          if(MULTI._rel&&MULTI._rel.e.length<4000)MULTI._rel.e.push([id,Math.round(t),N.ts,ex,ey,ez,N.vx,N.vy,N.vz,M.vx,M.vy,M.vz,0,N.k?1:0,+a.e[9]||0]);
          if(ex*ex+ey*ey+ez*ez<lim*lim&&N.g!=='S'){
            S.v[0]+=w0-(PV[0]-PL[0])/.008; S.v[1]+=w1-(PV[1]-PL[1])/.008; S.v[2]+=w2-(PV[2]-PL[2])/.008; S.e[0]=ex; S.e[1]=ey; S.e[2]=ez;
            const vm=Math.sqrt(S.v[0]*S.v[0]+S.v[1]*S.v[1]+S.v[2]*S.v[2]); if(vm>60){ const f=60/vm; S.v[0]*=f; S.v[1]*=f; S.v[2]*=f; }
            SQ2.set(q2x,q2y,q2z,q2w).conjugate(); S.q.set(q1x,q1y,q1z,q1w).multiply(SQ2).normalize(); if(S.q.w<0)S.q.set(-S.q.x,-S.q.y,-S.q.z,-S.q.w);
          }else{ S.e[0]=S.e[1]=S.e[2]=S.v[0]=S.v[1]=S.v[2]=0; S.q.set(0,0,0,1); }
        }else{ S.e[0]=S.e[1]=S.e[2]=S.v[0]=S.v[1]=S.v[2]=0; S.q.set(0,0,0,1); }
        S.k=1-S.k; M=N; A.traj=M; A.trajTs=a.ts;
      }
      placer(M,t,PL,true); pasDessous(A,M,PL);
      let x=PL[0]+S.e[0],y=PL[1]+S.e[1],w=PL[2]+S.e[2]; SQI.premultiply(S.q).normalize();
      /* les bots ne se roulent plus dessus (12/12) : la même règle, sur la route seulement */
      if(A.bot&&MULTI.ECART_MAX>0){
        let but=0;
        if(!a.e[10]){
          if(!MULTI._ev)MULTI._ev={r:new THREE.Vector3(),f:new THREE.Vector3(),q:new THREE.Quaternion()};
          const V9=MULTI._ev; V9.r.set(1,0,0).applyQuaternion(SQI); V9.f.set(0,0,1).applyQuaternion(SQI);
          for(const id2 in MULTI.autres){ const X=MULTI.autres[id2]; if(X===A||X.poseT!==t||!X.aff)continue;
            const dx=x-X.aff[0],dy=y-X.aff[1],dz=w-X.aff[2],lg=dx*V9.f.x+dy*V9.f.y+dz*V9.f.z,tr=dx*V9.r.x+dy*V9.r.y+dz*V9.r.z;
            if(Math.abs(lg)<4.4&&Math.abs(tr)<2.1&&dx*dx+dy*dy+dz*dz<36){ const sg=Math.abs(tr)>.1?Math.sign(tr):((A.alea>>>0)&1?1:-1); but+=sg*(2.1-Math.abs(tr)); } }
          but=Math.max(-MULTI.ECART_MAX,Math.min(MULTI.ECART_MAX,but));
          A.ec=(A.ec||0)+(but-(A.ec||0))*Math.min(1,Math.min(.25,dt)*(but?5:1.6));
          if(Math.abs(A.ec)>.01){ x+=V9.r.x*A.ec; y+=V9.r.y*A.ec; w+=V9.r.z*A.ec; }
        }else A.ec=(A.ec||0)*Math.exp(-Math.min(.25,dt)*3);
      }
      S.t=t; S.vu=true; A.poseT=t; if(A.aff){ A.aff[0]=x; A.aff[1]=y; A.aff[2]=w; } else A.aff=[x,y,w];
      A.affT=t; A.disp=true; A.dispT=t;
      if(!A.maille)try{ A.maille=MULTI.maille(A); }catch(e){ A.maille=null; }
      if(A.maille){ A.maille.position.set(x,y,w); A.maille.quaternion.copy(SQI); }
    }else{ A.disp=false; A.dispT=0; A.traj=null; A.trajTs=null; if(A.sj){ A.sj.vu=false; A.sj.t=0; } }
    A.vu=vis; if(A.maille)A.maille.visible=vis;
    /* l'éliminé (et la rivale vivante hors de ma piste) sort de la scène au bout de 1,5 s : voir l'ancien suivi */
    if(A.maille&&!vis&&(A.vivant===false||(MUO_HORS&&n>0))&&A.maille.parent){
      if(!A.horsT)A.horsT=t;
      else if(t-A.horsT>1500&&!(MULTI.C&&MULTI.C.chutes&&MULTI.C.chutes[id])&&!(MULTI.P&&MULTI.P.tombes&&MULTI.P.tombes[id]))A.maille.parent.remove(A.maille);
    }else if(vis){ A.horsT=0; if(A.maille&&!A.maille.parent)scene.add(A.maille); }
  }
};
}
/* MA LAMPE ET LA CAISSE D'À CÔTÉ (24/12/2026, grande optimisation, Sacha : « des fois ils clignotent ») : la lampe de carrosserie (carLight, 12 m de portée) bat en doré deux fois par seconde
   pendant ma frénésie, et three.js éclaire TOUT ce qui est à portée : la rivale qui roulait à côté de moi clignotait en doré avec moi. Quand une rivale est à moins de 15 m, le battement
   s'éteint en douceur (ma caisse reste dorée, sans battre). `?sans=lampe` : comme avant. */
const LAMPE9={k:1,on:!/[?&]sans=[^&]*\blampe\b/.test(location.search)};
function lampePartagee(dt){
  if(!LAMPE9.on||!MULTI.on)return false;
  let pres=false; const p=carGroup.position; for(const id in MULTI.autres){ const a=MULTI.autres[id].vu&&MULTI.autres[id].aff; if(a&&(a[0]-p.x)*(a[0]-p.x)+(a[1]-p.y)*(a[1]-p.y)+(a[2]-p.z)*(a[2]-p.z)<225){ pres=true; break; } }
  LAMPE9.k+=((pres?0:1)-LAMPE9.k)*Math.min(1,dt*6); return true;
}
