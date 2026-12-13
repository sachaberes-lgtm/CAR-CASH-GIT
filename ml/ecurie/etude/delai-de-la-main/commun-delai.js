/* ===== OUTILS DE L'ETUDE « LE DELAI DE LA MAIN » (29/11/2026) =====
   Lecture seule. Rend les parties de chaque pilote sous une meme forme (Sacha : ml/bot/etalon par commun.js des murs, parties au doigt
   ecartees ; les bots : les dossiers de l'essai du handicap et de la main decomposee), la courbure de la route sous la caisse, et un tirage
   des parties (bootstrap) pour donner un intervalle a chaque mesure. */
'use strict';
const fs=require('fs'),path=require('path');
const C=require('../murs-des-maps-fermees/commun');
const ECH=path.join(C.RACINE,'ml','ecurie','etude','echelle-de-bots');
const DOSSIERS={temoin:'handicap-essai/parties/temoin',machine:'handicap-essai/parties/machine','main-lente':'handicap-essai/parties/main-lente',
  'reaction-50':'main-decomposee/parties/reaction-50','reaction-0':'main-decomposee/parties/reaction-0','sans-coups':'main-decomposee/parties/sans-coups',
  'sans-suivi':'main-decomposee/parties/sans-suivi'};
/* l'echelle, du plus faible au plus fort (palier moyen de l'essai du handicap et de la main decomposee) */
const ECHELLE=[['main-lente',4.9],['temoin',6.9],['reaction-50',9.7],['reaction-0',10.2],['sans-coups',10.8],['machine',22.3]];
function parties(p){if(p==='sacha')return C.partiesSacha().map(q=>q.partie);
  const D=path.join(ECH,DOSSIERS[p]);return fs.readdirSync(D).filter(f=>/\.json\.gz$/.test(f)).sort().map(f=>C.lire(path.join(D,f)).partie);}
/* cap (degres) du trace a l'abscisse s, interpole entre deux points ; le cap est deroule (pas de saut a 360) */
function prepareRoute(R){if(R._cap)return R;const P=R.P,c=[P[0][3]];for(let i=1;i<P.length;i++){let d=P[i][3]-P[i-1][3];while(d>180)d-=360;while(d<-180)d+=360;c.push(c[i-1]+d);}
  R._cap=c;return R;}
function capA(R,s){const c=R._cap,x=s/R.pas,k=Math.floor(x);if(k<0||k>=c.length-1)return null;const f=x-k;return c[k]*(1-f)+c[k+1]*f;}
/* courbure horizontale (degres par metre, + = a gauche, le sens ou le volant est positif) sur +-20 m autour de s */
function kappa(R,s){const a=capA(R,s-20),b=capA(R,s+20);return a==null||b==null?null:(b-a)/40;}
function envers(R,s){const k=Math.round(s/R.pas);const p=R.P[Math.max(0,Math.min(R.P.length-1,k))];return p&&p[6];}
const TR=[[1,3],[4,6],[7,9],[10,12],[13,15],[16,20],[21,30]];
const tranche=n=>{for(const [a,b] of TR)if(n>=a&&n<=b)return a+'-'+b;return '?';};
/* generateur pseudo-aleatoire fixe : les intervalles se refont a l'identique */
function alea(g){let x=g>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};}
/* tirage des parties avec remise : f(liste) -> nombre ; rend [p2.5, p97.5] */
function intervalle(liste,f,B,graine){const r=alea(graine||7),v=[];B=B||1000;
  for(let b=0;b<B;b++){const t=[];for(let i=0;i<liste.length;i++)t.push(liste[Math.floor(r()*liste.length)]);const x=f(t);if(x!=null&&isFinite(x))v.push(x);}
  v.sort((a,b)=>a-b);if(v.length<B*.5)return null;return [v[Math.floor(v.length*.025)],v[Math.floor(v.length*.975)]];}
module.exports={C,parties,prepareRoute,capA,kappa,envers,TR,tranche,intervalle,ECHELLE,DOSSIERS};
