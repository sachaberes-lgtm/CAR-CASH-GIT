#!/usr/bin/env node
/* ===== LE MONTAGE DU CHAPITRE 1 (6/12/2026, session ch1 : « le fichier du chapitre entier, sans musique, à la durée exacte ») =====
   Met bout à bout, à l'image près, les films du studio (et le logo) selon montage.json, pose PALIER 30 et sort la bobine du chapitre,
   sa planche contact (une image par seconde) et un contrôle (nombre d'images, durée). Un plan dont le film n'existe pas encore devient un
   CARTON (noir #07050f, nom du plan en gris) : la bobine a toujours ses 1 500 images, et on voit ce qui manque.
   Les chemins des films sont relatifs à $VIDEO_LABO (rien de personnel dans le dépôt). Aucun son : les sons du jeu sont posés à part.
   usage (racine du dépôt) :
     VIDEO_LABO=<labo commun> node ml/ecurie/portfolio/video-portfolio/chapitres/1-accroche/outils/monter.js <montage.json> <sortie.mp4>
        [--de <image>] [--a <image>]   (une partie seulement : l'essai de 10 s)
   Sortie : <sortie.mp4> (H.264 High, CRF 14, 1920 × 1080, 60 i/s), <sortie>-planche.jpg, <sortie>-controle.json. */
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const VL=process.env.VIDEO_LABO;if(!VL||!A[0]||!A[1]){console.error('usage : VIDEO_LABO=… monter.js <montage.json> <sortie.mp4> [--de N] [--a N]');process.exit(1);}
const RACINE=path.resolve(__dirname,'..','..','..','..','..','..','..');
const M=JSON.parse(fs.readFileSync(A[0],'utf8')),IPS=M.ips||60,W=1920,H=1080,FOND='0x07050f';
/* la police du jeu : FreeType (drawtext) ne lit pas le woff2 ; il est converti une fois en TTF dans le labo (fontTools), hors du dépôt */
const WOFF=path.join(RACINE,'VERSION PRINCIPALE','assets','fonts','pressstart2p.woff2'),POLICE=path.join(VL,'ch1','police','pressstart2p.ttf');
if(!fs.existsSync(POLICE)){fs.mkdirSync(path.dirname(POLICE),{recursive:true});
  execFileSync('python3',['-c','import sys;from fontTools.ttLib import TTFont;f=TTFont(sys.argv[1]);f.flavor=None;f.save(sys.argv[2])',WOFF,POLICE]);}
