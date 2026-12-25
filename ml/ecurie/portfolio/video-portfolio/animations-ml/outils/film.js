/* ===== LE STYLE DOCUMENTAIRE ET LA MACHINE A FILMS (25/12/2026, animations ML de la video portfolio) =====
   Ce que tous les clips partagent : le fond, l'or et les gris, les textes du jeu, la route en 3D, la voiture, et le calcul du film sur plusieurs coeurs.
   Un clip = un fichier qui finit par : require('./outils/film').lancer(__filename,DUREE,scene) ; scene(dossier) rend dessiner(T,t) -> octets.
   usage d'un clip : node <clip>.js --donnees <dossier> --sortie film.mp4 [--coeurs 2] [--image 60,300 --png im%d.png --reduire 960] */
'use strict';
const path=require('path'),fs=require('fs'),{Worker,isMainThread,parentPort,workerData}=require('worker_threads'),{spawn,spawnSync}=require('child_process');
const {Toile,Caisse,hex}=require('./moteur-lumiere.js'),POLICE=require('../../charte/police.js');
const W=1920,H=1080,IPS=60;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lisse=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);},mel=(a,b,t)=>a+(b-a)*t,cloche=(x,s)=>Math.exp(-x*x/(2*s*s)),mc=(a,b,t)=>[mel(a[0],b[0],t),mel(a[1],b[1],t),mel(a[2],b[2],t)];
const FOND=hex('#0c0a16'),GRIS=hex('#6f6a8a'),OR=hex('#ffd75e'),TXT=hex('#f3eefa'),ROUGE=hex('#ff5a4a');
const nor=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l);},sous=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],plus=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],vec=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],sca=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

/* le fond : presque noir, un rien plus clair en bas */
function fond(T,bas=1){const d=T.d;T.gros.fill(0);for(let y=0;y<H;y++){const k=1+.55*bas*lisse(300,760,y),r=FOND[0]*k,g=FOND[1]*k,b=FOND[2]*k;for(let o=y*W*3,e=o+W*3;o<e;o+=3){d[o]=r;d[o+1]=g;d[o+2]=b;}}}
const finir=(T,t)=>{T.halo([.07,.30,.25,.2,.1,.1]);return T.octets(.86,(t*IPS+1)|0);};
/* la meme fin, mais seules les sources donnees rayonnent (textes, contours et traits restent nets) ; sources() redessine la lumiere seule sur du noir ;
   nets : rectangles [x,y,l,h] ou la lueur ne revient pas (l'interieur d'une touche : son dessin reste lisible) */
const finirNet=(T,t,sources,nets=[],force=.5)=>{const n=T.d.length,A=T.net||(T.net=new Float32Array(n)),B=T.src||(T.src=new Float32Array(n));A.set(T.d);T.d.fill(0);T.gros.fill(0);sources();B.set(T.d);T.halo([.07,.30,.25,.2,.1,.1]);
  const d=T.d;for(let i=0;i<n;i++)d[i]=(d[i]-B[i])*force;for(const [x,y,l,h] of nets)for(let Y=Math.max(0,Math.round(y));Y<Math.min(H,y+h);Y++)d.fill(0,(Y*W+Math.round(x))*3,(Y*W+Math.round(x+l))*3);for(let i=0;i<n;i++)d[i]+=A[i];return T.octets(.86,(t*IPS+1)|0);};
/* un texte dans la police du jeu ; e = taille d'un pixel de lettre ; cale : 0 gauche, .5 centre, 1 droite */
const larg=(m,e)=>m.length*8*e-e;
function texte(T,m,x,y,e,c,i,cale=0){if(i<=.003)return;m=String(m);x=Math.round(x-larg(m,e)*cale);y=Math.round(y);const d=T.d;for(const ch of m){const q=POLICE[ch];if(q){const pix=(l9,dy)=>l9.forEach((l,r)=>{for(let k=0;k<l.length;k++)if(l[k]==='#')for(let yy=0;yy<e;yy++){const Y=y+(r+dy)*e+yy;if(Y<0||Y>=H)continue;for(let xx=0;xx<e;xx++){const X=x+k*e+xx;if(X<0||X>=W)continue;const o=(Y*W+X)*3;for(let z=0;z<3;z++)d[o+z]=d[o+z]*(1-i)+c[z]*i;}}});pix(q.l,0);if(q.dessus)pix(q.dessus,-q.dessus.length);if(q.dessous)pix(q.dessous,8);}x+=8*e;}}
const rond=(T,x,y,r,a,app=1)=>{T.disque(x,y,r,mc(FOND,OR,.16*a),app,app);T.anneau(x,y,r,1.25,mc(GRIS,OR,a),(.75+.30*a)*app);};

