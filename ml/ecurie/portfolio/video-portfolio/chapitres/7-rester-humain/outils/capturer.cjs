/* ===== CAPTURER UNE PAGE DU CHAPITRE 7 (6/12/2026, ch7) =====
   Ouvre une page du chapitre (l'animatique) dans un Chrome sans fenêtre et muet, avec un profil neuf, et en tire :
     --images 0,300,2626      des PNG de ces images (1920 × 1080)
     --planche 1              la planche contact : une image toutes les N secondes, en grille (une seule PNG)
     --film de-a              un MP4 (H.264, 60 i/s) des images de..a, les images vont directement à ffmpeg (rien n'est gardé sur le disque)
   Toujours sous le verrou commun : verrou-banc.sh prendre "ch7" ; node capturer.cjs … ; verrou-banc.sh rendre
   La page doit offrir window.rendreImage(f, options) et window.__pret, et une toile #ecran.
   Usage : node capturer.cjs <page relative à la racine du dépôt> <dossier de sortie> [--images …] [--planche N] [--film 0-2999]
           [--largeur 1280] [--annotations 0|1] [--nom animatique] */
'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),net=require('net'),{spawn,execFileSync}=require('child_process');
const RACINE=path.resolve(__dirname,'../../../../../../..');
const args=process.argv.slice(2);
const page=args[0],sortie=path.resolve(args[1]||'.');
const opt=(n,d)=>{const i=args.indexOf('--'+n);return i>=0?args[i+1]:d;};
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const LABO=process.env.VIDEO_LABO;
if(!page||!LABO){console.error('usage : VIDEO_LABO=… node capturer.cjs <page> <sortie> […]');process.exit(2);}
fs.mkdirSync(sortie,{recursive:true});

