#!/usr/bin/env node
/* ===== LE CONTROLE DE LA SESSION PRINCIPALE (30/11/2026) : DEUX CHIFFRES DE L'AGENT RECOMPTES PAR UN AUTRE CODE =====
   Ecrit sans reprendre extraire-coups.js ni analyser-coups.js (seule la lecture des fichiers vient de ../murs-des-maps-fermees/commun.js).
   1. La part des coups CONTRES du temoin, au journal des touches (l'agent : 1366 sur 5489, 24,9 %) :
      un coup = une fleche (G ou D) enfoncee puis relachee, partie au sol, aux paliers 4 a 15 ; il est contre si le coup suivant est de l'autre
      cote et part moins de 0,6 s apres son relache, la caisse restee au sol entre les deux.
   2. La part des coups contres de Sacha et du temoin, lus sur le volant LISSE (l'agent : 57,2 % et 28,7 %) :
      un coup = une suite d'echantillons au sol ou |steer| > 0,3 du meme cote ; meme regle des 0,6 s.
   Les definitions ne sont pas mot pour mot celles de l'agent (un coup tenu plus de 0,5 s, les bords de tranche) : un ecart de un a deux
   points est attendu ; un ecart plus grand serait a expliquer.
   usage (depuis la racine du depot) : node ml/ecurie/etude/contre-coups/controle.js    sortie : sorties/controle.txt, stdout */
'use strict';
const fs=require('fs'),path=require('path');
const C=require('../murs-des-maps-fermees/commun');
const TEMOIN=path.join(C.RACINE,'ml','ecurie','etude','echelle-de-bots','handicap-essai','parties','temoin');
const lignes=[],dire=x=>{console.log(x);lignes.push(x);};
/* la caisse est-elle au sol de t0 a t1 (tous les echantillons entre les deux a m = 0) */
function solEntre(E,col,t0,t1){let vu=false;for(const e of E){const t=e[col.t];if(t<t0-.12)continue;if(t>t1+.12)break;vu=true;if(e[col.m]!==0)return false;}return vu;}
function compter(coups,E,col,pal){let n=0,c=0;
  for(let i=0;i<coups.length;i++){const a=coups[i];if(a.fin==null)continue;const p=pal(a.dep);if(p<4||p>15)continue;if(!solEntre(E,col,a.dep,a.dep))continue;
    n++;const b=coups[i+1];if(b&&b.cote===-a.cote&&b.dep-a.fin<.6&&b.dep>=a.fin&&solEntre(E,col,a.dep,b.dep))c++;}
  return [c,n];}
function duJournal(T){const L=T.filter(x=>x[1]==='G'||x[1]==='D').sort((a,b)=>a[0]-b[0]),bas={},coups=[];
  for(const [i,k,b] of L){if(b)bas[k]=i;else if(bas[k]!=null){coups.push({cote:k==='G'?1:-1,dep:bas[k]/60,fin:i/60});bas[k]=null;}}
  return coups.sort((a,b)=>a.dep-b.dep);}
function duVolant(E,col){const coups=[];let cur=null;
  for(let i=0;i<E.length;i++){const e=E[i],s=e[col.m]===0&&Math.abs(e[col.steer])>.3?Math.sign(e[col.steer]):0;
    if(cur&&s!==cur.cote){cur.fin=E[i][col.t];coups.push(cur);cur=null;}
    if(s&&!cur)cur={cote:s,dep:e[col.t],fin:null};}
  return coups;}
function lot(nom,parties,journal){let c=0,n=0;
  for(const q of parties){const p=q.partie,col={};p.cols.forEach((k,i)=>col[k]=i);const pal=C.palierAuTemps(p);
    const coups=journal?duJournal(q.touches||[]):duVolant(p.ech,col),r=compter(coups,p.ech,col,pal);c+=r[0];n+=r[1];}
  dire(nom.padEnd(34)+' : '+c+' contres sur '+n+' coups = '+(100*c/n).toFixed(1)+' %');}
const T=fs.readdirSync(TEMOIN).filter(f=>/\.json\.gz$/.test(f)).sort().map(f=>C.lire(path.join(TEMOIN,f)));
lot('temoin, journal des touches',T,true);
lot('temoin, volant lisse',T,false);
lot('Sacha, volant lisse',C.partiesSacha(),false);
dire('l agent : temoin au journal 1366 sur 5489 (24,9 %) ; temoin lu 1238 sur 4321 (28,7 %) ; Sacha lu 1086 sur 1897 (57,2 %)');
fs.mkdirSync(path.join(__dirname,'sorties'),{recursive:true});fs.writeFileSync(path.join(__dirname,'sorties','controle.txt'),lignes.join('\n')+'\n');
