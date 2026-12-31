/* ===== LE STUDIO, LE REJEU (2026-12-30) =====
   Un moment choisi (studio/moments.js) se rejoue dans le vrai jeu : sa route est rebâtie avec sa graine, son palier et sa mémoire, puis
   chaque image pose la caisse là où elle était (courbe d'Hermite entre les lignes notées : on peut ralentir quatre fois sans à-coup). La
   simulation ne tourne pas (LA PORTE, moteur/boucle-1.js) : rien ne touche à l'argent, aux missions, aux scores ni à la sauvegarde.
   · STU.T : l'instant rejoué, dans le temps des notes. STU.tj : l'horloge des décors. STU.dT : le pas de cette image (0 en pause).
   · Entrer range l'état du jeu dans STU.av, sortir le remet et rebâtit la scène de l'accueil. */
Object.assign(STU,{film:false,pret:false,bati:false,M:null,L:[],T:0,tj:0,dT:0,joue:true,ral:1,route:null,run:0,av:null,a:0,z:0,poses:0,err:0,saut:true,wT:0});
const STE={w:[0,0,0,0],d:[0,0,0,0],k:[0,0,0,0],i:0,u:0,P:new THREE.Vector3(),Q:new THREE.Quaternion(),V:new THREE.Vector3(),N:new THREE.Vector3(),f:new THREE.Vector3(),r:new THREE.Vector3(),u9:new THREE.Vector3(),
  F:{p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},m:0};
/* les quatre lignes autour de T et leurs poids. La pente ne traverse jamais un envol ni une pose : l'impact reste franc */
function stuPoids(T,M){
  const i=Math.max(M.i0,Math.min(M.i1-1,stnCherche(T))),j=i+1,a=i>M.i0?i-1:i,b=j<M.i1?j+1:j,t0=stnT(i),t1=stnT(j),H=Math.max(1e-5,t1-t0),u=Math.max(0,Math.min(1,(T-t0)/H));
  const mi=stnV(i,0),mj=stnV(j,0),W=STE.w,D=STE.d,K=STE.k,u2=u*u,u3=u2*u;K[0]=a;K[1]=i;K[2]=j;K[3]=b;STE.i=i;STE.u=u;
  const di=a<i&&stnV(a,0)===mi,dj=b>j&&stnV(b,0)===mj&&mi===mj;
  const met=function(O,h00,h10,h01,h11){O[0]=O[3]=0;O[1]=h00;O[2]=h01;
    if(di){const h=t0-stnT(a),c1=H/(h*(h+H)),c2=h/(H*(h+H));O[0]-=h10*H*c1;O[1]+=h10*H*(c1-c2);O[2]+=h10*H*c2;}else{O[1]-=h10;O[2]+=h10;}
    if(dj){const h=stnT(b)-t1,d1=h/(H*(H+h)),d2=H/(h*(H+h));O[1]-=h11*H*d1;O[2]+=h11*H*(d1-d2);O[3]+=h11*H*d2;}else{O[1]-=h11;O[2]+=h11;}};
  met(W,2*u3-3*u2+1,u3-2*u2+u,3*u2-2*u3,u3-u2);met(D,(6*u2-6*u)/H,(3*u2-4*u+1)/H,(6*u-6*u2)/H,(3*u2-2*u)/H);}
function stuC(c){const W=STE.w,K=STE.k;return W[0]*stnV(K[0],c)+W[1]*stnV(K[1],c)+W[2]*stnV(K[2],c)+W[3]*stnV(K[3],c);}
function stuCd(c){const W=STE.d,K=STE.k;return W[0]*stnV(K[0],c)+W[1]*stnV(K[1],c)+W[2]*stnV(K[2],c)+W[3]*stnV(K[3],c);}
function stuCl(c){const v=stnV(STE.k[1],c);return v+(stnV(STE.k[2],c)-v)*STE.u;}
function stuCq(c,out){const W=STE.w,K=STE.k,q=[0,0,0,0],x=stnV(K[1],c),y=stnV(K[1],c+1),z=stnV(K[1],c+2),w=stnV(K[1],c+3);
  for(let n=0;n<4;n++){const k=K[n],a=stnV(k,c),b=stnV(k,c+1),d=stnV(k,c+2),e=stnV(k,c+3),s9=(a*x+b*y+d*z+e*w<0?-1:1)*W[n];q[0]+=a*s9;q[1]+=b*s9;q[2]+=d*s9;q[3]+=e*s9;}
  return out.set(q[0],q[1],q[2],q[3]).normalize();}
