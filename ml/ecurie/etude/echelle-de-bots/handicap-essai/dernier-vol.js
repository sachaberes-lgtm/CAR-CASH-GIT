#!/usr/bin/env node
/* ===== LE DERNIER VOL DE CHAQUE PARTIE (28/11/2026, etude « l'echelle de bots », le concepteur de l'essai du handicap) =====
   Lecture seule, aucune course : pour chaque partie des joueurs (ml/bot/etalon) et pour les 20 parties de c0025
   (ml/ecurie/agents/tmp-voltige/note-voltige4-t900.json), le vol ou la partie meurt, lu par volsDe (ml/bot/voltige.js) :
   sa duree, la map, le cote (interieur du virage ou non), les figures lancees pendant ce vol, le temps depuis le vol d'avant.
   usage : node ml/ecurie/etude/echelle-de-bots/handicap-essai/dernier-vol.js   (depuis la racine du depot) */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const {partiesJoueurs,finVraie}=require(path.join(RACINE,'ml','bot','mesures'));
const {volsDe}=require(path.join(RACINE,'ml','bot','voltige'));
/* (relecteur, 28/11 soir) les 6 parties de Sacha du 28/11 sont lues aussi : elles attendent dans ../parties-28-11 la fin de la vague */
const DD=[path.join(RACINE,'ml','bot','etalon'),path.join(__dirname,'..','parties-28-11')];
const lus=[];for(const D of DD)for(const x of fs.readdirSync(D).filter(x=>/^cashcar-parties-.*\.json$/.test(x)).sort())lus.push({nom:x,j:JSON.parse(fs.readFileSync(path.join(D,x),'utf8'))});
const PJ=partiesJoueurs(lus).parties;
const doigt=c=>{const k=(c.cols||[]).indexOf('doigt');return k>=0&&c.ech.some(e=>e[k]);};
function ligne(qui,c){
  c=finVraie(c);const V=volsDe(c),fin=c.fin&&c.fin.t,morts=V.filter(v=>v.mort!=null);let d=morts.length?morts[morts.length-1]:null;
  if(d&&fin-(d.t+d.duree)>1)d=null;   /* la derniere mort en vol est celle d'avant la seconde chance : la partie finit au sol */
  const poses=V.filter(v=>v.mort==null),avant=d?poses.filter(v=>v.tPose<=d.t):[];
  const racc=poses.filter(v=>v.gain>=60).length,min=fin/60;
  return [qui,(+fin).toFixed(1),d?d.mort:'(au sol)',d?d.carte:'-',d?d.duree:'-',d?(d.interieur==null?'droit':d.interieur?'interieur':'exterieur'):'-',d?d.figs.length:'-',
    d&&avant.length?(d.t-avant[avant.length-1].tPose).toFixed(1):'-',V.length,(racc/min).toFixed(2),(V.reduce((a,v)=>a+v.figs.length,0)/min).toFixed(2)].join(' | ');}
const L=['qui | duree s | cause | map | duree du dernier vol s | cote de la sortie | figures dans ce vol | s depuis la pose d avant | vols | raccourcis/min | figures/min'];
for(const c of PJ)L.push(ligne(doigt(c)?'Leo':'Sacha',c));
const N=JSON.parse(fs.readFileSync(path.join(RACINE,'ml','ecurie','agents','tmp-voltige','note-voltige4-t900.json'),'utf8'));
for(const p of N.parties)L.push(ligne('c0025',p.partie||p));
fs.writeFileSync(path.join(__dirname,'sortie-dernier-vol.txt'),L.join('\n')+'\n');
console.log(L.join('\n'));
