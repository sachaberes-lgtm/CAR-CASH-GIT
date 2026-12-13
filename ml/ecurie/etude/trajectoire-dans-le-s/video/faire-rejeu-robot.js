/* (5/12/2026) Une course NATURELLE d'un pilote de l'expert, jouee avec la MAIN DE ROBOT, gardee comme REJEU dans un labo a part pour la filmer avec la
   salle de projection (ml/labo/projection.js). C'est ml/ecurie/agents/tmp-voltige/faire-rejeu.js, plus --robot D,A (la main de robot posee dans ce
   processus, comme ml/ecurie/expert/epreuve.js) et --labo <dossier> (le labo a part ; rien ne s'ecrit dans ml/labo). Le rejeu garde les touches :
   la salle de projection les remet image par image, la main n'a donc pas a etre refaite au tournage.
   usage (racine du depot) : node ml/ecurie/etude/trajectoire-dans-le-s/video/faire-rejeu-robot.js <pilote.js> <graine> --labo <dossier> [--robot 3,2] [--id expert] [--tmax 900] */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const LABO=path.resolve(opt('labo',null)||'');if(!opt('labo',null)){console.error('--labo <dossier> obligatoire');process.exit(1);}
process.env.LABO_DIR=LABO;
for(const d of ['journal','cerveaux','rejeux','trajectoires','tampon','videos'])fs.mkdirSync(path.join(LABO,d),{recursive:true});
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const L=require(path.join(RACINE,'ml','labo','labo'));
const src=path.resolve(A[0]),graine=+A[1],id=opt('id','expert'),tmax=+opt('tmax',900),ROBOT=opt('robot',null);
if(ROBOT){const H=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN,q=ROBOT.split(',').map(Number);
  if(!(q.length===2&&Number.isInteger(q[0])&&Number.isInteger(q[1])&&q[0]>=1&&q[0]<=6&&q[1]>=1&&q[1]<=4)){console.error('--robot D,A : deux entiers');process.exit(1);}
  H.decision=q[0];H.appui=q[1];H.repos=q[1];}
const code='cerveaux/'+id+'-pilote.js';fs.copyFileSync(src,path.join(LABO,code));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const r=L.ensilence(()=>{const J=ouvrir({regime:'allege'}),C=charger(path.join(LABO,code));return course(J,C,graine,{tmax:tmax});});
const ligne={id:id,nom:'pilote',sha:require('crypto').createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,12),code:code,etape:'C',generation:0,jeu:Object.assign({},L.versionJeu(),{regime:'allege'}),tmax:tmax};
const rj=L.garder(ligne,{graine:graine,bilan:r.bilan,partie:r.partie,touches:r.touches},['course gardee pour un film (5/12) : '+(ROBOT?'main de robot '+ROBOT:'main humaine')]);
console.log('garde : '+path.join(LABO,'rejeux',L.nomCourse(id,graine)+'.json')+' — palier '+r.bilan.palier+', '+r.bilan.duree_s+' s, '+r.bilan.cause+', '+r.bilan.cartes.join(' > ')+', '+r.bilan.figures_payees+' figures, '+rj.images+' images ; morts '+JSON.stringify(r.bilan.causesMorts||null));
process.exit(0);
