/* ===== LES PHOTOS LIVRÉES (24/12/2026, grande optimisation) =====
   Prend la photo d'usine de chaque caisse avec LE JEU LUI-MÊME (carPhoto, au rendu maximum de l'ordinateur), dans un Chrome sans fenêtre et muet, l'écrit dans
   VERSION PRINCIPALE/assets/photos/<index>.webp et range sa signature dans code/interface/photos-livrees.js, puis réassemble index.html.
     node outils/photos-livrees.cjs            les caisses neuves ou retouchées seulement
     node outils/photos-livrees.cjs --tout     toutes
     node outils/photos-livrees.cjs --verifier ne prend rien : dit quelles photos ne sont plus à jour (sortie 1 s'il y en a)
   Et la BOÎTE de chaque caisse, celle de la boutique (la caisse dans son verre), dans assets/vitrines/<index>.webp (<index>s.webp : la silhouette d'une secrète).
   À relancer après avoir ajouté ou retouché une voiture ; oublié, le jeu reprend sa photo lui-même, comme avant (juste plus lentement). */
const {spawn,execFileSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const RACINE=path.resolve(__dirname,'..'),VP=path.join(RACINE,'VERSION PRINCIPALE'),OUT=path.join(VP,'assets','photos'),OUTV=path.join(VP,'assets','vitrines'),MORCEAU=path.join(RACINE,'code','interface','photos-livrees.js');
const TOUT=process.argv.includes('--tout'),VERIF=process.argv.includes('--verifier'),CDP=9000+Math.floor(Math.random()*900);
const CHROME=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':'C:/Program Files/Google/Chrome/Application/chrome.exe');
const dort=ms=>new Promise(r=>setTimeout(r,ms)),MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.png':'image/png','.webp':'image/webp','.css':'text/css'};
const json=(u,m)=>new Promise((ok,ko)=>{const r=http.request(u,{method:m||'GET'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
let chrome=null,udd=null;
const fin=c=>{if(chrome)try{process.kill(-chrome.pid,'SIGKILL');}catch(e){}if(udd)try{fs.rmSync(udd,{recursive:true,force:true,maxRetries:5});}catch(e){}process.exit(c);};
(async()=>{
  const srv=http.createServer((q,s)=>{let f=path.join(VP,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith(path.sep))f+='index.html';
    if(!f.startsWith(VP))return s.writeHead(403).end();fs.readFile(f,(e,b)=>{if(e)return s.writeHead(404).end();s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(b);});});
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));const port=srv.address().port;
  udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-photos-'));
  chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio','--window-size=1280,720',
    '--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','about:blank'],{stdio:'ignore',detached:true});
  for(let i=0;i<100;i++){try{await json('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  const t=await json('http://127.0.0.1:'+CDP+'/json/new?about:blank','PUT'),ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let n=0;const att={};ws.onmessage=m=>{const r=JSON.parse(m.data),a=att[r.id];if(a){delete att[r.id];r.error?a.ko(new Error(r.error.message)):a.ok(r.result);}};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
  const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,300));return r.result.value;};
  await call('Page.enable');await call('Runtime.enable');
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"});
  await call('Page.navigate',{url:'http://127.0.0.1:'+port+'/index.html?colonne=0&intro=ancien&attente=0&lecon=non&poste=max'});
  for(let i=0;i<70;i++){await dort(500);let ok=false;try{ok=await ev("typeof window.dbgPhotosLivrees==='function'&&typeof window.dbgPhotoCar==='function'&&!!window.__imagesJeu");}catch(e){}if(ok)break;if(i===69)throw new Error('le jeu ne démarre pas : '+await ev("JSON.stringify({p:typeof window.dbgPhotosLivrees,c:typeof window.dbgPhotoCar,im:window.__imagesJeu|0,ecran:(document.getElementById('overlay')||{getAttribute(){}}).getAttribute('data-ecran'),cadre:!!document.querySelector('iframe')})"));}
  const E=await ev('window.dbgPhotosLivrees(true)'),L=TOUT?Object.keys(E.sig).map(Number):Object.keys(E.sig).map(Number).filter(i=>E.perimees.includes(i)||!fs.existsSync(path.join(OUT,i+'.webp')));
  const LV=Object.keys(E.vsig).filter(k=>TOUT||E.vPerimees.includes(k)||!fs.existsSync(path.join(OUTV,k+'.webp')));
  if(VERIF){if(LV.length)console.log('✗ '+LV.length+' boîte(s) à refaire : '+LV.join(', ')+' — node outils/photos-livrees.cjs');else console.log('✔ les '+Object.keys(E.vsig).length+' boîtes livrées sont à jour.');console.log(L.length?'✗ '+L.length+' photo(s) à refaire : '+L.join(', ')+' — node outils/photos-livrees.cjs':'✔ les '+Object.keys(E.sig).length+' photos livrées sont à jour.');fin(L.length||LV.length?1:0);}
  fs.mkdirSync(OUT,{recursive:true});fs.mkdirSync(OUTV,{recursive:true});await dort(4000);
  let oct=0;const rate=[];
  for(const i of L){
    const b=await ev("(async function(){const u=window.dbgPhotoCar("+i+");if(!u)return null;const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);"+
      "const d=x.getImageData(0,0,c.width,c.height).data;let p=0;for(let k=3;k<d.length;k+=16)if(d[k]>200)p++;return {p:p/(d.length/16),w:c.width,h:c.height,u:c.toDataURL('image/webp',.9)};})()");
    if(!b||b.p<.04||!/^data:image\/webp/.test(b.u)){rate.push(i);continue;} /* une photo vide (moins de 4 % de pixels pleins) ne part pas */
    const B=Buffer.from(b.u.split(',')[1],'base64');fs.writeFileSync(path.join(OUT,i+'.webp'),B);oct+=B.length;}
  /* les boîtes : prises DEUX fois, la seconde sert (la première a pu passer avant un programme ou une texture) ; une boîte sans caisse (presque la même que sa voisine vide) ne part pas */
  let octV=0;const rateV=[];
  if(LV.length){    for(const k of LV){const i=parseInt(k),s=/s$/.test(k)?"'s'":"''";
      const b=await ev("(async function(){window.dbgVitrine("+i+","+s+",720);await new Promise(function(r){setTimeout(r,60)});const u=window.dbgVitrine("+i+","+s+",720).url;if(!u)return null;const m=window.dbgVitrine('mesure');"+
        "const im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0);"+
        "const d=x.getImageData(Math.round(c.width*.25),Math.round(c.height*.3),Math.round(c.width*.5),Math.round(c.height*.35)).data;let mo=0,e=0,n=0;for(let q=0;q<d.length;q+=16){const l=d[q]+d[q+1]+d[q+2];mo+=l;e+=l*l;n++;}mo/=n;return {et:Math.sqrt(e/n-mo*mo),w:c.width,h:c.height,u:c.toDataURL('image/webp',.88),m:m&&m.ech};})()");
      if(!b||b.w!==720||!/^data:image\/webp/.test(b.u)||(b.et<12&&!/s$/.test(k))){rateV.push(k+(b?' ('+Math.round(b.et)+')':''));continue;}
      const B=Buffer.from(b.u.split(',')[1],'base64');fs.writeFileSync(path.join(OUTV,k+'.webp'),B);octV+=B.length;}}
  const SV={};for(const k in E.vsig)if(fs.existsSync(path.join(OUTV,k+'.webp'))&&!rateV.some(r=>r.split(' ')[0]===k))SV[k]=E.vsig[k];
  for(const f of fs.readdirSync(OUTV))if(/^\d+s?\.webp$/.test(f)&&!(f.slice(0,-5)in SV))fs.unlinkSync(path.join(OUTV,f));
  const S={};for(const i in E.sig)if(fs.existsSync(path.join(OUT,i+'.webp'))&&!rate.includes(+i))S[i]=E.sig[i];
  for(const f of fs.readdirSync(OUT))if(/^\d+\.webp$/.test(f)&&!(parseInt(f)in S))fs.unlinkSync(path.join(OUT,f)); /* une caisse retirée du jeu : sa photo aussi */
  let m=fs.readFileSync(MORCEAU,'utf8');m=m.replace(/\/\*@PHOTOS@\*\/[\s\S]*?\/\*@FIN@\*\//,()=>'/*@PHOTOS@*/'+Object.keys(S).map(i=>i+":'"+S[i]+"'").join(',')+'/*@FIN@*/');m=m.replace(/\/\*@VITRINES@\*\/[\s\S]*?\/\*@FINV@\*\//,()=>'/*@VITRINES@*/'+Object.keys(SV).map(k=>(/s$/.test(k)?"'"+k+"'":k)+":'"+SV[k]+"'").join(',')+'/*@FINV@*/');fs.writeFileSync(MORCEAU,m);
  execFileSync(process.execPath,[path.join(RACINE,'code','assembler.cjs'),'--depuis-morceaux'],{stdio:'inherit'});
  console.log(L.length-rate.length+' photo(s) prises, '+Math.round(oct/1024)+' Ko'+(rate.length?' · RATÉES : '+rate.join(', '):''));console.log(LV.length-rateV.length+' boîte(s) prises, '+Math.round(octV/1024)+' Ko'+(rateV.length?' · RATÉES : '+rateV.join(', '):''));fin(rate.length||rateV.length?1:0);
})().catch(e=>{console.error('photos-livrees : '+e.message);fin(2);});
