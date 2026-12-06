/* ===== CHAPITRE 2 : LIRE UNE COURSE POUR LE DECOUPAGE (6/12/2026, session ch2 de la video portfolio) =====
   Lit la trajectoire d'une course (format cashcar-jeurec-1, gardee par course.js) et en tire ce que le chapitre 2 montre :
     · les ROUTES : la map (nom affiche par le jeu), la meteo, l'heure d'entree et de sortie ;
     · les PALIERS : pour chaque palier p, l'heure ou la piece qui le fait passer est prise (les seuils de ml/bot/mesures.js, SEUILS ; le compte
       des pieces = la somme des evenements 'piece', comme le jeu ; une seconde chance qui fait perdre des pieces est signalee) ;
     · les VOLS : decollage, pose, duree, hauteur, figures lancees, figures payees a la pose, metres gagnes (la regle du raccourci de
       ml/bot/mesures.js, recopiee : pose sur la meme route = piste sautee moins distance volee ; vol qui passe le portail = L - 80 - s moins
       distance volee jusqu'au portail ; >= 60 m = raccourci), le palier et la map a cet instant ;
     · les MOMENTS de chaque route : la rafale de pieces la plus dense en 2,5 s et les decollages (section A).
   Les heures sont celles de l'ENREGISTREMENT (0 = depart ; elles s'arretent pendant l'ecran de la seconde chance).
   usage : node .../outils/lire.js <trajectoire.json.gz> [--json sortie.json] */