/* la caisse à l'instant T (place, assiette, vitesse) : tout ce qu'il faut aux caméras, sans rien toucher au jeu */
function stuPose(T,M){stuPoids(T,M);STE.P.set(stuC(7),stuC(8),stuC(9));stuCq(10,STE.Q);STE.V.set(stuCd(7),stuCd(8),stuCd(9));STE.m=stnV(STE.i,0);return STE;}

/* ---- LE TEMPS : la lecture, le ralenti du vol (montée et sortie douces), la boucle ---- */
function stuVit(T,ral){const M=STU.M,r=ral==null?STU.ral:ral;if(!M||r>=1||!(M.r1>M.r0))return 1;const d=function(a,b){const x=Math.max(0,Math.min(1,(T-a)/(b-a)));return x*x*(3-2*x);};
  return 1+(r-1)*d(M.r0-.12,M.r0+.22)*(1-d(M.r1+.12,M.r1+.5));}
function stuDuree(a,z,ral){let t=0;for(let T=a;T<z;T+=1/120)t+=1/120/stuVit(T,ral);return t;}
function stuDt(dt){STU.dT=0;if(!STU.pret||!STU.M)return 0;if(STU.film)dt=STU.pas;if(!STU.joue&&!STU.film)return 0;
  const v=stuVit(STU.T);STU.dT=dt*v;if(!STU.film&&STU.T+STU.dT>=STU.z){if(STU.direct){STU.T=STU.z;return STU.dT=0;}STU.finB=(STU.finB||0)+dt;if(STU.finB<.55)return STU.dT=0;stuVa(STU.a);return STU.dT=0;} /* au bout : une demi-seconde d'arrêt, puis la boucle */
  STU.finB=0;STU.tj+=STU.dT;return STU.dT;}
function stuVa(T){STU.T=Math.max(STU.a,Math.min(STU.z,T));STU.saut=true;STU.airS=true;STU.finB=0;}

/* ---- L'IMAGE : appelée par la boucle à la place de la simulation, rend la vitesse affichée ---- */
function stuImage(dt,t){const M=STU.M;if(!STU.pret||!M)return 0;
  const T0=STU.T;STU.T=Math.max(M.p0,Math.min(M.z,T0+dt));const T=STU.T,m0=STE.m,E=stuPose(T,M),i=E.i,dr=stnV(i,5)|0,vol=E.m===1;
  const kmh=stuCl(20),nit=!!(dr&STN_D.NIT);
  if(STU.saut)stuCoupe();
  carGroup.position.copy(E.P);carGroup.quaternion.copy(E.Q);carGroup.scale.set(1,1,1);carGroup.visible=true;
  carBody.position.set(stuC(14),stuC(15),0);carBody.rotation.set(stuC(16),0,stuC(17));carBody.scale.set(1,1,1);
  mode=vol?'fall':'drive';side=stnV(vol?i:STE.k[STE.u>.5?2:1],4)<0?-1:1;const sv=stuCl(1);if(vol)lastNearS=sv;s=THREE.MathUtils.clamp(sv,0,L-.02);lat=stuCl(2);vA=stuCl(3);steer=stuCl(31);
  glisse9=vol?0:stuCl(6);driftEnCours=!vol&&!!(dr&STN_D.DRIFT);boost=stuCl(18);momT=stuCl(19);fever=(dr&STN_D.FEVER)?5:0;pwrNitroT=(dr&STN_D.NINF)?1:0;
  hopY=0;hopV=0;levreY=0;ROUES.v=stuCl(32);loop._wasUp=!!(dr&STN_D.GAZ);
  const pal=stnV(i,37)|0;if(pal!==engTier)engTier=pal;
  fallPos.copy(E.P);fallVel.copy(E.V).multiplyScalar(1/SPD);
  if(vol){curHOff=stuCl(33);curLatOff=stuCl(34);const b=stnV(i,35);if(b>=0&&b<NP){tryLand._bi=b;lastNearY=pts[b].y;const x=E.P.x-pts[b].x,z=E.P.z-pts[b].z;lastNearH2=x*x+z*z;}}
  /* la nitro s'allume, s'éteint : son feu, sans le son ni la vibration de la partie */
  if(nit!==nitroOn||(nit&&!!(dr&STN_D.BLEU)!==nitroBlue)){nitroBlue=nit&&!!(dr&STN_D.BLEU);if(nit&&!STU.saut)stuAllume(vol);else if(!nit)try{NFX.off=STU.saut?0:1;nfeuFin();}catch(e){}nitroOn=nit;}
  if(dt>0||STU.saut){stuPieces(T);if(dt>0){stuFeux(dt,kmh,vol,nit);if(vol)STU.choc=0;else if(m0===1&&!STU.saut)STU.choc=stuImpact(M);if(STU.choc>0&&stuCl(38)<.03){stuGerbe(STU.choc);STU.choc=0;}}}
  STU.saut=false;
  stuCamera(T);stuTete();stuAir();
  return kmh;}
