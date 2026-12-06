#!/usr/bin/env node
/* ===== CHAPITRE 6 : RENDRE L'ANIMATIQUE EN VIDEO (6/12/2026, session ch6) =====
   Un serveur local (127.0.0.1) sert le depot ; un navigateur sans fenetre (profil neuf, muet) ouvre index.html?rendu=1&de=&a=, dessine chaque image
   et l'envoie (JPEG) ; elles vont DIRECTEMENT dans ffmpeg (aucune image sur le disque). A la fin, la page envoie la liste des sons : ce script
   fabrique la piste temoin (tic-tac des vraies decisions, chocs, note grave, et un battement a 174 BPM la ou hypervitesse sera posee).
   usage, SOUS LE VERROU (dans la meme commande) :
     /Users/.../verrou-banc.sh prendre ch6 ; node rendre.js --sortie <dossier> [--de 0 --a 3000] [--nav <chrome>] ; /Users/.../verrou-banc.sh rendre
   Sortie : <dossier>/animatique-ch6-<de>-<a>.mp4 (image seule) puis, si de=0 et a=3000, animatique-ch6.mp4 (image + son) et planche-ch6.png
   (une image par seconde). */
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),{spawn,execFileSync}=require('child_process');
const NAV=require('../../../../outils/video-mosaique/navigateur.js');
const A=process.argv.slice(2),opt=(k,d)=>{const i=A.indexOf('--'+k);return i>=0?A[i+1]:d;};
const RACINE=path.resolve(__dirname,'..','..','..','..','..','..','..');
const SORTIE=path.resolve(opt('sortie','.')),DE=+opt('de',0),AA=+opt('a',3000),PLANCHE=A.includes('--planche');  /* --planche : seulement planche-ch6.png (une image par seconde), sans film */
const CHROME=opt('nav','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');
fs.mkdirSync(SORTIE,{recursive:true});
const film=path.join(SORTIE,'animatique-ch6-'+DE+'-'+AA+'.mp4');
const ff=PLANCHE?null:spawn('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-',
  '-c:v','libx264','-preset','medium','-crf','18','-pix_fmt','yuv420p','-r','60','-movflags','+faststart',film],{stdio:['pipe','inherit','inherit']});
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.woff2':'font/woff2','.json':'application/json'};
let n=0,sons=null,params=null,t0=Date.now(),N=null;
const fin=(code)=>{try{NAV.fermer(N);}catch(e){}try{serveur.close();}catch(e){}process.exitCode=code;};
const serveur=http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x');
  if(q.method==='POST'){const morceaux=[];q.on('data',d=>morceaux.push(d));q.on('end',()=>{const b=Buffer.concat(morceaux);
    if(u.pathname==='/image'){const f=+u.searchParams.get('f');if(f!==DE+n){console.error('image hors d\'ordre',f,DE+n);r.writeHead(500).end();return;}
      n++;const ok=ff.stdin.write(b);const rep=()=>r.writeHead(200).end('ok');ok?rep():ff.stdin.once('drain',rep);
      if(n%300===0)console.error('  '+(DE+n)+' images, '+((Date.now()-t0)/1000).toFixed(0)+' s');return;}
    if(u.pathname==='/planche'){fs.writeFileSync(path.join(SORTIE,'planche-ch6.png'),b);r.writeHead(200).end('ok');console.error('planche : '+path.join(SORTIE,'planche-ch6.png')+' ('+b.length+' octets)');clearTimeout(garde);setTimeout(()=>fin(0),200);return;}
    if(u.pathname==='/fin'){const j=JSON.parse(b.toString());sons=j.sons;params=j.params;r.writeHead(200).end('ok');ff.stdin.end();return;}
    r.writeHead(404).end();});return;}
  const f=path.join(RACINE,decodeURIComponent(u.pathname));if(!f.startsWith(RACINE)){r.writeHead(403).end();return;}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404).end();return;}r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'}).end(d);});
});
/* tout s'arrete au bout de 9 minutes (le verrou du banc est repris a 15) */
const garde=setTimeout(()=>{console.error('trop long : arret');try{ff.kill('SIGKILL');}catch(e){}fin(2);},9*60*1000);
serveur.listen(0,'127.0.0.1',async()=>{
  const port=serveur.address().port;
  const url='http://127.0.0.1:'+port+'/ml/ecurie/portfolio/video-portfolio/chapitres/6-expert/animatique/index.html?'+(PLANCHE?'planche=1':'rendu=1&de='+DE+'&a='+AA);
  N=await NAV.lancer(CHROME,path.join(SORTIE,'profil-'+process.pid),url,'1920,1080');
});
if(ff)ff.on('close',code=>{
  clearTimeout(garde);NAV.fermer(N);serveur.close();
  console.error('film : '+film+' ('+n+' images, '+((Date.now()-t0)/1000).toFixed(0)+' s, ffmpeg '+code+')');
  if(code!==0||n!==AA-DE){process.exitCode=1;return;}
  if(DE===0&&AA===3000&&sons){
    const wav=path.join(SORTIE,'son-ch6.wav');fs.writeFileSync(wav,piste(sons,3000/60,params));
    const fini=path.join(SORTIE,'animatique-ch6.mp4');
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',film,'-i',wav,'-c:v','copy','-c:a','aac','-b:a','192k','-shortest','-movflags','+faststart',fini]);
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',film,'-vf','select=not(mod(n\\,60)),scale=384:216,tile=10x5:padding=4:color=0x0a0818','-frames:v','1','-vsync','vfr',path.join(SORTIE,'planche-ch6.png')]);
    fs.rmSync(film);fs.rmSync(wav);
    console.error('fini : '+fini+' et planche-ch6.png');}
});

