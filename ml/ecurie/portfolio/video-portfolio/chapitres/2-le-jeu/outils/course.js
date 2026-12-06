/* ===== CHAPITRE 2 : JOUER UNE COURSE ET LA GARDER COMME REJEU (6/12/2026, session ch2 de la video portfolio) =====
   Le chapitre 2 ne montre qu'une voiture a la fois : il lui faut une longue course (palier 1 a 30, toutes les maps, un beau saut) jouee
   sans ecran, gardee comme REJEU pour le studio. C'est studio/faire-rejeu.js (branche du studio) recopie a la profondeur de ce dossier :
   regime max par defaut (celui du tournage), main de robot possible (--robot 3,2, posee dans le processus, sans toucher a ml/bot).
   UN PROCESSUS NEUF PAR COURSE (constat du casting : dans un meme processus, seule la premiere course se rejoue au bit pres).
   usage (racine du depot) :
     node ml/ecurie/portfolio/video-portfolio/chapitres/2-le-jeu/outils/course.js <pilote.js> <graine> --labo <dossier> [--id x] [--tmax 600]
          [--regime max|allege] [--robot 3,2]
   Sortie : <labo>/rejeux/<id>-g<graine>.json, <labo>/trajectoires/<id>-g<graine>.json.gz, et une ligne de bilan en JSON sur la sortie. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(!opt('labo',null)||A.length<2){console.error('usage : course.js <pilote.js> <graine> --labo <dossier> [--id x] [--tmax 600] [--regime max|allege] [--robot 3,2]');process.exit(1);}
const LABO=path.resolve(opt('labo'));process.env.LABO_DIR=LABO;
for(const d of ['journal','cerveaux','rejeux','trajectoires','tampon','videos'])fs.mkdirSync(path.join(LABO,d),{recursive:true});
const RACINE=path.resolve(__dirname,'..','..','..','..','..','..','..');
const L=require(path.join(RACINE,'ml','labo','labo'));
const src=path.resolve(A[0]),graine=+A[1],id=String(opt('id','c')).replace(/[^a-z0-9]/gi,''),tmax=+opt('tmax',600),ROBOT=opt('robot',null),REGIME=opt('regime','max')==='allege'?'allege':'max';
if(!Number.isInteger(graine)){console.error('graine illisible');process.exit(1);}
if(ROBOT){const H=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN,q=ROBOT.split(',').map(Number);
  if(!(q.length===2&&q.every(Number.isInteger))){console.error('--robot D,A : deux entiers');process.exit(1);}
  H.decision=q[0];H.appui=q[1];H.repos=q[1];}
const code='cerveaux/'+id+'-pilote.js';fs.copyFileSync(src,path.join(LABO,code));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const t0=Date.now();
const r=L.ensilence(()=>{const J=ouvrir({regime:REGIME}),C=charger(path.join(LABO,code));return course(J,C,graine,{tmax:tmax});});
const ligne={id:id,nom:'pilote',sha:crypto.createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,12),code:code,etape:'C',generation:0,
  jeu:Object.assign({},L.versionJeu(),{regime:REGIME}),tmax:tmax};
L.garder(ligne,{graine:graine,bilan:r.bilan,partie:r.partie,touches:r.touches},
  ['chapitre 2 de la video portfolio : '+(ROBOT?'main de robot '+ROBOT:'main humaine')+', regime '+REGIME+', pilote '+path.relative(RACINE,src).split(path.sep).join('/')]);
const b=r.bilan;
console.log(JSON.stringify({id:id,graine:graine,rejeu:'rejeux/'+L.nomCourse(id,graine)+'.json',regime:REGIME,main:ROBOT?'robot '+ROBOT:'humaine',
  palier:b.palier,duree_s:b.duree_s,cause:b.cause,cartes:b.cartes,figures_payees:b.figures_payees,raccourcis:b.raccourcis,chancePrise:!!b.chancePrise,
  images:b.images,ms:Date.now()-t0}));
process.exit(0);
