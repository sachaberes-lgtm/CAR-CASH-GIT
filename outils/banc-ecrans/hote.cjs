/* ===== UN SEUL CHROME, PLUSIEURS BANCS À LA FOIS (24/12/2026) =====
   La place du verrou est rare (deux Chrome sur tout le Mac) : un Chrome, une fenêtre par banc, chacun son serveur et donc sa sauvegarde.
     node outils/banc-ecrans/hote.cjs <secondes au plus> "tour --out d --formats 390x844 --langs fr" "parcours --out d --parties retour" …
   Au bout du temps, tout s'arrête : ce qui est déjà photographié reste. Le verrou se prend et se rend autour (verrou-banc.sh). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const [,,MAX,...T]=process.argv,P=20000+Math.floor(Math.random()*20000),udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-nav-')),enf=[];
const fin=()=>{for(const c of enf)try{process.kill(-c.pid,'SIGKILL');}catch(e){}try{fs.rmSync(udd,{recursive:true,force:true,maxRetries:5});}catch(e){}};process.on('exit',fin);for(const s of ['SIGTERM','SIGINT','SIGHUP'])process.on(s,()=>process.exit(1));
const chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--remote-debugging-port='+P,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio','--window-size=1440,900','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enf.push(chrome);
const vit=()=>new Promise(ok=>http.get('http://127.0.0.1:'+P+'/json/version',r=>{r.resume();ok(true);}).on('error',()=>ok(false)));
(async()=>{for(let i=0;i<100&&!(await vit());i++)await new Promise(r=>setTimeout(r,200));
  const t0=Date.now(),L=T.map((x,i)=>new Promise(ok=>setTimeout(()=>{const a=x.trim().split(/\s+/),c=spawn(process.execPath,[a[0][0]==='/'?a[0]:path.join(__dirname,a[0]+'.cjs'),...a.slice(1)],{stdio:'inherit',env:Object.assign({},process.env,{CHROME_HOTE:String(P)})});
    const g=setTimeout(()=>{console.log('arrêté au bout du temps :',x);try{c.kill();}catch(e){}},+MAX*1000-i*1500);c.on('exit',()=>{clearTimeout(g);ok();});},i*1500)));
  await Promise.all(L);console.log('hôte :',T.length,'bancs en',Math.round((Date.now()-t0)/1000)+'s');process.exit(0);})();