const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.cjs':'text/javascript','.woff2':'font/woff2','.m4a':'audio/mp4','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.css':'text/css'};
function serveur(){return new Promise(ok=>{const s=http.createServer((q,r)=>{
  const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(RACINE,u);
  if(!f.startsWith(RACINE)){r.writeHead(403);return r.end();}
  fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream'});r.end(d);});
});s.listen(0,'127.0.0.1',()=>ok(s));});}
const portLibre=()=>new Promise(ok=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const get=u=>new Promise((ok,non)=>{http.get(u,r=>{let s='';r.on('data',d=>s+=d);r.on('end',()=>ok(s));}).on('error',non);});
const dormir=ms=>new Promise(r=>setTimeout(r,ms));

let chrome=null,profil=null,srv=null;
function fermer(){
  try{if(chrome)process.kill(-chrome.pid,'SIGKILL');}catch(e){}
  if(profil){try{execFileSync('pkill',['-9','-f',path.basename(profil)],{stdio:'ignore'});}catch(e){}try{fs.rmSync(profil,{recursive:true,force:true});}catch(e){}}
  try{if(srv)srv.close();}catch(e){}
}
process.on('exit',fermer);process.on('SIGINT',()=>process.exit(130));process.on('SIGTERM',()=>process.exit(143));

(async function(){
  srv=await serveur();const pw=srv.address().port;
  const port=await portLibre();
  profil=path.join(LABO,'ch7','profils','cap-'+Date.now());
  chrome=spawn(CHROME,['--headless=new','--mute-audio','--user-data-dir='+profil,'--remote-debugging-port='+port,'--no-first-run','--no-default-browser-check',
    '--disable-extensions','--window-size=1920,1200','--hide-scrollbars','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows',
    '--disable-features=CanvasHibernation,CanvasHibernationSnapshotZeroCopy','about:blank'],{stdio:'ignore',detached:true});
  let cible=null;
  for(let i=0;i<120&&!cible;i++){await dormir(500);try{cible=JSON.parse(await get('http://127.0.0.1:'+port+'/json')).find(x=>x.type==='page');}catch(e){}}
  if(!cible)throw new Error('Chrome ne répond pas');
  const ws=new WebSocket(cible.webSocketDebuggerUrl);await new Promise((ok,non)=>{ws.onopen=ok;ws.onerror=non;});
  let id=0;const attente={};
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&attente[r.id]){attente[r.id](r);delete attente[r.id];}};
  const cdp=(methode,params,ms)=>new Promise((ok,non)=>{const n=++id;const t=setTimeout(()=>{delete attente[n];non(new Error('délai : '+methode));},ms||120000);
    attente[n]=r=>{clearTimeout(t);r.error?non(new Error(JSON.stringify(r.error))):ok(r.result);};ws.send(JSON.stringify({id:n,method:methode,params:params||{}}));});
  const val=async(expr,ms)=>{const r=await cdp('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},ms);if(r.exceptionDetails)throw new Error(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||'erreur');return r.result.value;};
  await cdp('Page.enable');await cdp('Page.bringToFront');try{await cdp('Emulation.setFocusEmulationEnabled',{enabled:true});}catch(e){}
  const annot=opt('annotations','1')==='1';
  await cdp('Page.navigate',{url:'http://127.0.0.1:'+pw+'/'+page.split('/').map(encodeURIComponent).join('/')+'?annotations='+(annot?1:0)});
  for(let i=0;i<120;i++){await dormir(500);try{if(await val('window.__pret===true',5000))break;}catch(e){}}
  const larg=+opt('largeur','1920'),haut=Math.round(larg*9/16);
  /* une image de la toile, réduite si besoin, en JPEG ou PNG */
  await val(`window.__cap=function(f,type,q,w){window.rendreImage(f,{annotations:${annot}});const t=document.getElementById('ecran');
    if(t.getContext('2d',{willReadFrequently:true}).getImageData(4,4,1,1).data[3]!==255)throw new Error('toile perdue (transparente) image '+f);
    if(w===t.width)return t.toDataURL(type,q);const c=window.__petite||(window.__petite=document.createElement('canvas'));c.width=w;c.height=Math.round(w*9/16);
    const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(t,0,0,c.width,c.height);return c.toDataURL(type,q);};true`);
  if(opt('eval')){console.log(JSON.stringify(await val(opt('eval'),300000),null,1));}
  const nom=opt('nom','animatique');
  if(opt('images')){
    for(const f of opt('images').split(',').map(Number)){
      const d=await val(`__cap(${f},'image/png',1,${larg})`);fs.writeFileSync(path.join(sortie,nom+'-'+String(f).padStart(4,'0')+'.png'),Buffer.from(d.split(',')[1],'base64'));
    }
    console.log('images écrites dans',sortie);
  }
  if(opt('planche')){
    const pas=Math.round(+opt('planche')*60);const liste=[];for(let f=0;f<3000;f+=pas)liste.push(f);liste.push(2999);
    const d=await val(`(function(){const L=${JSON.stringify(liste)};const cols=10,w=384,h=216,m=6,bande=22;const rows=Math.ceil(L.length/cols);
      const c=document.createElement('canvas');c.width=cols*(w+m)+m;c.height=rows*(h+m+bande)+m;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);
      const t=document.getElementById('ecran');x.imageSmoothingQuality='high';
      L.forEach(function(f,n){window.rendreImage(f,{annotations:false});const cx=m+(n%cols)*(w+m),cy=m+Math.floor(n/cols)*(h+m+bande);x.drawImage(t,cx,cy,w,h);
        x.fillStyle='#d9d2f2';x.font='13px ui-monospace,monospace';const s=Math.floor((250+f/60)*10)/10;x.fillText('image '+f+'  '+Math.floor(s/60)+':'+(s%60).toFixed(1).padStart(4,'0'),cx+2,cy+h+16);});
      return c.toDataURL('image/png');})()`,600000);
    const f=path.join(sortie,nom+'-planche.png');fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64'));console.log('planche :',f,liste.length,'images');
  }
  if(opt('film')){
    const [a,b]=opt('film').split('-').map(Number);
    const fichier=path.join(sortie,nom+(a===0&&b===2999?'':'-'+a+'-'+b)+'.mp4');
    const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate','60','-c:v','mjpeg','-i','-','-c:v','libx264','-preset','medium','-crf','18',
      '-pix_fmt','yuv420p','-movflags','+faststart',fichier],{stdio:['pipe','inherit','inherit']});
    const t0=Date.now();
    for(let f=a;f<=b;f++){
      const d=await val(`__cap(${f},'image/jpeg',0.93,${larg})`);
      if(!ff.stdin.write(Buffer.from(d.split(',')[1],'base64')))await new Promise(r=>ff.stdin.once('drain',r));
      if(f%300===0)console.log('image',f,((Date.now()-t0)/1000).toFixed(0)+' s');
    }
    ff.stdin.end();await new Promise(r=>ff.on('close',r));
    console.log('film :',fichier,(fs.statSync(fichier).size/1e6).toFixed(1)+' Mo',((Date.now()-t0)/1000).toFixed(0)+' s');
  }
  ws.close();process.exit(0);
})().catch(e=>{console.error('ÉCHEC',e.message);process.exit(1);});
