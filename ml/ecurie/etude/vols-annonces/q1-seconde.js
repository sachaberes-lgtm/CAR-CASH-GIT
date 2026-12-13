#!/usr/bin/env node
/* ===== QUESTION 1 : OU PART LA SECONDE PERDUE D'UNE SORTIE VOULUE ? (30/11/2026, agent de la session principale) =====
   Aucune course jouee : relit les courses deja faites des pilotes voltige-3, voltige-8, voltige-3-1fig (sorties voulues, notes V|E) et, pour
   comparer, les raccourcis (notes V|R) de ces pilotes et du temoin suivi (suivi-temoin). Pour chaque vol : ce que le rayon annoncait (duree,
   attente avant le bord, facon) contre ce que la partie montre (decollage, hauteur, ecart a l'axe au plus loin, retour au-dessus de la route,
   pose, figures, touches tenues).
   usage (racine du depot) : node ml/ecurie/etude/vols-annonces/q1-seconde.js   (ecrit sorties/q1-seconde.txt et q1-vols.json) */
'use strict';
const fs=require('fs'),path=require('path');
const {med,qu,r2,pc,engagements,RACINE}=require('./commun-vols.js');
const FR=path.join(RACINE,'ml','ecurie','etude','figures-et-raccourcis','parties');
const L=[],tous=[];
for(const nom of ['voltige-3','voltige-8','voltige-3-1fig','suivi-temoin']){const d=path.join(FR,nom);
  for(const x of fs.readdirSync(d).filter(x=>x.endsWith('.json.gz'))){const c=engagements(path.join(d,x));for(const e of c.eng){e.pilote=nom;tous.push(e);}}}
const vole=tous.filter(e=>e.decolle&&e.trouve);
fs.writeFileSync(path.join(__dirname,'sorties','q1-vols.json'),JSON.stringify(vole.map(e=>{const o=Object.assign({},e);delete o.trace;return o;}))+'\n');
const M=(F,k)=>r2(med(F.map(e=>e[k])));
function bloc(titre,F){
  const morts=F.filter(e=>e.mort),vide=F.filter(e=>e.mort==='vide');
  L.push('== '+titre+' : '+F.length+' vols ; morts '+pc(morts.length,F.length)+' dont jauge vide '+vide.length);
  L.push('   annonce '+M(F,'vol')+' s -> vrai '+M(F,'duree')+' s ; depassement median '+M(F,'depasse')+' s (p25 '+r2(qu(F.map(e=>e.depasse),.25))+', p75 '+r2(qu(F.map(e=>e.depasse),.75))+') ; 1 s de plus : '+pc(F.filter(e=>e.depasse>1).length,F.length));
  L.push('   decollage : retard sur l\'annonce median '+M(F,'retard')+' s (p75 '+r2(qu(F.map(e=>e.retard),.75))+') ; reacteur tenu au decollage '+pc(F.filter(e=>e.nitroDecol).length,F.length));
  L.push('   hauteur max (pose) '+M(F,'hMax')+' m ; ecart a l\'axe au plus loin '+M(F,'latMax')+' m a '+M(F,'tLatMax')+' s ; au-dessus de la route a '+M(F,'tRetour')+' s ; puis '+M(F,'descente')+' s jusqu\'a la pose');
  L.push('   main en vol : volant exterieur lache a '+M(F,'lacheExt')+' s ; part du vol volant exterieur '+M(F,'partExt')+', vers la route '+M(F,'partInt')+', reacteur '+M(F,'partNitro')+' ; figures par vol '+r2(F.reduce((a,e)=>a+e.figs,0)/Math.max(1,F.length))+' (1re a '+M(F.filter(e=>e.figs),'tFig1')+' s)');
  const fac={};for(const e of F)fac[e.facon]=(fac[e.facon]||0)+1;L.push('   facons annoncees '+JSON.stringify(fac));}
const E=vole.filter(e=>e.type==='E'),R=vole.filter(e=>e.type==='R');
bloc('SORTIES VOULUES (V|E), voltige-3 + voltige-8 + voltige-3-1fig',E);
bloc('RACCOURCIS (V|R), les quatre pilotes',R);
bloc('RACCOURCIS (V|R) hors ville',R.filter(e=>e.carte!=='ville'));
L.push('');
/* LES CAUSES, SEPAREES : le depassement d'une sortie voulue, decoupe par ce qui peut l'expliquer */
L.push('== DEPASSEMENT DES SORTIES VOULUES, PAR CLASSE (mediane du depassement, n)');
const cl=(nom,f)=>{const A=E.filter(f),B=E.filter(e=>!f(e));L.push('   '+nom+' : oui '+M(A,'depasse')+' s (n '+A.length+') / non '+M(B,'depasse')+' s (n '+B.length+')');};
cl('decollage en retard de plus de 0,2 s',e=>e.retard>.2);
cl('au moins une figure',e=>e.figs>0);
cl('deux figures ou plus',e=>e.figs>1);
cl('reacteur plus de 20 % du vol',e=>e.partNitro>.2);
cl('facon annoncee plane (reacteur)',e=>/lane/.test(e.facon));
cl('volant exterieur tenu plus de 0,3 s apres le decollage',e=>e.lacheExt>.3);
cl('ecart a l\'axe au plus loin > 2 demi-largeurs',e=>e.latMax>2*e.rh);
cl('pose loin du centre (|lat| > demi-largeur/2)',e=>Math.abs(e.latPose)>e.rh/2);
cl('descente apres le retour > 1 s',e=>e.descente>1);
L.push('');
/* les phases : combien de temps dehors (decollage -> au plus loin -> au-dessus de la route -> pose), sorties voulues contre raccourcis hors ville */
for(const [n,F] of [['sorties voulues',E],['raccourcis hors ville',R.filter(e=>e.carte!=='ville')]]){
  const A=F.filter(e=>e.tRetour!=null&&!e.mort);
  L.push('== PHASES ('+n+', poses, n '+A.length+') : au plus loin a '+M(A,'tLatMax')+' s, retour au-dessus a '+M(A,'tRetour')+' s, pose a '+M(A,'duree')+' s ; annonce '+M(A,'vol')+' s');
  L.push('   aller '+r2(med(A.map(e=>e.tLatMax)))+' s ; revenir '+r2(med(A.map(e=>e.tRetour-e.tLatMax)))+' s ; descendre '+r2(med(A.map(e=>e.descente)))+' s ; ecart au plus loin '+M(A,'latMax')+' m ; hauteur '+M(A,'hMax')+' m');}
/* le depassement selon la duree annoncee (les annonces longues tiennent-elles moins ?) */
L.push('== DEPASSEMENT SELON L\'ANNONCE (sorties voulues)');
for(const [a,b] of [[2.6,2.8],[2.8,3.0],[3.0,3.15],[3.15,3.31]]){const F=E.filter(e=>e.vol>=a&&e.vol<b);L.push('   annonce '+a+'–'+b+' s : n '+F.length+' ; depassement median '+M(F,'depasse')+' ; morts jauge vide '+pc(F.filter(e=>e.mort==='vide').length,F.length));}
const txt=L.join('\n')+'\n';fs.writeFileSync(path.join(__dirname,'sorties','q1-seconde.txt'),txt);console.log(L.slice(0,40).join('\n'));
