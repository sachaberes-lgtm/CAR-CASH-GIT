#!/usr/bin/env node
/* JUGER-NEUVES-96 : les 96 graines neuves reunies de voltige-3 (i = 48 a 143), POUR INFORMATION, sans verdict : regardees apres avoir vu le premier tour (prediction-voltige-2.md). */
/* (30/11/2026, session principale) JUGER-NEUVES : la copie de juger.js pour les pilotes « voltige » ; quatre lignes changent : les pilotes par defaut, le dossier
   du temoin (parties/suivi-temoin, la meme course que le temoin), les graines (les neuves seulement : 6 001 776 et plus, i = 48 a 95 ; juger-neuves-2.js : 6 003 552 et plus, i = 96 a 143), les fichiers de sortie. */
/* ===== LE JUGE DE LA QUESTION 3 : applique prediction.md aux courses des pilotes (30/11/2026, etude « figures et raccourcis ») =====
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/juger.js [pilote ...]   (defaut : ennui flow)
   Lit parties/<pilote>/<graine>.json.gz et, pour les MEMES graines, la course du temoin (../echelle-de-bots/handicap-essai/parties/temoin/).
   Marche avec 6 graines comme avec 48 : seules les graines presentes des deux cotes comptent.
   Par course : raccourcis par minute (vols poses qui gagnent 60 m de piste ou plus, ml/bot/voltige.js), figures payees par minute (evenements
   figure_payee), morts en vol par minute (vols finis par une mort), palier (resultat.palier). Minute = duree de la partie (fin.t).
   Par mesure : la difference pilote - temoin graine par graine, sa moyenne et son intervalle a 99 % (loi de Student, n - 1 degres).
   LA REGLE DE JUGEMENT (prediction.md, ecrite avant les courses) :
     « passe »          si l'intervalle a 99 % de la difference des raccourcis/min OU des figures payees/min est tout entier au-dessus de zero,
                        ET que celui du palier n'est pas tout entier au-dessous de zero ;
     « coute du palier » si l'intervalle du palier est tout entier au-dessous de zero ;
     « rien de net »     sinon.
   Ecrit sorties/juger.txt et sorties/juger.json. */
'use strict';
const fs=require('fs'),path=require('path'),zlib=require('zlib');
const K=require('./commun.js');
const pilotes=process.argv.slice(2).length?process.argv.slice(2):['voltige-3'];
/* quantile 0,995 de Student pour n-1 degres (table ; au-dela de 60 : 2,6) */
const T995={1:63.66,2:9.925,3:5.841,4:4.604,5:4.032,6:3.707,7:3.499,8:3.355,9:3.25,10:3.169,12:3.055,15:2.947,20:2.845,25:2.787,30:2.75,40:2.704,47:2.685,60:2.66};
function t995(df){if(T995[df])return T995[df];const ks=Object.keys(T995).map(Number).sort((a,b)=>a-b);for(const k of ks)if(k>df)return T995[k];return 2.6;}
function lire(f){const j=JSON.parse(zlib.gunzipSync(fs.readFileSync(f)));const p=K.finVraie(j.partie),min=Math.max(1e-9,((p.fin&&p.fin.t)||0)/60),V=K.vols(p);
  let pay=0;for(const e of p.ev||[])if(e[1]==='figure_payee')pay+=(e[2]||1);
  return {racc:V.filter(v=>v.racc).length/min,payees:pay/min,mortsVol:V.filter(v=>v.mort).length/min,palier:j.resultat.palier,minutes:min,erreurs:j.resultat.erreurs|0};}
const DT=path.join(__dirname,'parties','suivi-temoin'),L=[],J={};
for(const pil of pilotes){const DP=path.join(__dirname,'parties',pil);
  if(!fs.existsSync(DP)){L.push(pil+' : aucune course');continue;}
  const gs=fs.readdirSync(DP).filter(x=>x.endsWith('.json.gz')&&parseInt(x,10)>=6001776&&fs.existsSync(path.join(DT,x))).sort();
  const P=gs.map(x=>lire(path.join(DP,x))),Tm=gs.map(x=>lire(path.join(DT,x))),n=gs.length,o={graines:n,mesures:{}};
  for(const k of ['racc','payees','palier','mortsVol']){
    const d=P.map((x,i)=>x[k]-Tm[i][k]),m=d.reduce((a,b)=>a+b,0)/n,sd=n>1?Math.sqrt(d.reduce((a,b)=>a+(b-m)*(b-m),0)/(n-1)):NaN,h=n>1?t995(n-1)*sd/Math.sqrt(n):NaN;
    o.mesures[k]={pilote:K.r(P.reduce((a,x)=>a+x[k],0)/n),temoin:K.r(Tm.reduce((a,x)=>a+x[k],0)/n),diff:K.r(m),ic99:[K.r(m-h),K.r(m+h)]};}
  const M=o.mesures,haut=x=>x.ic99[0]>0,bas=x=>x.ic99[1]<0;
  o.verdict=n<2?'trop peu de graines':bas(M.palier)?'coute du palier':(haut(M.racc)||haut(M.payees))?'passe':'rien de net';
  o.erreurs=P.reduce((a,x)=>a+x.erreurs,0);J[pil]=o;
  L.push(`== ${pil} : ${n} graines (moyennes par course ; difference graine par graine, intervalle a 99 %)${o.erreurs?' ; ERREURS DU PILOTE : '+o.erreurs:''}`);
  for(const k in M)L.push(`  ${k.padEnd(9)} pilote ${M[k].pilote}  temoin ${M[k].temoin}  difference ${M[k].diff}  [${M[k].ic99[0]} ; ${M[k].ic99[1]}]`);
  L.push('  VERDICT : '+o.verdict+(n<48?' (sur '+n+' graines seulement : un essai, pas une preuve)':''));}
L.push('','La part du temps ou la barre de flow est pleine ne se mesure pas depuis une partie (la barre n\'y est pas gardee) : non jugee.');
fs.writeFileSync(path.join(__dirname,'sorties','juger-neuves-96.txt'),L.join('\n')+'\n');fs.writeFileSync(path.join(__dirname,'sorties','juger-neuves-96.json'),JSON.stringify(J,null,1));
console.log(L.slice(0,40).join('\n'));