/* une coupe (choix d'un moment, retour au début, doigt sur la ligne de temps) : les traînées, les traces et les éclats d'avant s'effacent */
function stuCoupe(){try{traceVide();for(const r of SILS)r.init=false;rainbowCoupe();nfeuCoupe();}catch(e){}
  try{for(const p of [flames,flameCore,embers,dust,sparkGold,spray,smokePool])if(p&&p.life)for(let k=0;k<p.n;k++)p.life[k]=Math.min(p.life[k],.0001);}catch(e){}
  try{PT_CP.copy(STE.P);PT_U.uVc.value.copy(STE.V);JETS.k=0;trailK=0;NFX.ign=0;NFX.off=0;NFX.ringT=9;NFX.ring.visible=false;loop._arcK=0;}catch(e){}STU.eA=0;STU.choc=0;STU.face=null;
  stuOuate();wingT=STE.m===1?1:0;}
function stuOuateDans(P){const I=COTON.I,n9=performance.now();NCB.ct.clear();if(!I||!COTON.S)return;for(let j=0;j<COTON.n;j++){const o=j*COTON_ST,r=I[o+3],S=COTON.S[I[o+5]];if(r<20||!S)continue;
    const rx=r*I[o+8]*1.02,ry=Math.max(8,(S.top-S.base)*r*I[o+9]*.5)*1.02,x=P.x-I[o],z=P.z-I[o+2],y=P.y-(I[o+1]+S.base*r*I[o+9]+I[o+7]*.5);if((x*x+z*z)/(rx*rx)+y*y/(ry*ry)<1)NCB.ct.set(j,n9);}}
/* les nuages traversés avant la coupe se referment, leurs éclats s'en vont ; celui où l'on se trouve ne refait pas son pouf */
function stuOuate(){try{const P=STE.P;NCB.n=0;NCB.acc=0;NCB.has=false;NCB.cv.copy(STE.V).clampLength(0,140);stuOuateDans(P);for(const h of NCB.hs)h.t=h.d;if(NCB.mesh){NCB.mesh.count=0;NCB.mesh.visible=false;}
    if(POUF_GPU.fx)POUF_GPU.fx.fini();nuaPoufRaz();if(NUA_POUF.dans)NUA_POUF.dans.fill(0);NUA_POUF.t=NUA_POUF.tt=STU.tj;NUA_POUF.tv=NUA_POUF.tl=-1e9;NUA_POUF.ded=NUA_POUF.dedS=NUA_POUF.bru=NUA_POUF.lum=0;NUA_POUF.ch=0;
    for(const c of CLOUDS){c.brokenT=0;const x=P.x-c.g.position.x,y=P.y-c.g.position.y,z=P.z-c.g.position.z;c.wasIn=(x*x+z*z)/(c.r*c.r)+y*y/(c.ry*c.ry)<1.3;}}catch(e){}}
