/* ===== CHAPITRE 2 : COLLER DES PLANS DU STUDIO EN UN FICHIER AUX REGLAGES COMMUNS (6/12/2026, nuit, session ch2) =====
   Pour les essais, en attendant la page de montage avec la charte : les films du studio (H.264, etalonnes par le studio) sont relus par ffmpeg
   bout a bout, en YUV 4:2:0 BT.709 plage limitee (ils le sont deja : aucune conversion de couleur), et reencodes UNE fois avec les arguments
   exacts de reglages/reglages.json (video.ffmpegEntree + video.ffmpegSortie : libx264 slow CRF 14, GOP ferme de 30, avcC de reference).
   Une image cle IDR est forcee a chaque coupe (premiere image de chaque plan). Le WAV a cote : la partition donnee (son/mixer.cjs), sinon un
   silence de la bonne longueur (images x 800 echantillons). Puis reglages/verifier.cjs, et la planche contact (une image par seconde, avec le
   numero d'image du chapitre).
   usage : node coller.cjs <sortie.mp4> <plan1.mp4> <plan2.mp4> … [--partition p.json] [--premiere N] [--rogner 36]   (--premiere : numero de la
           premiere image dans le chapitre, pour la planche ; --rogner : images d'avance coupees au debut de chaque plan, voir plans.js ;
           « plan.mp4::15::30 » : les images d'elan de CE plan, 15 coupees avant et 30 apres) */
'use strict';
const fs=require('fs'),path=require('path'),{execFileSync,spawn}=require('child_process');
const VP=path.resolve(__dirname,'..','..','..');
const R=require(path.join(VP,'reglages','reglages.json')),{verifier}=require(path.join(VP,'reglages','verifier.cjs'));
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const libres=A.filter((a,i)=>!a.startsWith('--')&&!(i>0&&A[i-1].startsWith('--')));
if(libres.length<2){console.error('usage : coller.cjs <sortie.mp4> <plan1.mp4> … [--partition p.json] [--premiere N]');process.exit(1);}
const SORTIE=path.resolve(libres[0]),PREM=+opt('premiere',0),ROG=+opt('rogner',0);
const SPEC=libres.slice(1).map(a=>{const [f,av,ap]=a.split('::');return {f:path.resolve(f),av:av!=null?+av:ROG,ap:ap!=null?+ap:0};}),PLANS=SPEC.map(x=>x.f);
const nb=f=>+execFileSync('ffprobe',['-v','error','-select_streams','v:0','-count_packets','-show_entries','stream=nb_read_packets','-of','csv=p=0',f]).toString().trim();
const NB=PLANS.map(nb),N=SPEC.map((x,i)=>NB[i]-x.av-x.ap),TOTAL=N.reduce((a,b)=>a+b,0);
const coupes=[];let k=0;for(const n of N){coupes.push(k);k+=n;}
console.log('plans : '+PLANS.map((f,i)=>path.basename(f)+' ('+N[i]+')').join(' + ')+' = '+TOTAL+' images');
(async()=>{
  /* 1. relire bout a bout (filtre concat : les images dans l'ordre, sans toucher aux couleurs) -> yuv420p brut -> l'encodeur aux reglages */
  const ent=[];PLANS.forEach(f=>ent.push('-i',f));
  const fc=PLANS.map((_,i)=>'['+i+':v:0]trim=start_frame='+SPEC[i].av+':end_frame='+(NB[i]-SPEC[i].ap)+',setpts=PTS-STARTPTS[v'+i+']').join(';')+';'+PLANS.map((_,i)=>'[v'+i+']').join('')+'concat=n='+PLANS.length+':v=1:a=0,format=yuv420p[v]';
  const lire=spawn('ffmpeg',['-v','error',...ent,'-filter_complex',fc,'-map','[v]','-f','rawvideo','-pix_fmt','yuv420p','-'],{stdio:['ignore','pipe','inherit']});
  const sortieV=SORTIE.replace(/\.mp4$/,'.video.mp4');
  const forcer=['-force_key_frames',coupes.map(i=>(i/60).toFixed(6)).join(',')];
  const enc=spawn('ffmpeg',['-v','error','-y',...R.video.ffmpegEntree,'-i','-',...R.video.ffmpegSortie,...forcer,'-an',sortieV],{stdio:['pipe','inherit','inherit']});
  lire.stdout.pipe(enc.stdin);
  const c=await new Promise(ok=>enc.on('close',ok));if(c!==0){console.error('ECHEC de l\'encodage');process.exit(1);}
  /* 2. le son : la partition (mixer.cjs) ou un silence exact */
  const wavF=SORTIE.replace(/\.mp4$/,'.wav');
  if(opt('partition',null))execFileSync(process.execPath,[path.join(VP,'son','mixer.cjs'),path.resolve(opt('partition')),'--sortie',wavF],{stdio:'inherit',env:process.env});
  else{const n=TOTAL*800,b=Buffer.alloc(58+n*8);let p=0;const s=t=>{b.write(t,p,'latin1');p+=4;},u32=x=>{b.writeUInt32LE(x,p);p+=4;},u16=x=>{b.writeUInt16LE(x,p);p+=2;};
    s('RIFF');u32(50+n*8);s('WAVE');s('fmt ');u32(18);u16(3);u16(2);u32(48000);u32(384000);u16(8);u16(32);u16(0);s('fact');u32(4);u32(n);s('data');u32(n*8);fs.writeFileSync(wavF,b);}
  /* 3. le MP4 du chapitre : la video copiee + l'apercu du son (AAC), comme le serveur des reglages */
  execFileSync('ffmpeg',['-v','error','-y','-i',sortieV,'-i',wavF,'-map','0:v','-map','1:a','-c:v','copy',...R.son.ffmpegSon,'-video_track_timescale','60000','-movflags','+faststart',SORTIE]);
  fs.unlinkSync(sortieV);
  /* 4. le controle commun */
  const v=verifier(SORTIE,{images:TOTAL});fs.writeFileSync(SORTIE.replace(/\.mp4$/,'-verifier.json'),JSON.stringify(v,null,1));
  console.log('verifier.cjs : ok '+v.ok+(v.ok?'':' · '+JSON.stringify(v.erreurs||v).slice(0,600)));
  /* 5. la planche : une image par seconde, numero d'image du chapitre et seconde */
  const plan=SORTIE.replace(/\.mp4$/,'-planche.jpg'),col=4,lignes=Math.ceil(TOTAL/60/col);
  execFileSync('ffmpeg',['-v','error','-y','-i',SORTIE,'-vf',"select='not(mod(n\\,60))',scale=480:-2,drawtext=text='%{eif\\:n*60+"+PREM+"\\:d} · %{eif\\:n\\:d} s':x=8:y=8:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6,tile="+col+'x'+lignes,'-frames:v','1','-fps_mode','vfr',plan]);
  console.log('planche : '+plan);process.exit(v.ok?0:2);
})();
