/* (6/12/2026) LES PHOTOS « MULTIJOUEUR », etape 1 : une course d'un pilote sur une map IMPOSEE (la mer de nuages par defaut), gardee comme REJEU
   (touches + trajectoire) dans un labo a part. Plusieurs pilotes sur la MEME graine et la MEME map roulent sur la meme route : leurs trajectoires
   peuvent alors etre posees ensemble dans une seule image (photographier.js). C'est faire-rejeu-robot.js (ml/ecurie/etude/trajectoire-dans-le-s/video)
   avec --carte et --meteo. Le jeu ne change pas ; rien ne s'ecrit dans ml/labo.
   usage (racine du depot) : node ml/ecurie/portfolio/outils/photos-multijoueur/jouer-nuages.js <pilote.js> <graine> --labo <dossier> --id <nom>
                             [--carte nuages] [--meteo aprem] [--robot 3,2] [--tmax 150] */
'use strict';
const fs=require('fs'),path=require('path');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(!opt('labo',null)||!opt('id',null)){console.error('--labo <dossier> et --id <nom> obligatoires');process.exit(1);}
const LABO=path.resolve(opt('labo'));process.env.LABO_DIR=LABO;
for(const d of ['journal','cerveaux','rejeux','trajectoires','tampon','videos'])fs.mkdirSync(path.join(LABO,d),{recursive:true});
const RACINE=path.resolve(__dirname,'..','..','..','..','..');
const L=require(path.join(RACINE,'ml','labo','labo'));
const src=path.resolve(A[0]),graine=+A[1],id=String(opt('id')).replace(/[^a-z0-9]/gi,''),tmax=+opt('tmax',150),ROBOT=opt('robot',null);
const carte=opt('carte','nuages'),meteo=opt('meteo',null);
if(ROBOT){const H=require(path.join(RACINE,'ml','bot','doigts')).HUMAIN,q=ROBOT.split(',').map(Number);
  if(!(q.length===2&&Number.isInteger(q[0])&&Number.isInteger(q[1])&&q[0]>=1&&q[0]<=6&&q[1]>=1&&q[1]<=4)){console.error('--robot D,A : deux entiers');process.exit(1);}
  H.decision=q[0];H.appui=q[1];H.repos=q[1];}
const code='cerveaux/'+id+'-pilote.js';fs.copyFileSync(src,path.join(LABO,code));
const {ouvrir,charger,course}=require(path.join(RACINE,'ml','bot','piloter'));
const r=L.ensilence(()=>{const J=ouvrir({regime:'allege'}),C=charger(path.join(LABO,code));return course(J,C,graine,{tmax:tmax,carte:carte,meteo:meteo});});
const ligne={id:id,nom:'pilote',sha:require('crypto').createHash('sha1').update(fs.readFileSync(src)).digest('hex').slice(0,12),code:code,etape:'C',generation:0,
  jeu:Object.assign({},L.versionJeu(),{regime:'allege'}),tmax:tmax};
const rj=L.garder(ligne,{graine:graine,bilan:r.bilan,partie:r.partie,touches:r.touches},['photos multijoueur (6/12) : map '+carte+(meteo?' '+meteo:'')+', '+(ROBOT?'main de robot '+ROBOT:'main humaine')]);
console.log(id+' : palier '+r.bilan.palier+', '+r.bilan.duree_s+' s, '+r.bilan.cause+', '+r.bilan.cartes.join(' > ')+', '+r.bilan.pieces+' pieces, '+rj.images+' images');
process.exit(0);