/* ----- la voiture du jeu ----- */
function voiture(dir,garder){const m=JSON.parse(fs.readFileSync(path.join(dir,'voiture.json'),'utf8')),c=new Caisse(m);
  /* version legere pour les voitures petites a l'image : les plus grands triangles seulement */
  if(garder){const aire=T=>{const p=T.p;return Math.hypot(...vec([p[3]-p[0],p[4]-p[1],p[5]-p[2]],[p[6]-p[0],p[7]-p[1],p[8]-p[2]]));};c.t=c.t.map(T=>[aire(T),T]).sort((a,b)=>b[0]-a[0]).slice(0,garder).map(x=>x[1]);}return c;}
/* l'eclairage : une lumiere douce venue de derriere et du dessus ; teinte : null = la vraie couleur, sinon [couleur, part] ; feux : 0..1 = les stops */
const eclairer=(lum,o={})=>(n,v,c,e)=>{const k=cl(sca(n,lum),0,1),r=Math.pow(1-cl(sca(n,v),0,1),4),feu=e&&c[0]>c[1]*3&&c[0]>.02,q=o.teinte?mc(c,o.teinte[0].map(x=>x*(.35+.65*Math.min(1,(c[0]+c[1]+c[2])*1.2))),o.teinte[1]):c,f=o.feux||0,g=o.gain===undefined?1:o.gain;
  return [0,1,2].map(i=>(e?(feu?[mel(.40,2.6,f),mel(.015,.10,f),mel(.02,.07,f)][i]:c[i]*.45):(q[i]*.9+.018)*(.16+.95*k)+[.05,.05,.08][i]*r)*g);};
/* une petite image de la voiture (avec sa transparence), vue par une camera lointaine ; posee ensuite ou l'on veut, sans recalcul */
function vignette(caisse,larPx,vue,o={}){const w=Math.ceil(larPx*1.5),h=Math.ceil(larPx*1.1),D=60,foc=larPx/4.6*D,oe=nor(vue).map(x=>x*D),ax=nor(oe.map(x=>-x)),dr=nor(vec(ax,[0,1,0])),ha=vec(dr,ax),M=[1,0,0,0,0,1,0,0,0,0,1,0,0,-.6,0,1];
  const proj=(x,y,z)=>{const q=sous([x,y,z],oe),c=sca(q,ax);return [w/2+foc*sca(q,dr)/c,h/2-foc*sca(q,ha)/c,c];},A=new Toile(w,h),B=new Toile(w,h);A.d.fill(0);B.d.fill(1);const lum=nor(o.lum||[-.35,1,-.25]);
  for(const T of [A,B])caisse.dessiner(T,M,proj,oe,eclairer(lum,o));const a=new Float32Array(w*h);for(let i=0;i<w*h;i++)a[i]=cl(1-(B.d[i*3]-A.d[i*3]),0,1);return {w,h,c:A.d.slice(),a};}
function poser(T,S,x,y,i=1,teinte=null){x-=S.w/2;y-=S.h/2;const x0=Math.floor(x),y0=Math.floor(y),fx=x-x0,fy=y-y0,d=T.d,{w,h}=T,q=[(1-fx)*(1-fy),fx*(1-fy),(1-fx)*fy,fx*fy];
  for(let Y=0;Y<=S.h;Y++){const yy=y0+Y;if(yy<0||yy>=h)continue;for(let X=0;X<=S.w;X++){const xx=x0+X;if(xx<0||xx>=w)continue;let a=0,r=0,g=0,b=0;for(let k=0;k<4;k++){const u=X-(k&1),v=Y-(k>>1);if(u<0||v<0||u>=S.w||v>=S.h)continue;const j=v*S.w+u,p=q[k];a+=S.a[j]*p;r+=S.c[j*3]*p;g+=S.c[j*3+1]*p;b+=S.c[j*3+2]*p;}
    if(a<.002)continue;if(teinte){const l=(r+g+b)/3,m=teinte[1];r=mel(r,l*teinte[0][0]*3,m);g=mel(g,l*teinte[0][1]*3,m);b=mel(b,l*teinte[0][2]*3,m);}const o=(yy*w+xx)*3,A=1-a*i;d[o]=d[o]*A+r*i;d[o+1]=d[o+1]*A+g*i;d[o+2]=d[o+2]*A+b*i;}}}

