#!/usr/bin/env node
/* ===== QUESTION 1, LE COMPTE QUI TRANCHE : LE DEPASSEMENT SELON LES APPUIS SUR LE REACTEUR EN VOL (30/11/2026, agent de la session principale) =====
   Une figure se lance par deux appuis brefs sur NITRO (ml/bot/doigts.js, l. 6) ; en vol, un allumage bref ajoute de la vitesse (ml/bot/yeux.js,
   « le coup de nitro ... ajoute 46 x la poussee a la vitesse »). Le rayon de l'engagement est joue sans figure (tFig 0) et sans appui.
   Ce script range les vols par nombre d'appuis neufs sur NITRO pendant le vol, sorties voulues et raccourcis hors ville a part, et compte a
   quel instant du vol tombent ces appuis.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q1-appuis.js   (ecrit sorties/q1-appuis.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const {med,qu,r2,pc,engagements,RACINE}=require('./commun-vols.js');
const FR=path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','parties');
const L=[],tous=[];
for(const nom of ['voltige-3','voltige-8','voltige-3-1fig','suivi-temoin']){const d=path.join(FR,nom);
  for(const x of fs.readdirSync(d).filter(x=>x.endsWith('.json.gz'))){const c=engagements(path.join(d,x));for(const e of c.eng){e.pilote=nom;tous.push(e);}}}
const vole=tous.filter(e=>e.decolle&&e.trouve);
const M=(F,k)=>r2(med(F.map(e=>e[k])));
for(const [n,F] of [['SORTIES VOULUES',vole.filter(e=>e.type==='E')],['RACCOURCIS hors ville',vole.filter(e=>e.type==='R'&&e.carte!=='ville')],['RACCOURCIS hors ville, facon versRoute',vole.filter(e=>e.type==='R'&&e.carte!=='ville'&&e.facon==='versRoute')]]){
  L.push('== '+n+' (n '+F.length+')');
  for(const [a,b] of [[0,0],[1,1],[2,2],[3,4],[5,99]]){const G=F.filter(e=>e.coupsN>=a&&e.coupsN<=b);
    L.push('   appuis '+a+(b!==a?'–'+(b>9?'+':b):'')+' : n '+G.length+' ; annonce '+M(G,'vol')+' -> vrai '+M(G,'duree')+' ; depassement '+M(G,'depasse')+' s (p25 '+r2(qu(G.map(e=>e.depasse),.25))+', p75 '+r2(qu(G.map(e=>e.depasse),.75))+') ; 1 s de plus '+pc(G.filter(e=>e.depasse>1).length,G.length)+' ; morts '+pc(G.filter(e=>e.mort).length,G.length)+' ; figures '+r2(G.reduce((s,e)=>s+e.figs,0)/Math.max(1,G.length))+' ; hauteur '+M(G,'hMax'));}
  /* pente : depassement moyen par appui (moindres carres) */
  const X=F.map(e=>e.coupsN),Y=F.map(e=>e.depasse),mx=X.reduce((a,b)=>a+b,0)/X.length,my=Y.reduce((a,b)=>a+b,0)/Y.length;
  let sxy=0,sxx=0;for(let i=0;i<X.length;i++){sxy+=(X[i]-mx)*(Y[i]-my);sxx+=(X[i]-mx)*(X[i]-mx);}
  L.push('   droite des moindres carres : '+r2(sxy/sxx)+' s de plus par appui ; a zero appui '+r2(my-sxy/sxx*mx)+' s');}
/* le depassement des vols voulus SANS figure : vient-il d'autre chose ? */
const E0=vole.filter(e=>e.type==='E'&&e.coupsN===0);
L.push('== sorties voulues sans aucun appui (n '+E0.length+') : graines '+[...new Set(E0.map(e=>e.graine))].length+' ; pilotes '+JSON.stringify(E0.reduce((o,e)=>(o[e.pilote]=(o[e.pilote]||0)+1,o),{})));
/* les morts jauge vide : leurs appuis */
const Mo=vole.filter(e=>e.type==='E'&&e.mort);
L.push('== sorties voulues mortes (n '+Mo.length+') : appuis median '+M(Mo,'coupsN')+' ; figures '+r2(Mo.reduce((s,e)=>s+e.figs,0)/Mo.length)+' ; annonce '+M(Mo,'vol')+' ; contre les posees : appuis '+M(vole.filter(e=>e.type==='E'&&!e.mort),'coupsN'));
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q1-appuis.txt'),txt);console.log(txt);
