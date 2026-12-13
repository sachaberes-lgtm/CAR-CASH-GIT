#!/usr/bin/env node
/* ===== LE RECOMPTE DU RELECTEUR (28/11/2026, relecture adverse de « niveaux-par-palier ») =====
   Relit les sorties brutes (sorties/<bras>-<graine>.json), PAS courses.jsonl ni analyser.js, et refait course par course :
   palier avant l'imposition, route d'entree batie a quel palier, vitesse a l'entree, a l'horloge, seuil, palier relu, mode a l'horloge,
   puis les vies moyennes, les intervalles et le rapport du grand saut. N'ecrit que sur stdout. */
'use strict';
const fs=require('fs'),path=require('path');
const S=path.join(__dirname,'..','sorties');
const fichiers=fs.readdirSync(S).filter(f=>/^(impose|naturel)-\d+-\d+\.json$/.test(f));
const med=a=>{const b=a.slice().sort((x,y)=>x-y);return b.length?(b.length%2?b[(b.length-1)/2]:(b[b.length/2-1]+b[b.length/2])/2):null;};
const r=(x,k=1)=>x==null?null:+(+x).toFixed(k);
const lignes=[];
for(const f of fichiers){
  const j=JSON.parse(fs.readFileSync(path.join(S,f),'utf8'));
  const H=j.horloge,E=j.entree,I=j.imposition,nat=j.bras.startsWith('naturel');
  /* la vitesse au sol apres l'horloge, d'apres le journal toutes les 2 s (mode drive seulement), en part de vPalier relu au meme instant */
  const apres=H?j.journal.filter(e=>e.t>=H.t&&e.mode==='drive'):[];
  const rap=apres.map(e=>e.vSol/e.vPalier);
  const engApres=H?j.journal.filter(e=>e.t>=H.t).map(e=>e.eng+1):[];
  const routesApres=E?j.routes.filter(x=>x.t>=E.t).map(x=>x.routeEng+1):[];
  const morte=!!j.mort, tFin=j.mort?j.mort.t:j.images/60;
  const tenu=H?Math.min(300,tFin-H.t):null;
  lignes.push({f,bras:j.bras,graine:j.graine,N:j.palierImpose,nat,
    palierAvant:I?I.avant.eng+1:null,tPose:I?I.t:null,tardif:I?I.tardif:null,
    entreeT:E?E.t:null,entreeRoute:E?E.routeEng+1:null,vEntree:E?E.vSol:null,
    hT:H?H.t:null,hMode:H?H.etat.mode:null,hEng:H?H.etat.eng+1:null,hRoute:H?H.etat.routeEng+1:null,hV:H?H.etat.vSol:null,hVit:H?H.etat.vitMult:null,
    vSeuil:j.vSeuil,vPal:H?H.etat.vPalier:null,montee:H&&E?r(H.t-E.t,2):null,
    mortT:morte?j.mort.t:null,mortPhase:morte?j.mort.phase:null,cause:j.cause,
    tenu:tenu==null?null:r(tenu,2),censure:H?(!morte||tFin-H.t>300):null,
    engMin:engApres.length?Math.min(...engApres):null,engMax:engApres.length?Math.max(...engApres):null,
    routesApres:[...new Set(routesApres)],repose:j.tenue.palierRepose,ramenees:j.tenue.piecesRamenees,
    vSolSurVp:rap.length?r(med(rap),2):null,nJ:rap.length,
    installe:j.installe?j.installe.apresHorloge_s:null,chance:j.chanceRefusee,chancePrise:j.resultat&&j.resultat.chancePrise,
    nMorts:(j.resultat&&j.resultat.causesMorts||[]).length,empreinte:j.resultat&&j.resultat.empreinte,erreurs:j.erreursSonde.length});
}
lignes.sort((a,b)=>a.bras<b.bras?-1:a.bras>b.bras?1:a.graine-b.graine);
console.log('bras graine | pal.avant tPose tardif | entree t route vEntree | horloge t mode eng route v seuil vPal | montee | mort t phase cause | tenu cens | eng apres min-max routes | repose | vSol/vPal med (n) | installe | morts chance err');
for(const l of lignes)console.log([l.bras,l.graine,'|',l.palierAvant,l.tPose,l.tardif,'|',l.entreeT,l.entreeRoute,l.vEntree,'|',l.hT,l.hMode,l.hEng,l.hRoute,l.hV,l.vSeuil,l.vPal,'|',l.montee,'|',l.mortT,l.mortPhase,l.cause,'|',l.tenu,l.censure,'|',l.engMin+'-'+l.engMax,JSON.stringify(l.routesApres),'|',l.repose,'|',l.vSolSurVp,'('+l.nJ+')','|',l.installe,'|',l.nMorts,l.chance,l.chancePrise,l.erreurs].join(' '));
/* ----- les vies, refaites ----- */
function lnG(z){const c=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,.001208650973866179,-.000005395239384953];let x=z,y=z,t=x+5.5;t-=(x+.5)*Math.log(t);let s=1.000000000190015;for(let j=0;j<6;j++)s+=c[j]/++y;return -t+Math.log(2.5066282746310005*s/x);}
/* quantile du chi2 par bissection sur la fonction de repartition gamma (serie + fraction continue), ecrite a part de analyser.js */
function gP(a,x){if(x<=0)return 0;let s=0,t=1/a,n=0;while(n<1000){s+=t;n++;t*=x/(a+n);if(t<s*1e-14)break;}return s*Math.exp(-x+a*Math.log(x)-lnG(a));}
function q2(p,k){let lo=0,hi=1000;for(let i=0;i<200;i++){const m=(lo+hi)/2;if(gP(k/2,m/2)<p)lo=m;else hi=m;}return (lo+hi)/2;}
const groupes={};for(const l of lignes)(groupes[l.bras]=groupes[l.bras]||[]).push(l);
console.log('\nbras | portail mort | epreuves | mortes avant horloge | tenues | T s | morts | vie moy (95 %) | morts/min (95 %) | mediane');
const V={};
for(const b of Object.keys(groupes)){const G=groupes[b];
  const ep=G.filter(l=>l.nat||l.tPose!=null);const mm=G.filter(l=>!l.nat&&l.tPose!=null&&l.hT==null);
  const t=ep.filter(l=>l.tenu!=null);const T=t.reduce((s,l)=>s+l.tenu,0),d=t.filter(l=>!l.censure).length;V[b]=t;
  const vb=2*T/q2(.975,2*d+2),vh=d?2*T/q2(.025,2*d):null;
  console.log([b,G.length-ep.length,ep.length,mm.length+(mm.length?' ('+mm.map(l=>l.mortPhase+' '+r(l.mortT-l.tPose,2)+'s').join(',')+')':''),t.length,r(T),d,r(T/d)+' ('+r(vb)+'-'+r(vh)+')',
    r(d/(T/60),2)+' ('+r(d?q2(.025,2*d)/2/(T/60):0,2)+'-'+r(q2(.975,2*d+2)/2/(T/60),2)+')',r(med(t.map(l=>l.tenu)))].join(' | '));}
