#!/usr/bin/env node
/* ===== LE VERDICT DE prediction.md, POUR LES PILOTES « COPIE » CONTRE LE TEMOIN (30/11/2026, etude « les contre-coups ») =====
   Ecrit avant d'avoir lu une course des pilotes. Ne joue rien. Marche avec 6 graines comme avec 48 (il le dit : 6 graines ne prouvent rien).
   Pour chaque partie (le temoin : ../echelle-de-bots/handicap-essai/parties/temoin ; les pilotes : parties/<pilote>/<graine>.json.gz) :
     · le palier atteint ; le temps au sol et EN TRAVERS aux paliers 4 a 15 : la fonction compter() de ../delai-de-la-main/naturel/analyser-naturel.js,
       recopiee a l'identique pour la partie travers (meme sol, meme seuil 0,35 x la vitesse) ;
     · au journal des touches, aux paliers 4 a 15, au sol : les coups (gauche - droite d'un meme signe), ceux suivis d'un contre-coup (l'autre
       cote, moins de 0,6 s apres le relache, caisse restee au sol), leur duree, l'ecart relache -> depart ; et la meme chose lue sur le volant
       lisse (pour comparer a Sacha, qui n'a pas de journal). Les coups sont lus par extraire-coups.js (meme code que la question 1).
   Differences contre le temoin sur les graines communes ; intervalle a 99 % par 2 000 tirages des graines avec remise (generateur fixe).
   usage (depuis la racine du depot) : node ml/ecurie/etude/contre-coups/juger.js [--pilotes copie-15,copie-30]
   sortie : sorties/verdict.json, sorties/verdict.txt, stdout (40 lignes au plus) */
'use strict';
const fs=require('fs'),path=require('path');
const ICI=__dirname,D=require('../delai-de-la-main/commun-delai'),C=D.C;
const {execFileSync}=require('child_process');
const TEMOIN=path.join(C.RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','parties','temoin');
const A=process.argv.slice(2),opt=k=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:null;};
const NOMS=(opt('pilotes')||'copie-15,copie-30').split(',');
const graines=[];for(let i=0;i<48;i++)graines.push(6000000+37*i);
/* le travers et le palier, comme analyser-naturel.js */
function travers(f){const j=C.lire(f),c=j.partie,col={};c.cols.forEach((k,i)=>col[k]=i);const pal=C.palierAuTemps(c),E=c.ech;const o={palier:j.resultat.palier,sol:0,travers:0};
  for(let i=1;i<E.length;i++){const a=E[i-1],b=E[i],dt=b[col.t]-a[col.t];if(dt<=0||dt>.5||a[col.m]!==0||b[col.m]!==0||a[col.r]!==b[col.r])continue;
    const n=pal(b[col.t]);if(n<4||n>15)continue;const v=Math.max(1,b[col.kmh]/3.6);o.sol+=dt;if(Math.abs(b[col.lat]-a[col.lat])/dt>.35*v)o.travers+=dt;}
  return o;}
/* les coups : on fait tourner extraire-coups.js sur le dossier du pilote (et une fois sur le temoin), puis on somme par graine */
function coupsDe(nom,dir){const f=path.join(ICI,'sorties','coups-'+nom+'.json');
  execFileSync(process.execPath,[path.join(ICI,'extraire-coups.js'),'--dossier',path.relative(ICI,dir),'--nom',nom],{cwd:ICI,stdio:['ignore','ignore','ignore']});
  const X=JSON.parse(fs.readFileSync(f,'utf8')),par={};
  for(const p of X.pilotes[nom]){const o={};for(const cle of ['jour','lus']){const K=(p[cle]||[]).filter(x=>x.compte);
      const contre=K.filter(x=>x.gapAp!=null&&x.gapAp<.6&&x.coteAp===-x.cote&&x.solAp===1);
      o[cle]={coups:K.length,contres:contre.length,durees:K.map(x=>x.fin-x.dep),ecarts:K.filter(x=>x.gapAp!=null&&x.gapAp<2).map(x=>x.gapAp)};}
    o.sol=Object.values(p.part).reduce((a,q)=>a+q[0],0);par[p.graine]=o;}
  return par;}
function alea(g){let x=g>>>0||1;return()=>{x^=x<<13;x>>>=0;x^=x>>>17;x^=x<<5;x>>>=0;return x/4294967296;};}
const som=(L,f)=>L.reduce((a,o)=>a+f(o),0);
const med=a=>{a=a.slice().sort((x,y)=>x-y);return a.length?a[Math.floor(a.length/2)]:null;};
const MES={
  travers:L=>100*som(L,o=>o.t.travers)/Math.max(1e-9,som(L,o=>o.t.sol)),
  contresJournal:L=>100*som(L,o=>o.c.jour.contres)/Math.max(1,som(L,o=>o.c.jour.coups)),
  palier:L=>som(L,o=>o.t.palier)/L.length};
function intervalle(paires,f){const r=alea(20261130),v=[];
  for(let b=0;b<2000;b++){const P=[],Q=[];for(let i=0;i<paires.length;i++){const p=paires[Math.floor(r()*paires.length)];P.push(p[0]);Q.push(p[1]);}v.push(f(P)-f(Q));}
  v.sort((a,b)=>a-b);return [v[Math.floor(v.length*.005)],v[Math.floor(v.length*.995)]];}
