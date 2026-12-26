/* ===== LES SONS DU JEU POUR UN FLOT DE VOITURES (26/12/2026, film « les debuts ») =====
   Chaque voiture a deux rendus de conduite.html : r<k>.wav (pneus et vent seuls) et v<k>.wav (avec la nitro). On les mele selon la distance et la place
   de chaque voiture par rapport a la camera, puis on pose les sons ponctuels du jeu : sorties de route, atterrissages, pieces de la voiture suivie.
   Pas de moteur : le jeu publie n'en a plus. Les explosions hors de l'image restent muettes.
   usage : VIDEO_LABO=<labo> DEPOT_VIDEO=<checkout avec son/> node meler-voitures.cjs <dossier des annexes> <rejeu suivi> <trajectoires> <base de sortie>
   ecrit <base>.wav, <base>-sons.wav et <base>-musique.wav (vide), prets pour son/masteriser.cjs */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib'),SON=path.join(process.env.DEPOT_VIDEO,'ml/ecurie/portfolio/video-portfolio/son');
const {wav,lire}=require(path.join(SON,'wav.cjs')),SONIE=require(path.join(SON,'sonie.cjs'));
const [A,SUIVI,TRAJ,BASE]=process.argv.slice(2),J=f=>JSON.parse(fs.readFileSync(path.join(A,f),'utf8'));
const SR=48000,PAR=800,S=J('propre/sons.json'),CAM=J('camera.json'),DEP=J('departs.json').departs,N=S.voitures[0].images.length,db=x=>Math.pow(10,x/20),borne=(x,a,b)=>Math.max(a,Math.min(b,x)),doux=u=>{u=borne(u,0,1);return u*u*(3-2*u);};
/* les reglages du melange (dB) */
const R={ref:14,pente:.8,penteSuivi:.55,pneus:16,presence:.9,nitro:1,suiviNitro:-1,flot:4,flotApres:-9,flotDe:4.2,flotA:7.5,horsCadre:-5,sortieFlot:9,sortieSuivi:6,pose:-4,piece:-3.5,finDe:11.8,finA:13.2,finDb:-15};
const O=[new Float64Array(N*PAR),new Float64Array(N*PAR)],BAN=path.join(process.env.VIDEO_LABO,'charte-son/sons'),MAN=JSON.parse(fs.readFileSync(path.join(BAN,'sons.json'),'utf8')).sons,BUS={ui:-5,rec:0,fx:1,amb:-4},journal=[];
const sous=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],croix=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nor=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
/* place d'une voiture vue de la camera : distance, gauche-droite (-1..1), devant ou derriere */
function place(q,i){const c=CAM.cam[i],p=CAM.voitures[q].poses[i];if(!p||!Array.isArray(p))return null;const P=c.slice(0,3),f=nor(sous(c.slice(3,6),P)),d=nor(croix(f,c.slice(6,9))),v=sous(p.slice(0,3),P),l=Math.hypot(...v);return{l,x:dot(v,d)/(l||1),z:dot(v,f)/(l||1)};}
function passeBas(x,fc){const o=new Float32Array(x.length),a=1-Math.exp(-2*Math.PI*fc/SR);let y=0,z=0;for(let i=0;i<x.length;i++){y+=a*(x[i]-y);z+=a*(y-z);o[i]=z;}return o;}
/* les pneus et le vent sont surtout graves : + 5,5 dB au-dessus de 350 Hz, pour qu'on les entende aussi sur de petits haut-parleurs */
function clair(x){const b=passeBas(x,350);return x.map((v,i)=>v+R.presence*(v-b[i]));}
const lus={};
function poser(nom,i,niv,pan,st=0,prise=0){const F=MAN[nom],base=F.bases.reduce((m,b)=>Math.abs(st-b)<Math.abs(st-m)?b:m,F.bases[0]),pr=F.prises.filter(p=>p.base===base),p=pr[prise%pr.length],x=lus[p.fichier]||(lus[p.fichier]=lire(path.join(BAN,'banque',p.fichier)).can[0]),v=Math.pow(2,(st-base)/12),g=db((F.dbDuJeu||0)+(BUS[F.bus]||0)+niv),a=(borne(pan,-.8,.8)+1)*Math.PI/4;
  for(let k=0,n=Math.floor((x.length-2)/v);k<n;k++){const j=i*PAR+k;if(j>=N*PAR)break;const q=k*v,e=Math.floor(q),s=(x[e]+(x[e+1]-x[e])*(q-e))*g;O[0][j]+=s*Math.cos(a)*Math.SQRT2;O[1][j]+=s*Math.sin(a)*Math.SQRT2;}
  journal.push((i/60).toFixed(2)+' s '+nom+' '+niv.toFixed(1)+' dB');}
