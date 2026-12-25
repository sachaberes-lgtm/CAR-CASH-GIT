/* ===== LE CHAMPION D'OCTOBRE AU VOLANT, NEURONE PAR NEURONE (25/12/2026, animations ML de la video portfolio) =====
   Le reseau de ml/reel (15 entrees -> 16 neurones -> 4 touches), entraine le 20/10/2026 sur le vrai jeu, conduit SEUL une course du jeu d'aujourd'hui
   (celui de cette branche). Memes touches, memes seuils et meme cadence (10 decisions par seconde) que ml/reel/worker.js, ou il a ete selectionne.
   A chaque decision on garde ses entrees, ses 16 neurones, ses 4 sorties et les touches tenues ; la course est gardee en REJEU (format du labo), que le
   studio refilme dans le vrai jeu en verifiant qu'elle est identique a chaque decision.
   usage (racine du depot) : node …/octobre.js <graine> --labo <dossier> [--tmax 40] [--regime max|allege] [--coupe sorties|entrees] [--carte nuages --meteo nuit] [--sans-rejeu]
   --scene 9,16 : garde aussi, image par image entre 9 et 16 s, la pose de la caisse, la camera du jeu, la route (points, normales) et les aretes de la caisse
   --cerveau gen011.json#5 --nom <id> : un autre cerveau de la meme forme (voiture 5 de la generation 11 d'evolution-24.js), a la place du champion
   --coupe sorties : les 64 liaisons neurones -> touches mises a zero (le controle : le reseau agit-il vraiment ?). */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const RACINE=path.resolve(__dirname,'..','..','..','..','..','..'),graine=+A[0],tmax=+opt('tmax',40),REGIME=opt('regime','max'),COUPE=opt('coupe',null),CARTE=opt('carte',null),METEO=opt('meteo',null);
