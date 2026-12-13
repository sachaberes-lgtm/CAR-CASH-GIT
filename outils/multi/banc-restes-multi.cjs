/* ===== LE BANC DES RESTES DU SURVIVANT (2026-12-13, session opti-restes-multi : « une rivale à 54 m : 18 appels d'ombre » ; « +170–200 géométries au menu après une partie ») =====
   UNE partie SURVIVANT (390x844, `?tel=1`, Chrome sans fenêtre et muet, 7 bots). Chaque géométrie envoyée au GPU est notée (THREE.BufferGeometry, écouteur
   'dispose' de WebGLGeometries) avec la phase où elle est partie ; au menu d'après, celles qui restent ET sont nées pendant la partie sont listées.
   En course : la première rivale vue entre 45 et 62 m, SEULE (les autres cachées une image), ses appels d'ombre détaillés (dbgDessinAutres('detail')).
     NODE_PATH=…/serveur-multi/node_modules node outils/multi/banc-restes-multi.cjs [port=8977] [cdp=9677] [sans=ombrepieces,videmulti]
   CONSTAT (13/12, 3 passes, Chrome `?tel=1`) :
   · OMBRE : une rivale au DÉTAIL coûte 2 à 4 appels d'ombre (voitures 1, 7, 18, 92 : 2 ; 83 : 4, dont une pièce seule dans « carrosserie »), pas 18 :
     vitres, lueurs et miettes sont déjà dans les mandataires (voitures/moba-ombre.js). Les 18 vus ailleurs : un mandataire replié pour une passe (une pièce
     éteinte : chaque pièce reprend son appel) ou un compte de toutes les rivales ; à lire avec dbgMobaOmbre().multi (replis, mortes, pourquoi). Rien changé.
   · MÉMOIRE : menu neuf 516 géométries, menu d'après 720 (+204). Le vrai écart (absentes du menu d'avant, encore au GPU) : ~228 nées APRÈS la partie et
     DANS la scène — la piste du menu rebâtie (rebuildMenuScene : « piste bitume / maigre / moyen », rails et nappe néon, « autoroute traits / poteaux »,
     nuages) dont les trois paliers de détail sont tous montés au GPU, alors qu'au menu neuf une partie ne l'était pas encore. En usage : rien à libérer.
     Seulement ~8 nées PENDANT la partie restent hors scène (3 BoxGeometry n24, 2 × n2070, 2 × n822, 1 × n366) : propriétaires non trouvés, pas libérées.
     (Les géométries `fin9` d'une passe précédente étaient les moteurs gardés ENG_PRET, déjà là au menu neuf ; leur copie JS est jetée à l'envoi
     (engLeger) : un dispose les perdrait — ne jamais les libérer.)
   · REPLIS (13/12, session opti-ombres-replis, après le mandataire du pivot) : sur UNE partie entière, 3 passes de groupe + 1 de pivot replient
     (dbgMobaOmbre().multi.repliQ) : « groupe cache Mesh » ×2, « groupe cache soude autres » ×1, « pivot cache Mesh » ×1 — des pièces que le jeu CACHE
     vraiment (visible=false), dont la soudure « soude autres » (multi/multi-depart.js). Les ignorer laisserait leurs triangles dans le mandataire : l'ombre
     d'une pièce cachée, silhouette changée. Non corrigé : coût ≈ 4 passes sur ~des milliers (chaque repli ne dure qu'une passe). Une passe `ombre` seule : 0.
   ⚠ Sur le Mac partagé : sous le verrou (`~/cash-car/verrou-banc.sh prendre "<qui>"` … `rendre-qui "<qui>"`). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const RACINE=path.resolve(__dirname,'..','..'),PORT=+(process.argv[2]||8977),CDP=+(process.argv[3]||9677),SANS=process.argv[4]||'';const OMBRE_SEULE=process.argv[5]==='ombre';
const CHROME='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];let udd=null;
function tueTout(){for(const c of enfants){try{process.kill(-c.pid,'SIGKILL');}catch(e){}}enfants.length=0;if(udd)try{fs.rmSync(udd,{recursive:true,force:true});}catch(e){}}
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});
setTimeout(()=>{console.log('DÉLAI DÉPASSÉ');process.exit(3);},11*60*1000);
(async()=>{
  const serveur=spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(PORT),JOURNAL:'0'}),stdio:'ignore',detached:true});enfants.push(serveur);
  for(let i=0;i<50;i++){try{await getJson('http://127.0.0.1:'+PORT+'/sante');break;}catch(e){await dort(200);}}
  udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-mem-'));
  const chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio',
    '--window-size=390,844','--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enfants.push(chrome);
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){await dort(200);}}
  const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');
  const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  let n=0;const att={};const erreurs=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;erreurs.push(String((d.exception&&d.exception.description)||d.text).split('\n')[0].slice(0,200));}};
  const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
  const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,200));return r.result.value;};
  await call('Page.enable');await call('Runtime.enable');
  await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});
  await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;localStorage.setItem('cashcarSave',JSON.stringify(s));}catch(e){}"
    +";(function(){var T9;window.__geos=new Map();window.__phase='menu0';Object.defineProperty(window,'THREE',{configurable:true,get:function(){return T9;},set:function(v){T9=v;queueMicrotask(function(){try{var P=T9.BufferGeometry.prototype,a=P.addEventListener,r=P.removeEventListener;"
    +"P.addEventListener=function(t,f){if(t==='dispose'&&!window.__geos.has(this))window.__geos.set(this,window.__phase);return a.apply(this,arguments);};"
    +"P.removeEventListener=function(t,f){if(t==='dispose')window.__geos.delete(this);return r.apply(this,arguments);};}catch(e){window.__geosErr=String(e);}});}});})();"});
  const url='http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier=1&carte=nuages&bots=7&tel=1'+(SANS?'&sans='+SANS:'');
  await call('Page.navigate',{url});
  const mem="(function(){try{var m=window.dbgMemoireMulti?window.dbgMemoireMulti():{};m.suivies=window.__geos.size;m.err9=window.__geosErr||'';return m;}catch(e){return {err:e.message};}})()";
  const etat="(function(){try{var d=window.dbgMulti();return (d.on?'on:':'off:')+(d.phase||'');}catch(e){return '?';}})()";
  /* chaque rivale au DÉTAIL (ni loin, ni brume, ni ombre coupée) posée un instant à 4 m de ma caisse, seule : ses appels d'ombre, comme à 54 m */
  const ombre=`(function(){var S=window.dbgScene(),R=[],out={};
    S.scene.children.forEach(function(g){if(g.userData&&g.userData.vraie!==undefined&&g.userData.lodB&&g.visible&&g.parent)R.push(g);});
    R.forEach(function(A){var u=A.userData;if(u.lodLoin||u.lodBrume||u.lodOmbre||u.lodTres||out[u.vraie])return;
      var p0=A.position.clone(),cach=[];R.forEach(function(g){if(g!==A&&g.visible){g.visible=false;cach.push(g);}});
      A.position.copy(S.car.position);A.position.x+=4;var det;
      try{det=window.dbgDessinAutres('detail');}finally{A.position.copy(p0);cach.forEach(function(g){g.visible=true;});}
      var om=det.filter(function(l){return /OMBRE/.test(l);}),n=0;om.forEach(function(l){n+=parseInt(l,10);});out[u.vraie]={n:n,ombres:om};});
    return out;})()`;
  const res={};
  let phase='',t0=Date.now(),dernier=null;
  while(Date.now()-t0<120000){
    await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:500}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await dort(700);try{phase=await ev(etat);}catch(e){phase='?';}
    if(/^on:/.test(phase))break;try{const m=await ev(mem);if(m)dernier=m;}catch(e){}
  }
  res.menuAvant=dernier;console.log('menu avant',JSON.stringify(dernier));
  await ev("window.__geos.forEach(function(p,g){g.__avant=1;});window.__phase='partie'");
  let t1=Date.now();while(Date.now()-t1<90000){phase=await ev(etat);if(phase==='on:course')break;await dort(500);}
  if(phase!=='on:course'){console.log('ne part pas',phase,erreurs.slice(0,4));process.exit(1);}
  try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
  res.ombres={};
  for(let k=0;k<12;k++){await dort(1500);try{const o=await ev(ombre);Object.assign(res.ombres,o);}catch(e){console.log('sonde',e.message);break;}}
  for(const v in res.ombres)console.log('OMBRE voiture',v,res.ombres[v].n,JSON.stringify(res.ombres[v].ombres));
  try{console.log('MANDATAIRES multi',JSON.stringify(await ev('window.dbgMobaOmbre().multi')));}catch(e){console.log('MANDATAIRES ?',e.message);}
  if(OMBRE_SEULE)process.exit(0);
  try{await ev("window.dbgAuto(true,400)");}catch(e){}
  t1=Date.now();while(Date.now()-t1<90000){phase=await ev(etat);if(/:fin$/.test(phase))break;await dort(500);}
  await dort(3000);try{await ev("window.dbgPodium&&window.dbgPodium('passer')");}catch(e){}await dort(3000);
  try{console.log('MANDATAIRES multi (fin)',JSON.stringify(await ev('window.dbgMobaOmbre().multi')));}catch(e){}
  await ev("window.__phase='apres'");
  await ev("window.dbgEssaiEncore('menu')");await dort(6000);
  res.menuApres=await ev(mem);console.log('menu apres',JSON.stringify(res.menuApres));
  res.restes=await ev(`(function(){var M=new Map();scene0=null;var vus=new Map();try{window.dbgScene().scene.traverse(function(o){if(o.geometry){var p='',q=o;for(var k=0;k<4&&q;k++,q=q.parent)p+=(q.name||q.type)+'<';vus.set(o.geometry,p);}});}catch(e){}
    var G={};window.__geos.forEach(function(ph,g){if(g.__avant)return;var a=g.attributes&&g.attributes.position;var k=ph+' '+g.type+' n'+(a?a.count:0)+(g.name?' "'+g.name+'"':'')+' ud:'+Object.keys(g.userData||{}).join(',')+(vus.has(g)?' SCENE '+vus.get(g):' horsScene');G[k]=(G[k]||0)+1;});
    return Object.keys(G).sort(function(a,b){return G[b]-G[a];}).slice(0,60).map(function(k){return G[k]+' × '+k;});})()`);
  console.log('RESTES (au GPU au menu apres, absentes du menu avant) :\n'+res.restes.join('\n'));
  console.log('ERREURS',JSON.stringify(erreurs.slice(0,8)));
  try{fs.writeFileSync(path.join(os.tmpdir(),'banc-restes-multi.json'),JSON.stringify(res,null,1));}catch(e){}
  process.exit(0);
})().catch(e=>{console.log('ÉCHEC',e.message);process.exit(1);});
