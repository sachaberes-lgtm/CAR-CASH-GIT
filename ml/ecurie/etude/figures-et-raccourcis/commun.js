/* ===== OUTILS COMMUNS DE L'ETUDE « FIGURES ET RACCOURCIS » (30/11/2026, agent de la session principale) =====
   Lecture seule : les parties des joueurs (ml/bot/etalon, clavier, plus de 60 s) et celles des bots (dossiers de <graine>.json.gz).
   Pour chaque partie, la liste de ses vols (ml/bot/voltige.js, volsDe), enrichie : palier au decollage, figures payees du vol,
   route « calme » (hors section speciale de la map et moins de 10 degres de virage sur 400 m), et le temps passe sur chaque map. */
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const {volsDe}=require(path.resolve('ml/bot/voltige.js'));
const {partiesJoueurs,palierDe,finVraie}=require(path.resolve('ml/bot/mesures.js'));
const CARTES=['nuages','ville','grotte','jade','canyon','espace'];
const INTERDITES={grotte:1,canyon:1,jade:1};
const DOSSIERS={temoin:'ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin',machine:'ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/machine',
  'copie-15':'ml/ecurie/etude/contre-coups/parties/copie-15'};
function joueurs(){
  const D='ml/bot/etalon',lus=fs.readdirSync(D).filter(x=>x.endsWith('.json')).map(x=>({nom:x,j:JSON.parse(fs.readFileSync(path.join(D,x),'utf8'))}));
  return partiesJoueurs(lus).parties.filter(c=>{const k=(c.cols||[]).indexOf('doigt');return !(k>=0&&c.ech.some(e=>e[k]));}).filter(c=>c.fin&&c.fin.t>=60);}
function bots(dossier){
  return fs.readdirSync(dossier).filter(x=>x.endsWith('.json.gz')).sort().map(x=>{const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dossier,x))).toString('utf8'));
    const p=j.partie;p.graine=+x.split('.')[0];p.resultat=j.resultat;return p;});}
/* le temps (s) passe sur chaque map, lu sur la colonne r des echantillons */
function tempsParCarte(c){
  const ir=c.cols.indexOf('r'),it=c.cols.indexOf('t'),T={};let tp=null;
  for(const e of c.ech){const t=e[it];if(tp!=null){const R=c.routes[e[ir]],k=R?R.carte:'?';T[k]=(T[k]||0)+Math.max(0,Math.min(1,t-tp));}tp=t;}
  return T;}
/* les vols, enrichis */
function vols(c){
  const V=volsDe(c),P=[],FP=[];
  for(const e of c.ev||[]){if(e[1]==='piece')P.push([e[0],e[2]|0]);else if(e[1]==='figure_payee')FP.push([e[0],e[2]||1]);}
  for(const v of V){
    let n=0;for(const p of P){if(p[0]>v.t)break;n+=p[1];}v.palier=palierDe(n);
    const t1=v.t+(v.duree||0);v.payees=FP.filter(f=>f[0]>=v.t&&f[0]<=t1+.6).reduce((a,f)=>a+f[1],0);
    const R=(c.routes||[])[v.r];
    v.section=!!(R&&Array.isArray(R.mods)&&R.mods.some(m=>v.s0>=m[0]-100&&v.s0<=m[1]));
    v.calme=!v.section&&v.virage!=null&&Math.abs(v.virage)<10;
    v.racc=!v.mort&&v.gain>=60;}
  return V;}
const tranche=p=>p<=8?'1-8':p<=16?'9-16':p<=24?'17-24':'25-30';
const q=(A,p)=>{A=A.filter(x=>x!=null&&x===x).slice().sort((a,b)=>a-b);return A.length?A[Math.round(p*(A.length-1))]:null;};
const r=(x,k)=>x==null||x!==x?null:+(+x).toFixed(k==null?2:k);
/* intervalle de Wilson a 95 % d'une proportion k/n, en % */
function wilson(k,n){if(!n)return [null,null];const z=1.96,p=k/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return [r(100*(c-h),0),r(100*(c+h),0)];}
module.exports={CARTES,INTERDITES,DOSSIERS,joueurs,bots,tempsParCarte,vols,tranche,q,r,wilson,finVraie};