/* ----- la route du jeu en 3D ----- */
class Monde{
  constructor(R){this.R=R;this.seg=R.L/(R.NP-1);}
  pt(s,lat,h){const R=this.R,x=cl(s/this.seg,0,R.NP-1.001),i=x|0,t=x-i,o=[0,0,0];for(let k=0;k<3;k++)o[k]=mel(R.pts[i][k],R.pts[i+1][k],t)+mel(R.B[i][k],R.B[i+1][k],t)*lat+mel(R.N[i][k],R.N[i+1][k],t)*h;return o;}
  haut(s){const o=[0,0,0],R=this.R;for(let d=-8;d<=24;d+=2){const x=cl((s+d)/this.seg,0,R.NP-1.001),i=x|0;for(let k=0;k<3;k++)o[k]+=mel(R.N[i][k],R.N[i+1][k],x-i);}return nor(o);}
  camera(oe,vise,haut,foc=1080,CX=960,CY=722){const ax=nor(sous(vise,oe)),dr=nor(vec(ax,haut)),ha=vec(dr,ax);this.foc=foc;this.oe=oe;
    this.prc=v=>{const q=sous(v,oe),c=Math.max(.3,sca(q,ax));return [CX+foc*sca(q,dr)/c,CY-foc*sca(q,ha)/c,c];};this.proj=(x,y,z)=>{const p=this.prc([x,y,z]);return sca(sous([x,y,z],oe),ax)<=.35?null:p;};this.pj=v=>this.proj(v[0],v[1],v[2]);}
  /* la dalle autour de la distance s, de `der` metres derriere a `dev` metres devant ; o.bord(a,cote) -> 0..1 : or sur le bord ; o.i : force generale */
  route(T,s,o={}){const der=o.der||11,dev=o.dev||420,rh=this.R.rh,foc=this.foc,I=o.i===undefined?1:o.i,port=o.port||190,pas=[];for(let a=-der;a<0;a+=Math.max(.5,der/40))pas.push(a);for(let a=0;a<40;a+=1.5)pas.push(a);for(let a=40;a<140;a+=4)pas.push(a);for(let a=140;a<=dev;a+=8)pas.push(a);
    const L=pas.map(a=>({a,g:this.prc(this.pt(s+a,-rh,0)),d:this.prc(this.pt(s+a,rh,0))})),br=a=>Math.exp(-Math.max(0,a)/port),f1=dev,f0=dev*.72;
    for(let i=L.length-2;i>=0;i--){const p=L[i],q=L[i+1];if(p.g[2]<=.4&&p.d[2]<=.4)continue;const k=br(p.a),al=.95*lisse(f1,f0,p.a)*I,c=[.0088,.0076,.0165].map(x=>x*(.35+.65*k)*al);T.quad([p.g[0],p.g[1],p.d[0],p.d[1],q.d[0],q.d[1],q.g[0],q.g[1]],c,al);}
    for(let i=L.length-2;i>=0;i--){const p=L[i],q=L[i+1],k=br(p.a);for(const z of ['g','d']){if(p[z][2]<=.4||q[z][2]<=.4)continue;const or=o.bord?o.bord(p.a,z):0,e=cl(.12*foc/p[z][2],.8,3.2);T.seg(p[z][0],p[z][1],q[z][0],q[z][1],e,mc(GRIS,OR,or),(.55+.35*or)*(.25+.75*k)*lisse(f1,f0+15,p.a)*I);}}
    for(let k=Math.floor((s-der+2)/12);k*12<s+dev*.62;k++)for(const l of [-14,0,14]){const p=this.pj(this.pt(k*12,l,.01)),q=this.pj(this.pt(k*12+4,l,.01));if(p&&q)T.seg(p[0],p[1],q[0],q[1],cl(.07*foc/p[2],.5,4),GRIS,.40*br((k*12-s)*1.3)*I);}}
  /* la voiture posee par sa matrice : ombre, flammes de nitro (0..1), caisse */
  auto(T,caisse,M,o={}){const loc=(x,y,z)=>[M[0]*x+M[4]*y+M[8]*z+M[12],M[1]*x+M[5]*y+M[9]*z+M[13],M[2]*x+M[6]*y+M[10]*z+M[14]],foc=this.foc,i=o.i===undefined?1:o.i,nit=(o.nitro||0)*i;
    if(!this.pj(loc(0,0,0)))return;
    if(o.ombre!==0){const q=[[-1.15,-2.2],[1.15,-2.2],[1.15,2.3],[-1.15,2.3]].map(p=>this.prc(loc(p[0],.02,p[1])));for(let n=3;n>0;n--){const c=[0,1].map(k=>q.reduce((a,p)=>a+p[k],0)/4);T.quad(q.flatMap(p=>[c[0]+(p[0]-c[0])*(1+n*.05),c[1]+(p[1]-c[1])*(1+n*.05)]),[0,0,0],.28*i);}}
    if(nit>.01)for(const x of [-.55,.55]){const n=16;for(let j=n-1;j>=0;j--){const u=j/n,p=this.pj(loc(x,.32,-2.2-1.5*nit*u));if(p)T.lueur(p[0],p[1],foc/p[2]*mel(.10,.045,u),mc(hex('#ffe7ae'),hex('#ff8d2e'),Math.min(1,u*1.6)),.24*nit*(1-u),1);}}
    const f=o.feux||0;if(f>.02)for(const x of [-.72,.72]){const p=this.pj(loc(x,.72,-2.25));if(p)T.lueur(p[0],p[1],foc/p[2]*.16,ROUGE,.30*f*i,1);}
    caisse.dessiner(T,M,this.proj,this.oe,eclairer(o.lum,o));}
}
/* lisser une suite de valeurs (cloche d'ecart s) et la lire a une image quelconque */
const adoucir=(v,s)=>{const n=Math.ceil(s*3);return v.map((_,i)=>{let a=0,z=0;for(let j=-n;j<=n;j++){const k=cloche(j,s);a+=k*v[cl(i+j,0,v.length-1)];z+=k;}return a/z;});};
const lire=(L,x)=>{x=cl(x,0,L.length-1.001);const i=x|0;return mel(L[i],L[i+1],x-i);};
const pose=(P,x)=>{x=cl(x,0,P.length-1.001);const i=x|0;return P[i].car.map((v,k)=>mel(v,P[i+1].car[k],x-i));};

