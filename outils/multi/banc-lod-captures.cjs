/* ===== LE BANC À L'ŒIL DU LOD LOINTAIN (2026-12-13, session opti-verif-lod : « voir le LOD lointain à l'œil », tâche 10) =====
   Survivant à 8 au format iPhone (390x844, `?tel=1` = ALLEGE), Chrome du Mac sans fenêtre et muet, serveur de salles à part.
   Pour chaque rivale prise entre 90 et 130 m, LA MÊME IMAGE rendue deux fois (le détail tel qu'avant la bascule, puis le maillage du lointain),
   le fond rendu sans elle pour la détourer : planche [détail | lointain | écart ×4] et teinte moyenne des deux ; puis un gros plan à 12 m.
   Et une FRISE en vrai jeu : à chaque bascule réelle à 100 m, les images -2..+2 autour de la rivale.
     node outils/multi/banc-lod-captures.cjs [--port=8961] [--cdp=9661] [--plus=lodteinte=0.8] [--tag=lod] [--duree=90]
   Sortie : passation/captures-lod/<tag>-*.png et <tag>-mesures.json. ⚠ Sous le verrou (`~/cash-car/verrou-banc.sh prendre "<qui>"` … `rendre-qui`). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const PORT=+(opt.port||8961),CDP=+(opt.cdp||9661),TAG=opt.tag||'lod',DUREE=+(opt.duree||90);
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const RACINE=path.resolve(__dirname,'..','..'),SORTIE=path.join(RACINE,'passation','captures-lod');fs.mkdirSync(SORTIE,{recursive:true});
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];function tueTout(){for(const c of enfants){try{process.kill(-c.pid,'SIGKILL');}catch(e){}}enfants.length=0;}
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});
const png=(nom,du)=>{fs.writeFileSync(path.join(SORTIE,TAG+'-'+nom+'.png'),Buffer.from(du.split(',')[1],'base64'));};
/* ----- dans la page : la planche d'une rivale (même image, détail puis lointain) ----- */
const PLANCHE=`(function(DMIN,DMAX){
  const S=window.dbgScene(),sc=S.scene,cam=S.cam,R=S.rdr,cv=R.domElement,out=[];
  const G=[];sc.traverse(function(o){if(o.userData&&o.userData.lodTout&&o.userData.lodV)G.push(o);});
  const ecran=function(c,p,rr){const v=p.clone().project(c);if(v.z>=1||Math.abs(v.x)>1||Math.abs(v.y)>1)return null;const h=cv.height,t=Math.tan(c.fov*Math.PI/360);
    return {x:(v.x+1)/2*cv.width,y:(1-v.y)/2*h,r:rr/(c.position.distanceTo(p)*t)*h/2};};
  const etat=function(g,mode){const T=g.userData.lodTout,V=g.userData.lodV;for(const o of T)o.layers.mask=mode==='rien'||mode==='loin'?0:(o.userData.lodDet&&mode==='det'?0:o.userData.lodM);V.layers.mask=mode==='loin'?V.userData.lodM:0;};
  const garde=function(g){return {T:g.userData.lodTout.map(function(o){return o.layers.mask;}),V:g.userData.lodV.layers.mask};};
  const rend=function(g,c,box){return function(mode){etat(g,mode);R.render(sc,c);const k=document.createElement('canvas');k.width=box.w;k.height=box.w;k.getContext('2d').drawImage(cv,box.x,box.y,box.w,box.w,0,0,box.w,box.w);return k;};};
  const stats=function(f,a,b){const W=f.width,P=function(k){return k.getContext('2d').getImageData(0,0,W,W).data;},F=P(f),A=P(a),B=P(b);let n=0,ra=0,ga=0,ba=0,rb=0,gb=0,bb=0,ec=0;
    for(let i=0;i<F.length;i+=4){const da=Math.abs(A[i]-F[i])+Math.abs(A[i+1]-F[i+1])+Math.abs(A[i+2]-F[i+2]),db=Math.abs(B[i]-F[i])+Math.abs(B[i+1]-F[i+1])+Math.abs(B[i+2]-F[i+2]);
      if(da>24||db>24){n++;ra+=A[i];ga+=A[i+1];ba+=A[i+2];rb+=B[i];gb+=B[i+1];bb+=B[i+2];ec+=(Math.abs(A[i]-B[i])+Math.abs(A[i+1]-B[i+1])+Math.abs(A[i+2]-B[i+2]))/3;}}
    const h=function(r,g,b){return '#'+[r,g,b].map(function(x){return ('0'+Math.round(x/Math.max(1,n)).toString(16)).slice(-2);}).join('');};
    return {px:n,detail:h(ra,ga,ba),loin:h(rb,gb,bb),ecartMoy:+(ec/Math.max(1,n)).toFixed(1),lumDet:Math.round((ra+ga+ba)/3/Math.max(1,n)),lumLoin:Math.round((rb+gb+bb)/3/Math.max(1,n))};};
  const planche=function(ks,Z,titre){const w=ks[0].width*Z,P=document.createElement('canvas');P.width=w*ks.length+4*(ks.length-1);P.height=w+18;const x=P.getContext('2d');x.fillStyle='#111';x.fillRect(0,0,P.width,P.height);x.imageSmoothingEnabled=false;
    ks.forEach(function(k,i){x.drawImage(k,0,0,k.width,k.height,i*(w+4),18,w,w);});x.fillStyle='#fff';x.font='12px monospace';x.fillText(titre,4,13);return P.toDataURL('image/png');};
  const ecart=function(a,b){const W=a.width,k=document.createElement('canvas');k.width=W;k.height=W;const A=a.getContext('2d').getImageData(0,0,W,W).data,B=b.getContext('2d').getImageData(0,0,W,W).data,c=k.getContext('2d'),I=c.createImageData(W,W);
    for(let i=0;i<A.length;i+=4){I.data[i]=Math.min(255,Math.abs(A[i]-B[i])*4);I.data[i+1]=Math.min(255,Math.abs(A[i+1]-B[i+1])*4);I.data[i+2]=Math.min(255,Math.abs(A[i+2]-B[i+2])*4);I.data[i+3]=255;}c.putImageData(I,0,0);return k;};
  for(const g of G){if(!g.visible||!g.parent)continue;g.updateMatrixWorld(true);const p=new THREE.Vector3().setFromMatrixPosition(g.matrixWorld),d=p.distanceTo(cam.position);if(d<DMIN||d>DMAX)continue;
    const e=ecran(cam,p,3.2);if(!e)continue;const half=Math.max(14,Math.ceil(e.r*1.5)),box={x:Math.round(e.x-half),y:Math.round(e.y-half),w:half*2};if(box.x<0||box.y<0||box.x+box.w>cv.width||box.y+box.w>cv.height)continue;
    const sv=garde(g),r=rend(g,cam,box),F=r('rien'),A=r('det'),B=r('loin');
    /* le gros plan : une caméra à 12 m, de 3/4 arrière, la même scène */
    const c2=cam.clone(),dir=new THREE.Vector3().subVectors(p,cam.position).setY(0).normalize();c2.position.copy(p).addScaledVector(dir,-11).add(new THREE.Vector3(dir.z*4,4,-dir.x*4));c2.lookAt(p);c2.updateMatrixWorld(true);
    const e2=ecran(c2,p,3.2),h2=e2?Math.ceil(Math.min(e2.r*1.4,cv.height/2-2)):0,b2=e2?{x:Math.round(e2.x-h2),y:Math.round(e2.y-h2),w:h2*2}:null;
    let gp=null,s2=null;if(b2&&b2.x>=0&&b2.y>=0&&b2.x+b2.w<=cv.width&&b2.y+b2.w<=cv.height){const r2=rend(g,c2,b2),F2=r2('rien'),A2=r2('tout'),B2=r2('loin');s2=stats(F2,A2,B2);gp=planche([A2,B2],Math.max(1,Math.floor(360/b2.w)),'12 m : detail | lointain');}
    g.userData.lodTout.forEach(function(o,i){o.layers.mask=sv.T[i];});g.userData.lodV.layers.mask=sv.V;
    const st=stats(F,A,B);out.push({voiture:g.userData.vraie,peinture:g.userData.couleur!=null?('00000'+(+g.userData.couleur).toString(16)).slice(-6):null,moyCuite:g.userData.lodV.userData.lodMoy,m:Math.round(d),boitePx:box.w,
      a100:st,gros:s2,img:planche([A,B,ecart(A,B)],Math.max(2,Math.floor(160/box.w)),Math.round(d)+' m : detail | lointain | ecart x4'),imgGros:gp});}
  R.render(sc,cam);return out;})`;