function stuAllume(vol){try{NFX.t0=performance.now();NFX.ign=1;NFX.ignK=1;NFX.off=0;NFX.ringT=0;NFX.ringK=1;NFX.air=vol;NFX_FIL.arme=true;NFX.col.setHex(nitroBlue?NFX_C.b:NFX_C.n);nfeuCoup(1);}catch(e){}}
/* ce que la simulation crache d'habitude (boucle-3-physique.js) : le feu des pots, la fumée des glisses, les traces. Le compte suit le temps
   REJOUÉ, au hasard près : au ralenti les flammes gardent leur densité */
function stuTire(n){const e=Math.floor(n);return e+(Math.random()<n-e?1:0);}
function stuFeux(dt,kmh,vol,nit){const fw=STE.f.set(0,0,1).applyQuaternion(carGroup.quaternion),rt=STE.r.set(1,0,0).applyQuaternion(carGroup.quaternion),up=STE.u9.set(0,1,0).applyQuaternion(carGroup.quaternion),V=STE.V,R=Math.random,spec=CARS[level],n60=dt*60*Math.min(1,emiK0()||1);
  flames.mesh.material.size=Math.min(.62,.27+Math.min(engTier,15)*.022)*(nit?1.2:1);flameCore.mesh.material.size=Math.min(.34,.14+Math.min(engTier,15)*.012)*(nit?1.25:1);
  flames.mesh.material.color.set(nit?(nitroBlue?0x5b7dff:pwrNitroT>0?NINF.jet:0xff7a24):0xff9030);flameCore.mesh.material.color.set(nit?(nitroBlue?0xd6e2ff:pwrNitroT>0?NINF.core:0xffe4bc):0xffe2a8);
  embers.mesh.material.color.set(nitroBlue?0x8ea4ff:pwrNitroT>0?0xc79bff:0xffa24a);
  if(vol){traceTick(false);if(!nit)return;
    for(let j=0;j<5;j++)for(let q=stuTire(n60);q>0;q--){potMonde(CAR_POTS[j%CAR_POTS.length],tmp2);tmp2.addScaledVector(V,-dt*R());const pw=21+R()*9,sp=1.7;
      spawnP(flames,tmp2.x+(R()-.5)*.14,tmp2.y+(R()-.5)*.14,tmp2.z+(R()-.5)*.14,-fw.x*pw+(R()-.5)*sp,-fw.y*pw+(R()-.5)*sp,-fw.z*pw+(R()-.5)*sp,.07+R()*.1);
      if(j<3)spawnP(flameCore,tmp2.x,tmp2.y,tmp2.z,-fw.x*(pw+7)+(R()-.5)*.9,-fw.y*(pw+7)+(R()-.5)*.9,-fw.z*(pw+7)+(R()-.5)*.9,.05+R()*.07);}
    if(R()<n60*1.1){potAuHasard(tmp2);spawnP(embers,tmp2.x,tmp2.y,tmp2.z,-fw.x*(8+R()*10)+(R()-.5)*5,-fw.y*8+2+R()*3,-fw.z*(8+R()*10)+(R()-.5)*5,.4+R()*.45);}
    return;}
  const v=Math.abs(kmh/3.6);
  if(v>4){const fl=(loop._wasUp||nit)?(nit?(FLM_ON&&NFEU.on&&NFEU.k>.3?1:5):2)+Math.min(3,Math.floor(level/5)):(v>8?1:0),n8=nit?8:0,pu=Math.min(level,15)*.3,vs=nit?.6:.9;
    for(let k=0;k<fl;k++)for(let q=stuTire(n60);q>0;q--){potMonde(CAR_POTS[k%CAR_POTS.length],tmp2);tmp2.addScaledVector(V,-dt*R());
      spawnP(flames,tmp2.x+(R()-.5)*.1,tmp2.y+(R()-.5)*.1,tmp2.z+(R()-.5)*.1,V.x-fw.x*(13+pu+n8)+(R()-.5)*vs,V.y-fw.y*(13+pu+n8)+up.y*.5+(R()-.5)*vs,V.z-fw.z*(13+pu+n8)+(R()-.5)*vs,.05+(nit?.04:0)+R()*.05);
      if(R()<.3)spawnP(embers,tmp2.x,tmp2.y,tmp2.z,V.x-fw.x*(2+R()*4)+(R()-.5)*3,V.y-fw.y*(2+R()*4)+1+R()*3,V.z-fw.z*(2+R()*4)+(R()-.5)*3,.15+R()*.15);
      if(k<2)spawnP(flameCore,tmp2.x+(R()-.5)*.06,tmp2.y+(R()-.5)*.06,tmp2.z+(R()-.5)*.06,V.x-fw.x*(16+pu+n8)+(R()-.5)*.5,V.y-fw.y*(16+pu+n8)+(R()-.5)*.5,V.z-fw.z*(16+pu+n8)+(R()-.5)*.5,.04+R()*.04+(nit?.03:0));}}
  carGroup.updateMatrixWorld();traceTick(!!((stnV(STE.i,5)|0)&STN_D.TRACE));
  if(glisse9>0&&v>14){const nD=1+(glisse9>.5?1:0);for(let k=0;k<nD;k++)for(let q=stuTire(n60);q>0;q--){const sd=k?1:-1;tmp2.copy(carGroup.position).addScaledVector(fw,-spec.l/2).addScaledVector(rt,sd*spec.w/2).addScaledVector(V,-dt*R());
      spawnP(dust,tmp2.x,tmp2.y,tmp2.z,V.x*.9-fw.x*3+rt.x*sd*2.5*glisse9+(R()-.5)*1.5,V.y*.9+up.y*1.2+R()*.8,V.z*.9-fw.z*3+rt.z*sd*2.5*glisse9+(R()-.5)*1.5,.3+R()*.25);}}}