function lancer(fichier,DUREE,scene){
  if(!isMainThread){if(workerData&&workerData.film){const dess=scene(workerData.dir),T=new Toile(W,H);parentPort.on('message',i=>{const c=new Uint8Array(dess(T,i/IPS));parentPort.postMessage({i,b:c},[c.buffer]);});}return;}
  if(require.main.filename!==fichier)return;
  const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;},dir=path.resolve(opt('donnees','.'));
  if(opt('image',null)!==null){const dess=scene(dir),T=new Toile(W,H);for(const i of opt('image').split(',').map(Number)){const t0=Date.now(),b=dess(T,i/IPS),f=opt('png','im%d.png').replace('%d',i);spawnSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-i','pipe:0','-frames:v','1',...(opt('reduire',null)?['-vf','scale='+opt('reduire')+':-1']:[]),f],{input:b,maxBuffer:1e9});console.log('image',i,Date.now()-t0+' ms');}return;}
  const n=+opt('coeurs',2),a=Math.round(DUREE*IPS),sortie=path.resolve(opt('sortie',path.basename(fichier,'.js')+'.mp4')),tmp=sortie.replace(/\.mp4$/,'.encours.mp4');
  const ff=spawn('ffmpeg',['-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',W+'x'+H,'-r',''+IPS,'-i','pipe:0','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-preset','medium','-threads','2','-crf','15','-profile:v','high','-level','4.2','-x264-params','aq-mode=3:keyint=30:min-keyint=15','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-video_track_timescale','60000','-movflags','+faststart',tmp],{stdio:['pipe','inherit','inherit']});
  let pro=0,ecr=0,t0=Date.now(),ch=Promise.resolve();const att={},libres=[],envoi=w=>{if(pro<a&&pro<ecr+n*4)w.postMessage(pro++);else libres.push(w);};
  const vider=async()=>{while(att[ecr]){const b=att[ecr];delete att[ecr];ecr++;if(!ff.stdin.write(b))await new Promise(r=>ff.stdin.once('drain',r));if(ecr%300===0)console.log('image '+ecr+' · '+((Date.now()-t0)/1000).toFixed(0)+' s');}if(ecr>=a&&!ff.stdin.writableEnded)ff.stdin.end();while(libres.length&&pro<a&&pro<ecr+n*4)libres.pop().postMessage(pro++);};
  for(let k=0;k<n;k++){const w=new Worker(fichier,{workerData:{dir,film:1}});w.on('message',m=>{att[m.i]=Buffer.from(m.b.buffer);ch=ch.then(vider);envoi(w);});w.on('error',e=>{console.error('ECHEC',e);process.exit(1);});envoi(w);}
  ff.on('close',c=>{if(!c)fs.renameSync(tmp,sortie);console.log(c?'ECHEC ffmpeg '+c:'film pret : '+path.basename(sortie)+' · '+((Date.now()-t0)/1000).toFixed(0)+' s');process.exit(c||0);});
}
module.exports={W,H,IPS,cl,lisse,mel,cloche,mc,hex,FOND,GRIS,OR,TXT,ROUGE,nor,sous,plus,vec,sca,fond,finir,finirNet,larg,texte,rond,voiture,vignette,poser,Monde,adoucir,lire,pose,lancer,Toile,Caisse};
