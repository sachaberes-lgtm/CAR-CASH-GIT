/* (5/12/2026) LA MOSAIQUE : le navigateur sans fenetre, pour filmer.js et assembler.js.
   Deux pieges MESURES le 5/12 y sont fermes :
   · EDGE SE RELANCE LUI-MEME au demarrage (« --edge-skip-compat-layer-relaunch ») : le processus qu'on a lance sort tout de suite et le vrai
     navigateur porte un autre numero. Tuer « le processus lance » ne ferme donc rien : trois navigateurs sans fenetre sont restes ouverts deux
     heures. On ferme ici PAR LE DOSSIER DU PROFIL (unique a chaque lancement) : tout processus dont la ligne de commande le nomme.
   · LE PORT DE MISE AU POINT PARTAGE : un navigateur reste ouvert garde le port ; le suivant s'y met aussi sans erreur, et les questions
     (lire la page, vider la sauvegarde, ouvrir le film) partent chez l'ANCIEN. Deux navigateurs tournaient alors en meme temps (une course a
     diverge des 0,1 s ce soir-la). Un port libre, demande au systeme, a chaque lancement. */
'use strict';
const fs=require('fs'),path=require('path'),net=require('net'),http=require('http'),{spawn,execFileSync}=require('child_process');
exports.trouver=function(choix){
  return choix||[process.env['ProgramFiles(x86)']+'\\Microsoft\\Edge\\Application\\msedge.exe',process.env.ProgramFiles+'\\Microsoft\\Edge\\Application\\msedge.exe',
    process.env.ProgramFiles+'\\Google\\Chrome\\Application\\chrome.exe','/usr/bin/chromium','/usr/bin/google-chrome'].find(f=>{try{return fs.statSync(f).isFile();}catch(e){return false;}})||null;
};
exports.portLibre=()=>new Promise((ok,non)=>{const s=net.createServer();s.on('error',non);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
/* lance le navigateur sans fenetre sur une adresse, avec un profil neuf (le dossier ne doit pas exister) ; rend {profil, port} */
exports.lancer=async function(nav,profil,url,taille){
  if(!/^[\w.-]+$/.test(path.basename(profil)))throw new Error('nom de profil refuse : '+path.basename(profil));
  const port=await exports.portLibre();
  spawn(nav,['--headless=new','--user-data-dir='+profil,'--remote-debugging-port='+port,'--no-first-run','--no-default-browser-check','--disable-extensions','--mute-audio',
    '--window-size='+(taille||'1400,900'),'--hide-scrollbars','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows',url],{stdio:'ignore',detached:false}).on('error',()=>{});
  return {profil:profil,port:port};
};
/* ferme TOUS les processus de ce profil (voir plus haut), puis jette le dossier du profil */
exports.fermer=function(N){
  if(!N)return;const nom=path.basename(N.profil);if(!/^[\w.-]+$/.test(nom))return;
  try{
    if(process.platform==='win32')execFileSync('powershell',['-NoProfile','-NonInteractive','-Command',
      "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*"+nom+"*' -and $_.Name -notlike 'powershell*' -and $_.Name -notlike 'pwsh*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"],{stdio:'ignore'});
    else execFileSync('pkill',['-9','-f',nom],{stdio:'ignore'});
  }catch(e){}
  for(let i=0;i<5;i++){try{fs.rmSync(N.profil,{recursive:true,force:true});break;}catch(e){try{execFileSync(process.execPath,['-e','setTimeout(()=>{},600)']);}catch(e2){}}}
};
const get=u=>new Promise((ok,non)=>{http.get(u,r=>{let s='';r.on('data',d=>s+=d);r.on('end',()=>ok(s));}).on('error',non);});
/* le port de mise au point : une question, une reponse (null si le navigateur ne repond pas en 8 s) */
exports.cdp=async function(N,methode,params,attente){
  let p=null;try{p=JSON.parse(await get('http://127.0.0.1:'+N.port+'/json')).find(x=>x.type==='page');}catch(e){return null;}
  if(!p)return null;
  return await new Promise(ok=>{const w=new WebSocket(p.webSocketDebuggerUrl);const t=setTimeout(()=>{try{w.close();}catch(e){}ok(null);},attente||8000);
    w.onopen=()=>w.send(JSON.stringify({id:1,method:methode,params:params||{}}));
    w.onmessage=m=>{clearTimeout(t);let v=null;try{v=JSON.parse(m.data).result;}catch(e){}try{w.close();}catch(e){}ok(v);};w.onerror=()=>{clearTimeout(t);ok(null);};});
};
/* evalue une expression dans la page ; rend sa valeur, ou null */
exports.valeur=async function(N,expression,attente){const r=await exports.cdp(N,'Runtime.evaluate',{expression:expression,awaitPromise:true,returnByValue:true},attente);return r&&r.result&&r.result.value!==undefined?r.result.value:null;};
