#!/usr/bin/env node
/* ===== LE JUGE DE LA QUESTION 3 : applique prediction.md (30/11/2026, agent de la session principale, ecrit AVANT toute course d'essai) =====
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/juger.js [--essai] [pilote ...]   (defaut : voltige-marge-20 voltige-marge-16)
   Les graines : i = 144 a 191, graine = 6 000 000 + 37 i (6 005 328 a 6 007 067) ; --essai : toutes les graines presentes (l'essai de bon
   fonctionnement, qui ne juge rien). Les courses se lisent dans parties/<nom>/ de ce dossier, sinon dans figures-et-raccourcis/parties/<nom>/.
   Il faut, sur les memes graines : le pilote, voltige-3 (ou voltige-3-trace, la meme course) et le temoin suivi (suivi-temoin).
   Par course (ml/ecurie/etude/figures-et-raccourcis/commun.js) : figures payees par minute, palier, raccourcis par minute, morts en vol par
   minute ; difference graine par graine, moyenne, intervalle a 99 % (Student). En plus, poolees : les sorties voulues de la regle volees et
   mortes (notes V|E), test exact de Fisher a un cote (moins de morts que voltige-3).
   LES REGLES DE JUGEMENT (prediction.md) :
     A. contre voltige-3 (ce que la regle doit reparer) : « rend du palier » si l'intervalle du palier est tout entier au-dessus de zero ;
        « coute du palier » s'il est tout entier au-dessous ; « rien de net » sinon. « Moins de morts montre » si Fisher p < 0,05.
     B. contre le temoin (la regle de l'etude precedente, inchangee) : « passe » si l'intervalle des raccourcis/min OU des figures payees/min est
        tout entier au-dessus de zero ET que celui du palier n'est pas tout entier au-dessous ; « coute du palier » si celui du palier est tout
        entier au-dessous ; « rien de net » sinon.
   Ecrit sorties/juger.txt et juger.json (avec --essai : juger-essai.*). */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const RACINE=path.resolve(__dirname,'..','..','..','..');
