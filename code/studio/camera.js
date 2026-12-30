/* ===== LE STUDIO, LES CAMÉRAS (2026-12-30) =====
   Tout le trajet est connu d'avance : la caméra n'a pas à courir après la caisse. Chaque angle est calculé d'un bloc sur le moment entier
   (60 points par seconde), lissé dans les deux sens (aucun retard), puis écarté de la route avant d'y toucher. Le même calcul sert à
   l'écran et au film : ce qu'on voit est ce qu'on enregistre, au doigt près, même en pause.
   · a : l'angle autour de la caisse (0 derrière, 90 à droite, 180 devant), r la distance, h la hauteur, pris à l'envol, au milieu du vol et
     à la pose. cy : la hauteur visée ; cz : combien devant la caisse ; plat : ce qu'on oublie de la chute pour garder l'horizon ; por : la distance d'un film debout.
   · Les réglages du joueur s'ajoutent : STU.ang (degrés), STU.dist (×), STU.haut (degrés d'élévation). */
const STC=[
  {id:'DOS',ico:'dos',a:[6,-12,10],r:[5.7,6.5,5.5],h:[1.05,1.7,1],cy:.72,cz:1.6,fov:68,suivi:5,plat:.5,por:1.02},
  {id:'FLANC',ico:'flanc',a:[60,88,114],r:[6.8,7.8,6.6],h:[.75,1.3,.95],cy:.55,cz:0,fov:54,suivi:4,plat:.6,por:1.14},
  {id:'FACE',ico:'face',a:[206,182,157],r:[8.2,7.4,8.2],h:[.55,1.05,1.3],cy:.5,cz:0,fov:56,suivi:5,plat:.5,por:.96},
  {id:'TOUR',ico:'tour',tour:1,r:[7.6,8.4,7.6],h:[1.5,2.1,1.5],cy:.55,cz:0,fov:60,suivi:4,plat:.6,por:1.08},
  {id:'DRONE',ico:'drone',drone:1,cy:.45,off:7.4,loin:48,suivi:3,plat:.7,por:1.1},
  {id:'JEU',ico:'jeu',jeu:1}];
