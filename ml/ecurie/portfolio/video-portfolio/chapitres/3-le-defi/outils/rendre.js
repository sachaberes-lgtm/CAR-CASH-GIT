/* ===== LE RENDU SANS ÉCRAN DU CHAPITRE 3 (6/12/2026, session ch3) =====
   Lance le serveur du chapitre, ouvre une page dans le Chrome de l'ordinateur sans fenêtre et muet (profil neuf, port libre), suit sa ligne d'état
   (window.__etat) jusqu'à FINI ou ECHEC, puis ferme TOUT le groupe de processus du navigateur et jette le profil. La page envoie elle-même
   son fichier (MP4 ou PNG) au serveur, qui l'écrit dans $VIDEO_LABO/ch3/.
   À lancer SOUS LE VERROU COMMUN, dans la même commande :
     /Users/…/verrou-banc.sh prendre "ch3" ; VIDEO_LABO=<labo> node outils/rendre.js "animatique.html?encoder=1" ; /Users/…/verrou-banc.sh rendre
   usage : node outils/rendre.js "<page?parametres>" [--port 8794] [--minutes 12] */
'use strict';
const fs=require('fs'),path=require('path'),net=require('net'),http=require('http'),{spawn}=require('child_process');
const A=process.argv.slice(2),opt=(n,d)=>{const i=A.indexOf('--'+n);return i>=0?A[i+1]:d;};
if(!A[0]||!process.env.VIDEO_LABO){console.error('usage : VIDEO_LABO=<labo> node outils/rendre.js "<page?params>"');process.exit(1);}
const LABO=path.join(path.resolve(process.env.VIDEO_LABO),'ch3'),PORT=+opt('port',8794),MAXMIN=+opt('minutes',12);
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dors=ms=>new Promise(r=>setTimeout(r,ms));
const libre=()=>new Promise((ok,non)=>{const s=net.createServer();s.on('error',non);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
const occupe=p=>new Promise(ok=>{const s=net.createServer();s.once('error',()=>ok(true));s.listen(p,'127.0.0.1',()=>s.close(()=>ok(false)));});
const get=u=>new Promise((ok,non)=>{http.get(u,r=>{let s='';r.on('data',d=>s+=d);r.on('end',()=>ok(s));}).on('error',non);});
async function valeur(port,expr){let p=null;try{p=JSON.parse(await get('http://127.0.0.1:'+port+'/json')).find(x=>x.type==='page');}catch(e){return null;}if(!p)return null;
  return await new Promise(ok=>{const w=new WebSocket(p.webSocketDebuggerUrl);const t=setTimeout(()=>{try{w.close();}catch(e){}ok(null);},15000);
    w.onopen=()=>w.send(JSON.stringify({id:1,method:'Runtime.evaluate',params:{expression:expr,returnByValue:true}}));
    w.onmessage=m=>{clearTimeout(t);let v=null;try{v=JSON.parse(m.data).result.result.value;}catch(e){}try{w.close();}catch(e){}ok(v);};w.onerror=()=>{clearTimeout(t);ok(null);};});}
const tuer=p=>{if(!p)return;try{process.kill(-p.pid,'SIGKILL');}catch(e){}};
(async function(){
  fs.mkdirSync(LABO,{recursive:true});
  if(await occupe(PORT)){console.error('ECHEC : le port '+PORT+' est pris');process.exit(1);}
  const serveur=spawn(process.execPath,[path.join(__dirname,'serveur.js'),'--port',String(PORT)],{stdio:'ignore',detached:true,env:process.env});
  const profil=path.join(LABO,'profil-'+Date.now()),dbg=await libre();
  let nav=null,fin=null;const t0=Date.now();
  try{
    await dors(800);
    nav=spawn(CHROME,['--headless=new','--mute-audio','--user-data-dir='+profil,'--remote-debugging-port='+dbg,'--no-first-run','--no-default-browser-check',
      '--disable-extensions','--window-size=1920,1200','--hide-scrollbars','--disable-background-timer-throttling','--disable-renderer-backgrounding',
      '--disable-backgrounding-occluded-windows','http://127.0.0.1:'+PORT+'/'+A[0]],{stdio:'ignore',detached:true});
    let dernier='',n=0;
    for(;;){await dors(5000);const t=await valeur(dbg,'String(window.__etat||"")');
      if(t&&/^(FINI|ECHEC)/.test(t)){fin=t;break;}
      if(t!==dernier){dernier=t;if(++n%6===0)console.log('… '+t);}
      if(Date.now()-t0>MAXMIN*60000){fin='ECHEC : plus de '+MAXMIN+' minutes ('+t+')';break;}}
  }finally{tuer(nav);tuer(serveur);await dors(800);try{fs.rmSync(profil,{recursive:true,force:true});}catch(e){}}
  console.log(fin+' ; '+Math.round((Date.now()-t0)/1000)+' s');process.exit(/^FINI/.test(fin)?0:1);
})().catch(e=>{console.error('ECHEC : '+(e&&e.message||e));process.exit(1);});
