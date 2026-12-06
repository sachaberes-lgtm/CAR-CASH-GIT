/* ===== LE STUDIO : FAIRE UN REJEU (6/12/2026, session studio de la video portfolio) =====
   Une course NATURELLE d'un pilote, jouee sans ecran et gardee comme REJEU dans le labo du studio (jamais dans ml/labo). C'est
   ml/ecurie/etude/trajectoire-dans-le-s/video/faire-rejeu-robot.js, avec en plus le choix du REGIME du jeu (--regime max par defaut : le
   tournage veut le jeu le plus beau ; la route et les maps tirees dependent du regime, le rejeu le garde et le studio le rejoue dans le meme).
   usage (racine du depot) : node ml/ecurie/portfolio/video-portfolio/studio/faire-rejeu.js <pilote.js> <graine> --labo <dossier>
                             [--id e1] [--tmax 900] [--regime max|allege] [--robot 3,2] [--note "texte"]
   Sortie : <labo>/rejeux/<id>-g<graine>.json, et une ligne « garde : … palier …, … s, … » sur la sortie standard. */
'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(!opt('labo',null)||A.length<2){console.error('usage : faire-rejeu.js <pilote.js> <graine> --labo <dossier> [--id e1] [--tmax 900] [--regime max|allege] [--robot 3,2]');process.exit(1);}
const LABO=path.resolve(opt('labo'));process.env.LABO_DIR=LABO;
for(const d of ['journal','cerveaux','rejeux','trajectoires','tampon','videos'])fs.mkdirSync(path.join(LABO,d),{recursive:true});
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const L=require(path.join(RACINE,'ml','labo','labo'));
const src=path.resolve(A[0]),graine=+A[1],id=String(opt('id','e1')).replace(/[^a-z0-9]/gi,''),tmax=+opt('tmax',900),ROBOT=opt('robot',null),REGIME=opt('regime','max')==='allege'?'allege':'max';
if(!Number.isInteger(graine)){console.error('graine illisible');process.exit(1);}
if(ROBOT){const H=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN,q=ROBOT.split(',').map(Number);
  if(!(q.length===2&&Number.isInteger(q[0])&&Number.isInteger(q[1])&&q[0]>=1&&q[0]<=6&&q[1]>=1&&q[1]<=4)){console.error('--robot D,A : deux entiers');process.exit(1);}
  H.decision=q[0];H.appui=q[1];H.repos=q[1];}
const code='cerveaux/'+id+'-pilote.js';fs.copyFileSync(src,path.join(LABO,code));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const r=L.ensilence(()=>{const J=ouvrir({regime:REGIME}),C=charger(path.join(LABO,code));return course(J,C,graine,{tmax:tmax});});
const ligne={id:id,nom:'pilote',sha:crypto.createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,12),code:code,etape:'C',generation:0,
  jeu:Object.assign({},L.versionJeu(),{regime:REGIME}),tmax:tmax};
const pourquoi=['studio de la video portfolio : '+(ROBOT?'main de robot '+ROBOT:'main humaine')+', regime '+REGIME+', pilote '+path.relative(RACINE,src).split(path.sep).join('/')+(opt('note',null)?' ; '+opt('note'):'')];
const rj=L.garder(ligne,{graine:graine,bilan:r.bilan,partie:r.partie,touches:r.touches},pourquoi);
/* (6/12, main de robot) la main dans un champ du rejeu : le studio rejoue a sa cadence (main-du-rejeu.js ; a defaut, il la lit dans « pourquoi ») */
if(ROBOT){const H9=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN,F9=path.join(LABO,'rejeux',L.nomCourse(id,graine)+'.json');
  try{const R9=JSON.parse(fs.readFileSync(F9,'utf8'));R9.main={decision:H9.decision,appui:H9.appui,repos:H9.repos};fs.writeFileSync(F9,JSON.stringify(R9));}catch(e){console.error('main non ecrite dans le rejeu : '+e.message);}}
console.log('garde : rejeux/'+L.nomCourse(id,graine)+'.json — palier '+r.bilan.palier+', '+r.bilan.duree_s+' s, '+r.bilan.cause+', '+(r.bilan.cartes||[]).join(' > ')+', '+r.bilan.figures_payees+' figures, '+rj.images+' images');
process.exit(0);