const SCENE=opt('scene',null)?opt('scene').split(',').map(Number):null;
const LABO=path.resolve(opt('labo','.'));process.env.LABO_DIR=LABO;
for(const d of ['journal','cerveaux','rejeux','trajectoires','tampon','videos','neurones'])fs.mkdirSync(path.join(LABO,d),{recursive:true});
const L=require(path.join(RACINE,'ml/labo/labo')),C=require(path.join(RACINE,'ml/reel/cerveau')),Y=require(path.join(RACINE,'ml/bot/yeux'));
const {ouvrir}=require(path.join(RACINE,'ml/bot/piloter')),{TOUCHE}=require(path.join(RACINE,'ml/bot/doigts')),{mesures}=require(path.join(RACINE,'ml/bot/mesures'));
const CERV=opt('cerveau',null),NOM=opt('nom',null);if(CERV&&!NOM){console.error('--cerveau demande --nom');process.exit(1);}
const FCH=CERV?CERV.replace(/#\d+$/,''):path.join(RACINE,'ml/reel/results/champion-reel-g1.json'),ch=JSON.parse(fs.readFileSync(FCH,'utf8')),NC=CERV?+CERV.split('#')[1]:-1,w=Float64Array.from(CERV?ch.pop[NC]:ch.w);
const b2=C.NIN*C.NH+C.NH;
if(COUPE==='sorties')for(let i=b2;i<b2+C.NH*C.NOUT;i++)w[i]=0;
const r3=v=>Math.round(v*1e4)/1e4;
/* les aretes vives de la caisse (angle de plus de 28 degres entre deux faces, ou bord libre), dans le repere de la caisse : le dessin au trait du VRAI modele */
const ARETES=`(function(){const out=[],inv=new THREE.Matrix4().copy(carGroup.matrixWorld).invert(),v=new THREE.Vector3(),M=new THREE.Matrix4();
  const vu=function(o){for(let q=o;q&&q!==carGroup;q=q.parent)if(!q.visible)return false;return true;};
  carGroup.traverse(function(o){if(!o.isMesh||!vu(o)||!o.geometry||!o.geometry.attributes.position)return;const m=Array.isArray(o.material)?o.material[0]:o.material;
    const g=o.geometry,P=g.attributes.position,I=g.index,n=I?I.count:P.count,cle={},A=[],B9=[];M.multiplyMatrices(inv,o.matrixWorld);
    if(P.count<3||n>60000)return;const pt=function(i){v.set(P.getX(i),P.getY(i),P.getZ(i)).applyMatrix4(M);return [v.x,v.y,v.z];},k=function(p){return p.map(function(x){return Math.round(x*400);}).join(',');};
    for(let t=0;t+2<n;t+=3){const q=[0,1,2].map(function(d){return pt(I?I.getX(t+d):t+d);}),K=q.map(k);if(K[0]===K[1]||K[1]===K[2]||K[0]===K[2])continue;
      const a=q[1].map(function(x,i){return x-q[0][i];}),b=q[2].map(function(x,i){return x-q[0][i];}),c=[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],l=Math.hypot(c[0],c[1],c[2])||1,N=c.map(function(x){return x/l;});
      for(let d=0;d<3;d++){const e=(d+1)%3,kk=K[d]<K[e]?K[d]+'|'+K[e]:K[e]+'|'+K[d];if(!cle[kk])cle[kk]={a:q[d],b:q[e],n:[N]};else cle[kk].n.push(N);}}
    const L=[];for(const x in cle){const e=cle[x];if(e.n.length===2){const u=e.n[0],w=e.n[1];if(u[0]*w[0]+u[1]*w[1]+u[2]*w[2]>.88)continue;}L.push(e.a.concat(e.b).map(function(z){return Math.round(z*1000)/1000;}));}
    out.push({nom:o.name||'',type:m&&m.type,tr:!!(m&&m.transparent),op:m?m.opacity:1,add:!!(m&&m.blending===THREE.AdditiveBlending),couleur:m&&m.color?m.color.getHex():null,emi:m&&m.emissive?m.emissive.getHex():null,tris:n/3,L:L});});
  return JSON.stringify(out);})()`;
const R=L.ensilence(()=>{
  const J=ouvrir({regime:REGIME}),JR=J.g.sandbox.__JR,h=crypto.createHash('sha1'),N=Math.round(tmax*60);
  J.lancer(graine,CARTE?{carte:CARTE,meteo:METEO||undefined}:{});J.ev('__JR.debut()');
  const scene={fps:60,poses:[],routes:[],aretes:null};let derTrk=null;
  const prendre=f=>{const t=f/60;if(!SCENE||t<SCENE[0]||t>SCENE[1])return;
    const T9=J.g.sandbox.__TRK();if(T9.pts!==derTrk){derTrk=T9.pts;const c=J.etat(),v3=a=>Array.from({length:T9.NP},(_,i)=>[r3(a[i].x),r3(a[i].y),r3(a[i].z)]);scene.routes.push({f,NP:T9.NP,L:T9.L,rh:c.rh,pts:v3(T9.pts),B:v3(T9.B),N:v3(T9.Nn)});}
    const m=JSON.parse(J.ev('(carGroup.updateMatrixWorld(true),camera.updateMatrixWorld(true),JSON.stringify([Array.from(carGroup.matrixWorld.elements),Array.from(camera.matrixWorld.elements),camera.fov]))'));
    const e=J.etat();scene.poses.push({f,car:m[0].map(x=>+x.toFixed(5)),cam:m[1].map(x=>+x.toFixed(5)),fov:m[2],s:r3(e.s),lat:r3(e.lat),kmh:e.vA*3.6});
    if(!scene.aretes)scene.aretes=JSON.parse(J.ev(ARETES));};
  const inp=new Float64Array(C.NIN),out=new Float64Array(C.NOUT),H=new Float64Array(C.NH),tenu={G:0,D:0,H:0,B:0,N:0},touches=[],serie=[];
  let fr=0,decisions=0,prevS=0,dist=0,trk=J.g.sandbox.__TRK();
  while(fr<N){
    if(fr%6===0){
      const v=Y.voir(J,{radar:false});
      h.update(v.mode+'|'+(v.s||0)+'|'+(v.lat||0)+'|'+(v.vitesse||0)+'|'+v.nitro+'|'+v.argent+';');
      if(v.fini)break;
      const e=J.etat();if(e.s<prevS-500)trk=J.g.sandbox.__TRK();else dist+=Math.max(0,e.s-prevS);prevS=e.s;
      C.entrees(e,trk,inp);
      for(let j=0;j<C.NH;j++){let a=w[C.NIN*C.NH+j];for(let i=0;i<C.NIN;i++)a+=w[j*C.NIN+i]*inp[i];H[j]=Math.tanh(a);}
      C.forward(w,inp,out);
      const k={H:out[1]>0?1:0,B:out[3]>0?1:0,G:out[0]>.33?1:0,D:out[0]<-.33?1:0,N:out[2]>0?1:0};
      for(const q of ['H','B','G','D','N'])if(tenu[q]!==k[q]){tenu[q]=k[q];touches.push([fr,q,k[q]]);J.touche(TOUCHE[q],!!k[q]);}
      serie.push({f:fr,mode:v.mode,s:r3(e.s),kmh:Math.round((v.vitesse||0)*3.6),x:Array.from(inp,r3),h:Array.from(H,r3),o:Array.from(out,r3),k:Object.assign({},k)});
      decisions++;
    }
    prendre(fr);J.image();JR.image();fr++;
  }
  J.lacher();
  const partie=JSON.parse(J.ev('__JR.fin()'));
  if(partie.fin&&!(partie.ev||[]).some(e=>e[1]==='mort'))partie.fin.cause='temps';
  partie.bot={nom:'octobre',graine:graine,carte:CARTE,meteo:METEO,jeu:J.version,jeu_sha:J.sha||null,regime:J.regime||'max',tmax:tmax,main:null,simulateur:J.simulateur||null};
  delete partie.ecran;
  const bilan=Object.assign({graine:graine,images:fr,decisions:decisions,empreinte:h.digest('hex').slice(0,12)},mesures(partie));
  return {partie,touches,bilan,serie,dist,scene};
});
const id=NOM||'octobre'+(COUPE?'coupe':'')+(CARTE||''),code='cerveaux/'+id+'-pilote.js';
if(A.indexOf('--sans-rejeu')<0){
  fs.writeFileSync(path.join(LABO,code),'/* le champion d octobre : voir ml/reel/cerveau.js et ml/reel/results/champion-reel-g1.json */\nmodule.exports={nom:"octobre",decide(){return {};}};\n');
  L.garder({id:id,nom:NOM||'octobre',sha:crypto.createHash('sha1').update(CERV?JSON.stringify(ch.pop[NC]):fs.readFileSync(FCH)).digest('hex').slice(0,12),code:code,etape:'0',generation:CERV?ch.gen:43,
    jeu:Object.assign({},L.versionJeu(),{regime:REGIME}),tmax:tmax},{graine:graine,bilan:R.bilan,partie:R.partie,touches:R.touches},['animations ML : '+(CERV?'generation '+ch.gen+' de la selection de 24 voitures, voiture '+NC:'le champion ml/reel du 20/10/2026')+', regime '+REGIME+(COUPE?', '+COUPE+' coupees':'')]);
}
fs.writeFileSync(path.join(LABO,'neurones',id+'-g'+graine+'.json'),JSON.stringify({graine,regime:REGIME,coupe:COUPE,noms:{entrees:15,caches:16,sorties:['volant','gaz','nitro','frein']},w:Array.from(w,r3),serie:R.serie}));
if(SCENE)fs.writeFileSync(path.join(LABO,'neurones',id+'-g'+graine+'-scene.json'),JSON.stringify(R.scene));
const nb=q=>R.serie.filter(q).length/Math.max(1,R.serie.length);
console.log(JSON.stringify({graine,carte:CARTE,meteo:METEO,coupe:COUPE,t:+(R.bilan.images/60).toFixed(1),cause:R.bilan.cause,cartes:R.bilan.cartes,dist:Math.round(R.dist),kmhMax:Math.max(...R.serie.map(x=>x.kmh)),
  gauche:+nb(x=>x.k.G).toFixed(2),droite:+nb(x=>x.k.D).toFixed(2),gaz:+nb(x=>x.k.H).toFixed(2),frein:+nb(x=>x.k.B).toFixed(2),nitro:+nb(x=>x.k.N).toFixed(2),enVol:+nb(x=>x.mode==='vol').toFixed(2),changements:R.touches.length}));
process.exit(0);
