#!/usr/bin/env node
/* ===== LE PILOTE DE SECOURS DE L'EXPERT (6/12/2026, session ch1 : « le champion de l'expert ne viendra pas cette nuit, prends la version de secours ») =====
   Écrit le texte d'un pilote de la pépinière de la mine tel que ml/ecurie/expert/expert.js le fabriquerait (texteDe), SANS lancer ni lire
   aucune sélection : le génome du témoin (c0025), le profil de main de machine, puis les retouches de config-mine.json avec les réglages d'une
   semence. Rien n'est écrit dans le dépôt ; ml/ecurie/expert n'est pas touché (on lit seulement config-mine.json).
   usage (racine du dépôt) :
     node ml/ecurie/portfolio/video-portfolio/chapitres/1-accroche/outils/pilote-secours.js <n° de semence> <sortie.js>
   n° 0 = « pilote d'élite d'avant (sans aucune retouche) », le pilote de départ de la pépinière ; 1 = « frein 0,6 » ; 3 = « frein 0,45 de loin »…
   La course se joue ensuite à main de robot (3,2) par ml/ecurie/etude/trajectoire-dans-le-s/video/faire-rejeu-robot.js. */
'use strict';
const fs=require('fs'),path=require('path');
const RACINE=path.resolve(__dirname,'..','..','..','..','..','..','..');
const EVO=path.join(RACINE,'ml','evolution');
const Cm=require(path.join(EVO,'commun')),Gn=require(path.join(EVO,'genome'));
const CFG=JSON.parse(fs.readFileSync(path.join(RACINE,'ml','ecurie','expert','config-mine.json'),'utf8'));
/* les mêmes lignes que expert.js (CFGG, PROFIL_MACHINE, xRepare, texteDe) */
const CFGG=Object.assign({},Cm.lireConfig(null),{temoin:'c0025'},CFG.mutation||{});
const RE_PROFIL=/const PROFIL=\{\n[\s\S]*?\n\};/g;
const PROFIL_MACHINE='const PROFIL={\n  modele:\'machine\',graine:1,\n  chance:{prend:1,palierMin:REGLAGES.chancePalierMin}\n};';
const GX=CFG.genesExpert||[];
const xRepare=x=>{const r={};for(const b of GX){const v=x&&typeof x[b.cle]==='number'&&isFinite(x[b.cle])?x[b.cle]:b.depart;r[b.cle]=Math.round(Math.min(b.max,Math.max(b.min,v))*1000)/1000;}return r;};
const n=+process.argv[2],sortie=process.argv[3];
const S=CFG.semences[n];if(!S||!sortie){console.error('usage : pilote-secours.js <n° de semence 0..'+(CFG.semences.length-1)+'> <sortie.js>');process.exit(1);}
if(S.genomeFichier){console.error('semence à fichier de génome : non prise en charge ici');process.exit(1);}
const g=Gn.genomeTemoin(CFGG);for(const k of Object.keys(S.genes||{}))g.A[k]=S.genes[k];Gn.reparer(g,CFGG);
const d=Gn.valider(g,CFGG);if(d)throw new Error('génome non conforme : '+d);
let t=Gn.ecrirePilote(g,{cfg:CFGG});
if((t.match(RE_PROFIL)||[]).length!==1)throw new Error('bloc PROFIL : il en faut un seul');
t=t.replace(RE_PROFIL,()=>PROFIL_MACHINE);
for(const R of (S.sansRetouches?[]:CFG.retouches||[])){const k=t.split(R.cherche).length-1;if(k!==1)throw new Error('retouche « '+R.nom+' » : '+k+' fois');
  const X=xRepare(S.x),neuf=R.remplace.replace(/\{\{(\w+)\}\}/g,(m,c)=>{if(!(c in X))throw new Error('réglage inconnu '+c);return String(X[c]);});t=t.replace(R.cherche,()=>neuf);}
fs.mkdirSync(path.dirname(path.resolve(sortie)),{recursive:true});fs.writeFileSync(sortie,t);
console.log(sortie+' : « '+S.nom+' », '+t.length+' car., sha '+Gn.shaPilote(t).slice(0,12)+(S.sansRetouches?' (sans retouche)':' ; réglages '+JSON.stringify(xRepare(S.x))));
