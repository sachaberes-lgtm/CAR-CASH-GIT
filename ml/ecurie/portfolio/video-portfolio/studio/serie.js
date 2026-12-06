#!/usr/bin/env node
/* ===== LE MODE SERIE (6/12/2026, studio de la video portfolio : les cent crashs de ch5) =====
   Fabrique un plan par course a partir d'un MODELE et d'une LISTE, puis on les tourne un par un (file du studio, un tournage a la fois).
   La liste : [{"rejeu": "x-g6000740", "mort_s": 41.37, "nom": "…", "sortie": {…} (facultatif : remplace celle du modele)}, …]
   ou un objet {"morts": [...]} (cent-crashs.json du casting : champs rejeu / t ou mort_s).
   Le modele : un plan normal SANS voitures ni temps ; il dit "avant" (s avant la mort, 1,5) et "duree" (2) ; chaque plan de camera garde sa
   cible "voiture" (remplacee par le rejeu). Le temps : de mort - avant a mort - avant + duree, temps reel (ou "ralenti": 0.5).
   usage : node serie.js <liste.json> <modele.json> --sortie <dossier des plans> [--de 0] [--a 100]
   puis   : $VIDEO_LABO/studio/file/file.sh 1 <dossier>/*.json   (ou tourner.js plan par plan) */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(A.length<2){console.log('usage : node serie.js <liste.json> <modele.json> --sortie <dossier> [--de 0] [--a 100]');process.exit(1);}
const lj=JSON.parse(fs.readFileSync(A[0],'utf8')),M=JSON.parse(fs.readFileSync(A[1],'utf8')),D=opt('sortie',null);
if(!D){console.log('--sortie obligatoire');process.exit(1);}
const L=(Array.isArray(lj)?lj:(lj.morts||lj.liste||[])).map(x=>({rejeu:x.rejeu,mort:+(x.mort_s!=null?x.mort_s:x.t),nom:x.nom||x.pilote||'',sortie:x.sortie||null}));
const de=+opt('de',0),a=+opt('a',L.length);fs.mkdirSync(D,{recursive:true});
const avant=M.avant!=null?M.avant:1.5,duree=M.duree||2,vit=M.ralenti||1;let n=0;const manque=[];
L.slice(de,a).forEach((x,k)=>{
  if(!x.rejeu||!(x.mort>0)){manque.push(de+k);return;}
  const p=JSON.parse(JSON.stringify(M)),i=de+k,nom=('serie-'+String(i).padStart(3,'0')+'-'+x.rejeu).replace(/[^\w-]/g,'');
  p.nom=nom;p.note=(M.note||'serie')+' · '+x.rejeu+' · mort a '+x.mort+' s'+(x.nom?' · '+x.nom:'');
  p.voitures=[Object.assign({rejeu:x.rejeu},M.voiture||{})];p.hote=x.rejeu;p.duree=duree;
  const c0=Math.max(0,x.mort-avant);p.temps=[{a:0,course:+c0.toFixed(4)},{a:duree,course:+(c0+duree*vit).toFixed(4)}];
  p.plans=(M.plans||[{de:0,a:duree,camera:'poursuite',cible:'voiture'}]).map(q=>Object.assign({},q,{cible:q.cible==='voiture'||!q.cible?x.rejeu:q.cible}));
  if(x.sortie)p.sortie=Object.assign({},p.sortie||{},x.sortie);
  delete p.avant;delete p.ralenti;delete p.voiture;
  fs.writeFileSync(path.join(D,nom+'.json'),JSON.stringify(p,null,1));n++;});
console.log(n+' plans ecrits dans '+D+(manque.length?' · sans rejeu ou sans instant de mort : '+manque.join(', '):''));