/* ---------- la piste temoin (48 kHz, stereo, 16 bits) ---------- */
function piste(ev,duree,P){
  const R=48000,L=Math.ceil(duree*R),G=new Float32Array(L),Dr=new Float32Array(L);
  let graine=1;const bruit=()=>{graine=(graine*16807)%2147483647;return graine/1073741823.5-1;};
  const poser=(i0,voie,fn,dur)=>{const a=Math.round(i0),gL=Math.cos((voie+1)*Math.PI/4),gR=Math.sin((voie+1)*Math.PI/4);
    for(let i=0;i<dur*R&&a+i<L;i++){if(a+i<0)continue;const v=fn(i/R);G[a+i]+=v*gL;Dr[a+i]+=v*gR;}};
  const sin=(f,t)=>Math.sin(2*Math.PI*f*t);
  const SONS={
    tic1:t=>.5*sin(1700,t)*Math.exp(-t*320),tic2:t=>.42*sin(3100,t)*Math.exp(-t*480),
    titre:t=>.25*bruit()*Math.min(1,t*6)*Math.exp(-t*4)+.2*sin(110+400*t,t)*Math.exp(-t*3),
    clac:t=>.7*bruit()*Math.exp(-t*90)+.3*sin(180,t)*Math.exp(-t*30),
    ding:t=>.3*(sin(880,t)+.6*sin(1320,t)+.3*sin(1760,t))*Math.exp(-t*3),
    choc:t=>.9*sin(48*(1+2*Math.exp(-t*8)),t)*Math.exp(-t*2.5)+.6*bruit()*Math.exp(-t*7),
    grave:t=>.5*(sin(55,t)+.4*sin(110,t)+.15*sin(165,t))*Math.min(1,t*40)*Math.exp(-t*.9),
    or:t=>.25*(sin(1318.5,t)+.5*sin(1975.5,t))*Math.exp(-t*2.2),
    battement:t=>.55*sin(52*(1+1.6*Math.exp(-t*30)),t)*Math.exp(-t*14)
  };
  const NOTES=[261.6,293.7,329.6,392,440,523.3];
  for(let k=1;k<=6;k++)SONS['note'+k]=(f=>t=>.22*(sin(f,t)+.3*sin(2*f,t))*Math.exp(-t*5))(NOTES[k-1]);
  const DUR={tic1:.03,tic2:.02,titre:1,clac:.3,ding:1.6,choc:2,grave:4,or:2,battement:.35,note1:.8,note2:.8,note3:.8,note4:.8,note5:.8,note6:.8};
  for(const [f,sorte,voie] of ev)if(SONS[sorte])poser(f/60*R,voie,SONS[sorte],DUR[sorte]);
  /* la tension : une nappe qui monte apres la mort de la main humaine, coupee net a la demi-seconde de silence */
  const n0=P.nappe[0]/60,n1=P.nappe[1]/60;
  for(let i=Math.round(n0*R);i<Math.round(n1*R);i++){const t=i/R,p=(t-n0)/(n1-n0),v=.12*p*(sin(55*(1+p*.5),t)+.5*sin(82.4*(1+p*.5),t)+.2*bruit()*p);G[i]+=v;Dr[i]+=v;}
  /* le battement d'hypervitesse (en attendant la vraie musique) : de son premier temps fort jusqu'au silence d'avant le choc */
  for(let k=0;P.battement[0]+k*P.temps<P.battement[1];k++)poser((P.battement[0]+k*P.temps)/60*R,0,SONS.battement,DUR.battement);
  const b=Buffer.alloc(44+L*4);let mx=0;for(let i=0;i<L;i++)mx=Math.max(mx,Math.abs(G[i]),Math.abs(Dr[i]));const k=mx>.95?.95/mx:1;
  b.write('RIFF',0);b.writeUInt32LE(36+L*4,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(2,22);b.writeUInt32LE(R,24);b.writeUInt32LE(R*4,28);b.writeUInt16LE(4,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(L*4,40);
  for(let i=0;i<L;i++){b.writeInt16LE(Math.round(G[i]*k*32767),44+i*4);b.writeInt16LE(Math.round(Dr[i]*k*32767),46+i*4);}
  return b;
}
