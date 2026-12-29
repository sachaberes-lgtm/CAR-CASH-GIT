#!/usr/bin/env node
/* courir.js <pilote.js> <id> <robot D,A | humain> <voiture (index)> <carte|-> <meteo|-> <graine> [graine…] : fait courir un bot sans image, dans le regime max,
   et garde chaque course (rejeu + trajectoire) dans labo/. Une ligne de resultat par course dans labo/courses.jsonl. */
'use strict';
/* UNE graine par programme : la deuxieme course d'affilee garde l'argent de la premiere et ne se rejoue pas a l'identique (29/12, redoutable-g6200044) */
if(process.argv.length>9){console.error('une seule graine par programme');process.exit(1);}
const fs=require('fs'),path=require('path'),crypto=require('crypto'),E=__dirname,[src,id0,robot,voiture,carte,meteo,...graines]=process.argv.slice(2);
process.env.LABO_DIR=E+'/labo';const ML=path.resolve(E,'..','..','ml'),L=require(ML+'/labo/labo'),{HUMAIN}=require(ML+'/bot/doigts');
if(robot!=='humain'){const q=robot.split(',').map(Number);HUMAIN.decision=q[0];HUMAIN.appui=q[1];HUMAIN.repos=q[1];}
const {ouvrir,charger,course}=require(ML+'/bot/piloter'),id=id0.replace(/[^a-z0-9]/gi,'');
for(const d of ['journal','cerveaux'])fs.mkdirSync(E+'/labo/'+d,{recursive:true});
const code='cerveaux/'+id+'-pilote.js';fs.copyFileSync(src,E+'/labo/'+code);
const [J,C]=L.ensilence(()=>[ouvrir({regime:'max'}),charger(E+'/labo/'+code)]);
/* le releve image par image, comme la passe 1 du studio : position, haut de la caisse, mode (1 sol, 2 vol, 3 explosion), km/h, nitro */
const POSE='(function(){const p=carGroup.position,q=carGroup.quaternion;let k=0;try{k=mode==="drive"?Math.round(Math.abs(vA)*3.6*SPD*vitMult()):mode==="fall"?Math.round(volH(fallVel)*3.6*SPD):0;}catch(e){}let n=0;try{n=keys[" "]||keys.Space?1:0;}catch(e){}return [p.x,p.y,p.z,2*(q.x*q.y-q.w*q.z),1-2*(q.x*q.x+q.z*q.z),2*(q.y*q.z+q.w*q.x),mode==="drive"?1:mode==="fall"?2:3,k,n].join(",");})()';
const zlib=require('zlib');let REL=[];
for(const g of graines){REL=[];const t0=Date.now(),r=L.ensilence(()=>course(J,C,+g,{image:(J9)=>{REL.push(J9.ev(POSE));},tmax:600,voiture:+voiture,carte:carte==='-'?null:carte,meteo:meteo==='-'?null:meteo}));
  const ligne={id:id,nom:id,sha:crypto.createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,12),code:code,etape:'C',generation:0,jeu:Object.assign({},L.versionJeu(),{regime:'max'}),tmax:600};
  const rj=L.ensilence(()=>L.garder(ligne,{graine:+g,bilan:r.bilan,partie:r.partie,touches:r.touches},['studio vertical : '+(robot==='humain'?'main humaine':'main de robot '+robot)+', voiture '+voiture]));
  const F=E+'/labo/rejeux/'+L.nomCourse(id,+g)+'.json';
  if(robot!=='humain'){const R=JSON.parse(fs.readFileSync(F,'utf8'));R.main={decision:HUMAIN.decision,appui:HUMAIN.appui,repos:HUMAIN.repos};fs.writeFileSync(F,JSON.stringify(R));}
  fs.writeFileSync(E+'/labo/poses-'+L.nomCourse(id,+g)+'.csv.gz',zlib.gzipSync(REL.join('\n')));
  const o={id,graine:+g,voiture:+voiture,palier:r.bilan.palier,duree:r.bilan.duree_s,cause:r.bilan.cause,cartes:r.bilan.cartes,vmax:rj.fin.vmax,pieces:rj.fin.pieces,calcul_s:Math.round((Date.now()-t0)/1000)};
  fs.appendFileSync(E+'/labo/courses.jsonl',JSON.stringify(o)+'\n');console.log(JSON.stringify(o));}
process.exit(0);
