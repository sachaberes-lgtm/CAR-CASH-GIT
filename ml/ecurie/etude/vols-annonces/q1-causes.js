#!/usr/bin/env node
/* ===== QUESTION 1, SUITE : LES CAUSES DU DEPASSEMENT, SEPAREES PAR DES COMPTES (30/11/2026, agent de la session principale) =====
   Relit les memes courses que q1-seconde.js. Pour chaque sortie voulue (V|E) : le manche (pique, cabre), les coups de reacteur, les figures (nom,
   instant), la caisse qui repasse de l'autre cote de la route apres le retour. Compare aux raccourcis hors ville (V|R), qui tiennent leur duree.
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q1-causes.js   (ecrit sorties/q1-causes.txt) */
'use strict';
const fs=require('fs'),path=require('path');
const {med,qu,r2,pc,engagements,RACINE}=require('./commun-vols.js');
const FR=path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','parties');
const L=[],tous=[];
for(const nom of ['voltige-3','voltige-8','voltige-3-1fig','suivi-temoin']){const d=path.join(FR,nom);
  for(const x of fs.readdirSync(d).filter(x=>x.endsWith('.json.gz'))){const c=engagements(path.join(d,x));for(const e of c.eng){e.pilote=nom;tous.push(e);}}}
const vole=tous.filter(e=>e.decolle&&e.trouve),E=vole.filter(e=>e.type==='E'),R=vole.filter(e=>e.type==='R'&&e.carte!=='ville');
const M=(F,k)=>r2(med(F.map(e=>e[k])));
for(const [n,F] of [['SORTIES VOULUES',E],['RACCOURCIS hors ville',R],['RACCOURCIS hors ville sans figure',R.filter(e=>!e.figs)],['SORTIES VOULUES sans figure',E.filter(e=>!e.figs)]]){
  L.push('== '+n+' (n '+F.length+') : depassement '+M(F,'depasse')+' s ; manche pique '+M(F,'partH')+' cabre '+M(F,'partB')+' du vol ; coups de reacteur par vol '+r2(F.reduce((a,e)=>a+e.coupsN,0)/Math.max(1,F.length))+' ; vols avec un coup '+pc(F.filter(e=>e.coupsN>0).length,F.length));
  L.push('   apres le retour au-dessus : part du temps au-dessus '+M(F,'partDessusApres')+' ; repasse de l\'autre cote de plus d\'une demi-largeur '+pc(F.filter(e=>e.latOppose>e.rh).length,F.length)+' ; hauteur '+M(F,'hMax')+' m');}
L.push('');
/* les figures : leur nom, et le depassement selon la premiere */
const noms={};for(const e of E)for(const f of e.figNoms){noms[f[1]]=noms[f[1]]||[];noms[f[1]].push(e);}
L.push('== FIGURES DES SORTIES VOULUES (depassement median des vols qui la contiennent)');
for(const k of Object.keys(noms).sort((a,b)=>noms[b].length-noms[a].length))L.push('   '+k+' : '+noms[k].length+' vols, depassement '+M(noms[k],'depasse')+' s, cabre '+M(noms[k],'partB')+', pique '+M(noms[k],'partH'));
/* les causes, chacune isolee : on range chaque vol dans la premiere classe qui le decrit */
L.push('');L.push('== CLASSES EXCLUSIVES (sorties voulues ; chaque vol dans la premiere qui lui va) : n, depassement median, 1 s de plus, morts');
const C=[['reacteur (un coup ou plus, ou tenu 20 % du vol)',e=>e.coupsN>0||e.partNitro>.2],['repasse de l\'autre cote (> demi-largeur)',e=>e.latOppose>e.rh],
  ['deux figures ou plus',e=>e.figs>1],['une figure',e=>e.figs===1],['rien de cela',e=>true]];
const pris=new Set();
for(const [n,f] of C){const F=E.filter(e=>!pris.has(e)&&f(e));F.forEach(e=>pris.add(e));
  L.push('   '+n+' : '+F.length+' ; '+M(F,'depasse')+' s ; '+pc(F.filter(e=>e.depasse>1).length,F.length)+' ; morts '+pc(F.filter(e=>e.mort).length,F.length));}
/* la part de la seconde perdue : somme des depassements positifs par classe */
L.push('');const tot=E.reduce((a,e)=>a+Math.max(0,e.depasse),0);pris.clear();
for(const [n,f] of C){const F=E.filter(e=>!pris.has(e)&&f(e));F.forEach(e=>pris.add(e));L.push('   part des secondes perdues (somme des depassements positifs) : '+n+' '+Math.round(100*F.reduce((a,e)=>a+Math.max(0,e.depasse),0)/tot)+' %');}
L.push('   causes des morts : '+JSON.stringify(E.filter(e=>e.mort).reduce((o,e)=>(o[e.mort]=(o[e.mort]||0)+1,o),{})));
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q1-causes.txt'),txt);console.log(L.slice(0,40).join('\n'));
