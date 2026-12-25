/* ===== MARS EN HAUTE DÉFINITION (25/12/2026, deuxième passe, Sacha : « magnifique, tous les graphismes peaufinés ») =====
   VU en images (1920 × 1080, midi) : Mars couvre le quart de l'écran et c'était l'image la plus pauvre de l'espace. Sa toile, calculée en 512 × 256 puis agrandie, valait 7 pixels d'écran par point ; son
   bruit, posé à plat sur la carte, s'étirait en rayons autour du pôle ; ses cratères étaient des cercles tracés au trait. Elle est repeinte en 2048 × 1024 avec un bruit pris DANS LA SPHÈRE (rien ne
   s'étire au pôle, rien ne se coupe en longitude) : plaines de poussière, mers de basalte aux bords déchiquetés, hautes terres du sud criblées de cratères (cuvette, rempart, pic central, éjectas),
   Valles Marineris, Olympus Mons et ses trois voisins, calotte de glace aux sillons en spirale. Le canal alpha porte la HAUTEUR : le globe (orbite-embellie.js) en tire le relief, éclairé par le vrai
   soleil de la planète, et les cratères s'allument et s'éteignent sur la ligne du jour.
   Le coût : ni appel, ni triangle, ni programme de plus ; deux lectures et un grain fin par pixel de Mars. La peinture se fait au menu par tranches de 4 ms, JAMAIS pendant une course ; tant qu'elle n'est
   pas finie, l'ancienne toile sert. Aucun tirage dans le hasard de la piste. L'ordinateur seulement (MARS_FIN). `?sans=marsfin` = avant. */
function marsBruit(graine){ /* bruit de valeur à trois dimensions, lu dans une table (huit lectures) */
  const R=planetesAlea(graine),P=new Float32Array(65536);for(let i=0;i<65536;i++)P[i]=R();
  return function(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);let u=x-a,v=y-b,w=z-c;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);
    const i=(a+b*157+c*6151)|0,p=P[i&65535],q=P[(i+1)&65535],r=P[(i+157)&65535],s=P[(i+158)&65535],p2=P[(i+6151)&65535],q2=P[(i+6152)&65535],r2=P[(i+6308)&65535],s2=P[(i+6309)&65535];
    const h=p+(q-p)*u,k=r+(s-r)*u,h2=p2+(q2-p2)*u,k2=r2+(s2-r2)*u,m=h+(k-h)*v,m2=h2+(k2-h2)*v;return m+(m2-m)*w;};}