Object.assign(STU,{cam:0,ang:0,dist:1,haut:0,camT:null,camCle:'',fmt:0,W:16,H:9});
const STCV={a:new THREE.Vector3(),b:new THREE.Vector3(),c:new THREE.Vector3(),d:new THREE.Vector3(),e:new THREE.Vector3(),q:new THREE.Quaternion()};
/* lissage sans retard : un passage dans chaque sens */
function stuLisse(A,n,w,k,H){const e=1-Math.exp(-H*k);for(let c=0;c<w;c++){for(let i=1;i<n;i++)A[i*w+c]=A[(i-1)*w+c]+(A[i*w+c]-A[(i-1)*w+c])*e;for(let i=n-2;i>=0;i--)A[i*w+c]=A[(i+1)*w+c]+(A[i*w+c]-A[(i+1)*w+c])*e;}}
function stuNorme(A,n){for(let i=0;i<n;i++){const o=i*3,l=Math.hypot(A[o],A[o+1],A[o+2])||1;A[o]/=l;A[o+1]/=l;A[o+2]/=l;}}
/* une valeur à trois temps : l'envol, le milieu du vol, la pose */
function stuCle(M,k,T){if(!Array.isArray(k))return k;if(!(M.vol>0))return k[1];const t0=M.d0-.5,tm=(M.d0+M.z0)/2,t1=M.z0+.3,S=function(x){x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
  return T<=tm?k[0]+(k[1]-k[0])*S((T-t0)/(tm-t0)):k[1]+(k[2]-k[1])*S((T-tm)/(t1-tm));}
/* le trajet de la caisse, son sens et son haut, 60 fois par seconde. Une demi-seconde prolongée tout droit à chaque bout : le lissage y prend son
   élan, sinon il tire la première image en avant (dix mètres à 480 km/h) */
function stuTrajet(M,c){const H=1/60,X=36,n=Math.max(4,Math.ceil((M.z-M.p0)/H)+1),m=n+2*X,P=new Float64Array(m*3),D=new Float64Array(m*3),U=new Float64Array(m*3),Z=new Float32Array(n*7),q=STCV.q,v=STCV.a,u=STCV.b;
  const fin=Math.max(M.z,stnT(M.i1)-.001);
  for(let i=0;i<n;i++){const T=Math.min(fin,M.p0+i*H),E=stuPose(T,M),o=(i+X)*3;P[o]=E.P.x;P[o+1]=E.P.y;P[o+2]=E.P.z;Z.set([E.P.x,E.P.y,E.P.z,E.Q.x,E.Q.y,E.Q.z,E.Q.w],i*7);
    stuCq(24,q);u.set(0,1,0).applyQuaternion(q);if(E.m===0)u.set(0,1,0).applyQuaternion(E.Q);U[o]=u.x;U[o+1]=u.y;U[o+2]=u.z;
    v.copy(E.V);if(v.lengthSq()<9)v.set(0,0,1).applyQuaternion(E.Q);else v.normalize();if(E.m===1)v.addScaledVector(u,-v.dot(u)*(c.plat||0)).normalize();D[o]=v.x;D[o+1]=v.y;D[o+2]=v.z;}
  for(let k=0;k<3;k++){const a=X*3+k,z=(X+n-1)*3+k,da=(P[a+9]-P[a])/3,dz=(P[z]-P[z-9])/3;for(let i=1;i<=X;i++){P[a-i*3]=P[a]-da*i;P[z+i*3]=P[z]+dz*i;D[a-i*3]=D[a];D[z+i*3]=D[z];U[a-i*3]=U[a];U[z+i*3]=U[z];}}
  stuLisse(P,m,3,14,H);stuLisse(D,m,3,(c.suivi||5)*1.5,H);stuNorme(D,m);stuLisse(U,m,3,5,H);stuNorme(U,m);
  const co=function(A){return new Float32Array(A.subarray(X*3,(X+n)*3));},B9={n:n,H:H,P:co(P),D:co(D),U:co(U),Z:Z};B9.G=new Float32Array(n*3);for(let i=0;i<n*3;i++)B9.G[i]=B9.P[i]+B9.U[i]*.7;return B9;} /* G : le milieu de la caisse, ce que la caméra doit voir ; Z : sa pose vraie, sans lissage */
/* ---- LA ROUTE NE SE TRAVERSE PAS, ET NE CACHE PAS LA CAISSE ----
   Une caisse qui sort par le bord peut se poser SOUS la route : la caméra doit alors faire le tour du bord avec elle. À chaque instant, trente-six
   places autour du sens de la marche (une tous les dix degrés) sont jugées : libre, à pousser un peu, bouchée. Le chemin gardé est le moins cher sur
   le moment ENTIER : il part en avance, tourne doucement et ne passe jamais au travers. Quand rien ne gêne (le cas courant), rien ne bouge.
   Un trajet R : C l'œil, X le point autour duquel il tourne, A l'axe, V ce qu'il vise, U le haut, F le champ, dm la distance à garder. */
const STG={j:-1,s:1,o:new Float64Array(3)};
/* la route à moins de 62 m de la caisse, un point tous les deux mètres, quinze fois par seconde (une fois par trajet) */
function stuAlentours(B9){if(B9.pr)return B9.pr;const pas=Math.max(1,Math.round((NP-1)/L*2)),n=B9.n,q=4,m=Math.ceil((n-1)/q)+1,O=new Int32Array(m+1),K=[];
  for(let k=0;k<m;k++){O[k]=K.length;const o=Math.min(n-1,k*q)*3,x=B9.P[o],y=B9.P[o+1],z=B9.P[o+2];for(let j=0;j<NP;j+=pas){const p=pts[j],a=p.x-x,b=p.y-y,c=p.z-z;if(a*a+b*b+c*c<3844)K.push(j);}}
  O[m]=K.length;return B9.pr={q:q,m:m,O:O,K:Int32Array.from(K),w:L/(NP-1)*pas*.5};}
/* la poussée qu'il faut à un point pour rester du côté de la caisse, à 1 m au moins du bitume (STG.j : où, STG.s : quelle face) */
function stuGene(pr,k,cx,cy,cz,px,py,pz){const bord=ROAD_HALF+2.2,mg=1.05,w=pr.w+1.2,a1=pr.O[k+1];let best=0;STG.j=-1;
  for(let a=pr.O[k];a<a1;a++){const j=pr.K[a],q=pts[j],T9=T[j],dx=cx-q.x,dy=cy-q.y,dz=cz-q.z;if(Math.abs(dx*T9.x+dy*T9.y+dz*T9.z)>w)continue;
    const b=B[j],lt=Math.abs(dx*b.x+dy*b.y+dz*b.z);if(lt>bord)continue;
    const N9=Nn[j],hc=dx*N9.x+dy*N9.y+dz*N9.z,hp=(px-q.x)*N9.x+(py-q.y)*N9.y+(pz-q.z)*N9.z,sg=hp>=-THICK*.5?1:-1,h=sg>0?hc:-THICK-hc; /* hauteur au-dessus de la face où roule (ou vole) la caisse */
    if(h>mg||h<-26)continue;const f=lt<ROAD_HALF?1:1-(lt-ROAD_HALF)/2.2,g=(mg-h)*f;if(g>best){best=g;STG.j=j;STG.s=sg;}}
  return best;}
/* rien de la route entre l'œil et la caisse ? Ses deux faces comptent : une caisse qui bascule par-dessus le bord passe à côté de la dalle, plus haut que son dessous */
function stuVoit(pr,k,cx,cy,cz,px,py,pz){const x=px-cx,y=py-cy,z=pz-cz,w=pr.w+.3,a1=pr.O[k+1];
  for(let a=pr.O[k];a<a1;a++){const j=pr.K[a],q=pts[j],N9=Nn[j],qx=cx-q.x,qy=cy-q.y,qz=cz-q.z,h0=qx*N9.x+qy*N9.y+qz*N9.z,h1=h0+x*N9.x+y*N9.y+z*N9.z;
    for(let f=0;f<2;f++){const u0=h0+f*THICK,u1=h1+f*THICK;if((u0>0)===(u1>0))continue;
      const v=u0/(u0-u1);if(v<.02||v>.96)continue;const b=B[j],T9=T[j],ax=qx+x*v,ay=qy+y*v,az=qz+z*v;if(Math.abs(ax*T9.x+ay*T9.y+az*T9.z)<w&&Math.abs(ax*b.x+ay*b.y+az*b.z)<ROAD_HALF+.2)return false;}}
  return true;}
/* dans la roche, un immeuble, un pilier ? Les mêmes essais que la mort en vol (boucle-3-physique.js) : ils sont purs, ils ne touchent à rien */
function stuDur(x,y,z){const p=STCV.e.set(x,y,z);try{return !!(GROTTE.root&&grotteHeurt(p)||JADE.col&&jadeHeurt(p)||CY.on&&canyonHeurt(p)||DN.on&&dunesHeurt(p)||rochesHeurt(p)||CITY.col&&villeHeurt(p)||GEANTS.col&&geantsHeurt(p));}catch(e){return false;}}
/* un mur entre l'œil et la caisse ? (deux à cinq points sur les trois premiers quarts du chemin : plus près d'elle, la marge du jeu crierait trop tôt) */
function stuMasque(cx,cy,cz,px,py,pz){const x=px-cx,y=py-cy,z=pz-cz,n=Math.max(2,Math.min(5,Math.round(Math.hypot(x,y,z)/7)));for(let k=1;k<=n;k++){const v=k/n*.72;if(stuDur(cx+x*v,cy+y*v,cz+z*v))return true;}return false;}
/* l'œil de l'image i, tourné de f radians autour de son axe */
function stuPivote(R,i,f,o){const e=i*3,C=R.C,X=R.X,A=R.A,x=C[e]-X[e],y=C[e+1]-X[e+1],z=C[e+2]-X[e+2];if(!f){o[0]=C[e];o[1]=C[e+1];o[2]=C[e+2];return;}
  const gx=A[e],gy=A[e+1],gz=A[e+2],c=Math.cos(f),s9=Math.sin(f),t=(x*gx+y*gy+z*gz)*(1-c);
  o[0]=X[e]+x*c+(gy*z-gz*y)*s9+gx*t;o[1]=X[e+1]+y*c+(gz*x-gx*z)*s9+gy*t;o[2]=X[e+2]+z*c+(gx*y-gy*x)*s9+gz*t;}
/* le chemin le moins cher. R.K : l'angle à ajouter, image par image (null : la place de la table convient d'un bout à l'autre). Rend son prix moyen */
function stuContourne(B9,R,vite){const pr=stuAlentours(B9),P=B9.G,n=B9.n,N9=36,TT=Math.PI*2/N9,o=STG.o,BOU=400,sa=vite||ALLEGE?2:1,m=Math.ceil((pr.m-1)/sa)+1;
  const prix=function(k9,f){const k=Math.min(pr.m-1,k9*sa),i=Math.min(n-1,k*pr.q),e=i*3;stuPivote(R,i,f*TT,o);const g=stuGene(pr,k,o[0],o[1],o[2],P[e],P[e+1],P[e+2]);if(g>3)return 1600;
    let x=o[0],y=o[1],z=o[2];if(g>0){const q=Nn[STG.j],v=STG.s*g;x+=q.x*v;y+=q.y*v;z+=q.z*v;}if(!stuVoit(pr,k,x,y,z,P[e],P[e+1],P[e+2]))return BOU;if(stuDur(x,y,z))return 1600;if(stuMasque(x,y,z,P[e],P[e+1],P[e+2]))return BOU;
    /* pour choisir un côté : la caisse qui longe le bord, un peu plus bas que lui, se filme du dehors — du dedans, la route lui mangerait les roues */
    return g*3+(vite&&!stuVoit(pr,k,x,y,z,B9.P[e]+B9.U[e]*.2,B9.P[e+1]+B9.U[e+1]*.2,B9.P[e+2]+B9.U[e+2]*.2)?30:0);};
  const G=new Float32Array(m*N9),mal=[];let t=0;R.K=null;for(let k=0;k<m;k++){const v=G[k*N9]=prix(k,0);t+=v;if(v>=BOU)mal.push(k);}
  if(!mal.length)return t/m;
  /* les autres places ne se jugent qu'à une seconde et demie de ce qui gêne : ailleurs, la caméra garde la sienne */
  const pres=new Uint8Array(m),au=Math.ceil(23/sa);for(const k of mal)for(let a=Math.max(0,k-au);a<=Math.min(m-1,k+au);a++)pres[a]=1;
  for(let k=0;k<m;k++)for(let f=1;f<N9;f++)G[k*N9+f]=pres[k]?prix(k,f):BOU;
  const Q=new Float32Array(m*N9);for(let k=0;k<m;k++)for(let f=0;f<N9;f++){const c=k*N9;let v=G[c+f];if(!pres[k]&&f)v=1e6;else if(pres[k]&&v<BOU){if(G[c+(f+1)%N9]>=BOU||G[c+(f+N9-1)%N9]>=BOU)v+=30;if((k>0&&G[c-N9+f]>=BOU)||(k<m-1&&G[c+N9+f]>=BOU))v+=30;}const d=Math.min(f,N9-f);Q[c+f]=v+d*d*.04;}
  let V=new Float32Array(N9),W=new Float32Array(N9);const S9=new Int8Array(m*N9),sm=3/sa,dx=sa>1?5:3;for(let f=0;f<N9;f++)V[f]=Q[f];
  for(let k=1;k<m;k++){for(let f=0;f<N9;f++){let b=1e18,bd=0;for(let d=-dx;d<=dx;d++){const v=V[(f-d+N9)%N9]+d*d*sm;if(v<b){b=v;bd=d;}}W[f]=b+Q[k*N9+f];S9[k*N9+f]=bd;}const z=V;V=W;W=z;}
  let f=0;for(let a=1;a<N9;a++)if(V[a]<V[f])f=a;const total=V[f]/m;if(vite)return total;
  const psi=new Float32Array(m);let u=f>N9/2?f-N9:f;for(let k=m-1;k>=0;k--){psi[k]=u*TT;const d=S9[k*N9+f];u-=d;f=(f-d+N9)%N9;}
  const K=new Float32Array(n);for(let i=0;i<n;i++){const x=i/pr.q/sa,a=Math.min(m-1,Math.floor(x)),b=Math.min(m-1,a+1);K[i]=psi[a]+(psi[b]-psi[a])*(x-a);}stuLisse(K,n,1,9,B9.H);R.K=K;return total;}
/* entre plusieurs trajets (à gauche, à droite…) : le moins cher, et à égalité celui que le soleil éclaire. Jugé une fois par moment et par caméra */
function stuBon(B9,L9,fait){let b=L9[0],bn=1e9;const P=B9.P,n=B9.n;for(const o of L9){if(o.si&&bn<3)break;const R=fait(o),C=R.C;let v=stuContourne(B9,R,true)+(o.p||0),t=0,k=0;
    for(let i=0;i<n;i+=8){const e=i*3,x=C[e]-P[e],y=C[e+1]-P[e+1],z=C[e+2]-P[e+2];t+=(x*L_DIR.x+y*L_DIR.y+z*L_DIR.z)/Math.max(1,Math.hypot(x,y,z));k++;}
    v-=t/Math.max(1,k);if(v<bn){bn=v;b=o;}}return b;}
/* un besoin noté image par image devient un geste : le plus grand des environs, puis la moyenne — toujours au moins ce qu'il faut, sans à-coup */
function stuGeste(G,n,w){const A=new Float32Array(n),O=new Float32Array(n);for(let i=0;i<n;i++){let m=0;for(let k=Math.max(0,i-w);k<=Math.min(n-1,i+w);k++)if(G[k]>m)m=G[k];A[i]=m;}
  for(let i=0;i<n;i++){let s9=0,q=0;for(let k=Math.max(0,i-w);k<=Math.min(n-1,i+w);k++){s9+=A[k];q++;}O[i]=s9/q;}return O;}
/* une bosse, une crête : la caméra se soulève, au plus de trois mètres */
function stuEcarte(B9,C){const pr=stuAlentours(B9),n=B9.n,P=B9.G,G=new Float32Array(n),X=new Float32Array(n*3);let vu=false;
  for(let i=0;i<n;i+=2){const o=i*3,g=stuGene(pr,Math.min(pr.m-1,Math.round(i/pr.q)),C[o],C[o+1],C[o+2],P[o],P[o+1],P[o+2]);
    if(g>0&&g<3.2){vu=true;const N9=Nn[STG.j],sg=STG.s;for(let k=i;k<Math.min(n,i+2);k++){G[k]=g;X[k*3]=N9.x*sg;X[k*3+1]=N9.y*sg;X[k*3+2]=N9.z*sg;}}}
  if(!vu)return;let vx=0,vy=0,vz=0;for(let i=0;i<n;i++){const o=i*3;if(G[i]>0){vx=X[o];vy=X[o+1];vz=X[o+2];}else{X[o]=vx;X[o+1]=vy;X[o+2]=vz;}}
  for(let i=n-1;i>=0;i--){const o=i*3;if(X[o]||X[o+1]||X[o+2]){vx=X[o];vy=X[o+1];vz=X[o+2];}else{X[o]=vx;X[o+1]=vy;X[o+2]=vz;}}
  const M2=stuGeste(G,n,12);stuLisse(X,n,3,9,B9.H);for(let i=0;i<n;i++){const o=i*3;C[o]+=X[o]*M2[i];C[o+1]+=X[o+1]*M2[i];C[o+2]+=X[o+2]*M2[i];}}
/* trop près de la caisse : l'œil recule le long du passage (toujours libre), jusqu'à la distance qu'il faut */
function stuRecule(B9,C,dm){const n=B9.n,P=B9.P,D=B9.D,G=new Float32Array(n);let vu=false;
  for(let i=0;i<n;i++){const o=i*3,x=C[o]-P[o],y=C[o+1]-P[o+1],z=C[o+2]-P[o+2],d2=x*x+y*y+z*z,r=dm[i];if(d2>=r*r)continue;const g=x*D[o]+y*D[o+1]+z*D[o+2];G[i]=Math.max(0,g+Math.sqrt(g*g+r*r-d2));if(G[i]>.01)vu=true;}
  if(!vu)return;const K=stuGeste(G,n,16);for(let i=0;i<n;i++){const o=i*3;C[o]-=D[o]*K[i];C[o+1]-=D[o+1]*K[i];C[o+2]-=D[o+2]*K[i];}}
/* le haut de l'image suit celui de la caisse sans jamais basculer d'un coup : quand l'œil passe juste au-dessus d'elle, il garde le sien ; un demi-tour (elle se
   pose sous la route) prend au moins deux tiers de seconde */
function stuRoule(R,n){const O=new Float32Array(n*3),C=R.C,V=R.V,U=R.U;let x=0,y=0,z=0;
  for(let i=0;i<n;i++){const o=i*3;let a=V[o]-C[o],b=V[o+1]-C[o+1],c=V[o+2]-C[o+2],l=Math.hypot(a,b,c)||1;a/=l;b/=l;c/=l;let p=U[o]*a+U[o+1]*b+U[o+2]*c,dx=U[o]-a*p,dy=U[o+1]-b*p,dz=U[o+2]-c*p;const q=Math.hypot(dx,dy,dz)||1e-6;dx/=q;dy/=q;dz/=q;
    if(!i){x=dx;y=dy;z=dz;}
    else{p=x*a+y*b+z*c;x-=a*p;y-=b*p;z-=c*p;l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let w=Math.max(0,Math.min(1,(q-.22)/.4));w=w*w*(3-2*w)*.16;
      const sx=b*z-c*y,sy=c*x-a*z,sz=a*y-b*x,f=Math.max(-.075,Math.min(.075,Math.atan2(dx*sx+dy*sy+dz*sz,dx*x+dy*y+dz*z)*w)),cs=Math.cos(f),sn=Math.sin(f);x=x*cs+sx*sn;y=y*cs+sy*sn;z=z*cs+sz*sn;}
    O[o]=x;O[o+1]=y;O[o+2]=z;}
  stuLisse(O,n,3,10,1/60);stuNorme(O,n);R.U=O;}

/* la caisse entière à l'image, même en travers ou déportée dans une courbe : le champ s'ouvre juste ce qu'il faut, en douceur. Un joueur qui s'est rapproché
   garde son gros plan */
function stuEntiere(B9,R){const n=B9.n,Z=B9.Z,s9=CARS[level],w=s9.w/2,h=s9.h,l=s9.l/2,as=STU.W/STU.H,kf=Math.tan(stuFov(50)*Math.PI/360)/Math.tan(50*Math.PI/360),ma=1.06*Math.min(1,STU.dist),G=new Float32Array(n),q=STCV.q,v=STCV.a;let vu=false;
  for(let i=0;i<n;i++){const o=i*3,e=i*7,C=R.C,x=C[o],y=C[o+1],z=C[o+2];let a=R.V[o]-x,b=R.V[o+1]-y,c=R.V[o+2]-z,m=Math.hypot(a,b,c)||1,be=0;a/=m;b/=m;c/=m;
    let rx=b*R.U[o+2]-c*R.U[o+1],ry=c*R.U[o]-a*R.U[o+2],rz=a*R.U[o+1]-b*R.U[o];m=Math.hypot(rx,ry,rz)||1;rx/=m;ry/=m;rz/=m;const ux=ry*c-rz*b,uy=rz*a-rx*c,uz=rx*b-ry*a;q.set(Z[e+3],Z[e+4],Z[e+5],Z[e+6]);
    for(let k=0;k<8;k++){v.set(k&1?w:-w,k&2?h:0,k&4?l:-l).applyQuaternion(q);const X=v.x+Z[e]-x,Y=v.y+Z[e+1]-y,W=v.z+Z[e+2]-z,d=Math.max(.5,X*a+Y*b+W*c);be=Math.max(be,Math.abs(X*rx+Y*ry+W*rz)/d/as,Math.abs(X*ux+Y*uy+W*uz)/d);}
    const f=2*Math.atan(be*ma/kf)*180/Math.PI;if(f>R.F[i]){G[i]=f-R.F[i];vu=true;}}
  if(!vu)return;const K=stuGeste(G,n,16);for(let i=0;i<n;i++)R.F[i]=Math.min(92,R.F[i]+K[i]);}

/* ---- LES TRAJETS ---- */
/* autour de la caisse : l'angle, la distance et la hauteur de la table, plus les réglages du joueur (nu : sans eux, pour juger d'un côté) */
function stuAutour(M,c,B9,sg,nu){const n=B9.n,U=B9.U,D=B9.D,P=B9.P,C=new Float32Array(n*3),g=STCV.a,u=STCV.b,rt=STCV.c,di=nu?1:STU.dist,kr=(STU.W<STU.H?c.por||1:1)*di,el=nu?0:STU.haut*Math.PI/180,an=nu?0:STU.ang;
  const R={C:C,X:P,A:D,U:U};if(!nu){R.V=new Float32Array(n*3);R.F=new Float32Array(n);R.dm=new Float32Array(n);}
  const az=new Float32Array(n);for(let i=0;i<n;i++)az[i]=c.tour?stuTour(M,M.p0+i*B9.H):stuCle(M,c.a,M.p0+i*B9.H);stuLisse(az,n,1,7,B9.H);
  for(let i=0;i<n;i++){const o=i*3,T=M.p0+i*B9.H;g.set(D[o],D[o+1],D[o+2]);u.set(U[o],U[o+1],U[o+2]);u.addScaledVector(g,-u.dot(g)).normalize();rt.crossVectors(g,u).normalize();
    const a=(az[i]*sg+an)*Math.PI/180,r=stuCle(M,c.r,T)*kr,h=stuCle(M,c.h,T)*(.6+.4*di)+Math.sin(el)*r,rh=r*Math.cos(el),ca=-Math.cos(a)*rh,sa=Math.sin(a)*rh;
    C[o]=P[o]+g.x*ca+rt.x*sa+u.x*h;C[o+1]=P[o+1]+g.y*ca+rt.y*sa+u.y*h;C[o+2]=P[o+2]+g.z*ca+rt.z*sa+u.z*h;if(nu)continue;
    const cz=(c.cz||0)*Math.max(0,Math.cos(a));R.V[o]=P[o]+u.x*c.cy+g.x*cz;R.V[o+1]=P[o+1]+u.y*c.cy+g.y*cz;R.V[o+2]=P[o+2]+u.z*c.cy+g.z*cz;R.F[i]=c.fov;R.dm[i]=Math.max(3.2,r*.78);}
  return R;}
/* DRONE : il vole sur le chemin de la caisse, un peu moins vite qu'elle. Elle arrive de face, passe tout près en plein vol, puis file devant lui.
   Jamais plus loin que cinquante mètres : ni immeuble, ni nuage, ni paroi entre eux. L'angle du joueur le fait tourner autour du chemin */
function stuDrone(M,c,B9,q,nu){const n=B9.n,P=B9.P,C=new Float32Array(n*3),X=new Float32Array(n*3),A=new Float32Array(n*3),di=nu?1:STU.dist,off=c.off*di*(STU.W<STU.H?c.por:1),fi=(q.f-(nu?0:STU.haut*Math.sign(q.f||1))+(nu?0:STU.ang))*Math.PI/180,ca=Math.cos(fi)*off,sa=Math.sin(fi)*off;
  if(!B9.p2){const co=function(S9,k,ls){const E=36,m=n+2*E,O=new Float64Array(m*3);for(let i=0;i<m;i++){const j=Math.max(0,Math.min(n-1,i-E))*3,o=i*3;O[o]=S9[j];O[o+1]=S9[j+1];O[o+2]=S9[j+2];}
      if(k>0)for(let w=0;w<3;w++){const a=E*3+w,z=(E+n-1)*3+w,da=(S9[9+w]-S9[w])/3,dz=(S9[(n-1)*3+w]-S9[(n-4)*3+w])/3;for(let i=1;i<=E;i++){O[a-i*3]=O[a]-da*i;O[z+i*3]=O[z]+dz*i;}}
      stuLisse(O,m,3,ls,B9.H);return new Float32Array(O.subarray(E*3,(E+n)*3));};B9.p2=co(P,1,10);B9.d2=co(B9.D,0,3.2);stuNorme(B9.d2,n);B9.u2=co(B9.U,0,3.2);stuNorme(B9.u2,n);}
  const p2=B9.p2,g=STCV.a,u=STCV.b,rt=STCV.c,ip=(q.t-M.p0)/B9.H,la=Math.max(ip,n-1-ip,1),i9=Math.max(1,Math.min(n-2,Math.round(ip)))*3,vi=Math.max(20,Math.hypot(P[i9+3]-P[i9-3],P[i9+4]-P[i9-2],P[i9+5]-P[i9-1])/(2*B9.H)),av=Math.min(.6,c.loin*(q.k||1)*Math.sqrt(di)/vi)/B9.H;
  const R={C:C,X:X,A:A,doux:1};if(!nu){R.V=new Float32Array(n*3);R.F=new Float32Array(n);R.dm=new Float32Array(n);R.U=new Float32Array(n*3);}
  for(let i=0;i<n;i++){const x9=(ip-i)/la,j=Math.max(0,Math.min(n-1.001,i+Math.sign(x9)*Math.pow(Math.abs(x9),1.45)*av)),b=Math.floor(j),w=j-b,o=i*3,e=b*3,v=function(S9,k){return S9[e+k]*(1-w)+S9[e+3+k]*w;};
    g.set(v(B9.d2,0),v(B9.d2,1),v(B9.d2,2)).normalize();u.set(v(B9.u2,0),v(B9.u2,1),v(B9.u2,2));u.addScaledVector(g,-u.dot(g)).normalize();rt.crossVectors(g,u).normalize();
    X[o]=v(p2,0);X[o+1]=v(p2,1);X[o+2]=v(p2,2);A[o]=g.x;A[o+1]=g.y;A[o+2]=g.z;C[o]=X[o]+rt.x*sa+u.x*ca;C[o+1]=X[o+1]+rt.y*sa+u.y*ca;C[o+2]=X[o+2]+rt.z*sa+u.z*ca;if(nu)continue;
    const cu=B9.U;R.V[o]=P[o]+cu[o]*c.cy;R.V[o+1]=P[o+1]+cu[o+1]*c.cy;R.V[o+2]=P[o+2]+cu[o+2]*c.cy;R.U[o]=u.x*.6+cu[o];R.U[o+1]=u.y*.6+cu[o+1];R.U[o+2]=u.z*.6+cu[o+2];R.dm[i]=Math.max(4.2,off*.78);}
  if(!nu)stuNorme(R.U,n);return R;}
/* le trajet de la caméra choisie, refait quand un réglage change */
function stuCamPiste(){const M=STU.M,c=STC[STU.cam],cle=[M.n,M.a,STU.cam,STU.ang.toFixed(1),STU.dist.toFixed(3),STU.haut.toFixed(1),STU.fmt].join('|');if(STU.camT&&STU.camCle===cle)return STU.camT;STU.camCle=cle;
  if(c.jeu)return STU.camT={jeu:true};
  if(!STU.base||STU.base.M!==M||STU.base.c!==c){STU.base={M:M,c:c,B:stuTrajet(M,c)};STU.base.B.pr=M.pr;}
  const B9=STU.base.B,n=B9.n,ct=M.ct||(M.ct={}),o=STG.o;let R;
  if(c.drone){const L9=[];for(const k of [1,.45])for(const t of M.vol>0?[M.d0+M.vol*.55,M.d0+.1,M.z0+.15]:[(M.a+M.z)/2+.4])for(const f of [68,-68,8])L9.push({t:t,f:f,k:k,p:(1-k)*2+(L9.length>2?.3:0)+(f===8?.4:0),si:L9.length>0&&L9.length%3===0});
    R=stuDrone(M,c,B9,ct[STU.cam]||(ct[STU.cam]=stuBon(B9,L9,function(q){return stuDrone(M,c,B9,q,true);})));}
  else R=stuAutour(M,c,B9,(ct[STU.cam]||(ct[STU.cam]=stuBon(B9,[{s:1},{s:-1,p:.2}],function(q){return stuAutour(M,c,B9,q.s,true);}))).s);
  R.prix=stuContourne(B9,R);M.pr=B9.pr;if(R.K){const C=new Float32Array(n*3);for(let i=0;i<n;i++){stuPivote(R,i,R.K[i],o);C[i*3]=o[0];C[i*3+1]=o[1];C[i*3+2]=o[2];}R.C=C;}
  stuEcarte(B9,R.C);stuRecule(B9,R.C,R.dm);stuRoule(R,n);
  if(c.drone){for(let i=0;i<n;i++){const e=i*3;R.F[i]=Math.max(17,Math.min(72,2*Math.atan(3.9/Math.max(1,Math.hypot(R.V[e]-R.C[e],R.V[e+1]-R.C[e+1],R.V[e+2]-R.C[e+2])))*180/Math.PI));}stuLisse(R.F,n,1,7,B9.H);} /* de loin, il resserre */
  stuEntiere(B9,R);
  R.n=n;R.H=B9.H;return STU.camT=R;}
/* LE SOLEIL DE L'ORBITE (orbiteLumiere, maps/orbite-2.js) éclaire la face de la route où se tient la caméra du jeu, qui ne quitte pas la caisse. Celle du
   Studio passe sous la dalle en plein vol : la lumière et les ombres sautaient d'une image à l'autre. Ici le soleil suit la caisse : la face où elle roule
   puis, passé le milieu du vol, celle où elle va se poser. Il en change en douceur (1 dessus, -1 dessous). */
function stuFace(dt){const M=STU.M;let c=side;
  if(M&&stnV(STE.i,0)===1){let a=STE.i,b=a;while(a>M.i0&&stnV(a,0)===1)a--;while(b<M.i1&&stnV(b,0)===1)b++;const A=stnV(a,0)!==1,B=stnV(b,0)!==1;c=stnV(!B||A&&STU.T-stnT(a)<stnT(b)-STU.T?a:b,4)<0?-1:1;}
  if(STU.face==null){ORB.cleOk=false;return STU.face=c;}return STU.face+=(c-STU.face)*(1-Math.exp(-5*dt));}
/* LA LAMPE DE STUDIO : la lampe de carrosserie du jeu (carLight, elle existe déjà : aucune lumière de plus) se tient du côté de la caméra au lieu du
   toit. De nuit, le flanc qu'on filme sort de l'ombre ; de jour, la lampe se retire d'elle-même (triptyque-bloom.js). La caméra du jeu garde la sienne */
function stuLampe(){if(!STU.M||STC[STU.cam].jeu)return;const p=carGroup.position,v=STCV.d.copy(camera.position).sub(p),d=v.length()||1;v.multiplyScalar(Math.min(4.6,d*.7)/d);
  carLight.position.copy(p).add(v).addScaledVector(camera.up,1.7);carLight.distance=15;carLight.intensity*=2.3;}
/* une pièce ou un fruit sur le passage de l'objectif remplirait l'image d'un coup : il rapetisse en approchant (1 loin, 0 tout près) */
function stuPres(pk){const r=pk.ci?2.2:4.5,d=pk.mesh.position.distanceTo(camera.position);return Math.max(0,Math.min(1,(d-r)/r));}
/* TOUR : un tour complet autour du vol, en trois secondes et demie au moins, parti de derrière la caisse et revenu derrière elle */
function stuTour(M,T){const m=M.vol>0?(M.d0+M.z0)/2:(M.a+M.z)/2,d=Math.max(1.7,M.vol>0?M.vol/2+.4:(M.z-M.a)/2),x=Math.max(0,Math.min(1,(T-m+d)/d/2));return 20+360*(x*x*(3-2*x)*.6+x*.4);}
/* le champ d'un film debout : on garde la caisse entière dans la largeur */
function stuFov(d){const a=STU.W/STU.H;if(a>=1.2)return d;const k=Math.min(2.1,Math.max(1,1.02/a));return Math.min(110,2*Math.atan(Math.tan(d*Math.PI/360)*k)*180/Math.PI);}
function stuCamera(T){const M=STU.M,K=stuCamPiste(),v=STCV;
  if(K.jeu){camera.position.set(stuC(21),stuC(22),stuC(23));stuCq(24,camera.quaternion);const a=STU.W/STU.H,k9=a<1?Math.min(1.3,Math.max(1,.8/a)):1;camera.fov=2*Math.atan(Math.tan(stuC(28)*Math.PI/360)*Math.tan(k9*.2*Math.PI)/Math.tan(.2*Math.PI))*180/Math.PI;camera.updateProjectionMatrix();return;}
  const x=Math.max(0,Math.min(K.n-1.001,(T-M.p0)/K.H)),i=Math.floor(x),u=x-i,a=Math.max(0,i-1)*3,b=i*3,c=(i+1)*3,d=Math.min(K.n-1,i+2)*3,u2=u*u,u3=u2*u,w0=(-u3+2*u2-u)/2,w1=(3*u3-5*u2+2)/2,w2=(-3*u3+4*u2+u)/2,w3=(u3-u2)/2;
  const lit=function(A,o){return o.set(A[a]*w0+A[b]*w1+A[c]*w2+A[d]*w3,A[a+1]*w0+A[b+1]*w1+A[c+1]*w2+A[d+1]*w3,A[a+2]*w0+A[b+2]*w1+A[c+2]*w2+A[d+2]*w3);};
  lit(K.C,camera.position);lit(K.V,v.a);lit(K.U,v.b);
  /* la main qui tient la caméra : à peine ; et le choc de la pose, qui s'éteint en un tiers de seconde */
  const t=T-M.a,q9=K.doux?.5:1;let hx=(Math.sin(t*1.7)+Math.sin(t*2.9+1.3)*.6)*.016*q9,hy=(Math.sin(t*2.1+.7)+Math.sin(t*3.7)*.5)*.014*q9;
  if(M.pose&&M.vol>0){const e=T-M.z0;if(e>0&&e<.7){const f=Math.exp(-e*7)*.11*Math.min(1,.4+M.vol/4);hy+=Math.sin(e*46)*f;hx+=Math.sin(e*39+1)*f*.6;}}
  v.c.subVectors(v.a,camera.position);v.d.crossVectors(v.c,v.b).normalize();camera.position.addScaledVector(v.d,hx).addScaledVector(v.b,hy);
  camera.up.copy(v.b);camera.lookAt(v.a);
  const f=stuFov(K.F[i]+(K.F[Math.min(K.n-1,i+1)]-K.F[i])*u);if(Math.abs(camera.fov-f)>1e-3){camera.fov=f;camera.updateProjectionMatrix();}}