const DE=+opt('de',0),AA=+opt('a',M.total);
const SORTIE=path.resolve(A[1]),BASE=SORTIE.replace(/\.(mp4|mov)$/,'');
const esc=s=>String(s).replace(/\\/g,'\\\\').replace(/:/g,'\\:').replace(/'/g,"\u2019").replace(/%/g,'\\%');
const escChemin=s=>s.replace(/\\/g,'/').replace(/:/g,'\\:').replace(/'/g,"\\'");

/* les plans, contrôlés bout à bout */
let attendu=0;for(const p of M.plans){if(p.de!==attendu)throw new Error('plan '+p.id+' : commence à '+p.de+', attendu '+attendu);attendu=p.a;}
if(attendu!==M.total)throw new Error('les plans finissent à '+attendu+', le chapitre a '+M.total+' images');

const entrees=[],filtres=[],morceaux=[],rapport=[];
for(const p of M.plans){
  const de=Math.max(p.de,DE),a=Math.min(p.a,AA),n=a-de;if(n<=0)continue;
  const src=p.source||{},f=src.film?path.join(VL,src.film):null,k=morceaux.length;
  if(f&&fs.existsSync(f)){
    const i0=(src.image||0)+(de-p.de);entrees.push('-i',f);const e=entrees.filter(x=>x==='-i').length-1;
    filtres.push(`[${e}:v]trim=start_frame=${i0}:end_frame=${i0+n},setpts=PTS-STARTPTS,scale=${W}:${H}:flags=lanczos,fps=${IPS},format=yuv420p,setsar=1[m${k}]`);
    rapport.push({plan:p.id,images:[de,a-1],film:src.film,depuis:i0});
  }else{
    filtres.push(`color=c=${FOND}:s=${W}x${H}:r=${IPS}:d=${(n/IPS).toFixed(6)},trim=end_frame=${n},format=yuv420p,setsar=1,`+
      `drawtext=fontfile='${escChemin(POLICE)}':text='${esc(p.id+' · '+(p.nom||''))}':fontsize=28:fontcolor=0x5a5280:x=(w-tw)/2:y=(h-th)/2,`+
      `drawtext=fontfile='${escChemin(POLICE)}':text='${esc('a venir : '+(src.film||'film a tourner'))}':fontsize=14:fontcolor=0x3a3460:x=(w-tw)/2:y=h/2+40[m${k}]`);
    rapport.push({plan:p.id,images:[de,a-1],carton:true,manque:src.film||null});
  }
  morceaux.push(`[m${k}]`);
}
filtres.push(`${morceaux.join('')}concat=n=${morceaux.length}:v=1:a=0[bob]`);
/* PALIER 30 : coin bas droit, zone sûre 5 %, fondu d'entrée de 8 images et de sortie de 16 ; n = image de la bobine, décalée de DE */
let fin='[bob]';
for(const t of M.textes||[]){const d=t.de-DE,f=t.a-DE,fe=t.fonduEntree||8,fs_=t.fonduSortie||16;
  const al=`if(lt(n\\,${d+fe})\\,(n-${d})/${fe}\\,if(gt(n\\,${f-fs_})\\,(${f}-n)/${fs_}\\,1))`;
  filtres.push(`${fin}drawtext=fontfile='${escChemin(POLICE)}':text='${esc(t.texte)}':fontsize=${t.taille||26}:fontcolor=white:`+
    `shadowcolor=0x07050f@0.45:shadowx=3:shadowy=3:x=w-tw-${t.margeX||96}:y=h-th-${t.margeY||70}:alpha='${al}':enable='between(n\\,${d}\\,${f-1})'[t${filtres.length}]`);
  fin=`[t${filtres.length-1}]`;}
const args=['-hide_banner','-loglevel','error','-y',...entrees,'-filter_complex',filtres.join(';'),'-map',fin,
  '-c:v','libx264','-profile:v','high','-preset','slow','-crf','14','-g','60','-pix_fmt','yuv420p','-r',String(IPS),'-movflags','+faststart','-an',SORTIE];
fs.mkdirSync(path.dirname(SORTIE),{recursive:true});
execFileSync('ffmpeg',args,{stdio:['ignore','inherit','inherit']});
/* le contrôle : nombre d'images réel */
const nb=+execFileSync('ffprobe',['-v','error','-count_frames','-select_streams','v:0','-show_entries','stream=nb_read_frames','-of','csv=p=0',SORTIE]).toString().trim();
const ctl={sortie:path.basename(SORTIE),images:nb,attendu:AA-DE,duree_s:+(nb/IPS).toFixed(4),de:DE,a:AA,plans:rapport};
fs.writeFileSync(BASE+'-controle.json',JSON.stringify(ctl,null,1));
/* la planche : une image par seconde (la première de chaque seconde), numéro d'image incrusté */
const n1=Math.ceil(nb/IPS),col=5,lig=Math.ceil(n1/col);
execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',SORTIE,'-vf',
  `select='not(mod(n\\,${IPS}))',drawtext=fontfile='${escChemin(POLICE)}':text='%{eif\\:n*${IPS}+${DE}\\:d}':fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6:x=12:y=12,scale=384:216,tile=${col}x${lig}:padding=4:color=black`,
  '-frames:v','1','-q:v','3',BASE+'-planche.jpg']);
console.log(JSON.stringify({images:nb,attendu:AA-DE,juste:nb===AA-DE,cartons:rapport.filter(r=>r.carton).map(r=>r.plan)}));
