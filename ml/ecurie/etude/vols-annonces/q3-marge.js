#!/usr/bin/env node
/* ===== QUESTION 3, LE COMPTE QUI DESIGNE (OU NON) UNE REGLE : LA MARGE D'AIR AU LANCEMENT D'UNE FIGURE (30/11/2026, agent de la session principale) =====
   Sur les courses tracees (voltige-3-trace) : pour chaque figure d'une sortie voulue (groupe d'appuis NITRO), la marge que le radar laissait a
   la vue d'avant le premier appui : air restant moins duree restante de la facon tenue. Puis ce qui suit : bascule vers une facon avec
   reacteur, mort, depassement du vol. Le pilote exige aujourd'hui 0,8 s (« f.air.reste > tenuPose.t + 0.8 »).
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q3-marge.js   (ecrit sorties/q3-marge.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const {lire,med,r2,pc,engagements}=require('./commun-vols.js');
const D=path.join(__dirname,'parties','voltige-3-trace'),L=[],F=[];
for(const x of fs.readdirSync(D).filter(x=>x.endsWith('.json.gz')).sort()){
  const c=engagements(path.join(D,x)),j=lire(path.join(D,x));
  const N=[];{let prev=0;for(const k of (j.touches||[]).slice().sort((a,b)=>a[0]-b[0]))if(k[1]==='N'){if(k[2]&&!prev)N.push(k[0]/60);prev=k[2];}}
  for(const e of c.eng){if(e.type!=='E'||!e.trouve)continue;
    const P=e.trace.map(q=>({tv:+q[2],f:q[3],is:q[4],t:+q[5],air:+q[8]})).sort((a,b)=>a.tv-b.tv);
    const A=N.filter(t=>t>=e.tDecol&&t<=e.tDecol+e.duree).map(t=>t-e.tDecol);
    const grp=[];for(const a of A){const g=grp[grp.length-1];if(g&&a-g[g.length-1]<.4)g.push(a);else grp.push([a]);}
    const g=grp.find(g=>g.length>=2);if(!g)continue;   /* la premiere figure du vol */
    const av=P.filter(p=>p.tv<g[0]-.15&&p.is==='pose').pop();if(!av)continue;
    const bascule=P.some(p=>p.tv>g[0]&&/lane/.test(p.f));
    F.push({marge:av.air-av.t,bascule:bascule,mort:!!e.mort,depasse:e.depasse,nom:x,t0:e.t0});}}
L.push('== premieres figures des sorties voulues tracees : '+F.length+' (marge = air restant - duree restante, a la vue d\'avant le 1er appui)');
for(const [a,b] of [[0,1.2],[1.2,1.6],[1.6,2.0],[2.0,9]]){const G=F.filter(f=>f.marge>=a&&f.marge<b);
  L.push('   marge '+a+'–'+b+' s : n '+G.length+' ; bascule au reacteur '+pc(G.filter(f=>f.bascule).length,G.length)+' ; morts '+G.filter(f=>f.mort).length+' ; depassement median '+r2(med(G.map(f=>f.depasse))));}
L.push('   marge mediane '+r2(med(F.map(f=>f.marge)))+' s ; avec bascule '+r2(med(F.filter(f=>f.bascule).map(f=>f.marge)))+' ; sans '+r2(med(F.filter(f=>!f.bascule).map(f=>f.marge))));
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q3-marge.txt'),txt);console.log(txt);