/* la pose : la force de l'impact se lit sur les deux dernières lignes du vol, la gerbe d'étincelles du jeu attend que les roues touchent */
function stuImpact(M){try{let j=STE.i;while(j>M.i0&&stnV(j,0)!==1)j--;const i=Math.max(M.i0,j-1),dt=Math.max(1e-3,stnT(j)-stnT(i)),F9=STE.F;frameAt(s,F9);const n=F9.n;
  return .01+Math.abs((stnV(j,7)-stnV(i,7))*n.x+(stnV(j,8)-stnV(i,8))*n.y+(stnV(j,9)-stnV(i,9))*n.z)/dt/SPD;}catch(e){return 0;}}
function stuGerbe(vN){try{const F9=STE.F;frameAt(s,F9);poseGerbe(carGroup.position,F9.n,side,F9.t,STE.V.dot(F9.t),Math.min(16,vN));STU.poses++;}catch(e){}}
/* les pièces et les fruits : ceux pris avant T ont disparu, ceux d'après sont là (on peut revenir en arrière) */
function stuPieces(T){const P=STU.pr;if(!P)return;for(const q of P){const pris=q.t<=T;if(q.p.taken!==pris){q.p.taken=pris;if(pris)q.p.mesh.visible=false;}}}
function stuPrises(M){STU.pr=[];const t1=stnT(M.i1);for(const e of STNO.ev){if(e[0]>t1)break;let b=null,bd=9;
    for(const p of pickups){if(p.face!==e[3])continue;const d=Math.abs(p.s-e[1])*2+Math.abs(p.lat-e[2]);if(d<bd){bd=d;b=p;}}
    if(b&&bd<1&&stuMemeRoute(e[0],M))STU.pr.push({t:e[0],p:b});}
  const pris=new Set(STU.pr.map(function(q){return q.p;}));for(const p of pickups)if(!pris.has(p)&&p.taken&&p._stu){p.taken=false;}for(const q of STU.pr)q.p._stu=1;}
function stuMemeRoute(t,M){const i=stnCherche(t+1e-4);return stnV(i,29)===M.r.id&&stnV(i,30)===M.run;}

/* ---- LES OMBRES SOUS LA CAISSE : le jeu les pose à plat et, de derrière, on ne voit pas la route courbe en manger un bout. Filmées de côté, elles étaient
   coupées au couteau. Au Studio elles épousent la route (sa courbe, sa vrille), s'arrêtent à son bord, et la caisse qui vole SOUS la dalle a la sienne aussi.
   À la pose, la caisse finit de descendre sur deux dixièmes : son ombre se resserre avec elle ---- */
