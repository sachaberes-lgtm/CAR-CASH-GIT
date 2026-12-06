/* ===== LE STUDIO : LE NAVIGATEUR SANS FENETRE (6/12/2026) =====
   video-mosaique/navigateur.js pour cette machine (Chrome du systeme), avec ses deux pieges fermes : on ferme PAR LE DOSSIER DU PROFIL (unique a
   chaque lancement : tout processus qui le nomme), et chaque lancement demande un PORT LIBRE au systeme. Toujours muet (--mute-audio), profil neuf. */
'use strict';
const fs=require('fs'),path=require('path'),net=require('net'),http=require('http'),{spawn,execFileSync}=require('child_process');
exports.trouver=function(choix){
  /* Chrome d'abord (Mac, Windows), puis Edge (Windows : il se relance lui-meme, d'ou la fermeture par le profil), puis Linux */
  const pf=[process.env.ProgramFiles,process.env['ProgramFiles(x86)'],process.env.LOCALAPPDATA].filter(Boolean);
  return choix||['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium']
    .concat(pf.map(p=>path.join(p,'Google','Chrome','Application','chrome.exe')),pf.map(p=>path.join(p,'Microsoft','Edge','Application','msedge.exe')),['/usr/bin/chromium','/usr/bin/google-chrome']).find(f=>{try{return fs.statSync(f).isFile();}catch(e){return false;}})||null;
};
exports.portLibre=()=>new Promise((ok,non)=>{const s=net.createServer();s.on('error',non);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>ok(p));});});
exports.lancer=async function(nav,profil,url,taille){
  if(!/^[\w.-]+$/.test(path.basename(profil)))throw new Error('nom de profil refuse : '+path.basename(profil));
  if(fs.existsSync(profil))throw new Error('le profil existe deja (il doit etre neuf) : '+profil);
  const port=await exports.portLibre();
  const p=spawn(nav,['--headless=new','--user-data-dir='+profil,'--remote-debugging-port='+port,'--no-first-run','--no-default-browser-check','--disable-extensions','--mute-audio',
    '--window-size='+(taille||'1400,900'),'--hide-scrollbars','--ignore-gpu-blocklist','--enable-gpu-rasterization','--disable-background-timer-throttling','--disable-renderer-backgrounding',
    '--disable-backgrounding-occluded-windows','--disable-gpu-watchdog','--disable-features=CalculateNativeWinOcclusion','--js-flags=--max-old-space-size=6144',url],{stdio:'ignore',detached:process.platform!=='win32'});
  p.on('error',()=>{});p.unref();
  return {profil:profil,port:port,pid:p.pid};
};
exports.fermer=function(N){
  if(!N)return;const nom=path.basename(N.profil);if(!/^[\w.-]+$/.test(nom))return;
  try{if(N.pid&&process.platform!=='win32')process.kill(-N.pid,'SIGKILL');}catch(e){}
  try{if(process.platform==='win32')execFileSync('powershell',['-NoProfile','-NonInteractive','-Command',"Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*"+nom+"*' -and $_.Name -notlike 'powershell*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"],{stdio:'ignore'});
    else execFileSync('pkill',['-9','-f','user-data-dir='+N.profil],{stdio:'ignore'});}catch(e){}
  for(let i=0;i<5;i++){try{fs.rmSync(N.profil,{recursive:true,force:true});break;}catch(e){try{execFileSync(process.execPath,['-e','setTimeout(()=>{},600)']);}catch(e2){}}}
};
const get=u=>new Promise((ok,non)=>{const r=http.get(u,x=>{let s='';x.on('data',d=>s+=d);x.on('end',()=>ok(s));});r.on('error',non);r.setTimeout(10000,()=>{r.destroy(new Error('delai'));});});
exports.cdp=async function(N,methode,params,attente){
  let p=null;try{p=JSON.parse(await get('http://127.0.0.1:'+N.port+'/json')).find(x=>x.type==='page');}catch(e){return null;}
  if(!p)return null;
  return await new Promise(ok=>{const w=new WebSocket(p.webSocketDebuggerUrl);const t=setTimeout(()=>{try{w.close();}catch(e){}ok(null);},attente||15000);
    w.onopen=()=>w.send(JSON.stringify({id:1,method:methode,params:params||{}}));
    w.onmessage=m=>{let v=null;try{const j=JSON.parse(m.data);if(j.id!==1)return;v=j.result;}catch(e){}clearTimeout(t);try{w.close();}catch(e){}ok(v);};w.onerror=()=>{clearTimeout(t);ok(null);};});
};
exports.valeur=async function(N,expression,attente){const r=await exports.cdp(N,'Runtime.evaluate',{expression:expression,awaitPromise:true,returnByValue:true},attente);return r&&r.result&&r.result.value!==undefined?r.result.value:null;};
