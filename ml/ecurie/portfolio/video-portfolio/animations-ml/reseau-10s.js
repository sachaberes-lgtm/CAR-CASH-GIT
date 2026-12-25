/* ===== ESSAI DE 10 S : LE RESEAU QUI S'ALLUME (25/12/2026, animations ML, point 2 du texte de Sacha) =====
   Tout vient d'une vraie course (outils/octobre.js, graine 901, nuages de nuit) du champion d'octobre (ml/reel, 15 entrees, 16 neurones, 4 touches) :
   la route, la pose de la voiture, son modele 3D, ses 324 reglages, ce qu'il lit et ce qu'il decide 10 fois par seconde.
   Ce que montre la lumiere : epaisseur d'une liaison = sa force (|poids|) ; lumiere qui y passe = ce que l'entree pousse vraiment vers la decision
   du neurone d'arrivee (poids x valeur) ; eclat d'un neurone = son activation. Simplifie : voir animations-ml/LISEZ-MOI.md.
   usage : node reseau-10s.js --donnees <dossier essai> --sortie film.mp4 [--coeurs 3] [--image 123 --png x.png] [--de 0 --a 600 --pas 1] */
'use strict';
const fs=require('fs'),path=require('path'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads'),{spawn,spawnSync}=require('child_process');
const {Toile,Caisse,hex,VITE}=require('./outils/moteur-lumiere.js'),POLICE=require('../charte/police.js');
const W=1920,H=1080,IPS=60,DUREE=10,NI=15,NH=16;
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const cl=(v,a,b)=>v<a?a:v>b?b:v,lisse=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},mel=(a,b,t)=>a+(b-a)*t,cloche=(x,s)=>Math.exp(-x*x/(2*s*s)),frac=x=>x-Math.floor(x);
const alea=(i,j)=>{let h=Math.imul(i+1,374761393)^Math.imul((j||0)+7,668265263);h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967296;};
/* couleurs de la charte */
const CY=hex('#00eaff'),MA=hex('#ff3ec8'),VI=hex('#8a5cff'),OR=hex('#ffd75e'),FEU=hex('#ff8d2e'),BL=[1,1,1],LILAS=hex('#b9a8ff'),TXT=hex('#fff7ee');
const GR=[{nom:'ROUTE',c:CY,e:[5,6,2],y:205},{nom:'VITESSE',c:MA,e:[0,3],y:360},{nom:'VIDE',c:VI,e:[1,4,7,8,9,10,11,12,13,14],y:525}];
const SO=[{nom:'TOURNER',o:0,y:205,c:OR},{nom:'ACCÉLÉRER',o:1,y:360,c:OR},{nom:'NITRO',o:2,y:525,c:FEU}];
const X_E=440,X_C=965,X_S=1432;