const STO={Q:null,F:{p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},A:{p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},
  Z:{p:new THREE.Vector3(),t:new THREE.Vector3(),n:new THREE.Vector3(),b:new THREE.Vector3()},v:new THREE.Vector3(),M:new THREE.Matrix4(),I:new THREE.Matrix4(),B:new THREE.Matrix4()};
function stuOmbrePret(){if(!STO.Q){const f=function(m,tourne){const g=new THREE.PlaneGeometry(1,1,6,10);if(tourne)g.rotateX(-Math.PI/2);g.boundingSphere=new THREE.Sphere(new THREE.Vector3(),4);return {m:m,g0:m.geometry,g:g,b:g.attributes.position.array.slice(),plat:true};};
    STO.Q=[f(contactShadow,false)];if(CONTACT.m)STO.Q.push(f(CONTACT.m,true));}
  for(const o of STO.Q)o.m.geometry=o.g;}
function stuOmbreFin(){if(STO.Q)for(const o of STO.Q)o.m.geometry=o.g0;if(CONTACT.m)CONTACT.m.material.uniforms.uF.value=CONTACT.f;}
function stuOmbre(){const Q=STO.Q,F9=STO.F,A=STO.A,Z=STO.Z,v=STO.v,C=contactShadow,vol=mode==='fall',bi=tryLand._bi;if(!Q)return;let S9=side<0?-1:1,s9=s,d=3.5,ok=mode==='drive';
  if(vol&&bi!=null&&bi>=0&&Nn[bi]){const h=curHOff>0?curHOff:-curHOff-THICK,k=1+h*.05;ok=h>.4&&h<46&&Math.abs(curLatOff)<ROAD_HALF+1.5;S9=curHOff>0?1:-1;s9=bi/(NP-1)*L;d=Math.max(3.5,2.6*k);
    if(ok&&S9<0){const m=C.material;if(m.map!==contactTex)m.map=contactTex;C.position.copy(fallPos).addScaledVector(Nn[bi],h);C.quaternion.setFromRotationMatrix(STO.M.makeBasis(T[bi],v.copy(B[bi]).negate(),A.n.copy(Nn[bi]).negate()));
      C.scale.set(6.6*k,5.4*k,1);m.opacity=Math.max(0,Math.min(.7*(1-h/46),(h-.4)*1.2));C.visible=true;}
    else if(!ok&&curHOff<=0)C.visible=false;/* le long du bord, plus bas que lui : pas de disque à plat en l'air */}
  if(ok){frameAt(s9,F9);frameAt(s9-d,A);frameAt(s9+d,Z);
    if(!vol){const h=Math.max(0,S9*v.copy(carGroup.position).sub(F9.p).dot(F9.n)-(S9<0?THICK:0)),k=1/(1+h*h*5);C.material.opacity=.36+.36*k;if(CONTACT.m)CONTACT.m.material.uniforms.uF.value=CONTACT.f*k;}}
  /* la route autour de ce point : hauteur et milieu, le long du chemin (deux paraboles), et le dévers qui tourne */
  let xa=-1,xz=1,hp=0,hq=0,lp=0,lq=0,tw=0;if(ok){A.p.sub(F9.p);Z.p.sub(F9.p);xa=A.p.dot(F9.t);xz=Z.p.dot(F9.t);const pa=xa<-.5,pz=xz>.5,f=function(ya,yz){const ka=pa?ya/xa:0,kz=pz?yz/xz:0;if(pa&&pz){const q=(kz-ka)/(xz-xa);return [kz-q*xz,q];}return [pa?ka:kz,0];};
    [hp,hq]=f(A.p.dot(F9.n),Z.p.dot(F9.n));[lp,lq]=f(A.p.dot(F9.b),Z.p.dot(F9.b));if(xz-xa>1)tw=(Z.b.dot(F9.n)-A.b.dot(F9.n))/(xz-xa);}
  for(const o of Q){const at=o.g.attributes.position,P=at.array,b=o.b,mien=o.m===C;if(!ok||(mien?!C.visible:vol)){if(!o.plat){P.set(b);at.needsUpdate=true;o.plat=true;}continue;}
    if(mien)STO.M.compose(C.position,C.quaternion,C.scale);else{const c=CARS[carGroup.userData.lvl]||CARS[level]||CARS[0];STO.M.compose(carGroup.position,carGroup.quaternion,carGroup.scale).multiply(STO.B.makeScale((c.w||1.9)*1.5,1,(c.l||4.2)*1.18));}
    STO.I.copy(STO.M).invert();const e=mien?.035:.05;
    for(let i=0;i<P.length;i+=3){v.set(b[i],b[i+1],b[i+2]).applyMatrix4(STO.M).sub(F9.p);const x=v.dot(F9.t),m=lp*x+lq*x*x,l=Math.max(-ROAD_HALF,Math.min(ROAD_HALF,v.dot(F9.b)-m)),h=hp*x+hq*x*x+tw*x*l+(S9>0?e:-THICK-e);
      v.copy(F9.p).addScaledVector(F9.t,x).addScaledVector(F9.b,l+m).addScaledVector(F9.n,h).applyMatrix4(STO.I);P[i]=v.x;P[i+1]=v.y;P[i+2]=v.z;}
    at.needsUpdate=true;o.plat=false;}}