const K=require(path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','commun.js'));
const {engagements}=require('./commun-vols.js');
const ARGS=process.argv.slice(2),ESSAI=ARGS.includes('--essai'),noms=ARGS.filter(x=>x.indexOf('--')!==0);
const pilotes=noms.length?noms:['voltige-marge-20','voltige-marge-16'];
const GRAINES=new Set();for(let i=144;i<=191;i++)GRAINES.add(6000000+37*i);
const dossier=n=>{for(const d of [path.join(__dirname,'parties',n),path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','parties',n)])if(fs.existsSync(d))return d;return null;};
const T995={1:63.66,2:9.925,3:5.841,4:4.604,5:4.032,6:3.707,7:3.499,8:3.355,9:3.25,10:3.169,12:3.055,15:2.947,20:2.845,25:2.787,30:2.75,40:2.704,47:2.685,60:2.66};
function t995(df){if(T995[df])return T995[df];const ks=Object.keys(T995).map(Number).sort((a,b)=>a-b);for(const k of ks)if(k>df)return T995[k];return 2.6;}
function lire(f){const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));const p=K.finVraie(j.partie),min=Math.max(1e-9,((p.fin&&p.fin.t)||0)/60),V=K.vols(p);
  let pay=0;for(const e of p.ev||[])if(e[1]==='figure_payee')pay+=(e[2]||1);
  const E=engagements(f).eng.filter(e=>e.type==='E'&&e.decolle&&e.trouve);
  return {racc:V.filter(v=>v.racc).length/min,payees:pay/min,mortsVol:V.filter(v=>v.mort).length/min,palier:j.resultat.palier,minutes:min,erreurs:j.resultat.erreurs|0,
    eVoles:E.length,eMorts:E.filter(e=>e.mort).length,eFigs:E.reduce((a,e)=>a+e.figs,0)};}
/* Fisher exact a un cote : P(X <= a), a morts sur n1 chez le pilote, b sur n2 chez voltige-3 */
function lf(n){let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;}
function fisher(a,n1,b,n2){const m=a+b,N=n1+n2;if(!N)return 1;const h=k=>Math.exp(lf(m)-lf(k)-lf(m-k)+lf(N-m)-lf(n1-k)-lf(N-m-n1+k)-lf(N)+lf(n1)+lf(N-n1));let p=0;for(let k=Math.max(0,m-n2);k<=a;k++)p+=h(k);return Math.min(1,p);}
function diffs(P,Q,k){const n=P.length,d=P.map((x,i)=>x[k]-Q[i][k]),m=d.reduce((a,b)=>a+b,0)/n,sd=n>1?Math.sqrt(d.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1)):NaN,h=n>1?t995(n-1)*sd/Math.sqrt(n):NaN;
  return {pilote:K.r(P.reduce((a,x)=>a+x[k],0)/n),autre:K.r(Q.reduce((a,x)=>a+x[k],0)/n),diff:K.r(m),ic99:[K.r(m-h),K.r(m+h)]};}
const DT=dossier('suivi-temoin');
const aDesGraines=d=>!!d&&fs.readdirSync(d).some(x=>GRAINES.has(parseInt(x,10)));
const DV=ESSAI?dossier('voltige-3'):(aDesGraines(dossier('voltige-3'))?dossier('voltige-3'):dossier('voltige-3-trace'));
const L=[],J={};
for(const pil of pilotes){const DP=dossier(pil);if(!DP){L.push(pil+' : aucune course');continue;}
  const gs=fs.readdirSync(DP).filter(x=>x.endsWith('.json.gz')&&(ESSAI||GRAINES.has(parseInt(x,10)))&&DT&&fs.existsSync(path.join(DT,x))&&DV&&fs.existsSync(path.join(DV,x))).sort();
  if(!gs.length){L.push(pil+' : aucune graine commune avec le temoin et voltige-3');continue;}
  const P=gs.map(x=>lire(path.join(DP,x))),Tm=gs.map(x=>lire(path.join(DT,x))),V3=gs.map(x=>lire(path.join(DV,x))),n=gs.length,o={graines:n};
  o.contreV3={};o.contreTemoin={};for(const k of ['payees','palier','racc','mortsVol']){o.contreV3[k]=diffs(P,V3,k);o.contreTemoin[k]=diffs(P,Tm,k);}
  const S=(A,k)=>A.reduce((a,x)=>a+x[k],0),a=S(P,'eMorts'),n1=S(P,'eVoles'),b=S(V3,'eMorts'),n2=S(V3,'eVoles');
  o.sorties={pilote:[a,n1,S(P,'eFigs')],voltige3:[b,n2,S(V3,'eFigs')],fisher:K.r(fisher(a,n1,b,n2),3)};
  const haut=x=>x.ic99[0]>0,bas=x=>x.ic99[1]<0,A=o.contreV3,B=o.contreTemoin;
  o.verdictA=n<2?'trop peu de graines':haut(A.palier)?'rend du palier':bas(A.palier)?'coute du palier':'rien de net';
  o.mortsA=o.sorties.fisher<.05?'moins de morts montre':'pas montre';
  o.verdictB=n<2?'trop peu de graines':bas(B.palier)?'coute du palier':(haut(B.racc)||haut(B.payees))?'passe':'rien de net';
  o.erreurs=S(P,'erreurs');J[pil]=o;
  L.push('== '+pil+' : '+n+' graines'+(o.erreurs?' ; ERREURS DU PILOTE : '+o.erreurs:'')+(ESSAI?' (ESSAI : ne juge rien)':''));
  for(const k in A)L.push('   contre voltige-3 · '+k.padEnd(8)+' pilote '+A[k].pilote+'  voltige-3 '+A[k].autre+'  difference '+A[k].diff+'  ['+A[k].ic99[0]+' ; '+A[k].ic99[1]+']');
  for(const k in B)L.push('   contre temoin    · '+k.padEnd(8)+' pilote '+B[k].pilote+'  temoin '+B[k].autre+'  difference '+B[k].diff+'  ['+B[k].ic99[0]+' ; '+B[k].ic99[1]+']');
  L.push('   sorties voulues de la regle : pilote '+a+' mortes sur '+n1+' volees ('+o.sorties.pilote[2]+' figures) ; voltige-3 '+b+' sur '+n2+' ('+o.sorties.voltige3[2]+' figures) ; Fisher un cote p = '+o.sorties.fisher);
  L.push('   VERDICT A (contre voltige-3) : '+o.verdictA+' ; morts : '+o.mortsA+' — VERDICT B (contre le temoin) : '+o.verdictB+(n<48?' (sur '+n+' graines : un essai, pas une preuve)':''));}
const base=ESSAI?'juger-essai':'juger';
fs.writeFileSync(path.join(__dirname,'sorties',base+'.txt'),L.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'sorties',base+'.json'),JSON.stringify(J,null,1));console.log(L.slice(0,40).join('\n'));
