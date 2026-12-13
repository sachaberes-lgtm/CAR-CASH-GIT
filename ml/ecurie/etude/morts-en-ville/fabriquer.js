#!/usr/bin/env node
/* ===== FABRIQUER LE TEXTE D'UN PILOTE AVEC UNE CONFIG D'ESSAI (12/12/2026, etude « morts-en-ville ») =====
   Refait, pour UN pilote, ce que fait texteDe de ml/ecurie/expert/expert.js (recopie : expert.js est un programme, il n'exporte rien) :
   le genome ecrit par ml/evolution/genome.js, le profil remplace par celui de la machine, puis les retouches de la config, dans l'ordre, avec
   les reglages d'expert du pilote ({{cle}} ; un reglage que le pilote n'a pas prend sa valeur de depart, ou celle de --x cle=valeur).
   Une retouche dont le texte cherche n'apparait pas une fois et une seule arrete tout, comme dans expert.js.
   usage (depuis la racine du depot) :
     node ml/ecurie/etude/morts-en-ville/fabriquer.js --config <config.json> --fiche ml/paquet/expert.json --sortie <pilote.js> [--x cle=valeur …] [--gene cle=valeur …]
   ecrit le pilote et affiche son empreinte (celle que l'epreuve redonne dans shaPilote). */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..'),EVO=path.join(RACINE,'ml','evolution');
const Cm=require(path.join(EVO,'commun')),Gn=require(path.join(EVO,'genome'));
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;},tous=k=>A.map((a,i)=>a==='--'+k?A[i+1]:null).filter(Boolean);
const CFG=JSON.parse(fs.readFileSync(path.resolve(RACINE,opt('config')),'utf8')),FICHE=JSON.parse(fs.readFileSync(path.resolve(RACINE,opt('fiche','ml/paquet/expert.json')),'utf8'));
const CFGG=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'},CFG.mutation||{}),GX=CFG.genesExpert||[];
const xRepare=x=>{const r={};for(const b of GX){const v=x&&typeof x[b.cle]==='number'&&isFinite(x[b.cle])?x[b.cle]:b.depart;r[b.cle]=Math.round(Math.min(b.max,Math.max(b.min,v))*1000)/1000;}return r;};
const RE_PROFIL=/const PROFIL=\{\n[\s\S]*?\n\};/g;
const PROFIL_MACHINE='const PROFIL={\n  modele:\'machine\',graine:1,\n  chance:{prend:1,palierMin:REGLAGES.chancePalierMin}\n};';
const genome=JSON.parse(JSON.stringify(FICHE.genome)),x=Object.assign({},FICHE.reglagesExpert||FICHE.x||{});
for(const e of tous('x')){const [k,v]=e.split('=');x[k]=+v;}
for(const e of tous('gene')){const [k,v]=e.split('=');if(!(k in genome.A)){process.stderr.write('gene inconnu : '+k+'\n');process.exit(1);}genome.A[k]=+v;}
const d=Gn.valider(genome,CFGG);if(d)throw new Error('genome non conforme : '+d);
let t=Gn.ecrirePilote(genome,{cfg:CFGG});
const n=(t.match(RE_PROFIL)||[]).length;if(n!==1)throw new Error('le texte du pilote porte '+n+' bloc(s) PROFIL, il en faut un seul');
t=t.replace(RE_PROFIL,()=>PROFIL_MACHINE);
for(const R of CFG.retouches||[]){const k=t.split(R.cherche).length-1;
  if(k!==1)throw new Error('retouche « '+R.nom+' » : le texte cherche apparait '+k+' fois, il en faut une');
  const X=xRepare(x),neuf=R.remplace.replace(/\{\{(\w+)\}\}/g,(m,c)=>{if(!(c in X))throw new Error('retouche « '+R.nom+' » : reglage d\'expert inconnu {{'+c+'}}');return String(X[c]);});
  t=t.replace(R.cherche,()=>neuf);}
const sortie=path.resolve(RACINE,opt('sortie'));fs.mkdirSync(path.dirname(sortie),{recursive:true});fs.writeFileSync(sortie,t);
console.log(JSON.stringify({sha:Gn.shaPilote(t),caracteres:t.length,x:xRepare(x),retouches:(CFG.retouches||[]).map(r=>r.nom),sortie:path.relative(RACINE,sortie).replace(/\\/g,'/')}));