/* ---- LA ROUTE : rebâtie par tranches sous le voile (le serpent tourne), la boucle du jeu attend ---- */
function stuBatit(r){return new Promise(function(fini){
    try{if(PREB.W)prebAnnule('studio');}catch(e){}
    try{rmRemet(r.mem);}catch(e){}RU.muet=true;
    SF.force=null;SF.prochain=null;SF.neuf=false;SF.pret=true;SF.tirage=[];LVL.tutoZ=r.tz;runStats.zones=r.z;SF.tirage[Math.max(0,r.z-r.tz)]=r.t;ORBFX.prev=null;ORBFX.warp=0;ORBFX.feu=0;EVT.arme=false;
    started=r.st;gameOver=false;running=false;engTier=r.engP;STU.r9=r;STU.bati=true;STU.t9=performance.now();
    const g=newTrackG();
    const fin=function(e){PISTE_TRANCHE=Infinity;STU.r9=null;STU.bati=false;started=true;last=performance.now();loop._pn=0;if(e){console.warn('studio, route',e);fini(false);return;}
      try{if(BIO.name!==r.bio&&BIOMES[r.bio])bioGo(r.bio,.01);BIO.dip=0;bioStep(9);lvlStep(9);}catch(x){}
      STU.route=r;const a=stnSig(),b=r.sig;let ok=a.length===b.length;for(let i=0;ok&&i<a.length;i++)if(Math.abs(a[i]-b[i])>.05)ok=false;
      STU.dBati={ms:Math.round(performance.now()-STU.t9),ok:ok,carte:r.nom};if(!ok)console.warn('studio : la route rebâtie diffère',a,b);fini(ok);};
    const pas=function(){try{PISTE_TRANCHE=12;const t0=performance.now();let q;do{q=g.next();}while(!q.done&&performance.now()-t0<14);PISTE_TRANCHE=Infinity;if(q.done)fin();else requestAnimationFrame(pas);}catch(e){fin(e);}};
    pas();});}
/* un moment prend la scène : sa route si ce n'est pas la même, sa caisse et son habillage, ses pièces → promesse (vrai : prêt à jouer) */
function stuCharge(M){STU.pret=false;running=false;
  const suite=function(ok){if(!STU.on)return false;if(!ok){M.casse=true;return false;}
    const R=STNO.runs.find(function(x){return x.id===M.run;}),car=R&&CARS[R.car]&&!CARS[R.car].retire?R.car:equippedCar(),hab=R?R.hab:stnHabit(),cle=car+'|'+JSON.stringify(hab);
    if(STU.cle!==cle){STU.cle=cle;level=car;COSM_IMPOSE=Object.assign({},hab);try{buildCar(CARS[car]);}catch(e){console.warn('studio, caisse',e);}}
    STU.M=M;STU.a=M.a;STU.z=M.z;STU.T=M.a;STU.pr=null;stuPrises(M);STU.camT=null;stuVa(M.a);started=true;gameOver=false;running=true;paused=false;STU.pret=true;STU.err=0;last=performance.now();return true;};
  return STU.route===M.r?Promise.resolve(suite(true)):stuBatit(M.r).then(suite);}

