#!/usr/bin/env node
/* ===== LANCER QUELQUES COURSES NATURELLES, TROIS A LA FOIS AU PLUS (30/11/2026, recopie de figures-et-raccourcis/lancer.js pour l etude « vols annonces ») =====
   usage (racine du depot) : node ml/ecurie/etude/figures-et-raccourcis/lancer.js <pilote> <graine> [<graine> ...]
   <pilote> : le nom d'un fichier de pilotes/ (sans .js). Chaque course : parties/<pilote>/<graine>.json.gz (une course deja faite est sautee).
   Ecrit sorties/lancer-<pilote>.txt (une ligne par course) quand tout est fini. */
'use strict';
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const D=path.relative(process.cwd(),__dirname).split(path.sep).join('/');
const [pil,...gr]=process.argv.slice(2);
const file=gr.slice(),lignes=[];let actives=0;
function suivante(){
  if(!file.length){if(!actives){fs.writeFileSync(path.join(__dirname,'sorties','lancer-'+pil+'.txt'),lignes.join('\n')+'\n');process.exit(0);}return;}
  const g=file.shift(),sortie=D+'/parties/'+pil+'/'+g+'.json.gz';
  if(fs.existsSync(sortie)){lignes.push(g+' deja faite');return suivante();}
  actives++;let out='';
  const p=spawn(process.execPath,['ml/ecurie/etude/delai-de-la-main/naturel/course.js','--pilote',D+'/pilotes/'+pil+'.js','--nom',pil,'--graine',String(g),'--sortie',sortie],{stdio:['ignore','pipe','ignore']});
  p.stdout.on('data',d=>out+=d);
  p.on('close',c=>{actives--;let r={};try{r=JSON.parse(out);}catch(e){}lignes.push(g+' code '+c+' survie '+r.survie_s+' palier '+r.palier+' empreinte '+r.empreinte+' touches '+r.empreinteTouches);suivante();});}
for(let i=0;i<3;i++)suivante();