function scene(dir){
  const N=JSON.parse(fs.readFileSync(path.join(dir,'neurones','octobrenuages-g901.json'),'utf8')),S=JSON.parse(fs.readFileSync(path.join(dir,'neurones','octobrenuages-g901-scene.json'),'utf8'));
  const caisse=new Caisse(JSON.parse(fs.readFileSync(path.join(dir,'voiture.json'),'utf8'))),R=S.routes[0],w=N.w,Q=N.serie,b2=NI*NH+NH,rh=R.rh;
  const wi=(i,j)=>w[j*NI+i],wo=(j,o)=>w[b2+o*NH+j];
  /* ---- le temps : 1,3 s de course, un ralenti ou UNE decision (la 113e, a 11,3 s) traverse le reseau, puis le temps reel ---- */
  const D0=113,V=t=>mel(1,.035,lisse(1.15,1.85,t))+ (1-.035)*lisse(5.85,6.7,t),TW=[];{let a=0;for(let i=0;i<=DUREE*600;i++){TW.push(a);a+=V(i/600)/600;}const z=TW[5000*600/1000]-D0/10;for(let i=0;i<TW.length;i++)TW[i]-=z;}
  const temps=t=>{const x=cl(t,0,DUREE)*600,i=Math.min(TW.length-2,x|0);return TW[i]+(TW[i+1]-TW[i])*(x-i);};
  /* ---- la course, adoucie pour la camera ---- */
  const F0=S.poses[0].f,PO=S.poses,adoucir=(f,s)=>{const v=PO.map(f),n=Math.ceil(s*3),k=[];let z=0;for(let i=-n;i<=n;i++){const q=cloche(i,s);k.push(q);z+=q;}return v.map((_,i)=>{let a=0;for(let j=-n;j<=n;j++)a+=k[j+n]*v[cl(i+j,0,v.length-1)];return a/z;});};
  const sL=adoucir(p=>p.s,6),lL=adoucir(p=>p.lat,16);
  const lire=(T,f)=>{const x=cl(f-F0,0,T.length-1.001),i=x|0;return T[i]+(T[i+1]-T[i])*(x-i);};
  const seg=R.L/(R.NP-1),pt=(s,lat,h)=>{const x=cl(s/seg,0,R.NP-1.001),i=x|0,t=x-i,o=[0,0,0];for(let k=0;k<3;k++){o[k]=mel(R.pts[i][k],R.pts[i+1][k],t)+mel(R.B[i][k],R.B[i+1][k],t)*lat+mel(R.N[i][k],R.N[i+1][k],t)*h;}return o;};
  const nor=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},sous=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],vec=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sca=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const haut=(s)=>{const o=[0,0,0];for(let d=-8;d<=24;d+=4){const i=cl(Math.round((s+d)/seg),0,R.NP-1);for(let k=0;k<3;k++)o[k]+=R.N[i][k];}return nor(o);};
  const pose=f=>{const x=cl(f-F0,0,PO.length-1.001),i=x|0,t=x-i,a=PO[i].car,b=PO[i+1].car,m=a.map((v,k)=>mel(v,b[k],t));return m;};
  /* ---- la decision : valeurs a un instant de course (les entrees et neurones glissent d'une decision a la suivante) ---- */
  const val=(cle,k,wt)=>{const x=cl(wt*10,0,Q.length-1.001),i=x|0;return mel(Q[i][cle][k],Q[i+1][cle][k],lisse(0,1,x-i));};
  const touche=(k,wt)=>{let e=0;const i=cl(Math.floor(wt*10+1e-6),0,Q.length-1);for(let d=0;d<4;d++){const q=Q[Math.max(0,i-d)];if(k(q)){const age=wt*10-(i-d);e=Math.max(e,d===0?1:Math.exp(-(age-1)*1.1));if(d===0){const av=Q[Math.max(0,i-1)];if(!k(av))e=Math.max(k(Q[Math.max(0,i-2)])?.35:0,lisse(0,.6,age));}break;}}return e;};
  const GAU=q=>q.k.G,DRO=q=>q.k.D,GAZ=q=>q.k.H,NIT=q=>q.k.N;
  /* ---- les places ---- */
  const posE=[];GR.forEach((g,gi)=>{const n=g.e.length,l=n>5?2:1,par=Math.ceil(n/l);g.e.forEach((e,k)=>{const r=l===2?k>>1:k,c=l===2?k&1:0;posE[e]={g:gi,x:X_E+(l===2?(c?26:-26):0),y:g.y+(r-(par-1)/2)*36+(l===2&&c?0:0),z:0};});});
  const ordre=[...Array(NH).keys()].map(j=>{let a=0,b=0;for(let i=0;i<NI;i++){const p=Math.abs(wi(i,j));a+=p*posE[i].y;b+=p;}let c=0,d=0;for(let o=0;o<3;o++){const p=Math.abs(wo(j,o));c+=p*SO[o].y;d+=p;}return [a/b*.6+c/d,j];}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const posC=[];ordre.forEach((j,k)=>{posC[j]={x:X_C+(k&1?42:-42),y:148+k*29.2,z:-90};});
  const posS=SO.map(s=>({x:X_S,y:s.y,z:0}));
  const wM=1.35,oM=.92,actif=new Set([5,6,2,0,3,1]);
  const VOILE=new Float32Array(1720*640);for(let y=60;y<700;y++)for(let x=100;x<1820;x++)VOILE[(y-60)*1720+x-100]=.70*lisse(60,190,y)*(1-lisse(560,700,y))*lisse(100,420,x)*(1-lisse(1500,1820,x));
  /* le mur d'etoiles */
  const ET=[...Array(620).keys()].map(i=>{const a=alea(i,1)*6.283,y=mel(-.35,1,alea(i,2)),r=Math.sqrt(1-y*y);return {d:[Math.cos(a)*r,y,Math.sin(a)*r],i:Math.pow(alea(i,3),5)*1.3+.05,c:alea(i,4)<.25?MA:alea(i,4)<.5?CY:LILAS,s:.7+1.1*Math.pow(alea(i,5),4),p:alea(i,6)*6.28};});

  return function dessiner(T,t){
    T.vider();const d=T.d,wt=temps(t),f=wt*60,ral=1-cl((V(t)-.035)/.965,0,1);
    const s=lire(sL,f),lat=lire(lL,f),kmh=val('kmh',undefined,wt)||0;
    const vit=mel(Q[cl(Math.floor(wt*10),0,Q.length-1)].kmh,Q[cl(Math.floor(wt*10)+1,0,Q.length-1)].kmh,frac(wt*10));
    /* ---- quand chaque partie du reseau s'allume ---- */
    const vif=lisse(6.15,6.75,t),TG=[2.0,2.7,3.4],TS=[4.95,5.3,5.65],P1=.85;
    const mE=GR.map((g,i)=>mel(lisse(TG[i],TG[i]+.22,t),1,vif)),fE=TG.map(a=>(t-a-.18)/P1),arr=fE.map(q=>lisse(.8,1.15,q)),fS=TS.map(a=>(t-a+.62)/.62),mS=TS.map(a=>lisse(a-.05,a+.12,t));
    const X=[],HH=[],coul=[];
    for(let i=0;i<NI;i++){const fixe=Q[D0].x[i];X[i]=mel(fixe,val('x',i,wt+.30),vif);}
    const HV=j=>val('h',j,wt+.15);
    for(let j=0;j<NH;j++){let a=0,part=[0,0,0];for(let i=0;i<NI;i++){const v=wi(i,j)*X[i],g=posE[i].g;a+=v*arr[g];}
      const b=w[NI*NH+j]*Math.max(...arr),h1=Math.tanh(a+b);HH[j]=mel(h1,HV(j),vif);
      for(let i=0;i<NI;i++){const v=wi(i,j)*X[i]*Math.sign(HH[j]||1);if(v>0)part[posE[i].g]+=v*(vif>0?1:arr[posE[i].g]);}
      const z=part[0]+part[1]+part[2]+.02;coul[j]=[0,1,2].map(k=>(part[0]*CY[k]+part[1]*MA[k]+part[2]*VI[k]+.02*LILAS[k])/z);}
    const eH=HH.map(h=>Math.pow(Math.abs(h),1.6));
    const live=[Math.max(touche(GAU,wt),touche(DRO,wt)),touche(GAZ,wt),touche(NIT,wt)],eS=live.map((v,i)=>mel(mS[i],v,vif)*(t<2?0:1));
    const nitroMonde=t<2.2?touche(NIT,wt):t<6.2?mS[2]:live[2],gazMonde=t<1.2?touche(GAZ,wt):t<2.2?0:t<6.2?mS[1]:live[1];
    const volant=t<2.2?0:t<6.3?mS[0]:touche(DRO,wt)-touche(GAU,wt); /* + = droite */
    /* ---- la camera : derriere la voiture, dans le repere de la route ; elle derive un peu pendant le ralenti ---- */
    const N0=haut(s),deriv=lisse(1.6,6.0,t)*(1-lisse(6.0,7.6,t)),ang=deriv*.34,pCar=pt(s,lat,.9),av=nor(sous(pt(s+16,lat*.9,0),pt(s-6,lat,0))),cot=nor(vec(av,N0)),rec=9.6-1.0*deriv,oe=plus(plus(plus(pCar,av,-rec*Math.cos(ang)),cot,-rec*Math.sin(ang)),N0,2.25-.25*deriv),vise=plus(plus(pCar,av,14*(1-deriv*.75)),N0,.35-.25*deriv);
    const ax=nor(sous(vise,oe)),dr=nor(vec(ax,N0)),hau=vec(dr,ax),foc=1010*(1-.10*nitroMonde*(1-.6*ral)),CX=960,CY0=716;
    const trem=(1-ral)*(.6+1.8*nitroMonde),tx=trem*(Math.sin(t*61)+Math.sin(t*37.3)),ty=trem*(Math.sin(t*53.1)+Math.sin(t*41.7));
    const pjc=v=>{const q=sous(v,oe),c=Math.max(.3,sca(q,ax));return [CX+tx+foc*sca(q,dr)/c,CY0+ty-foc*sca(q,hau)/c,c];};
    const proj=(x,y,z)=>{const q=[x-oe[0],y-oe[1],z-oe[2]],c=sca(q,ax);if(c<.35)return null;return [CX+tx+foc*sca(q,dr)/c,CY0+ty-foc*sca(q,hau)/c,c];},pj=v=>proj(v[0],v[1],v[2]);
    const monde=mel(1,.62,ral*lisse(1.7,2.4,t));
    /* ---- le ciel : nuit violette, lueur rose a l'horizon ---- */
    if(VITE)VITE.ciel(d,W,H,CX,CY0,foc,dr[1],hau[1],ax[1],monde);else{const uy=[dr[1],hau[1],ax[1]];for(let y=0;y<H;y+=2){const v=-(y-CY0)/foc;for(let x=0;x<W;x+=2){const u=(x-CX)/foc,e=(uy[0]*u+uy[1]*v+uy[2])/Math.sqrt(1+u*u+v*v),g=e>0?Math.exp(-e*7.5):Math.exp(e*3.2),b=.0013+.0016*Math.max(0,1-Math.abs(e)),o=(y*W+x)*3,r=(b*.75+g*.019)*monde,gg=(b*.38+g*.0030)*monde,bb=(b*2.3+g*.031)*monde;d[o]=d[o+3]=r;d[o+1]=d[o+4]=gg;d[o+2]=d[o+5]=bb;}d.copyWithin((y+1)*W*3,y*W*3,(y+1)*W*3);}}
    for(const e of ET){const c=sca(e.d,ax);if(c<.1)continue;const x=CX+foc*sca(e.d,dr)/c,y=CY0-foc*sca(e.d,hau)/c;if(x<0||x>W||y<0||y>H)continue;const ds=(x>330&&x<1700&&y>110&&y<620)?.35:1;T.lueur(x,y,e.s,e.c,e.i*ds*monde*(.8+.2*Math.sin(t*2+e.p)));}
    /* ---- la route : une bande sombre, deux bords de lumiere rose, des tirets ; dessinee du fond vers la voiture ---- */
    const bord=[],pas=[];for(let a=-10;a<0;a+=.5)pas.push(a);for(let a=0;a<30;a+=1.5)pas.push(a);for(let a=30;a<120;a+=4)pas.push(a);for(let a=120;a<900;a+=9)pas.push(a);
    for(const a of pas){const q=s+a;if(q<0||q>R.L-2)continue;bord.push({a,cg:pjc(pt(q,-rh,0)),cd:pjc(pt(q,rh,0)),g:pj(pt(q,-rh,0)),d:pj(pt(q,rh,0)),g2:pj(pt(q,-rh,.9)),d2:pj(pt(q,rh,.9))});}
    const brume=a=>Math.exp(-Math.max(0,a)/420);
    for(let i=bord.length-2;i>=0;i--){const p=bord[i],q=bord[i+1];const k=brume(p.a)*monde,c=[.0050*k,.0026*k,.0125*k];T.quad([p.cg[0],p.cg[1],p.cd[0],p.cd[1],q.cd[0],q.cd[1],q.cg[0],q.cg[1]],c,.94);}
    for(let i=bord.length-2;i>=0;i--){const p=bord[i],q=bord[i+1];for(const z of ['g','d']){if(!p[z]||!q[z])continue;const l=foc/((p[z][2]+q[z][2])/2),k=brume(p.a)*monde;T.seg(p[z][0],p[z][1],q[z][0],q[z][1],cl(.13*l,.55,7),MA,1.15*k);if(p[z+'2']&&q[z+'2'])T.seg(p[z+'2'][0],p[z+'2'][1],q[z+'2'][0],q[z+'2'][1],cl(.05*l,.45,3),MA,.42*k);}}
    {const flouV=V(t)*vit/3.6/60*.55;                          /* ce que la route avance pendant l'ouverture : les tirets s'etirent d'autant */
      for(let k=Math.floor((s-7)/12);k*12<s+330;k++)for(const l of [-21,-14,-7,0,7,14,21]){const a0=k*12,a1=a0+4.2+flouV,n=a0-s;const p=pj(pt(a0,l,.02)),q=pj(pt(a1,l,.02));if(!p||!q)continue;T.seg(p[0],p[1],q[0],q[1],cl(.07*foc/p[2],.45,4),LILAS,.34*brume(n*2.2)*monde*4.2/(4.2+flouV));}
      for(let k=Math.floor((s-6)/24);k*24<s+420;k++){const p=pj(pt(k*24,-rh,.01)),q=pj(pt(k*24,rh,.01));if(!p||!q)continue;T.seg(p[0],p[1],q[0],q[1],cl(.06*foc/p[2],.45,3),VI,.20*brume((k*24-s)*1.6)*monde);}
      /* poussieres de lumiere au bord de la route : elles filent, puis se figent au ralenti */
      for(let k=Math.floor((s-4)/5);k*5<s+240;k++)for(let j=0;j<2;j++){const g=alea(k,j*3)<.5?-1:1,l=g*mel(7,62,alea(k,j*3+1)),h=mel(.8,20,Math.pow(alea(k,j*3+2),1.6)),a0=k*5+alea(k,9+j)*5,p=pj(pt(a0,l,h)),q=pj(pt(a0+.35+flouV*1.5,l,h));if(!p||!q||p[2]<3)continue;const c=alea(k,20+j)<.4?CY:alea(k,20+j)<.7?MA:LILAS;T.seg(p[0],p[1],q[0],q[1],cl(.045*foc/p[2],.5,3.2),c,(.75*brume((a0-s)*2.4))*monde*(.55+.45*ral)*lisse(3,9,p[2]));}
    }
    /* ---- ce que le bot lit : la route a 120 m et a 300 m (les deux distances vraies de ses entrees), le vide au bord, sa vitesse ---- */
    const lum=(g)=>mE[g]*mel(1,.34,vif),eclat=(g)=>cloche(t-TG[g]-.12,.16)*(t<6?1:0);
    const repere=(a,i0)=>{const p=pj(pt(s+a,-rh,.3)),q=pj(pt(s+a,rh,.3)),m=pj(pt(s+a,0,.3));if(p&&q&&i0>.01){T.seg(p[0],p[1],q[0],q[1],cl(.5*foc/p[2],1.1,4),CY,1.25*i0);for(const z of [p,q]){const l=9*foc/z[2];T.seg(z[0],z[1],z[0],z[1]-l,cl(.35*foc/z[2],.9,3),CY,1.0*i0,.0);}}return m;};
    const r1=repere(120,lum(0)*(1+1.5*eclat(0))),r2=repere(300,lum(0)*.75*(1+1.5*eclat(0)));
    const cote9=lat<0?-1:1;{const i0=lum(2)*(1+1.4*eclat(2));for(let a=-2;a<46&&i0>.01;a+=3){const p=pj(pt(s+a,cote9*rh,0)),q=pj(pt(s+a+3,cote9*rh,0)),p2=pj(pt(s+a,cote9*rh,-7-3*Math.sin(a)));if(!p||!q)continue;const k=i0*cloche(a-14,17);T.seg(p[0],p[1],q[0],q[1],cl(.22*foc/p[2],1,8),VI,2.2*k);if(p2)T.seg(p[0],p[1],p2[0],p2[1],cl(.10*foc/p[2],.6,3),VI,1.0*k,0);}}
    /* ---- la voiture : feux de nitro, lueur sous la caisse, puis la caisse elle-meme ---- */
    const M=pose(f),loc=(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]],cc=pj(loc(0,.7,0))||[960,900,9];
    {const l=foc/cc[2];for(const [x,z] of [[-.7,-1.5],[.7,-1.5],[-.7,0],[.7,0],[-.7,1.5],[.7,1.5]]){const p=pj(loc(x,.0,z));if(p)T.lueur(p[0],p[1]+.10*l,.50*l,MA,.075*monde,1);}}
    caisse.dessiner(T,M,proj,oe,(n,v,c,e,z)=>{const nv=sca(n,v),ri=Math.pow(1-cl(nv,0,1),3.4),ht=cl(sca(n,N0)*.5+.5,0,1),g=cl(-sca(n,cot),0,1),dd=cl(sca(n,cot),0,1);const k=mel(1,.85,ral),o=[0,0,0];
      for(let i=0;i<3;i++)o[i]=k*(e?(c[0]>c[1]*3&&c[0]>.02?c[i]*7+[.55,.01,.05][i]:c[i]*.35):c[i]*(.012+.07*ht*ht)+[.005,.0035,.012][i]*(.3+ht)+ri*(.30*LILAS[i]*ht*ht+1.1*MA[i]*g+1.1*CY[i]*dd)+.030*(MA[i]*g*g+CY[i]*dd*dd)+nitroMonde*.10*FEU[i]*cl(-(sca(n,av)),0,1));return o;});
    if(nitroMonde>.01){for(const x of [-.55,.55]){const n=34,puls=.88+.12*Math.sin(t*70+x*9)+.08*Math.sin(t*113);
        for(let i=0;i<n;i++){const u=i/n,p=pj(loc(x*(1+.10*u),.32+.04*u,-2.2-3.7*u*(.8+.2*puls)));if(!p||p[2]<1.2)continue;const k=foc/p[2],chaud=Math.pow(1-u,2.2),c=[mel(FEU[0],1,chaud*.6),mel(FEU[1]*mel(.55,1,1-u),.80,chaud*.85),mel(FEU[2]*.4,.42,chaud)];
          T.lueur(p[0],p[1],k*mel(.075,.17,Math.sqrt(u)),c,nitroMonde*.30*Math.pow(1-u,1.15)*puls,1);}
        const a=pj(loc(x,.32,-2.2)),b=pj(loc(x*1.04,.34,-2.2-1.5*puls));if(a&&b)T.seg(a[0],a[1],b[0],b[1],foc/a[2]*.05,[1,.93,.78],2.2*nitroMonde,0);}
      const p=pj(loc(0,.35,-2.6));if(p)T.lueur(p[0],p[1],foc/p[2]*1.3,FEU,.07*nitroMonde);}
    for(const x of [-.72,.72]){const p=pj(loc(x,.72,-2.12));if(p)T.lueur(p[0],p[1],foc/p[2]*.16,[1,.03,.10],.55*monde);}
    if(gazMonde>.01)for(const x of [-.85,.85]){const p=pj(loc(x,.12,-1.35));if(p)T.lueur(p[0],p[1],foc/p[2]*.32,OR,.16*gazMonde*(1-.35*vif));}

    /* ===== LE RESEAU ===== un voile sombre derriere, puis les liaisons, les neurones, les signes */
    const app=lisse(.25,1.6,t),z9=1+.022*Math.sin(t*.5)+.018*lisse(1.5,5.5,t)*(1-lisse(5.8,7,t)),th=.055*Math.sin(t*.55-.4);
    const pl=p=>{const x=p.x-960,y=p.y-365,c=Math.cos(th),sn=Math.sin(th),zz=p.z*c-x*sn*.9,k=z9*1500/(1500+zz);return [960+(x*c+p.z*sn)*k,365+y*k,k];};
    if(VITE&&app>.002)VITE.voile(d,W,VOILE,100,60,1720,640,app);else if(app>.002)for(let y=60;y<700;y++)for(let x=100,m=(y-60)*1720,o=(y*W+100)*3;x<1820;x++,m++,o+=3){const v=1-VOILE[m]*app;d[o]*=v;d[o+1]*=v;d[o+2]*=v;}
    const E=posE.map(pl),C=posC.map(pl),Z=posS.map(pl);
    const onde=(u,ph,v)=>{const a=frac(u*1.15-t*v+ph),b=(a-.5)/.13;return Math.exp(-b*b);};
    const fr1=lisse(.35,1.25,t)*1.15,fr2=lisse(.85,1.65,t)*1.15;                       /* le reseau se dessine de gauche a droite */
    for(let j=0;j<NH;j++)for(let i=0;i<NI;i++){const p=E[i],q=C[j],P=Math.abs(wi(i,j))/wM,g=posE[i].g,cg=GR[g].c,co=wi(i,j)*X[i]*Math.sign(HH[j]||1),ct=cl(co/.42,0,1.5)*mel(1,.55+.45*eH[j],vif),ph=alea(i,j),base=(.010+.115*Math.pow(P,1.7)),ep=.5+3.1*Math.pow(P,1.5),F=fE[g],cj=coul[j];
      if(base<.012&&ct<.02)continue;
      T.liaison(p[0]+9,p[1],q[0]-13,q[1],(u,o)=>{const ap=(1+2.2*cloche(u-fr1,.05))*lisse(0,.07,fr1-u);let a=0;if(vif<1&&F>-.1&&u<F+.02){a=(1.9*cloche(u-F+.07,.06)+.40+.30*onde(u,ph,.9))*lisse(-.02,.09,F-u);a*=1-vif;}if(vif>0)a+=vif*(.20+1.05*onde(u,ph,1.9));const b=base*ap*(1-.35*lum(0)),k=ct*a*.62,m=u*u*.5;
        o[0]=cg[0]*b+k*mel(cg[0],cj[0]+.12,m);o[1]=cg[1]*b+k*mel(cg[1],cj[1]+.12,m);o[2]=cg[2]*b+k*mel(cg[2],cj[2]+.12,m);o[3]=ep*(1+.25*Math.min(1,k));});}
    for(let k=0;k<3;k++)for(let j=0;j<NH;j++){const o9=SO[k].o,p=C[j],q=Z[k],P=Math.abs(wo(j,o9))/oM,sens=o9===0?(vif>.5?Math.sign(volant||-1)*-1:Math.sign(Q[D0].o[0])):1,co=wo(j,o9)*HH[j]*sens,ct=cl(co/.40,0,1.6)*mel(1,eS[k],vif),ph=alea(j,40+k),base=.012+.12*Math.pow(P,1.7),ep=.55+3.3*Math.pow(P,1.5),F=fS[k],cj=coul[j],cs=SO[k].c;
      T.liaison(p[0]+13,p[1],q[0]-41,q[1],(u,o)=>{const ap=(1+2.2*cloche(u-fr2,.05))*lisse(0,.07,fr2-u);let a=0;if(vif<1&&F>-.1&&u<F+.02){a=(2.1*cloche(u-F+.07,.06)+.42+.30*onde(u,ph,.9))*lisse(-.02,.09,F-u);a*=1-vif;}if(vif>0)a+=vif*(.22+1.1*onde(u,ph,1.9));const b=base*ap,z=ct*a*.70,m=lisse(0,.8,u);
        o[0]=LILAS[0]*b*.8+z*mel(cj[0],cs[0],m);o[1]=LILAS[1]*b*.8+z*mel(cj[1],cs[1],m);o[2]=LILAS[2]*b*.8+z*mel(cj[2],cs[2],m);o[3]=ep*(1+.25*Math.min(1,z));});}
    /* les neurones : un verre sombre, un cercle, un coeur qui brille autant que le neurone est actif */
    const neurone=(p,R,c,a,nai,flash)=>{if(nai<=0)return;const r=R*p[2]*(.6+.4*nai)*(1+.10*flash);T.disque(p[0],p[1],r,c,.012+.03*nai,.92*nai);T.anneau(p[0],p[1],r,1.15,c,(.20+.75*a)*nai);if(a>.01){T.disque(p[0],p[1],r*.80,[mel(c[0],1,.25*a),mel(c[1],1,.25*a),mel(c[2],1,.25*a)],1.15*a*nai,0);T.lueur(p[0],p[1],r*1.9,c,.30*a*nai);}if(flash>.01){T.lueur(p[0],p[1],r*2.6,c,.55*flash);T.anneau(p[0],p[1],r*(1.2+1.6*(1-flash)),1.4,c,.6*flash*flash);}};
    for(let i=0;i<NI;i++){const g=posE[i].g,a=Math.pow(cl(Math.abs(X[i]),0,1),.65)*mE[g],nai=lisse(.25+.03*i,.6+.03*i,t);neurone(E[i],10.5,GR[g].c,a,nai,eclat(g)*(Math.abs(X[i])>.02?1:0));}
    for(let j=0;j<NH;j++){const k=ordre.indexOf(j),nai=lisse(.55+.03*k,.95+.03*k,t);neurone(C[j],14,coul[j].map((x,q)=>mel(LILAS[q],x,Math.min(1,eH[j]*2))),eH[j]*(t<2?0:1),nai,0);}
    /* ---- les signes ---- */
    const D=(L,x,y,s,c,i,e)=>T.dessin(L.map(l=>[x+l[0]*e,y+l[1]*e,x+l[2]*e,y+l[3]*e]),s,c,i),brise=P=>P.slice(1).map((q,i)=>[P[i][0],P[i][1],q[0],q[1]]);
    const na=lisse(.3,1.1,t),XI=214,ic=g=>na*(.16+.95*mE[g]*mel(1,.8,vif)+1.0*eclat(g));
    {const y=GR[0].y-22,cb=(X[5]*.5+X[6]*.5)*mel(1,1,vif)*-1,b=q=>{const v=q;return cb*34*v*v;},G=[],R9=[],n=9;for(let i=0;i<=n;i++){const v=i/n,l=mel(27,5,Math.pow(v,.8));G.push([-l+b(v),24-48*v]);R9.push([l+b(v),24-48*v]);}
      const m=[];for(let i=0;i<3;i++){const a=frac(i/3+.1),v0=Math.pow(a,.8),v1=Math.pow(Math.min(1,a+.14),.8);m.push([b(v0),24-48*v0,b(v1),24-48*v1]);}D([...brise(G),...brise(R9),...m],XI,y,1.5,CY,ic(0),1);}
    {const y=GR[1].y-16,L=[],n=22,a0=Math.PI*.86,a1=Math.PI*2.14;const q=[];for(let i=0;i<=n;i++){const a=mel(a0,a1,i/n);q.push([Math.cos(a)*27,Math.sin(a)*27]);}L.push(...brise(q));for(let i=0;i<=4;i++){const a=mel(a0,a1,i/4);L.push([Math.cos(a)*21,Math.sin(a)*21,Math.cos(a)*27,Math.sin(a)*27]);}
      const a=mel(a0,a1,cl(vit/560,0,1)*mel(lisse(TG[1]-.1,TG[1]+.45,t),1,vif)+.012*Math.sin(t*31));L.push([0,0,Math.cos(a)*19,Math.sin(a)*19]);D(L,XI,y,1.5,MA,ic(1),1);T.lueur(XI,y,3,MA,ic(1)*.8);}
    {const y=GR[2].y-20,L=[[-32,-12,2,-12],[2,-12,2,24],[-22,-12,-32,2],[-10,-12,-26,10],[2,-12,-16,14],[2,4,-7,18]];D(L,XI,y,1.5,VI,ic(2),1);for(let i=0;i<3;i++){const v=frac(i/3+t*.8),yy=-14+v*36;D([[13,yy,20,yy+6],[20,yy+6,27,yy]],XI,y,1.4,VI,ic(2)*Math.sin(v*Math.PI),1);}}
    const texte=(m,x,y,e,c,i)=>{let X0=x;for(const ch of m){const q=POLICE[ch];if(!q){X0+=8*e;continue;}const pix=(L,dy)=>L.forEach((l,r)=>{for(let k=0;k<l.length;k++)if(l[k]==='#'){for(let yy=0;yy<e;yy++)for(let xx=0;xx<e;xx++){const px=Math.round(X0)+k*e+xx,py=Math.round(y)+(r+dy)*e+yy;if(px<0||py<0||px>=W||py>=H)continue;const o=(py*W+px)*3;d[o]=d[o]*(1-Math.min(1,i))+c[0]*i;d[o+1]=d[o+1]*(1-Math.min(1,i))+c[1]*i;d[o+2]=d[o+2]*(1-Math.min(1,i))+c[2]*i;}}});pix(q.l,0);if(q.dessus)pix(q.dessus,-q.dessus.length);X0+=8*e;}};
    const larg=(m,e)=>m.length*8*e;
    GR.forEach((g,i)=>{const y=g.y+[14,20,16][i],v=lisse(TG[i]-.05,TG[i]+.25,t);if(v>.01)texte(g.nom,XI-larg(g.nom,3)/2,y+4,3,[mel(TXT[0],g.c[0],.25),mel(TXT[1],g.c[1],.25),mel(TXT[2],g.c[2],.25)],v*mel(.95,.7,vif));});
    SO.forEach((o,k)=>{const z=Z[k],a=eS[k],fl=cloche(t-TS[k]-.08,.15)*(t<6.3?1:0),nai=lisse(1.0+.08*k,1.5+.08*k,t),v=lisse(TS[k]-.05,TS[k]+.2,t),R9=40*z[2]*(1+.07*fl+.03*a);
      T.disque(z[0],z[1],R9,o.c,.010*nai+.16*a,.93*nai);T.anneau(z[0],z[1],R9,1.6,o.c,(.22+1.15*a)*nai);if(a>.01)T.lueur(z[0],z[1],R9*1.25,o.c,.13*a);if(fl>.01){T.anneau(z[0],z[1],R9*(1+.9*(1-fl)),2,o.c,.9*fl*fl);T.lueur(z[0],z[1],R9*2,o.c,.22*fl);}
      const i9=nai*(.20+1.15*a),L=[];
      if(k===0){const an=volant*.95*(t<6.3?lisse(TS[0],TS[0]+.45,t):1),n=26,q=[];for(let i=0;i<=n;i++)q.push([Math.cos(i/n*6.2832)*21,Math.sin(i/n*6.2832)*21]);L.push(...brise(q));for(const b of [an,an+Math.PI,an+Math.PI/2])L.push([Math.cos(b)*5,Math.sin(b)*5,Math.cos(b)*20,Math.sin(b)*20]);D(L,z[0],z[1],1.9,OR,i9,1);}
      if(k===1)for(let i=0;i<3;i++){const u=a>.05?frac(i/3+t*1.3):i/3,yy=20-40*u,q=a>.05?Math.sin(u*Math.PI):(i<3?.7:0);D([[-15,yy+7,0,yy-7],[0,yy-7,15,yy+7]],z[0],z[1],2,OR,i9*q,1);}
      if(k===2){const b=1+.07*Math.sin(t*40)*a,q=[];for(const p of [[0,-27],[8,-14],[16,-3],[17,10],[10,20],[0,23],[-10,20],[-17,10],[-14,-2],[-7,-8],[-5,-18],[0,-27]])q.push([p[0],p[1]*b]);D(brise(q),z[0],z[1],1.9,FEU,i9,1);D(brise([[0,-4],[7,7],[5,15],[0,17],[-5,15],[-7,7],[0,-4]]),z[0],z[1],1.7,OR,i9*.9,1);}
      if(v>.01)texte(o.nom,z[0]+62,z[1]-11,3,[mel(TXT[0],o.c[0],.3),mel(TXT[1],o.c[1],.3),mel(TXT[2],o.c[2],.3)],v*mel(.45+.5*a,.32+.63*a,vif));});
    /* ---- les fils : de la route jusqu'aux entrees, des sorties jusqu'a la voiture. La lumiere fait le tour. ---- */
    const fil=(p0,p1,p2,p3,c,i,v,front,ph)=>{if(i<.01)return;const n=90,b=u=>{const q=1-u;return [q*q*q*p0[0]+3*q*q*u*p1[0]+3*q*u*u*p2[0]+u*u*u*p3[0],q*q*q*p0[1]+3*q*q*u*p1[1]+3*q*u*u*p2[1]+u*u*u*p3[1]];};let a=b(0);
      for(let k=1;k<=n;k++){const u=k/n,q=b(u);if(u<=front+.02){const o=.16+.9*Math.exp(-Math.pow((frac(u*2.2-t*v+ph)-.5)/.10,2))+(front<1.05?1.6*cloche(u-front,.05):0);T.seg(a[0],a[1],q[0],q[1],1.5,c,i*o*(.35+.65*lisse(0,.12,u))*(1-.75*lisse(.93,1,u)));}a=q;}};
    const ff=g=>mel(cl((t-TG[g]+.42)/.5,0,1.2),1.2,vif),jf=mel(1,.55,vif),vf=mel(1.1,1.9,vif);
    if(t>TG[0]-.45){for(const [r,k] of [[r1,1],[r2,.7]])if(r)fil([r[0],r[1]],[r[0]-430,r[1]+110],[-210,GR[0].y+190],[170,GR[0].y-22],CY,.60*k*jf*lisse(TG[0]-.42,TG[0]-.2,t),vf,ff(0),k*.4);}
    if(t>TG[1]-.45)fil([cc[0]-60,cc[1]+10],[cc[0]-520,cc[1]+70],[-260,GR[1].y+220],[172,GR[1].y-10],MA,.60*jf*lisse(TG[1]-.42,TG[1]-.2,t),vf,ff(1),.2);
    if(t>TG[2]-.45){const p=pj(pt(s+12,cote9*rh,0));if(p){const px=cl(p[0],60,1860),py=cl(p[1],600,1040);fil([px,py],[px-(cote9<0?60:420),py+(cote9<0?40:120)],[-190,GR[2].y+190],[170,GR[2].y-10],VI,.62*jf*lisse(TG[2]-.42,TG[2]-.2,t),vf,ff(2),.7);}}
    SO.forEach((o,k)=>{const a=eS[k];if(a<.02)return;const f9=mel(cl((t-TS[k]-.02)/.4,0,1.2),1.2,vif),x0=Z[k][0]+62+larg(o.nom,3)+18,but=[[cc[0]+70,cc[1]+22],[cc[0]+95,cc[1]+40],[cc[0]+45,cc[1]+48]][k];fil([x0,Z[k][1]],[x0+mel(330,120,k/2),Z[k][1]+130],[mel(1720,1560,k/2),mel(1010,930,k/2)],but,o.c,.62*a*jf,vf*1.1,f9,.3*k);});
    T.halo([.50,.42,.36,.30,.26,.22].map(x=>x*1.0));
    return T.octets(.62,  /* ni fondu d'ouverture ni de fermeture : le clip se coupe ou on veut au montage */(t*IPS+1)|0);
  };
}
if(!isMainThread){
  const dess=scene(workerData.dir),T=new Toile(W,H);parentPort.on('message',i=>{const b=dess(T,i/IPS);const c=new Uint8Array(b);parentPort.postMessage({i,b:c},[c.buffer]);});
}else{
  const dir=path.resolve(opt('donnees','.'));
  if(opt('image',null)!==null){const dess=scene(dir),T=new Toile(W,H);for(const i of opt('image').split(',').map(Number)){const t0=Date.now(),b=dess(T,i/IPS),f=opt('png','image.png').replace('%d',i);spawnSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-i','-','-frames:v','1',...(opt('reduire',null)?['-vf','scale='+opt('reduire')+':-1']:[]),f],{input:b,maxBuffer:1e9});console.log('image',i,Date.now()-t0+' ms',f);}}
  else{
    const de=+opt('de',0),a=+opt('a',DUREE*IPS),n=+opt('coeurs',3),sortie=path.resolve(opt('sortie','reseau-10s.mp4'));
    const x4='aq-mode=3:keyint=30:min-keyint=15',ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-r',''+IPS,'-i','pipe:0','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','slow','-crf',opt('crf','14'),'-profile:v','high','-level','4.2','-x264-params',x4,'-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-video_track_timescale','60000','-movflags','+faststart',sortie],{stdio:['pipe','inherit','inherit']});
    let pro=de,ecr=de,t0=Date.now();const att={},fini=()=>ff.stdin.end();const libres=[];
    const envoi=w=>{if(pro<a&&pro<ecr+n*4)w.postMessage(pro++);else libres.push(w);};
    const vider=async()=>{while(att[ecr]){const b=att[ecr];delete att[ecr];ecr++;if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));if(ecr%60===0)console.log('image '+ecr+' · '+((Date.now()-t0)/1000).toFixed(0)+' s');}if(ecr>=a)fini();while(libres.length&&pro<a&&pro<ecr+n*4)libres.pop().postMessage(pro++);};
    let ch=Promise.resolve();const ws=[...Array(n)].map(()=>{const w=new Worker(__filename,{workerData:{dir}});w.on('message',m=>{att[m.i]=Buffer.from(m.b.buffer);ch=ch.then(vider);envoi(w);});w.on('error',e=>{console.error('ECHEC',e);process.exit(1);});envoi(w);return w;});
    ff.on('close',c=>{console.log(c?'ECHEC ffmpeg '+c:'film pret : '+sortie+' · '+((Date.now()-t0)/1000).toFixed(0)+' s');process.exit(c||0);});
  }
}