/* ----- dans la page : la frise des vraies bascules (rAF posé après la boucle du jeu : même image, avant la composition) ----- */
const FRISE=`(function(){if(window.__frise)return;const F=window.__frise={bandes:[],suit:null,anneau:[],apres:0,cur:null};const S=window.dbgScene(),cv=S.rdr.domElement;
  const pas=function(){requestAnimationFrame(pas);if(F.bandes.length>=4)return;const cam=S.cam,G=[];S.scene.traverse(function(o){if(o.userData&&o.userData.lodTout&&o.userData.lodV&&o.visible)G.push(o);});
    let best=null,bd=99;for(const g of G){const p=new THREE.Vector3().setFromMatrixPosition(g.matrixWorld),d=p.distanceTo(cam.position);if(Math.abs(d-100)<bd&&Math.abs(d-100)<10){bd=Math.abs(d-100);best=g;}}
    if(F.apres===0&&best!==F.suit){F.suit=best;F.anneau=[];F.tres=best?best.userData.lodTres:null;}const g=F.suit;if(!g)return;
    const p=new THREE.Vector3().setFromMatrixPosition(g.matrixWorld),v=p.clone().project(cam);if(v.z>=1||Math.abs(v.x)>.95||Math.abs(v.y)>.95){F.suit=null;F.apres=0;return;}
    const d=p.distanceTo(cam.position),h=cv.height,r=3.2/(d*Math.tan(cam.fov*Math.PI/360))*h/2,half=Math.max(14,Math.ceil(r*1.5)),x=Math.round((v.x+1)/2*cv.width-half),y=Math.round((1-v.y)/2*h-half);
    const k=document.createElement('canvas');k.width=k.height=half*2;k.getContext('2d').drawImage(cv,x,y,half*2,half*2,0,0,half*2,half*2);k._m=Math.round(d);k._t=g.userData.lodTres;
    F.anneau.push(k);if(F.anneau.length>5)F.anneau.shift();
    if(F.apres>0){F.apres--;if(F.apres===0){const L=F.anneau.slice(-5),Z=Math.max(2,Math.floor(120/L[0].width)),w=L[0].width*Z,P=document.createElement('canvas');P.width=(w+4)*L.length;P.height=w+18;const c=P.getContext('2d');c.fillStyle='#111';c.fillRect(0,0,P.width,P.height);c.imageSmoothingEnabled=false;
      L.forEach(function(q,i){c.drawImage(q,0,0,q.width,q.width,i*(w+4),18,w,w);c.fillStyle=q._t?'#7f7':'#fff';c.font='11px monospace';c.fillText(q._m+'m'+(q._t?' L':' D'),i*(w+4)+2,13);});
      F.bandes.push({voiture:g.userData.vraie,sens:F.cur,img:P.toDataURL('image/png')});F.suit=null;}}
    else if(F.tres!==null&&g.userData.lodTres!==F.tres){F.cur=g.userData.lodTres?'vers lointain':'vers detail';F.tres=g.userData.lodTres;F.apres=2;}};
  requestAnimationFrame(pas);})()`;