const r2=x=>x==null?null:+x.toFixed(2),lignes=[],dire=x=>{lignes.push(x);},out={pilotes:{}};
const main=(L,cle)=>{const ms=som(L,o=>o.c.sol)/60;const d=[].concat(...L.map(o=>o.c[cle].durees)),e=[].concat(...L.map(o=>o.c[cle].ecarts));
  return {coupsParMinSol:r2(som(L,o=>o.c[cle].coups)/Math.max(1e-9,ms)),dureeMed:r2(med(d)),ecartMed:r2(med(e)),contres:r2(100*som(L,o=>o.c[cle].contres)/Math.max(1,som(L,o=>o.c[cle].coups)))};};
const CT=coupsDe('temoin-ref',TEMOIN);
/* Sacha, lu sur le volant lisse (question 1 : sorties/q1.json, si elle a ete faite) */
let sacha=null;try{const q=JSON.parse(fs.readFileSync(path.join(ICI,'sorties','q1.json'),'utf8')).A['sacha/lus'];sacha={contres:r2(100*q.part),dureeMed:q.duree_med};}catch(e){}
/* les coups de Sacha par minute de sol, lus de la meme facon (sorties/coups.json de extraire-coups.js) */
try{const S=JSON.parse(fs.readFileSync(path.join(ICI,'sorties','coups.json'),'utf8')).pilotes.sacha;let n=0,t=0,e=[];for(const p of S){n+=p.lus.filter(x=>x.compte).length;t+=Object.values(p.part).reduce((a,q)=>a+q[0],0);for(const x of p.lus)if(x.compte&&x.gapAp!=null&&x.gapAp<2)e.push(x.gapAp);}if(sacha){sacha.coupsParMinSol=r2(n/(t/60));sacha.ecartMed=r2(med(e));}}catch(e){}
for(const nom of NOMS){const dir=path.join(ICI,'parties',nom);if(!fs.existsSync(dir)){dire(nom+' : aucune partie');continue;}
  const CP=coupsDe(nom,dir),paires=[];
  for(const g of graines){const f=path.join(dir,g+'.json.gz'),ft=path.join(TEMOIN,g+'.json.gz');if(!fs.existsSync(f)||!fs.existsSync(ft)||!CP[g]||!CT[g])continue;
    paires.push([{t:travers(f),c:CP[g]},{t:travers(ft),c:CT[g]}]);}
  if(!paires.length){dire(nom+' : aucune partie');continue;}
  const P=paires.map(p=>p[0]),R=paires.map(p=>p[1]),o={graines:paires.length,complet:paires.length===48};
  dire('');dire('== '+nom+' : '+paires.length+' graines sur 48'+(o.complet?'':' (INCOMPLET : '+(paires.length<20?'un essai de bon fonctionnement, PAS UNE PREUVE':'verdicts provisoires')+')'));
  for(const k of Object.keys(MES)){const a=MES[k](P),b=MES[k](R),ic=intervalle(paires,MES[k]);o[k]={pilote:r2(a),temoin:r2(b),difference:r2(a-b),ic99:[r2(ic[0]),r2(ic[1])]};
    let v=null;if(k==='travers')v=ic[1]<0?'LA REGLE REDUIT LE TRAVERS':ic[0]>0?'ELLE L AUGMENTE':'rien de net';
    if(k==='contresJournal')v=(ic[0]>0||ic[1]<0)?'A BOUGE':'n a pas bouge';if(k==='palier')v=(ic[0]>0||ic[1]<0)?'COMPTE':'ne compte pas';
    if(!o.complet&&paires.length<20)v='(essai, pas de verdict : '+v+')';o[k].verdict=v;
    dire('   '+k.padEnd(15)+' : '+r2(a)+' contre '+r2(b)+' ; difference '+r2(a-b)+' ['+r2(ic[0])+' ; '+r2(ic[1])+'] => '+v);}
  o.main={journal:{pilote:main(P,'jour'),temoin:main(R,'jour')},lu:{pilote:main(P,'lus'),temoin:main(R,'lus'),sacha}};
  dire('   main (journal) : '+JSON.stringify(o.main.journal.pilote)+' ; temoin '+JSON.stringify(o.main.journal.temoin));
  dire('   main (lue)     : '+JSON.stringify(o.main.lu.pilote)+' ; temoin '+JSON.stringify(o.main.lu.temoin)+' ; Sacha '+JSON.stringify(sacha));
  dire('   graine par graine (travers %, pilote / temoin) : '+paires.map(p=>p.map(q=>q.t.sol>0?(100*q.t.travers/q.t.sol).toFixed(1):'-').join('/')).join(' ')+'  (- : pas de sol aux paliers 4 a 15)');
  out.pilotes[nom]=o;}
fs.writeFileSync(path.join(ICI,'sorties','verdict.txt'),lignes.join('\n')+'\n');fs.writeFileSync(path.join(ICI,'sorties','verdict.json'),JSON.stringify(out,null,1)+'\n');
console.log(lignes.slice(0,40).join('\n'));
