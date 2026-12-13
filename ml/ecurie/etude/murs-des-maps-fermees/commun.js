/* ===== OUTILS COMMUNS DE L'AUTOPSIE DES MURS (29/11/2026, etude « murs des maps fermees ») =====
   Lecture seule. Charge les parties gardees (format cashcar-jeurec-1), recalcule le palier a chaque instant (meme regle que
   ../echelle-de-bots/main-decomposee/morts-par-map.js : les pieces, la seconde chance rend le compte d'apres), donne la vitesse du palier
   et le rayon de virage tenable (formules lues dans code/gameplay/camera.js), et la courbure du trace enregistre (routes[r].P, un point tous
   les « pas » metres : x, y, z, cap, pente, devers, envers). */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const M=require(path.join(RACINE,'ml','bot','mesures'));
const PARTIES=path.join(RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','parties');
/* les poussees des 30 moteurs (code/gameplay/pickups-fruits.js:557), SPD (gravite-orbite.js:21), CARS[0].maxKmh (cars.js : 190) */
const PUSH=[1.00,1.06,1.12,1.19,1.26,1.34,1.42,1.50,1.59,1.68,1.78,1.88,1.99,2.10,2.21,2.33,2.45,2.58,2.71,2.85,2.99,3.13,3.28,3.44,3.60,3.76,3.90,4.02,4.12,4.20];
const SPD=0.48,MAXKMH=190;
const engLate=t=>1+Math.min(.5,Math.max(0,t-8)*.035);
/* vitesse de croisiere (m/s) du palier n (1..30) : la formule de vPalier() mais SANS le +2 (vPalier dessine la route pour palier+2) */
const vCroisiere=n=>2.75*MAXKMH/3.6*engLate(n-1)*PUSH[n-1]*SPD;
/* vitesse pour laquelle la route est dessinee quand elle est batie au palier n : vPalier = palier + 2, borne a 30 */
const vDessin=n=>{const u=Math.min(29,n+1);return 2.75*MAXKMH/3.6*engLate(u)*PUSH[u]*SPD;};
/* rayon le plus serre tenu volant a fond a v m/s (camera.js:254 et 297 ; yeux.js:984) */
const rayonMin=v=>40+.3*Math.max(8,v);
function lire(f){return JSON.parse(zlib.gunzipSync(fs.readFileSync(f)).toString('utf8'));}
function partiesDe(pilote){const D=path.join(PARTIES,pilote);
  return fs.readdirSync(D).filter(f=>/\.json\.gz$/.test(f)).sort().map(f=>({graine:+f.split('.')[0],...lire(path.join(D,f))}));}
/* palier a l'instant t (fonction rendue), pour une partie */
function palierAuTemps(c){const ev=c.ev.slice().sort((a,b)=>a[0]-b[0]),iC=ev.findIndex(e=>e[1]==='seconde_chance');
  let d2=null;if(iC>=0)d2=c.fin.pieces-ev.slice(iC).filter(e=>e[1]==='piece').reduce((a,e)=>a+e[2],0);
  const pts=[];let p=0;for(const e of ev){if(e[1]==='piece')p+=e[2];else if(e[1]==='seconde_chance')p=d2;else continue;pts.push([e[0],p]);}
  return t=>{let q=0;for(const [tt,pp] of pts){if(tt>t)break;q=pp;}return M.palierDe(q);};}
/* rayon du trace (m) autour de l'abscisse s, mesure en 3D (angle entre les tangentes a s-demi et s+demi), et le sens horizontal */
function rayonTrace(route,s,demi){if(!route||!route.P||route.P.length<3)return null;const P=route.P,pas=route.pas,n=P.length;
  const at=x=>{const k=Math.max(0,Math.min(n-2,Math.floor(x/pas)));return k;};
  const tan=k=>{const a=P[k],b=P[k+1];const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d)||1;return d.map(x=>x/l);};
  const k0=at(s-demi),k1=at(s+demi);if(k1<=k0)return null;const a=tan(k0),b=tan(k1);
  const ang=Math.acos(Math.max(-1,Math.min(1,a[0]*b[0]+a[1]*b[1]+a[2]*b[2])));
  const dist=(k1-k0)*pas;return ang<1e-4?99999:dist/ang;}
/* le plus petit rayon (fenetre glissante de 2 x demi) sur [s0,s1] */
function rayonMinTrace(route,s0,s1,demi){let m=Infinity;for(let s=s0;s<=s1;s+=10){const r=rayonTrace(route,s,demi);if(r!=null&&r<m)m=r;}return isFinite(m)?m:null;}
const CIBLES={grotte:'roche',canyon:'paroi',ville:'tour',crypto:'tour'};
module.exports={RACINE,M,PARTIES,PUSH,vCroisiere,vDessin,rayonMin,lire,partiesDe,palierAuTemps,rayonTrace,rayonMinTrace,CIBLES};
/* les parties de Sacha (et des autres joueurs au clavier) de ml/bot/etalon, comme comparer-sacha.js : rendues sous la forme de partiesDe */
function partiesSacha(){const B=path.join(RACINE,'ml','bot'),{partiesJoueurs}=require(path.join(B,'mesures')),D=path.join(B,'etalon');
  const lus=fs.readdirSync(D).filter(x=>x.endsWith('.json')).map(x=>({nom:x,j:JSON.parse(fs.readFileSync(path.join(D,x),'utf8'))}));
  return partiesJoueurs(lus).parties.filter(c=>{const k=(c.cols||[]).indexOf('doigt');return !(k>=0&&c.ech.some(e=>e[k]));}).map((c,i)=>({graine:i,partie:c}));}
module.exports.partiesSacha=partiesSacha;
const pd0=module.exports.partiesDe;module.exports.partiesDe=p=>p==='sacha'?partiesSacha():pd0(p);
