#!/usr/bin/env node
/* ===== RENDRE L'ANIMATIQUE EN MP4 (2026-12-06, session ch4) =====
   Chrome sans fenetre et muet (profil neuf), la page animatique.html servie en local, chaque image demandee par window.image(n) et poussee
   dans ffmpeg (JPEG -> H.264, 60 i/s). A lancer SOUS le verrou commun des bancs (et celui des tournages), par l'appelant.
   usage : node rendre.cjs <animatique.html> <sortie.mp4> [--largeur 1280] [--de 0] [--a 3300] [--qualite .9] */
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),net=require('net'),{spawn,execFileSync}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
const PAGE=path.resolve(A[0]),SORTIE=path.resolve(A[1]),L=+opt('largeur',1280),DE=+opt('de',0),JUSQUE=+opt('a',3300),Q=+opt('qualite',.9);
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const portLibre=()=>new Promise(ok=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const dors=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const html=fs.readFileSync(PAGE);
  const srv=http.createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html);});
  const pHttp=await portLibre();await new Promise(ok=>srv.listen(pHttp,'127.0.0.1',ok));
  const profil=path.join(path.dirname(SORTIE),'profil-'+process.pid+'-'+Date.now()), pCdp=await portLibre();
  const ch=spawn(CHROME,['--headless=new','--user-data-dir='+profil,'--remote-debugging-port='+pCdp,'--no-first-run','--mute-audio','--hide-scrollbars',
    '--window-size=1920,1200','--disable-background-timer-throttling','--disable-renderer-backgrounding','http://127.0.0.1:'+pHttp+'/?rendu=1'],{stdio:'ignore',detached:true});
  let ff=null;
  const fin=code=>{try{process.kill(-ch.pid,'SIGKILL');}catch(e){}try{execFileSync('pkill',['-9','-f',path.basename(profil)],{stdio:'ignore'});}catch(e){}
    try{fs.rmSync(profil,{recursive:true,force:true});}catch(e){}srv.close();process.exit(code);};
  try{
    let ws=null;
    for(let i=0;i<60&&!ws;i++){await dors(500);try{const j=await new Promise((ok,non)=>http.get('http://127.0.0.1:'+pCdp+'/json',r=>{let s='';r.on('data',d=>s+=d);r.on('end',()=>ok(JSON.parse(s)));}).on('error',non));
      const p=j.find(x=>x.type==='page');if(p)ws=p.webSocketDebuggerUrl;}catch(e){}}
    if(!ws)throw new Error('pas de page');
    const W=new WebSocket(ws);await new Promise((ok,non)=>{W.onopen=ok;W.onerror=non;});
    let id=0;const att=new Map();W.onmessage=m=>{const d=JSON.parse(m.data);if(att.has(d.id)){att.get(d.id)(d.result);att.delete(d.id);}};
    const ev=e=>new Promise(ok=>{const k=++id;att.set(k,ok);W.send(JSON.stringify({id:k,method:'Runtime.evaluate',params:{expression:e,awaitPromise:true,returnByValue:true}}));});
    for(let i=0;i<60;i++){const r=await ev('!!window.__pret');if(r&&r.result&&r.result.value)break;await dors(250);}
    ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18',
      '-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-movflags','+faststart',SORTIE],{stdio:['pipe','inherit','inherit']});
    const t0=Date.now();
    for(let n=DE;n<JUSQUE;n++){
      const r=await ev('window.image('+n+','+Q+','+L+')');const u=r&&r.result&&r.result.value;if(!u)throw new Error('image '+n+' vide');
      const b=Buffer.from(u.slice(u.indexOf(',')+1),'base64');
      if(!ff.stdin.write(b))await new Promise(ok=>ff.stdin.once('drain',ok));
      if(n%300===0)console.log('image',n,Math.round((Date.now()-t0)/1000)+' s');
    }
    ff.stdin.end();await new Promise(ok=>ff.on('close',ok));
    console.log('FINI',SORTIE,(JUSQUE-DE),'images en',Math.round((Date.now()-t0)/1000),'s');
    fin(0);
  }catch(e){console.error('ECHEC',e.message);if(ff)try{ff.kill();}catch(_){}fin(1);}
})();
