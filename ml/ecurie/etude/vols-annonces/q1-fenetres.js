#!/usr/bin/env node
/* ===== QUESTION 1 : CE QUE COUTE UN GROUPE D'APPUIS, MESURE SUR LA PREVISION DU RADAR (30/11/2026, agent de la session principale) =====
   La prevision de pose vue par vue est bruitee (q1-trace.js : elle recule et avance de plusieurs dixiemes d'une vue a l'autre). On compare donc
   des MEDIANES : la pose prevue dans les 0,35 s avant un groupe d'appuis NITRO (appuis a moins de 0,4 s les uns des autres : une figure = deux
   appuis) et dans la fenetre de 0,25 a 0,6 s apres son dernier appui (la main a du retard, le radar voit l'effet ensuite). Temoin : la meme
   difference autour d'instants du vol sans aucun appui a moins de 0,7 s. Et la part du depassement deja la a la premiere vue en vol.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q1-fenetres.js   (ecrit sorties/q1-fenetres.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const {lire,med,qu,r2,pc,engagements}=require('./commun-vols.js');
const D=path.join(__dirname,'parties',process.argv[2]||'voltige-3-trace');
const L=[],G={1:[],2:[],3:[]},T=[],premiers=[];
for(const x of fs.readdirSync(D).filter(x=>x.endsWith('.json.gz')).sort()){
  const c=engagements(path.join(D,x)),j=lire(path.join(D,x));
  const N=[];{let prev=0;for(const k of (j.touches||[]).slice().sort((a,b)=>a[0]-b[0]))if(k[1]==='N'){if(k[2]&&!prev)N.push(k[0]/60);prev=k[2];}}
  for(const e of c.eng){if(!e.decolle||!e.trouve||e.type!=='E')continue;
    const V=e.trace.map(q=>({tv:+q[2],issue:q[4],t:+q[5]})).filter(p=>p.issue==='pose').map(p=>({tv:p.tv,pose:p.tv+p.t}));
    const fen=(a,b)=>med(V.filter(p=>p.tv>=a&&p.tv<b).map(p=>p.pose));
    const A=N.filter(t=>t>=e.tDecol&&t<=e.tDecol+e.duree).map(t=>t-e.tDecol);
    const grp=[];for(const a of A){const g=grp[grp.length-1];if(g&&a-g[g.length-1]<.4)g.push(a);else grp.push([a]);}
    for(const g of grp){const pre=fen(g[0]-.35,g[0]),post=fen(g[g.length-1]+.25,g[g.length-1]+.6);if(pre!=null&&post!=null)G[Math.min(3,g.length)].push(post-pre);}
    for(let c0=.4;c0<e.duree-.6;c0+=.3){if(A.some(a=>Math.abs(a-c0)<.7))continue;const pre=fen(c0-.35,c0),post=fen(c0+.25,c0+.6);if(pre!=null&&post!=null)T.push(post-pre);}
    const p0=fen(0,.35);if(p0!=null)premiers.push({ecart0:p0-e.vol,total:e.duree-e.vol,fin:e.duree-p0});}}
const ligne=(n,A)=>'   '+n+' : n '+A.length+' ; recul median '+r2(med(A))+' s (p25 '+r2(qu(A,.25))+', p75 '+r2(qu(A,.75))+') ; moyen '+r2(A.reduce((a,b)=>a+b,0)/Math.max(1,A.length))+' s';
L.push('== RECUL DE LA POSE PREVUE AUTOUR D\'UN GROUPE D\'APPUIS NITRO (sorties voulues, voltige-3-trace)');
L.push(ligne('un appui seul',G[1]));L.push(ligne('deux appuis (une figure)',G[2]));L.push(ligne('trois ou plus',G[3]));L.push(ligne('TEMOIN : sans appui a moins de 0,7 s',T));
L.push('== LA PREMIERE VUE EN VOL (mediane des 0,35 premieres secondes), sur '+premiers.length+' vols');
L.push('   depassement total median '+r2(med(premiers.map(p=>p.total)))+' s = deja la a la premiere vue '+r2(med(premiers.map(p=>p.ecart0)))+' s + apres '+r2(med(premiers.map(p=>p.fin)))+' s (medianes : la somme n\'est pas exacte)');
L.push('   moyennes : total '+r2(premiers.reduce((a,p)=>a+p.total,0)/premiers.length)+' = premiere vue '+r2(premiers.reduce((a,p)=>a+p.ecart0,0)/premiers.length)+' + apres '+r2(premiers.reduce((a,p)=>a+p.fin,0)/premiers.length));
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q1-fenetres.txt'),txt);console.log(txt);
