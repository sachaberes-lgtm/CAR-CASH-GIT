/* LA BOÎTE À OUTILS DES BANCS (24/12/2026) : le vrai jeu dans un Chrome sans fenêtre, muet, au format téléphone. N.ouvre({w,h,dpr,q,save,avant,multi,ordi,cpu}) rend
   {ev,touche,photo,gels,pret,err,ferme}. `neuf:true` = un joueur qui n'a jamais joué (auto-école, intro). `multi:true` lance aussi le serveur du SURVIVANT (`relais:true` : à travers un relais, reseau('coupe'|'muet'|'ok')). `attente:true` = le départ attend sa piste sous le volet, comme chez un vrai joueur. RACINE=<dossier> : un autre exemplaire du jeu (avant / après). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const RACINE=process.env.RACINE||path.resolve(__dirname,'..'),VP=path.join(RACINE,'VERSION PRINCIPALE');
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',dort=ms=>new Promise(r=>setTimeout(r,ms));
const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const json=(u,m)=>new Promise((ok,ko)=>{const r=http.request(u,{method:m||'GET'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
exports.dort=dort;
exports.ouvre=async function(o){o=o||{};const w=o.w||844,h=o.h||390,HOTE=+process.env.CHROME_HOTE||0,CDP=HOTE||20000+Math.floor(Math.random()*20000),enf=[];let udd=null;
  const ferme=()=>{for(const c of enf)try{process.kill(-c.pid,'SIGKILL');}catch(e){}enf.length=0;if(udd)try{fs.rmSync(udd,{recursive:true,force:true,maxRetries:5});}catch(e){}};process.on('exit',ferme);for(const sg of ['SIGTERM','SIGINT','SIGHUP'])process.on(sg,()=>process.exit(1)); /* arrêté du dehors : le Chrome et le serveur partent avec lui (ils restaient, orphelins) */
  let port;
  if(o.multi){port=20000+Math.floor(Math.random()*20000);enf.push(spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(port),JOURNAL:'0'},o.env||{}),stdio:'ignore',detached:true}));for(let i=0;i<50;i++){try{await json('http://127.0.0.1:'+port+'/sante');break;}catch(e){await dort(150);}}}
  else{const srv=http.createServer((q,s)=>{let f=path.join(VP,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';fs.readFile(f,(e,b)=>{if(e)return s.writeHead(404).end();s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(b);});});await new Promise(r=>srv.listen(0,'127.0.0.1',r));port=srv.address().port;}
  /* LE RELAIS (o.relais) : le jeu parle au serveur à travers lui ; reseau('coupe') ferme tout et refuse, reseau('muet') avale tout sans rien fermer (la 4G perdue), reseau('ok') */
  let reseau=null;if(o.relais){const net=require('net'),L=new Set(),vers=port;let etat='ok';
    const srv=net.createServer(a=>{if(etat==='coupe'){a.destroy();return;}const b=net.connect(vers,'127.0.0.1'),c={a,b};L.add(c);const fin=()=>{L.delete(c);a.destroy();b.destroy();};
      for(const [x,y] of [[a,b],[b,a]]){x.on('data',d=>{if(etat==='ok')y.write(d);});x.on('close',()=>{if(etat==='muet'&&x===b)return;fin();});x.on('error',()=>{});}});
    await new Promise(k=>srv.listen(0,'127.0.0.1',k));port=srv.address().port;reseau=e=>{etat=e;if(e==='coupe'||e==='ok')for(const c of [...L])if(e==='coupe'||c.muet){c.a.destroy();c.b.destroy();}if(e==='muet')for(const c of L)c.muet=1;};}
  if(!HOTE)udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-nav-'));
  if(!HOTE)enf.push(spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio','--window-size='+w+','+h,'--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true}));
  for(let i=0;i<100;i++){try{await json('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  let t=null;
  /* CHROME_HOTE=<port> : plusieurs bancs dans UN seul Chrome déjà ouvert (outils/banc-ecrans/hote.cjs), chacun sa fenêtre et son serveur : une place du verrou, plusieurs formats à la fois */
  if(HOTE){const v=await json('http://127.0.0.1:'+CDP+'/json/version'),b=new WebSocket(v.webSocketDebuggerUrl);await new Promise((ok,ko)=>{b.onopen=ok;b.onerror=ko;});
    const id=await new Promise((ok,ko)=>{b.onmessage=m=>{const r=JSON.parse(m.data);if(r.id===1)r.error?ko(new Error(r.error.message)):ok(r.result.targetId);};b.send(JSON.stringify({id:1,method:'Target.createTarget',params:{url:'about:blank',newWindow:true,width:w,height:h}}));});b.close();t={webSocketDebuggerUrl:'ws://127.0.0.1:'+CDP+'/devtools/page/'+id};}
  else t=await json('http://127.0.0.1:'+CDP+'/json/new?about:blank','PUT');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let n=0;const att={},err=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(r.error.message)):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;err.push('EXC '+String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,3).join(' | ').slice(0,300));}
    else if(r.method==='Runtime.consoleAPICalled'&&/error|warning/.test(r.params.type)){const s=r.params.args.map(a=>a.value||a.description||'').join(' ').slice(0,220);if(!/preload|DevTools/.test(s))err.push(r.params.type+' '+s);}};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));
    setTimeout(()=>{if(att[id]){delete att[id];ko(new Error('Chrome muet : '+m));}},o.delai||150000);}); /* une réponse perdue pendant un changement de page : le banc restait pendu sans fin, sa place avec */
  const evH=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,300));return r.result.value;};
  /* sur ordinateur le jeu vit dans un cadre (iframe#colonne, même origine) : les lectures s'y font ; evH reste dans la page du dessus */
  const ev=!o.ordi?evH:e=>evH('(function(){var f=document.getElementById("colonne");return ((f&&f.contentWindow)||window).eval('+JSON.stringify(e)+')})()');
  await call('Page.enable');await call('Runtime.enable');
  if(!o.ordi){await call('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:o.dpr||2,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});}
  if(o.cpu)await call('Emulation.setCPUThrottlingRate',{rate:o.cpu});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;"+(o.neuf?'':'s.tuto=1;s.permis=1;s.facile=1;')+"Object.assign(s,"+JSON.stringify(o.save||{})+");localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"+
    "(function(){var R=window.requestAnimationFrame.bind(window),der=0;window.__gels=[];(function c(t){if(der&&t-der>70)window.__gels.push([Math.round(t),Math.round(t-der)]);der=t;R(c);})(0);})();"+(o.avant||'')});
  await call('Page.navigate',{url:'http://127.0.0.1:'+port+'/'+(o.multi?'':'index.html')+(o.neuf?'?dev=1&attente=0':'?dev=1&lecon=non&plaque=0&intro=ancien'+(o.attente?'':'&attente=0'))+(o.ordi?'':'&tel=1')+(o.q?'&'+o.q:'')});
  const touche=async(x,y)=>{await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await dort(50);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
  const photo=async(f)=>{const r=await call('Page.captureScreenshot',{format:'jpeg',quality:72});fs.writeFileSync(f,Buffer.from(r.data,'base64'));};
  const gels=async()=>{const g=await ev("(function(){var g=window.__gels;window.__gels=[];return g.map(function(x){return x[1]})})()");return g;};
  const pret=async(ms)=>{const t0=Date.now();while(Date.now()-t0<(ms||30000)){await dort(300);let ok=false;try{ok=await ev("!!window.__imagesJeu&&!document.getElementById('splash')&&!window.__introPause&&document.getElementById('overlay').getAttribute('data-ecran')==='home'");}catch(e){}if(ok)return true;try{await touche(w/2,h*.45);}catch(e){}}return false;};
  const chrome=enf[enf.length-1],gele=v=>{if(HOTE)return;try{process.kill(-chrome.pid,v?'SIGSTOP':'SIGCONT');}catch(e){}}; /* le navigateur suspendu pour de vrai, comme iOS suspend une app en arrière-plan */
  return {gele,reseau,call,ev,evH,touche,photo,gels,pret,err,ferme,w,h,port};};
