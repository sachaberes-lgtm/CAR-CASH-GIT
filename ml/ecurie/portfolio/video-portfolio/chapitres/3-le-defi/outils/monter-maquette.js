/* ===== LE FOND DE LA MAQUETTE (6/12/2026, session ch3 : « le jeu d'abord ») =====
   Colle les vrais films du jeu (salle de projection, 1280 × 720, 60 i/s) en un seul fond de 1 800 images exactement, d'après
   animatique/montage-maquette.json : [{debut, fin, film, t0, vitesse}] (images du chapitre [debut, fin), le film source, la seconde du film
   où le plan commence, la vitesse : 0,35 = ralenti). Le fond sort en H.264 1280 × 720, une image clé toutes les 10 (pour que la page
   cherche vite chaque image). Rien n'est gardé image par image sur le disque.
   usage : VIDEO_LABO=<labo> node outils/monter-maquette.js   → <labo>/ch3/fond-maquette.mp4 */
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const LABO=process.env.VIDEO_LABO;if(!LABO){console.error('VIDEO_LABO manque');process.exit(1);}
const ICI=path.join(__dirname,'..'),M=JSON.parse(fs.readFileSync(path.join(ICI,'animatique','montage-maquette.json'),'utf8'));
const VID=path.join(LABO,'ch3','projo','videos'),SORTIE=path.join(LABO,'ch3','fond-maquette.mp4');
/* une entrée par plan, ouverte à sa seconde (-ss avant -i : ffmpeg saute à l'image clé d'avant puis décode jusqu'à la seconde exacte) */
const entrees=[];/* un film du studio se donne par son chemin dans <labo>/ch3/ (« tournage/ch3-c2c3/ch3-c2c3.mp4 ») ; sinon c'est un film de la salle de projection */
M.plans.forEach(p=>{const f=p.film.includes('/')?path.join(LABO,'ch3',p.film):path.join(VID,p.film+'.webm');if(!fs.existsSync(f)){console.error('film absent : '+f);process.exit(1);}entrees.push('-ss',p.t0.toFixed(4),'-i',f);});
let att=0;const filtres=[],noms=[];
M.plans.forEach((p,k)=>{
  if(p.debut!==att){console.error('trou ou chevauchement avant le plan '+k+' (image '+p.debut+', attendu '+att+')');process.exit(1);}
  const n=p.fin-p.debut,v=p.vitesse||1,d=(n/60)*v+0.2;
  filtres.push('['+k+':v]trim=duration='+d.toFixed(4)+',setpts=(PTS-STARTPTS)/'+v+',fps=60,scale=1280:720:flags=bicubic,setsar=1,trim=end_frame='+n+',setpts=PTS-STARTPTS[s'+k+']');
  noms.push('[s'+k+']');att=p.fin;});
if(att!==1800){console.error('le montage finit à '+att+', pas à 1800');process.exit(1);}
filtres.push(noms.join('')+'concat=n='+noms.length+':v=1:a=0[f]');
const args=['-y','-hide_banner','-loglevel','error'].concat(entrees,['-filter_complex',filtres.join(';'),'-map','[f]','-frames:v','1800','-r','60',
  '-c:v','libx264','-preset','medium','-crf','17','-g','10','-pix_fmt','yuv420p','-an',SORTIE]);
execFileSync('ffmpeg',args,{stdio:'inherit'});
const n=execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames,width,height,r_frame_rate','-of','csv=p=0',SORTIE]).toString().trim();
console.log('fond : '+SORTIE+' · '+n+' · '+(fs.statSync(SORTIE).size/1e6).toFixed(1)+' Mo');
