/* ===== LE RESEAU QUI S'ALLUME, VERSION DOCUMENTAIRE (25/12/2026, Sacha : « juste un truc cool et simple a comprendre ») =====
   Un schema clair, une seule couleur de lumiere, lente ; rien ne clignote. Les memes vraies donnees que reseau-10s.js : le champion d'octobre, graine 901,
   nuages de nuit, et UNE decision, celle de 11,3 s, ou il tourne, accelere et met la nitro. Les touches restent tenues jusqu'a la fin du clip (11,95 s).
   Simplifie : les 15 entrees sont reunies en 3 (VIDE = la distance au bord ; ses 9 capteurs de vol, eteints ici, sont laisses de cote ; force d'une liaison = longueur du vecteur de ses poids ; lumiere = la vraie somme poids x valeur), et on ne
   montre que les 8 neurones, sur 16, qui pesent le plus dans cette decision. La course est au ralenti (1/9 puis 1/5 de la vitesse reelle).
   usage : node reseau-simple.js --donnees <dossier essai> --sortie film.mp4 [--coeurs 2] [--image 60,300 --png im%d.png --reduire 960] */
'use strict';
const fs=require('fs'),path=require('path'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads'),{spawn,spawnSync}=require('child_process');
const {Toile,Caisse,hex,VITE}=require('./outils/moteur-lumiere.js'),POLICE=require('../charte/police.js');
const W=1920,H=1080,IPS=60,DUREE=10,NI=15,NH=16,D0=113;
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const cl=(v,a,b)=>v<a?a:v>b?b:v,lisse=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},mel=(a,b,t)=>a+(b-a)*t,cloche=(x,s)=>Math.exp(-x*x/(2*s*s));
const FOND=hex('#0c0a16'),GRIS=hex('#6f6a8a'),OR=hex('#ffd75e'),TXT=hex('#f3eefa'),mc=(a,b,t)=>[mel(a[0],b[0],t),mel(a[1],b[1],t),mel(a[2],b[2],t)];
const GR=[{nom:'ROUTE',e:[5,6,2],y:225},{nom:'VITESSE',e:[0,3],y:365},{nom:'VIDE',e:[1],y:505}],SO=[{nom:'TOURNER',y:225},{nom:'ACCÉLÉRER',y:365},{nom:'NITRO',y:505}];
const XE=500,XC=960,XS=1420,RG=38,RC=15,NV=8;
/* le deroule, en secondes */
const TE=[1.0,1.8,2.6],P1=[3.5,4.9],P2=[5.0,6.3],TS=[6.2,6.7,7.2];
function scene(dir){
  const N=JSON.parse(fs.readFileSync(path.join(dir,'neurones','octobrenuages-g901.json'),'utf8')),S=JSON.parse(fs.readFileSync(path.join(dir,'neurones','octobrenuages-g901-scene.json'),'utf8'));
  const caisse=new Caisse(JSON.parse(fs.readFileSync(path.join(dir,'voiture.json'),'utf8'))),R=S.routes[0],w=N.w,q0=N.serie[D0],b2=NI*NH+NH,rh=R.rh;
  /* ---- le reseau : 3 groupes, les 8 neurones qui comptent, 3 touches ---- */
  const poidsC=[...Array(NH).keys()].map(j=>[0,1,2].reduce((a,o)=>a+Math.abs(w[b2+o*NH+j]*q0.h[j]),0)),choix=[...Array(NH).keys()].sort((a,b)=>poidsC[b]-poidsC[a]).slice(0,NV);
  const fE=GR.map(g=>choix.map(j=>Math.sqrt(g.e.reduce((a,i)=>a+w[j*NI+i]**2,0)))),lE=GR.map(g=>choix.map(j=>g.e.reduce((a,i)=>a+w[j*NI+i]*q0.x[i],0)*Math.sign(q0.h[j])));
  const sg=[Math.sign(q0.o[0]),1,1],fS=SO.map((_,o)=>choix.map(j=>Math.abs(w[b2+o*NH+j]))),lS=SO.map((_,o)=>choix.map(j=>w[b2+o*NH+j]*q0.h[j]*sg[o]));
  const bary=k=>{let a=0,b=0;for(let g=0;g<3;g++){const v=Math.max(0,lE[g][k]);a+=v*GR[g].y;b+=v;const u=Math.max(0,lS[g][k]);a+=u*SO[g].y;b+=u;}return a/(b||1);};
  const rang=[...Array(NV).keys()].sort((a,b)=>bary(a)-bary(b)),yC=[];rang.forEach((k,r)=>{yC[k]=365+(r-(NV-1)/2)*54;});
  if(process.env.VOIR)console.log('lumiere entrees',lE.map(v=>v.map(x=>x.toFixed(2)).join(' ')),'sorties',lS.map(v=>v.map(x=>x.toFixed(2)).join(' ')),'neurones',choix.join(','));
  const mE=Math.max(...fE.flat()),mS=Math.max(...fS.flat()),mlE=Math.max(...lE.flat()),mlS=Math.max(...lS.flat());
  /* ---- la course, au ralenti ; un peu plus vite quand il accelere ---- */
  const TW=[0];for(let i=1;i<=DUREE*60;i++)TW.push(TW[i-1]+mel(.108,.19,lisse(6.4,8.2,i/60))/60);const dec=D0/10-TW[Math.round(6.2*60)];
  const temps=t=>{const x=cl(t*60,0,DUREE*60),i=Math.min(TW.length-2,x|0);return Math.min(11.95,dec+TW[i]+(TW[i+1]-TW[i])*(x-i));};
  const PO=S.poses,F0=PO[0].f,ad=(f,s)=>{const v=PO.map(f),n=Math.ceil(s*3);return v.map((_,i)=>{let a=0,z=0;for(let j=-n;j<=n;j++){const k=cloche(j,s);a+=k*v[cl(i+j,0,v.length-1)];z+=k;}return a/z;});},sL=ad(p=>p.s,8),lL=ad(p=>p.lat,8),cP=[12,13,14].map(k=>ad(p=>p.car[k],5));
  const lire=(T,f)=>{const x=cl(f-F0,0,T.length-1.001),i=x|0;return mel(T[i],T[i+1],x-i);},seg=R.L/(R.NP-1);
  const pt=(s,lat,h)=>{const x=cl(s/seg,0,R.NP-1.001),i=x|0,t=x-i,o=[0,0,0];for(let k=0;k<3;k++)o[k]=mel(R.pts[i][k],R.pts[i+1][k],t)+mel(R.B[i][k],R.B[i+1][k],t)*lat+mel(R.N[i][k],R.N[i+1][k],t)*h;return o;};
  const nor=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},sous=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],vec=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sca=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const haut=s=>{const o=[0,0,0];for(let d=-8;d<=24;d+=2)for(let k=0;k<3;k++)o[k]+=mel(R.N[Math.floor((s+d)/seg)][k],R.N[Math.floor((s+d)/seg)+1][k],((s+d)/seg)%1);return nor(o);};
  const pose=f=>{const x=cl(f-F0,0,PO.length-1.001),i=x|0;return PO[i].car.map((v,k)=>mel(v,PO[i+1].car[k],x-i));};

  return function dessiner(T,t){
    const d=T.d;T.gros.fill(0);for(let y=0;y<H;y++){const k=1+.55*lisse(300,760,y),r=FOND[0]*k,g=FOND[1]*k,b=FOND[2]*k;for(let o=y*W*3,e=o+W*3;o<e;o+=3){d[o]=r;d[o+1]=g;d[o+2]=b;}}
    const f=temps(t)*60,s=lire(sL,f),lat=lire(lL,f),app=lisse(0,.7,t);
    /* ---- la camera : fixe derriere la voiture ---- */
    const N0=haut(s),pc=cP.map(q=>lire(q,f)),av=nor(sous(pt(s+22,lat,0),pt(s-6,lat,0))),oe=plus(plus(pc,av,-11.5),N0,3.1),vise=plus(plus(pc,av,16),N0,1.2),ax=nor(sous(vise,oe)),dr=nor(vec(ax,N0)),ha=vec(dr,ax),foc=1080,CX=960,CY=722;
    const prc=v=>{const q=sous(v,oe),c=Math.max(.3,sca(q,ax));return [CX+foc*sca(q,dr)/c,CY-foc*sca(q,ha)/c,c];},proj=(x,y,z)=>{const p=prc([x,y,z]);return p[2]<=.35?null:p;},pj=v=>proj(v[0],v[1],v[2]);
    /* ---- la route : une bande unie, deux bords fins, des tirets ---- */
    const pas=[];for(let a=-11;a<0;a+=.5)pas.push(a);for(let a=0;a<40;a+=1.5)pas.push(a);for(let a=40;a<140;a+=4)pas.push(a);for(let a=140;a<=420;a+=8)pas.push(a);
    const L=pas.map(a=>({a,g:prc(pt(s+a,-rh,0)),d:prc(pt(s+a,rh,0))})),br=a=>Math.exp(-Math.max(0,a)/190);
    for(let i=L.length-2;i>=0;i--){const p=L[i],q=L[i+1],k=br(p.a),al=.95*lisse(420,300,0+p.a)+.0;const c=[.0088,.0076,.0165].map(x=>x*(.35+.65*k)*al);T.quad([p.g[0],p.g[1],p.d[0],p.d[1],q.d[0],q.d[1],q.g[0],q.g[1]],c,al);}
    const vR=lisse(TE[0],TE[0]+.6,t)*(1-lisse(3.0,4.0,t)),vV=lisse(TE[2],TE[2]+.6,t)*(1-lisse(3.6,4.6,t)),cote=lat<0?'g':'d';
    for(let i=L.length-2;i>=0;i--){const p=L[i],q=L[i+1],k=br(p.a);for(const z of ['g','d']){if(p[z][2]<=.4||q[z][2]<=.4)continue;const or=Math.max(vR*lisse(8,30,p.a),z===cote?vV*(1-lisse(30,70,p.a)):0),e=cl(.12*foc/p[z][2],.8,3.2);T.seg(p[z][0],p[z][1],q[z][0],q[z][1],e,mc(GRIS,OR,or),(.55+.35*or)*(.25+.75*k)*lisse(420,330,p.a));}}
    for(let k=Math.floor((s-9)/12);k*12<s+260;k++)for(const l of [-14,0,14]){const p=pj(pt(k*12,l,.01)),q=pj(pt(k*12+4,l,.01));if(p&&q)T.seg(p[0],p[1],q[0],q[1],cl(.07*foc/p[2],.5,4),GRIS,.40*br((k*12-s)*1.3));}
    /* ---- la voiture : sa vraie couleur, une lumiere douce ---- */
    const M=pose(f),loc=(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]],nit=lisse(TS[2],TS[2]+.5,t),lum=nor(plus(plus(N0,av,-.75),dr,-.45));
    {const o=[[-1.15,-2.2],[1.15,-2.2],[1.15,2.3],[-1.15,2.3]].map(p=>prc(loc(p[0],.02,p[1])));for(let i=3;i>0;i--){const c=[0,1].map(k=>o.reduce((a,p)=>a+p[k],0)/4);T.quad(o.flatMap(p=>[c[0]+(p[0]-c[0])*(1+i*.05),c[1]+(p[1]-c[1])*(1+i*.05)]),[0,0,0],.28);}}
    if(nit>.01)for(const x of [-.55,.55]){const n=16;for(let i=n-1;i>=0;i--){const u=i/n,p=pj(loc(x,.32,-2.2-1.5*nit*u));if(p)T.lueur(p[0],p[1],foc/p[2]*mel(.10,.045,u),mc(hex('#ffe7ae'),hex('#ff8d2e'),Math.min(1,u*1.6)),.24*nit*(1-u),1);}}
    caisse.dessiner(T,M,proj,oe,(n,v,c,e)=>{const k=cl(sca(n,lum),0,1),r=Math.pow(1-cl(sca(n,v),0,1),4),feu=e&&c[0]>c[1]*3&&c[0]>.02;return [0,1,2].map(i=>e?(feu?[.55,.02,.03][i]:c[i]*.45):(c[i]*.9+.018)*(.16+.95*k)+[.05,.05,.08][i]*r);});

    /* ===== LE SCHEMA ===== */
    const a1=(t-P1[0])/(P1[1]-P1[0]),a2=(t-P2[0])/(P2[1]-P2[0]),doux=x=>x<=0?0:x>=1?1:x*x*(3-2*x),repos=1-.42*lisse(7.9,9.0,t); /* a la fin, les lignes se calment : on regarde la voiture */
    const trait=(x0,y0,x1,y1,force,lumi,av)=>{const ep=.75+2.7*Math.pow(force,1.6),fr=doux(av)*1.06,base=(.10+.30*Math.pow(force,1.4))*app;
      T.liaison(x0,y0,x1,y1,(u,o)=>{const l=av<=0?0:lisse(fr,fr-.10,u)*lumi,tete=av>0&&av<1?cloche(u-fr+.05,.035)*lumi:0,b=base*(1-.8*l);for(let k=0;k<3;k++)o[k]=GRIS[k]*b+OR[k]*(l*.62*repos+tete*.55);o[3]=ep;},1);};
    for(let g=0;g<3;g++)for(let k=0;k<NV;k++){const l=cl(lE[g][k]/mlE,0,1);trait(XE+RG-3,GR[g].y,XC-RC+2,yC[k],fE[g][k]/mE,l<.05?0:.34+.66*l,a1);}
    for(let o=0;o<3;o++)for(let k=0;k<NV;k++){const l=cl(lS[o][k]/mlS,0,1);trait(XC+RC-2,yC[k],XS-RG+3,SO[o].y,fS[o][k]/mS,l<.05?0:.34+.66*l,a2);}
    const rond=(x,y,r,a)=>{T.disque(x,y,r,mc(FOND,OR,.16*a),app,app);T.anneau(x,y,r,1.25,mc(GRIS,OR,a),(.75+.30*a)*app);};
    for(let k=0;k<NV;k++){const a=lisse(.88,1.12,a1)*Math.pow(Math.abs(q0.h[choix[k]]),1.3);rond(XC,yC[k],RC,a);if(a>.01)T.disque(XC,yC[k],RC*.62,OR,.85*a,0);}
    const D=(L9,x,y,s9,c,i,e)=>T.dessin(L9.map(l=>[x+l[0]*e,y+l[1]*e,x+l[2]*e,y+l[3]*e]),s9,c,i),br9=P=>P.slice(1).map((q,i)=>[P[i][0],P[i][1],q[0],q[1]]),arc=(r,a,b,n)=>br9([...Array(n+1)].map((_,i)=>{const z=mel(a,b,i/n);return [Math.cos(z)*r,Math.sin(z)*r];}));
    const IC=[ [[-17,17,-5,-16],[17,17,5,-16],[0,15,0,8],[0,2,0,-3],[0,-8,0,-12]], [...arc(19,Math.PI*.86,Math.PI*2.14,22),[0,2,11,-8]], [[-20,-9,3,-9],[3,-9,3,18],[13,-9,13,10],[13,10,8,4],[13,10,18,4]] ];
    const texte=(m,x,y,e,c,i)=>{for(const ch of m){const q=POLICE[ch];if(q){const pix=(l9,dy)=>l9.forEach((l,r)=>{for(let k=0;k<l.length;k++)if(l[k]==='#')for(let yy=0;yy<e;yy++)for(let xx=0;xx<e;xx++){const o=((Math.round(y)+(r+dy)*e+yy)*W+Math.round(x)+k*e+xx)*3;for(let z=0;z<3;z++)d[o+z]=d[o+z]*(1-i)+c[z]*i;}});pix(q.l,0);if(q.dessus)pix(q.dessus,-q.dessus.length);}x+=8*e;}},larg=(m,e)=>m.length*8*e-e;
    const aE=TE.map(x=>lisse(x,x+.55,t)),aS=TS.map(x=>lisse(x,x+.55,t));
    GR.forEach((g,i)=>{rond(XE,g.y,RG,aE[i]);D(IC[i],XE,g.y,1.35,mc(GRIS,OR,aE[i]),(.8+.35*aE[i])*app,1);texte(g.nom,XE-RG-26-larg(g.nom,3),g.y-10,3,mc(GRIS,TXT,aE[i]),app*mel(.75,1,aE[i]));});
    SO.forEach((g,i)=>{const a=aS[i];rond(XS,g.y,RG,a);const vol=.95*lisse(TS[0],TS[0]+1.1,t),I=i===0?[...arc(18,0,6.2832,26),...[0,Math.PI,Math.PI/2].map(z=>[Math.cos(z+vol)*4,Math.sin(z+vol)*4,Math.cos(z+vol)*18,Math.sin(z+vol)*18])]:i===1?[[-13,2,0,-11],[0,-11,13,2],[-13,14,0,1],[0,1,13,14]]:br9([[0,-21],[6,-11],[13,-2],[14,8],[8,16],[0,19],[-8,16],[-14,8],[-11,-2],[-5,-7],[-4,-14],[0,-21]]);
      D(I,XS,g.y,1.35,mc(GRIS,OR,a),(.8+.35*a)*app,1);texte(g.nom,XS+RG+26,g.y-10,3,mc(GRIS,TXT,a),app*mel(.75,1,a));});
    const ti=(m,x,v)=>texte(m,x-larg(m,3)/2,96,3,TXT,.92*v);ti("CE QU'IL VOIT",XE-120,lisse(.5,1.1,t));ti("CE QU'IL FAIT",XS+120,lisse(5.5,6.1,t));
    T.halo([.07,.30,.25,.2,.1,.1]);return T.octets(.86,(t*IPS+1)|0);
  };
}
if(!isMainThread){const dess=scene(workerData.dir),T=new Toile(W,H);parentPort.on('message',i=>{const c=new Uint8Array(dess(T,i/IPS));parentPort.postMessage({i,b:c},[c.buffer]);});}
else{
  const dir=path.resolve(opt('donnees','.'));
  if(opt('image',null)!==null){const dess=scene(dir),T=new Toile(W,H);for(const i of opt('image').split(',').map(Number)){const t0=Date.now(),b=dess(T,i/IPS),f=opt('png','im%d.png').replace('%d',i);spawnSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-i','pipe:0','-frames:v','1',...(opt('reduire',null)?['-vf','scale='+opt('reduire')+':-1']:[]),f],{input:b,maxBuffer:1e9});console.log('image',i,Date.now()-t0+' ms');}}
  else{const n=+opt('coeurs',2),a=+opt('a',DUREE*IPS),sortie=path.resolve(opt('sortie','reseau-simple.mp4'));
    const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-r',''+IPS,'-i','pipe:0','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','slow','-crf','14','-profile:v','high','-level','4.2','-x264-params','aq-mode=3:keyint=30:min-keyint=15','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-video_track_timescale','60000','-movflags','+faststart',sortie],{stdio:['pipe','inherit','inherit']});
    let pro=0,ecr=0,t0=Date.now(),ch=Promise.resolve();const att={},libres=[],envoi=w=>{if(pro<a&&pro<ecr+n*4)w.postMessage(pro++);else libres.push(w);};
    const vider=async()=>{while(att[ecr]){const b=att[ecr];delete att[ecr];ecr++;if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));if(ecr%100===0)console.log('image '+ecr+' · '+((Date.now()-t0)/1000).toFixed(0)+' s');}if(ecr>=a&&!ff.stdin.writableEnded)ff.stdin.end();while(libres.length&&pro<a&&pro<ecr+n*4)libres.pop().postMessage(pro++);};
    for(let k=0;k<n;k++){const w=new Worker(__filename,{workerData:{dir}});w.on('message',m=>{att[m.i]=Buffer.from(m.b.buffer);ch=ch.then(vider);envoi(w);});w.on('error',e=>{console.error('ECHEC',e);process.exit(1);});envoi(w);}
    ff.on('close',c=>{console.log(c?'ECHEC ffmpeg '+c:'film pret · '+((Date.now()-t0)/1000).toFixed(0)+' s');process.exit(c||0);});}
}