async function main(){
  const serveur=spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(PORT),JOURNAL:'0'}),stdio:'ignore',detached:true});enfants.push(serveur);
  for(let i=0;i<50;i++){try{await getJson('http://127.0.0.1:'+PORT+'/sante');break;}catch(e){await dort(200);}}
  const udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-lod-'));
  const chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio',
    '--window-size=390,844','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enfants.push(chrome);
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let n=0;const att={},erreurs=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;erreurs.push(String((d.exception&&d.exception.description)||d.text).split('\n')[0].slice(0,200));}};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
  const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,300));return r.result.value;};
  await call('Page.enable');await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"});
  await call('Page.navigate',{url:'http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier=1&carte=nuages&bots=7&tel=1'+(opt.plus?'&'+opt.plus:'')});
  let phase='',t0=Date.now();
  while(Date.now()-t0<120000){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:500}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await dort(700);
    try{phase=await ev("(function(){try{var d=window.dbgMulti&&window.dbgMulti();return d?(d.on?'on:':'off:')+(d.phase||''):'';}catch(e){return 'err';}})()");}catch(e){phase='?';}
    if(/^on:/.test(phase))break;}
  if(!/^on:/.test(phase))throw new Error('le multi ne part pas ('+phase+') '+JSON.stringify(erreurs.slice(0,4)));
  try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
  await ev(FRISE);
  const res={tag:TAG,plus:opt.plus||'',lod:null,planches:[],frises:[],erreurs};const vus={};let ip=0;
  const tF=Date.now();
  while(Date.now()-tF<DUREE*1000){
    await dort(1500);
    let L=[];try{L=await ev(PLANCHE+'(88,135)');}catch(e){res.erreurs.push('planche: '+e.message);}
    for(const p of L){const k=p.voiture+':'+p.peinture;if(vus[k]>=1||ip>=10)continue;vus[k]=(vus[k]||0)+1;ip++;
      png('planche-'+ip+'-'+String(p.voiture).replace(/\W+/g,'_'),p.img);if(p.imgGros)png('gros-'+ip+'-'+String(p.voiture).replace(/\W+/g,'_'),p.imgGros);delete p.img;delete p.imgGros;res.planches.push(p);}
    const fr=await ev('window.__frise?window.__frise.bandes.length:0');if(ip>=10&&fr>=4)break;}
  const B=await ev('(window.__frise&&window.__frise.bandes)||[]');B.forEach((b,i)=>{png('frise-'+(i+1),b.img);res.frises.push({voiture:b.voiture,sens:b.sens});});
  try{res.lod=await ev('(function(){var r=window.dbgLodAutres();return r.tres;})()');}catch(e){}
  fs.writeFileSync(path.join(SORTIE,TAG+'-mesures.json'),JSON.stringify(res,null,1));
  console.log(JSON.stringify(res,null,1));
}
main().then(()=>{tueTout();process.exit(0);},e=>{console.error('ÉCHEC',e.message);tueTout();process.exit(1);});