/* ---- ENTRER, SORTIR : tout ce que le rejeu bouge se range puis se remet ---- */
function stuRange(){const o={started:started,gameOver:gameOver,running:running,paused:paused,mode:mode,s:s,lat:lat,psi:psi,vA:vA,side:side,engTier:engTier,level:level,fever:fever,boost:boost,momT:momT,steer:steer,
    pn:pwrNitroT,nit:nitroOn,bleu:nitroBlue,retour:MENUV.retour,rs:JSON.stringify(runStats),tutoZ:LVL.tutoZ,mem:rmPrend(),muet:!!RU.muet,prebOn:PREB.on,evt:Object.assign({},EVT),
    sf:{der:SF.der,tirage:SF.tirage.slice(),prochain:SF.prochain,prochainDer:SF.prochainDer,force:SF.force,neuf:SF.neuf,pret:SF.pret},hist:SF_HIST.slice(),surv:SURV.last,imp:COSM_IMPOSE,safeS:safeS,far:camera.far,
    aMenu:GMODE.m,sauve:JSON.stringify(SAVE.d)};
  try{o.lsHist=localStorage.getItem('cc_sfhist');}catch(e){}stuOmbrePret();return o;}
function stuRemet(o){STU.pret=false;running=o.running;/* il reste vrai d'une course à l'autre : à faux, la suivante ne partirait pas */
  started=o.started;gameOver=o.gameOver;paused=o.paused;mode=o.mode==='boom'?'drive':o.mode;s=0;lat=0;psi=0;vA=0;side=1;engTier=o.engTier;level=o.level;fever=0;boost=0;momT=0;steer=0;pwrNitroT=0;nitroOn=false;nitroBlue=false;loop._nOn=false;loop._nBl=false;glisse9=0;driftEnCours=false;ROUES.v=0;
  try{const r=JSON.parse(o.rs);for(const k in runStats)delete runStats[k];Object.assign(runStats,r);}catch(e){}
  MENUV.retour=o.retour;LVL.tutoZ=o.tutoZ;try{rmRemet(o.mem);}catch(e){}RU.muet=o.muet;PREB.on=o.prebOn;Object.assign(EVT,o.evt);SURV.last=o.surv;COSM_IMPOSE=o.imp;safeS=o.safeS;
  SF.der=o.sf.der;SF.tirage=o.sf.tirage;SF.prochain=o.sf.prochain;SF.prochainDer=o.sf.prochainDer;SF.force=o.sf.force;SF.neuf=o.sf.neuf;SF.pret=o.sf.pret;
  SF_HIST.length=0;for(const x of o.hist)SF_HIST.push(x);try{if(o.lsHist==null)localStorage.removeItem('cc_sfhist');else localStorage.setItem('cc_sfhist',o.lsHist);}catch(e){}
  stuOmbreFin();stuCoupe();try{NUA_POUF.t=NUA_POUF.tt=-1e9;}catch(e){}try{clearBoom();}catch(e){}carBody.position.set(0,0,0);carBody.rotation.set(0,0,0);carBody.scale.set(1,1,1);}
/* une image du rejeu qui échoue ne finit pas la partie : après 40 de suite, on ressort au garage */
function stuPanne(e){STU.err++;if(STU.err===1)console.warn('studio, image',e);if(STU.err>40&&!STU.film){STU.err=0;stuFerme();}}
window.dbgStudio=function(){const M=STU.M;return {ok:STU_OK,on:STU.on,pret:STU.pret,bati:STU.bati,T:+STU.T.toFixed(3),a:+STU.a.toFixed(2),z:+STU.z.toFixed(2),joue:STU.joue,ral:STU.ral,film:STU.film,n:STU.L.length,M:M?M.n:0,carte:M?M.r.nom:'',route:STU.dBati||null,poses:STU.poses,err:STU.err,mode:mode,side:side,s:+s.toFixed(1)};};