S.voitures.forEach((v,k)=>{
  const q=CAM.voitures.findIndex(c=>c.rejeu===v.rejeu),moi=v.rejeu===SUIVI,I=v.images,av=lire(path.join(A,'voix','v'+k+'.wav')).can[0],ro=clair(lire(path.join(A,'voix','r'+k+'.wav')).can[0]),lav=passeBas(av,1600),lro=passeBas(ro,1600);
  const gr=[],gn=[],lo=[],pa=[];let env=0;
  for(let i=0;i<N;i++){const p=place(q,i),d=p?p.l:999,t=i/60;env=I[i][1]?1:env*Math.exp(-1/60/.45);if(I[i][0]===3)env=0;
    let g=-20*(moi?R.penteSuivi:R.pente)*Math.log10(Math.max(R.ref,d)/R.ref);if(!moi)g+=R.flot+R.flotApres*doux((t-R.flotDe)/(R.flotA-R.flotDe));if(p&&p.z<.55)g+=R.horsCadre*doux((.55-p.z)/.5);
    const vit=doux((i/60-(DEP.find(x=>x.rejeu===v.rejeu).depart_film_s))/.15);
    gr.push(db(g+R.pneus)*(1-.75*env)*vit);gn.push(db(g+(moi?R.suiviNitro:R.nitro))*env*vit);lo.push(borne((d-20)/140,0,1));pa.push(p?borne(p.x*1.4,-.8,.8):0);
    if(i&&I[i-1][0]===1&&I[i][0]===2&&I[i-1][3]>0){const kh=borne(I[i-1][3]/900,0,1);poser('decollage',i,-8+11*Math.max(.067,kh*.7)+g+(moi?R.sortieSuivi:R.sortieFlot),pa[i]);}
    if(i&&I[i-1][0]===2&&I[i][0]===1)poser('pose.choc',i,g+R.pose,pa[i],0,1);}
  const au=(L,s)=>{const x=s/PAR-.5,e=borne(Math.floor(x),0,N-1),f=Math.min(N-1,e+1),u=borne(x-e,0,1);return L[e]+(L[f]-L[e])*u;};
  for(let s=0;s<N*PAR;s++){const w=au(lo,s),y=(ro[s]+(lro[s]-ro[s])*w)*au(gr,s)+(av[s]+(lav[s]-av[s])*w)*au(gn,s),a=(au(pa,s)+1)*Math.PI/4;O[0][s]+=y*Math.cos(a)*Math.SQRT2;O[1][s]+=y*Math.sin(a)*Math.SQRT2;}
  if(moi){const T=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(TRAJ,v.rejeu+'.json.gz')))),D=DEP.find(x=>x.rejeu===v.rejeu).depart_film_s;let combo=0,avant=-99,n=0;
    for(const e of T.ev)if(e[1]==='piece'){const i=Math.round((e[0]+D)*60);if(i<0||i>=N)continue;const serre=i-avant<6?-5:0;combo=i-avant<45?combo+1:0;avant=i;const g=-20*R.penteSuivi*Math.log10(Math.max(R.ref,place(q,i).l)/R.ref);poser('piece',i,g+R.piece+serre,pa[i]*.6,[0,2,4,7,9,12,14,16][Math.min(7,combo)],n++);}}
});
/* la fin : tout s'eloigne, puis presque le silence ; 1 image et demie de fondu aux deux bouts contre les clics */
for(let s=0;s<N*PAR;s++){const t=s/SR,g=db(R.finDb*doux((t-R.finDe)/(R.finA-R.finDe)))*Math.min(1,s/1200,(N*PAR-1-s)/1200);O[0][s]*=g;O[1][s]*=g;}
const F=O.map(x=>Float32Array.from(x)),V=[new Float32Array(N*PAR),new Float32Array(N*PAR)];
fs.writeFileSync(BASE+'.wav',wav(F,SR));fs.writeFileSync(BASE+'-sons.wav',wav(F,SR));fs.writeFileSync(BASE+'-musique.wav',wav(V,SR));
const K=SONIE.ponderer(F);console.log('sonie par demi-seconde : '+Array.from({length:Math.floor(N/30)},(_,j)=>SONIE.tranche(K,j*24000,(j+1)*24000).toFixed(0)).join(' '));console.log(journal.sort((a,b)=>parseFloat(a)-parseFloat(b)).join(' | '));
