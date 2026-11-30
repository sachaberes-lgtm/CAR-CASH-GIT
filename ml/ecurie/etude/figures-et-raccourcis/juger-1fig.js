#!/usr/bin/env node
/* ===== LE TEST DE L'ESSAI A UNE FIGURE (30/11/2026, session principale ; ecrit avant la premiere course, prediction-voltige-2.md) =====
   UN SEUL test : la part des sorties voulues de la regle qui finissent par une mort, voltige-3-1fig contre voltige-3, sur les memes 48 graines
   (i = 96 a 143). Test exact de Fisher, un cote (moins de morts avec une seule figure). « La seconde figure tue » si p < 0,05 ; sinon « pas montre ».
   Lit sorties/suivi-voltige-3-voltige-3-1fig-neuves2.json (ecrit par : node suivi-analyse.js --neuves2 voltige-3 voltige-3-1fig).
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/juger-1fig.js   (ecrit sorties/juger-1fig.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const J=JSON.parse(fs.readFileSync(path.join(__dirname,'sorties','suivi-voltige-3-voltige-3-1fig-neuves2.json'),'utf8'));
const med=A=>{A=A.slice().sort((a,b)=>a-b);const n=A.length;return n?(n%2?A[(n-1)/2]:(A[n/2-1]+A[n/2])/2):null;};
const de=nom=>{const E=J[nom].engagements.filter(e=>e.type==='E'&&e.decolle&&e.trouve);
  return {courses:J[nom].courses,voles:E.length,morts:E.filter(e=>e.mort).length,depassement:+med(E.map(e=>e.duree-e.vol)).toFixed(2),
    figures:+(E.filter(e=>!e.mort).reduce((a,e)=>a+e.figs,0)/Math.max(1,E.filter(e=>!e.mort).length)).toFixed(2),deuxFigures:E.filter(e=>e.figs>=2).length};};
/* Fisher exact, un cote : la probabilite d'avoir a morts ou moins du cote « une figure », les marges etant fixees */
const lf=n=>{let s=0;for(let i=2;i<=n;i++)s+=Math.log(i);return s;},C=(n,k)=>Math.exp(lf(n)-lf(k)-lf(n-k));
function fisher(a,n1,b,n2){const k=a+b,N=n1+n2;let p=0;for(let i=Math.max(0,k-n2);i<=a;i++)p+=C(n1,i)*C(n2,k-i)/C(N,k);return Math.min(1,p);}
const X=de('voltige-3-1fig'),T=de('voltige-3'),p=fisher(X.morts,X.voles,T.morts,T.voles);
const L=['ESSAI A UNE FIGURE (graines i = 96 a 143)',
  '  voltige-3      : '+T.courses+' courses ; sorties voulues de la regle volees '+T.voles+' ; mortes '+T.morts+' ; depassement median '+T.depassement+' s ; figures par vol pose '+T.figures+' ; vols a 2 figures ou plus '+T.deuxFigures,
  '  voltige-3-1fig : '+X.courses+' courses ; sorties voulues de la regle volees '+X.voles+' ; mortes '+X.morts+' ; depassement median '+X.depassement+' s ; figures par vol pose '+X.figures+' ; vols a 2 figures ou plus '+X.deuxFigures,
  '  Fisher, un cote : p = '+(+p.toPrecision(2))+' -> '+(X.courses<48||T.courses<48?'INCOMPLET':p<.05?'LA SECONDE FIGURE TUE':'PAS MONTRE')];
fs.writeFileSync(path.join(__dirname,'sorties','juger-1fig.txt'),L.join('\n')+'\n');console.log(L.join('\n'));