function* marsPinceau(W,H){ /* rend les octets RVB + hauteur, la ligne 0 au pôle SUD (sens d'une texture de données) ; s'arrête à chaque ligne */
  const N=marsBruit(4242),R=planetesAlea(4243),ss=planetesSmooth,rd=function(a,b){return a+R()*(b-a);},PI=Math.PI;
  const cx=new Float32Array(W),sx=new Float32Array(W);for(let i=0;i<W;i++){const f=2*PI*(i+.5)/W;cx[i]=-Math.cos(f);sx[i]=Math.sin(f);} /* la sphère de three : x = -cos(lon), z = sin(lon) */
  const dir=function(lon,lat){const f=lon*PI/180,t=lat*PI/180;return [-Math.cos(f)*Math.cos(t),Math.sin(t),Math.sin(f)*Math.cos(t)];}; /* degrés */
  const HT=new Float32Array(W*H);yield 0;const AL=new Float32Array(W*H);yield 0;const ME=new Float32Array(W*H);yield 0; /* la hauteur, la clarté en plus ou en moins, la part de mer sombre */
  /* 1. les grandes formes, en petit (elles sont lisses), puis le grain, au point */
  const w4=W>>2,h4=H>>2,G=new Float32Array((w4+1)*(h4+1)),B=new Float32Array((w4+1)*(h4+1));
  for(let j=0;j<=h4;j++){const la=PI*(j/h4-.5),y=Math.sin(la),c=Math.cos(la);
    for(let i=0;i<=w4;i++){const f=2*PI*i/w4,x=-Math.cos(f)*c,z=Math.sin(f)*c,o=j*(w4+1)+i;
      const t=N(x*2.1+7,y*2.1+3,z*2.1+5)*.6+N(x*4.3+17,y*4.3+31,z*4.3+11)*.4-.5;
      const a=x*1.75+t*1.5,b=y*2.3+t*1.1,d=z*1.75-t*1.3;
      B[o]=N(a+41,b+23,d+61)*.56+N(a*2.1+9,b*2.1+71,d*2.1+33)*.29+N(a*4.4+5,b*4.4+13,d*4.4+87)*.15;
      G[o]=N(x*2.6+91,y*2.6+47,z*2.6+29)*.6+N(x*5.7+3,y*5.7+19,z*5.7+77)*.4;}
    if(j%6===0)yield 0;}
  const gros=function(T,i,j){const u=i*.25,v=j*.25,a=u|0,b=v|0,p=u-a,q=v-b,o=b*(w4+1)+a,r=o+w4+1;return (T[o]*(1-p)+T[o+1]*p)*(1-q)+(T[r]*(1-p)+T[r+1]*p)*q;};
  for(let j=0;j<H;j++){const la=PI*((j+.5)/H-.5),y=Math.sin(la),c=Math.cos(la),sud=ss(.22,-.18,y); /* sud : les hautes terres */
    for(let i=0;i<W;i++){const x=cx[i]*c,z=sx[i]*c,o=j*W+i,g=gros(G,i,j),b=gros(B,i,j);
      const n1=N(x*13+3,y*13+7,z*13+1),n2=N(x*29+53,y*29+17,z*29+37),n3=N(x*63+11,y*63+97,z*63+59),n4=N(x*131+71,y*131+5,z*131+23);
      const cr=1-Math.abs(n1*2-1),dt=n1*.4+n2*.28+n3*.19+n4*.13; /* cr : des crêtes */
      HT[o]=.40+.10*sud+(g-.5)*.22+(cr-.5)*.05*(.4+sud)+(n2-.5)*.055+(n3-.5)*.036+(n4-.5)*.024;
      const v=N(x*3.1+1,y*15+t9(x,z),z*3.1+9);                                                    /* des traînées de poussière, couchées le long des parallèles */
      ME[o]=ss(.525,.585,b+(dt-.5)*.20)*(1-ss(.80,.93,Math.abs(y)));AL[o]=(dt-.5)*1.05+(v-.5)*.34+(.5-b)*.55;}
    yield 0;}
  /* 2. les cratères : cuvette, rempart, pic central, éjectas ; beaucoup au sud, peu sur les plaines jeunes du nord */
  const creux=function*(d,a,pr,al,rayons){const la=Math.asin(d[1]),ex=a*(rayons?3.4:1.9),j0=Math.max(0,Math.floor((la-ex+PI/2)/PI*H)),j1=Math.min(H-1,Math.ceil((la+ex+PI/2)/PI*H)),lo=(Math.atan2(d[2],-d[0])+2*PI)%(2*PI),ph=d[0]*37+d[2]*91;
    for(let j=j0;j<=j1;j++){const l=PI*((j+.5)/H-.5),y=Math.sin(l),c=Math.cos(l),m=Math.min(PI,ex/Math.max(.02,c)*1.15),n=Math.min(W>>1,Math.ceil(m/(2*PI)*W)),i0=Math.round(lo/(2*PI)*W-.5);
      for(let k=-n;k<=(n===W>>1?n-1:n);k++){const i=((i0+k)%W+W)%W,p=cx[i]*c*d[0]+y*d[1]+sx[i]*c*d[2];if(p<Math.cos(ex))continue;
        const o=j*W+i,q=Math.sqrt(Math.max(0,2-2*p))/a,ir=1+.10*Math.sin(5*k/(n+1)+ph)+(HT[o]-.45)*.35,t=q/ir; /* ir : un bord qui n'est jamais un cercle parfait */
        if(t<1){const f=a>.035?Math.max(t*t,.52):t*t;HT[o]+=pr*(f*1.35-1.13)+(a>.05?pr*.55*Math.exp(-t*t*42):0);AL[o]+=al*(t<.62?-.16:.10);}
        const e=Math.exp(-(t-1)*(t-1)*(t<1?70:14));HT[o]+=pr*.34*e;AL[o]+=al*.20*e;
        if(rayons&&t>.9){const x=cx[i]*c-d[0],z=sx[i]*c-d[2],an=Math.atan2(y-d[1],x*d[2]-z*d[0]),ra=Math.pow(Math.abs(Math.sin(an*4.5+ph)*Math.sin(an*7.3+ph*2)),1.6);AL[o]+=al*.75*ra*Math.max(0,1-t/3.4);}}
      if(a>.03&&(j-j0)%16===15)yield 0;}};
  const NC=1500;for(let k=0;k<NC;k++){let d,y;for(let e=0;e<4;e++){y=rd(-1,1);const f=rd(0,2*PI),c=Math.sqrt(1-y*y);d=[Math.cos(f)*c,y,Math.sin(f)*c];if(y<.12||R()<.22)break;}
    const a=.0042*Math.pow(1/Math.max(.004,R()),.52);yield* creux(d,Math.min(.105,a),Math.min(.17,.030+a*1.9),.55+.45*R(),false);if(k%5===0)yield 0;}
  for(const q of [[38,-12,.012],[152,24,.010],[231,-31,.013],[305,41,.011],[96,8,.009],[268,-4,.010],[12,33,.010]]){yield* creux(dir(q[0],q[1]),q[2],.06,1.5,true);yield 0;} /* sept impacts frais et leurs rayons clairs */
  yield* creux(dir(110,-42),.30,.13,-.7,false);yield 0; /* Hellas, le grand bassin */
  /* 3. les volcans de Tharsis : un bouclier large, sa falaise, sa caldeira */
  for(const q of [[226,18,.115,.30,1],[248,1,.062,.17,0],[241,11,.055,.15,0],[255,-9,.060,.16,0],[262,40,.10,.08,0]]){const d=dir(q[0],q[1]),a=q[2],ex=a*1.5,la=Math.asin(d[1]);
    for(let j=Math.max(0,Math.floor((la-ex+PI/2)/PI*H));j<=Math.min(H-1,Math.ceil((la+ex+PI/2)/PI*H));j++){const l=PI*((j+.5)/H-.5),y=Math.sin(l),c=Math.cos(l);
      for(let i=0;i<W;i++){const p=cx[i]*c*d[0]+y*d[1]+sx[i]*c*d[2];if(p<Math.cos(ex))continue;const o=j*W+i,t=Math.sqrt(Math.max(0,2-2*p))/a*(1+(HT[o]-.45)*.25);
        const m=ss(1.06,.90,t)*(1-t*.62),ca=ss(.17,.12,t);HT[o]=HT[o]*(1-.6*m)+(.42+q[3])*m*.75+(HT[o]-.42)*0-ca*.17;AL[o]+=q[4]?ss(1.1,.8,t)*.10-ss(.09,.0,Math.abs(t-1.02))*.28-ca*.4:ss(1.1,.7,t)*.06-ca*.5;ME[o]*=1-ss(1.3,.9,t);}
      if(j%4===0)yield 0;}}
  /* 4. Valles Marineris : trois failles qui se rejoignent, des parois cannelées, un fond sombre, l'éventail du delta */
  const faille=function*(P,la9,pr){const NS=P.length-1;for(let s=0;s<NS;s++){const a=P[s],b=P[s+1],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*7);
      for(let k=0;k<n;k++){if(k%24===23)yield 0;const t=k/n,bt=Math.min(1,Math.min(s+t,NS-s-t)*2.6),lo=a[0]+(b[0]-a[0])*t,lt=a[1]+(b[1]-a[1])*t,d=dir(lo,lt),bz=N(d[0]*30+5,d[1]*30+9,d[2]*30+1),bz2=N(d[0]*95+5,d[1]*95+9,d[2]*95+1),lg=la9*(.35+.85*bz+.45*bz2)*(.25+.75*bt),lt2=lt+(bz-.5)*2.6;
        const jc=(lt2+90)/180*H,ic=lo/360*W,rj=Math.ceil(lg/180*H*1.7);
        for(let j=Math.max(0,Math.floor(jc-rj));j<=Math.min(H-1,Math.ceil(jc+rj));j++)for(let i=Math.floor(ic-1);i<=ic+1;i++){const o=j*W+((i%W)+W)%W,q=Math.abs(j-jc)/(lg/180*H),v=q<1?1:Math.max(0,1-(q-1)/.42);
          if(v<=0)continue;const cible=.42-pr*(.3+.7*bt)*(q<1?.90+.10*bz2-.16*Math.exp(-q*q*30):v*v*.90);if(HT[o]>cible){HT[o]=cible;ME[o]=Math.max(ME[o],q<.8?.40*bt:0);AL[o]+=q>=1?.05:-.02;}}}}};
  yield* faille([[262,-6],[272,-8],[283,-9],[296,-12],[307,-13],[318,-12]],2.1,.30);yield 0;yield* faille([[280,-5],[288,-6],[297,-8],[304,-12]],1.3,.24);yield 0;yield* faille([[284,-12],[293,-13.5],[302,-14]],1.0,.22);yield 0;
  yield* faille([[318,-12],[324,-7],[330,0],[333,9],[337,18]],1.0,.13);yield 0;yield* faille([[262,-6],[256,-5],[251,-8]],.9,.14);yield 0;
  /* 5. les couleurs : la rouille, la poussière claire, le basalte ; les calottes et leurs sillons en spirale */
  const O=new Uint8Array(W*H*4);
  for(let j=0;j<H;j++){const la=PI*((j+.5)/H-.5),y=Math.sin(la),c=Math.cos(la),nord=y>0,co=nord?PI/2-la:PI/2+la,jb=Math.max(0,j-2)*W,jh=Math.min(H-1,j+2)*W;
    for(let i=0;i<W;i++){const o=j*W+i,h=HT[o],i1=(i+2)%W,i2=(i+W-2)%W,cv=h-(HT[jb+i]+HT[jh+i]+HT[j*W+i1]+HT[j*W+i2])*.25; /* cv : une crête (+) ou un creux (−) */
      const cl=ss(-.42,.62,AL[o]),m=ME[o]*(.80+.2*ss(.3,-.3,AL[o]));let r=150+78*cl,g=82+78*cl,b=52+62*cl;
      r+=(104-r)*m;g+=(69-g)*m;b+=(56-b)*m;const k=Math.max(.55,Math.min(1.5,1+cv*7.5));r*=k;g*=k;b*=k;
      if(co<.34){const x=cx[i]*c,z=sx[i]*c,n=N(x*22+3,y*22,z*22+8)*.6+N(x*60+3,y*60,z*60+8)*.4,rc=nord?.215:.135,bd=rc+(n-.5)*.095,gl=ss(bd,bd-.012,co); /* la glace : un bord franc, déchiqueté */
        const an=Math.atan2(z,x),sp=Math.sin(an*3+(nord?1:-1)*co*44+n*3.4),si=ss(.60,.93,sp)*ss(.028,.07,co)*ss(bd,bd-.05,co),gv=ss(bd+.10,bd,co)*.20*n; /* si : les sillons ; gv : le givre autour */
        const bl=Math.max(gl*(1-.72*si),gv);r+=(244-r)*bl;g+=(236-g)*bl;b+=(232-b)*bl;HT[o]=h+gl*.075*(1-si)+gv*.02;}
      const q=o*4;O[q]=r>255?255:r;O[q+1]=g>255?255:g;O[q+2]=b>255?255:b;O[q+3]=Math.max(1,Math.min(255,HT[o]*255+(R()-.5)));}
    yield 0;}
  return O;
  function t9(x,z){return 2.2*N(x*2+31,z*2+7,3.3);}
}
const MARS_ETAT={pret:false,ms:0,tranches:0,debut:0,fin:0};window.dbgMars=function(){return Object.assign({fin_:MARS_FIN},MARS_ETAT,{peint:planetGroup.userData.peint});};
function marsFinLance(){ /* (menu, après les toiles des planètes) la peinture fine, par tranches de 4 ms ; elle attend quand une course roule */
  if(!MARS_FIN||MARS_ETAT.debut)return;const W=2048,H=1024,P=marsPinceau(W,H);MARS_ETAT.debut=performance.now();
  const suite=function(){if(started&&!paused&&!gameOver){setTimeout(suite,500);return;}
    const t0=performance.now();let r=null;try{while(performance.now()-t0<4){r=P.next();if(r.done)break;}}catch(e){MARS_ETAT.erreur=String(e);return;}
    MARS_ETAT.ms+=performance.now()-t0;MARS_ETAT.tranches++;if(!r||!r.done){setTimeout(suite,0);return;}
    const tx=new THREE.DataTexture(r.value,W,H,THREE.RGBAFormat);tx.wrapS=THREE.RepeatWrapping;tx.magFilter=THREE.LinearFilter;tx.minFilter=THREE.LinearMipmapLinearFilter;tx.generateMipmaps=true;tx.anisotropy=4;tx.needsUpdate=true;
    try{if(renderer.initTexture)renderer.initTexture(tx);}catch(e){}
    const g=planetGroup.userData,av=PLANETES_TEX.mars;PLANETES_TEX.mars=tx;if(g.peint==='mars'){g.globe.material.map=tx;g.tex=tx;}if(av&&av!==tx)av.dispose();
    MARS_ETAT.pret=true;MARS_ETAT.fin=performance.now();};
  setTimeout(suite,0);}