/* le rapport du grand saut et son bootstrap (mon propre hasard) */
const est=X=>{let T=0,d=0;for(const l of X){T+=l.tenu;if(!l.censure)d++;}return d?T/d:Infinity;};
if(V['impose-10']&&V['naturel-10']){const A=V['impose-10'],B=V['naturel-10'];let g=987654321;const al=()=>{g^=g<<13;g>>>=0;g^=g>>>17;g^=g<<5;g>>>=0;return g/4294967296;};
  const rs=[];for(let i=0;i<20000;i++){const a=A.map(()=>A[Math.floor(al()*A.length)]),b=B.map(()=>B[Math.floor(al()*B.length)]);rs.push(est(a)/est(b));}rs.sort((x,y)=>x-y);
  console.log('\nrapport impose-10/naturel-10 = '+r(est(A)/est(B),3)+' ; bootstrap 95 % '+r(rs[500],2)+' a '+r(rs[19500],2)+' ; part des tirages > 2,5 : '+r(rs.filter(x=>x>2.5).length/200,1)+' %');
  /* test exact du rapport de deux taux exponentiels (F de Fisher, 2d1, 2d2) : intervalle du rapport des vies */
  const TA=A.reduce((s,l)=>s+l.tenu,0),TB=B.reduce((s,l)=>s+l.tenu,0),dA=A.length,dB=B.length;
  console.log('T impose '+r(TA)+' s / '+dA+' morts ; T naturel '+r(TB)+' s / '+dB+' morts');
}