'use strict';
const fs=require('fs'),zlib=require('zlib'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..','..','..');
const {SEUILS,palierDe,RACC}=require(path.join(RACINE,'ml','bot','mesures'));
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
let b=fs.readFileSync(A[0]);if(/\.gz$/.test(A[0]))b=zlib.gunzipSync(b);
const o=JSON.parse(b.toString('utf8')),c=o.format==='cashcar-jeurec-1'?o:o.partie;
const col={};c.cols.forEach((n,i)=>col[n]=i);const E=c.ech,ev=c.ev,g=(e,n)=>e[col[n]];
const routes=(c.routes||[]).map((r,i)=>({i:i,carte:r.carte,meteo:r.meteo,nom:r.nm,L:r.L,de:null,a:null}));
if(routes[0])routes[0].de=0;
for(const e of ev)if(e[1]==='route'){const r=routes[e[2]];if(r)r.de=e[0];const p=routes[e[2]-1];if(p&&p.a==null)p.a=e[0];}
const tFin=(c.fin||{}).t||(E.length?g(E[E.length-1],'t'):0);for(const r of routes)if(r.de!=null&&r.a==null)r.a=tFin;
const routeA=t=>{let k=0;for(const r of routes)if(r.de!=null&&r.de<=t)k=r.i;return k;};
/* les paliers, au compte des pieces */
let n=0,pal=1;const paliers=[{p:1,t:0,route:0}],pertes=[];
for(const e of ev){
  if(e[1]==='piece'){n+=e[2]|0;const q=palierDe(n);if(q>pal){for(let p=pal+1;p<=q;p++)paliers.push({p:p,t:e[0],route:routeA(e[0]),pieces:n,seuil:SEUILS[p-1]});pal=q;}}
  if(/chance/.test(e[1]))pertes.push(e);}
const palierA=t=>{let p=1;for(const x of paliers)if(x.t<=t)p=x.p;return p;};
/* les vols */
const vols=[];let d=null,figs=[];
for(const e of ev){
  if(e[1]==='decol'){d={e:e,portail:null};figs=[];}
  else if(e[1]==='fig'&&d)figs.push(e[2]);
  else if(e[1]==='route'&&d&&d.portail==null)d.portail=e[0];
  else if(e[1]==='pose'&&d){vols.push({t:d.e[0],origine:d.e[2],s0:d.e[3],tPose:e[0],s1:e[2],duree:e[5],hMax:e[6],figsPose:e[7],figs:figs.slice(),portail:d.portail});d=null;}
  else if(e[1]==='mort'&&d){vols.push({t:d.e[0],origine:d.e[2],s0:d.e[3],duree:+(e[0]-d.e[0]).toFixed(2),mort:e[2],figs:figs.slice()});d=null;}
  else if(e[1]==='figure_payee'){const v=vols[vols.length-1];if(v&&Math.abs(e[0]-v.tPose)<5)v.payees=(v.payees||0)+(e[2]|0);}}
const ici=(t,r)=>{let best=null,bd=1e9;for(const e of E){if(r!=null&&g(e,'r')!==r)continue;const q=Math.abs(g(e,'t')-t);if(q<bd){bd=q;best=e;}else if(g(e,'t')>t+.3)break;}return bd<=.3?best:null;};
const vole=(a,b2)=>Math.hypot(g(b2,'x')-g(a,'x'),g(b2,'y')-g(a,'y'),g(b2,'z')-g(a,'z'));
for(const v of vols){
  v.route=routeA(v.t);v.carte=(routes[v.route]||{}).nom;v.meteo=(routes[v.route]||{}).meteo;v.palier=palierA(v.t);
  if(v.mort||v.tPose==null)continue;const a=ici(v.t);if(!a)continue;
  if(v.portail!=null){const r0=g(a,'r'),b2=ici(v.portail,r0),Lr=((c.routes||[])[r0]||{}).L;if(b2&&Lr)v.gain=Math.round((Lr-80-v.s0)-vole(a,b2));}
  else{const b2=ici(v.tPose);if(b2&&g(a,'r')===g(b2,'r'))v.gain=Math.round((v.s1-v.s0)-vole(a,b2));}
  v.raccourci=v.gain!=null&&v.gain>=RACC;}
const res={graine:(c.bot||{}).graine,regime:(c.bot||{}).regime,jeu:(c.bot||{}).jeu,fin:c.fin,routes:routes,paliers:paliers,pertes:pertes,vols:vols};
/* les MOMENTS de chaque route (pour la section A : 2,54 s par map) : la rafale de pieces la plus dense en 2,5 s, et les decollages
   (au moins 0,8 s de vol) avec leur hauteur ; la vitesse a cet instant */
const kmhA=t=>{const e=ici(t);return e?Math.round(g(e,'kmh')):null;};
const moments=routes.map(r=>{const P=ev.filter(e=>e[1]==='piece'&&e[0]>=r.de&&e[0]<r.a);let best=null;
  for(const e of P){const n2=P.filter(q=>q[0]>=e[0]&&q[0]<e[0]+2.5).reduce((x,q)=>x+(q[2]|0),0);if(!best||n2>best.n)best={t:e[0],n:n2};}
  const dec=vols.filter(v=>v.t>=r.de+1&&v.t<r.a-1.5&&(v.duree||0)>=0.8).map(v=>({t:v.t,duree:v.duree,h:v.hMax,kmh:kmhA(v.t),figs:v.figs.length,payees:v.payees||0,raccourci:!!v.raccourci}));
  return {route:r.i,nom:r.nom,meteo:r.meteo,rafale:best,decollages:dec};});
res.moments=moments;
if(opt('json',null))fs.writeFileSync(opt('json'),JSON.stringify(res,null,1));
const f=x=>x==null?'-':(+x).toFixed(1);
console.log('graine '+res.graine+' · '+res.jeu+' · regime '+res.regime+' · fin '+f(tFin)+' s ('+(c.fin||{}).cause+') · palier '+pal);
console.log('ROUTES');for(const r of routes)console.log('  '+r.i+'  '+f(r.de)+' -> '+f(r.a)+' s  '+r.nom+' · '+r.meteo);
console.log('PALIERS');console.log('  '+paliers.map(x=>x.p+'@'+f(x.t)).join('  '));
if(pertes.length)console.log('SECONDE CHANCE : '+JSON.stringify(pertes));
console.log('VOLS (figures ou raccourci, ou > 2 s)');
for(const v of vols)if(v.figs.length||v.raccourci||v.duree>2)
  console.log('  '+f(v.t)+' -> '+f(v.tPose)+' s  '+f(v.duree)+' s  h '+f(v.hMax)+' m  palier '+v.palier+'  '+v.carte+'/'+v.meteo+'  figs ['+v.figs.join(',')+'] payees '+(v.payees||0)+'  gain '+(v.gain==null?'-':v.gain+' m')+(v.raccourci?'  RACCOURCI':'')+(v.mort?'  MORT '+v.mort:'')+(v.portail!=null?'  (portail)':''));
console.log('MOMENTS (rafale de pieces en 2,5 s ; decollages >= 0,8 s : temps/duree/hauteur/km/h)');
for(const m of moments)console.log('  '+m.route+' '+m.nom+'/'+m.meteo+'  rafale '+(m.rafale?m.rafale.n+' pieces @'+f(m.rafale.t):'-')+'  decol '+m.decollages.map(v=>f(v.t)+'/'+f(v.duree)+'s/h'+f(v.h)+'/'+v.kmh+(v.raccourci?'R':'')+(v.payees?'F':'')).join(' '));
