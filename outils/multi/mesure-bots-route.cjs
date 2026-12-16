/* ===== LA MESURE DES BOTS SUR LA ROUTE, PAR CLASSE (16/12/2026, Sacha : « avant tout changement, une mesure chiffrée, par classe (E à S) : hauteur au-dessus
   de la route, arrêts, sorties ; les chiffres avant et après ») =====
   Pour chaque classe : une course SURVIVANT d'essai à 7 bots de CETTE classe (`?essai=1&classe=X`, salle privée : les bots ont la classe exacte), dans un Chrome
   sans fenêtre et muet, profil neuf, pilote automatique pour le joueur. Quatre fois par seconde, `dbgBotsRoute()` (code/multi/multi-coeur.js) dit où chaque bot
   est MONTRÉ par rapport à la route bâtie chez le joueur. Rien n'est changé à la conduite.
     node outils/multi/mesure-bots-route.cjs [--classes=E,D,C,B,A,S] [--carte=espace] [--duree=75] [--tag=avant] [--racine=<arbre du jeu à mesurer>]
                                             [--tel=1] [--port=9531] [--cdp=9731] [--plus=sans=x] [--sortie=<dossier>] [--verrou=0]
   Rend, par classe :
     · AU SOL (la pose reçue dit « conduite ») : la hauteur montrée au-dessus du bitume — médiane et 95e centile de |h|, part des relevés à plus de 3 m et de 10 m,
       plus haut et plus bas ; la part des relevés hors de la largeur de la route ;
     · EN VOL (la pose dit « en vol ») : la part des relevés, le plus haut ;
     · LES ARRÊTS : une caisse montrée qui ne bouge pas (moins de 2 m/s) pendant 2 s ou plus, après les 7 premières secondes ;
     · LES SORTIES : les bots éliminés pendant la mesure, et leur cause.
   Les relevés bruts : <sortie>/bots-route-<tag>-<carte>-<classe>.json ; le bilan : <sortie>/bots-route-<tag>-<carte>.json.
   ⚠ Mac partagé : chaque course prend une place du verrou des bancs (~/cash-car/verrou-banc.sh) et la rend ; `--verrou=0` s'en passe.
   ⚠ Le module `ws` du serveur : NODE_PATH=<un serveur-multi/node_modules qui l'a> si ce dépôt ne l'a pas installé. */
'use strict';
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const ICI=path.resolve(__dirname,'..','..'),RACINE=path.resolve(opt.racine||ICI);
const PORT=+(opt.port||9531),CDP=+(opt.cdp||9731),DUREE=+(opt.duree||75),TEL=opt.tel==='1',TAG=opt.tag||'mesure',CARTE=opt.carte||'espace';
const CLASSES=(opt.classes||'E,D,C,B,A,S').toUpperCase().split(',').filter(function(c){return /^[EDCBAS]$/.test(c);});
const SORTIE=path.resolve(opt.sortie||path.join(ICI,'outils','multi','mesures'));fs.mkdirSync(SORTIE,{recursive:true});
const CHROME=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
/* --sale=1 : un appareil qui a DÉJÀ JOUÉ — son sac des routes uniques (localStorage cashcarRU, relevé dans un vrai Chrome après une piste d'espace et une de Jade en solo : outils/multi/sac-appareil.json) est posé avant le chargement de la page ; --sac=<fichier> en donne un autre */
const SAC=opt.sale==='1'?JSON.stringify(JSON.parse(fs.readFileSync(path.resolve(opt.sac||path.join(__dirname,'sac-appareil.json')),'utf8'))):null;
const VERROU=opt.verrou==='0'?null:path.join(os.homedir(),'cash-car','verrou-banc.sh'),QUI='mesure-bots-route-'+process.pid;
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
const enfants=[];let tenu=false;
function tue(c){try{process.kill(-c.pid,'SIGKILL');}catch(e){}const i=enfants.indexOf(c);if(i>=0)enfants.splice(i,1);}
function rendre(){if(tenu&&VERROU&&fs.existsSync(VERROU)){spawnSync(VERROU,['rendre-qui',QUI],{stdio:'ignore'});tenu=false;}}
function tueTout(){for(const c of enfants.slice())tue(c);rendre();} /* seulement NOS enfants (le serveur et le Chrome lancés ici) */
process.on('exit',tueTout);process.on('SIGINT',()=>{tueTout();process.exit(2);});

/* ----- une course : les relevés ----- */
async function course(classe){
  const udd=fs.mkdtempSync(path.join(os.tmpdir(),'cc-bots-route-'));
  const W=TEL?390:1280,H=TEL?844:720;
  const chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio',
    '--window-size='+W+','+H,'--ignore-gpu-blocklist','--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','about:blank'],{stdio:'ignore',detached:true});enfants.push(chrome);
  try{
    let ok=false;for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');ok=true;break;}catch(e){await dort(200);}}
    if(!ok)throw new Error('Chrome ne répond pas');
    const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');
    const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok2,ko)=>{ws.onopen=ok2;ws.onerror=ko;});
    let n=0;const att={},erreurs=[];
    ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
      else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;erreurs.push(String((d.exception&&d.exception.description)||d.text).split('\n')[0].slice(0,200));}};
    const call=(m,p)=>new Promise((ok2,ko)=>{const id=++n;att[id]={ok:ok2,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
    const ev=async e=>{const r=await call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error(String(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text).slice(0,200));return r.result.value;};
    await call('Page.enable');await call('Runtime.enable');
    if(TEL){await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:3,mobile:true});await call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});}
    /* le son coupé dans la sauvegarde (règle du projet), l'auto-école passée, les règles du multi acceptées */
    await call('Page.addScriptToEvaluateOnNewDocument',{source:"try{var s=JSON.parse(localStorage.getItem('cashcarSave')||'{}');s.sfx=false;s.mus=false;s.vox=false;s.tuto=1;s.permis=1;s.facile=1;localStorage.setItem('cashcarSave',JSON.stringify(s));localStorage.setItem('cashcarMultiRegles','1');"+(SAC?"if(!localStorage.getItem('cashcarRU'))localStorage.setItem('cashcarRU',"+JSON.stringify(SAC)+");":"")+"}catch(e){}"});
    const url='http://localhost:'+PORT+'/?dev=1&lecon=non&plaque=0&essai=1&palier='+(opt.palier||1)+'&carte='+CARTE+'&bots=7&classe='+classe+(TEL?'&tel=1':'')+(opt.plus?'&'+opt.plus:'');
    await call('Page.navigate',{url});
    let phase='';const t0=Date.now();
    while(Date.now()-t0<170000){
      if(TEL){await call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:195,y:500}]});await dort(60);await call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
      else{await call('Input.dispatchMouseEvent',{type:'mousePressed',x:640,y:400,button:'left',clickCount:1});await dort(60);await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:640,y:400,button:'left',clickCount:1});}
      await dort(700);
      try{phase=await ev("(function(){try{var d=window.dbgMulti&&window.dbgMulti();return d?(d.on?'on:':'off:')+(d.phase||''):'';}catch(e){return 'err';}})()");}catch(e){phase='?';}
      if(/^on:/.test(phase))break;
    }
    if(!/^on:/.test(phase))throw new Error('le multi ne part pas (phase '+phase+') '+erreurs.slice(0,3).join(' | '));
    try{await ev("window.dbgAuto&&window.dbgAuto(true,0,{vol:true})");}catch(e){}
    const L=[];const tR=Date.now();let go=0;
    while(Date.now()-tR<(DUREE+40)*1000){
      let r=null;try{r=await ev("(function(){try{var r=window.dbgBotsRoute();var d=window.dbgMulti();r.phase=d.phase;r.jeu=d.jeu;r.carte=d.carte;r.graine=d.graine;return r;}catch(e){return {err:String(e)};}})()");}catch(e){r={err:String(e.message)};}
      r.h=Date.now()-tR;L.push(r);
      if(!r.err&&r.phase==='course'&&r.t0&&r.t>=r.t0){if(!go)go=Date.now();if(Date.now()-go>DUREE*1000)break;}
      if(!r.err&&go&&r.phase!=='course')break; /* la course est finie (le joueur est tombé, plus personne) */
      await dort(250);
    }
    return {url,erreurs,L};
  }finally{tue(chrome);try{fs.rmSync(udd,{recursive:true,force:true});}catch(e){}}
}

/* ----- le bilan d'une course ----- */
const centile=function(a,p){if(!a.length)return null;const b=a.slice().sort(function(x,y){return x-y;});return b[Math.min(b.length-1,Math.floor(p*b.length))];};
const r1=function(x){return x==null?null:Math.round(x*10)/10;};
function bilan(d){
  const L=d.L.filter(function(r){return !r.err&&r.phase==='course'&&r.t0&&r.t>=r.t0;});
  const B={relevés:L.length,secondes:L.length?r1((L[L.length-1].t-L[0].t0)/1000):0,graine:L.length?L[0].graine:null,carte:L.length?L[0].carte:null,demiRoute:L.length?L[0].demiRoute:null};
  const sol=[],solHors=[],vol=[],ids={},arrets=[],moiVol=L.filter(function(r){return r.moi&&r.moi.mode==='fall';}).length;
  let montres=0;
  for(const r of L)for(const a of r.autres){
    if(!a.bot)continue;const o=ids[a.id]=ids[a.id]||{pseudo:a.pseudo,classe:a.classe,vu:0,sortie:null,sortieA:null,der:null,fixe0:null};
    if(a.vivant===false){if(!o.sortie){o.sortie=a.sortie||'?';o.sortieA=r1((r.t-r.t0)/1000);}continue;}
    if(!a.vu||a.haut==null){o.der=null;o.fixe0=null;continue;}
    o.vu++;montres++;
    if(a.vol){vol.push(a.haut);}else{sol.push(a.haut);solHors.push(a.cote>B.demiRoute+1.5?1:0);}
    /* l'arrêt : la caisse MONTRÉE n'a pas bougé de 0,5 m depuis le relevé d'avant (≈ 2 m/s), 2 s de suite, après 7 s de course */
    const tc=(r.t-r.t0)/1000;
    if(o.der&&tc>7){const dp=Math.hypot(a.aff[0]-o.der.p[0],a.aff[1]-o.der.p[1],a.aff[2]-o.der.p[2]),dt=(r.t-o.der.t)/1000;
      if(dt>0&&dt<1&&dp/dt<2){if(o.fixe0==null)o.fixe0=o.der.t;}
      else{if(o.fixe0!=null&&(o.der.t-o.fixe0)/1000>=2)arrets.push({pseudo:a.pseudo,a:r1((o.fixe0-r.t0)/1000),s:r1((o.der.t-o.fixe0)/1000)});o.fixe0=null;}}
    o.der={p:a.aff,t:r.t};
  }
  for(const id in ids){const o=ids[id];if(o.fixe0!=null&&o.der&&(o.der.t-o.fixe0)/1000>=2)arrets.push({pseudo:o.pseudo,a:null,s:r1((o.der.t-o.fixe0)/1000)});}
  const abs=sol.map(Math.abs),pct=function(a,f){return a.length?r1(100*a.filter(f).length/a.length):null;};
  B.bots=Object.keys(ids).length;B.montrés=montres;
  B.sol={n:sol.length,mediane:r1(centile(abs,.5)),p95:r1(centile(abs,.95)),plus3:pct(abs,function(x){return x>3;}),plus10:pct(abs,function(x){return x>10;}),haut:sol.length?r1(Math.max.apply(null,sol)):null,bas:sol.length?r1(Math.min.apply(null,sol)):null,horsLargeur:pct(solHors,function(x){return x;})};
  B.vol={part:montres?r1(100*vol.length/montres):null,haut:vol.length?r1(Math.max.apply(null,vol)):null,bas:vol.length?r1(Math.min.apply(null,vol)):null};
  B.arrets={n:arrets.length,secondes:r1(arrets.reduce(function(s,x){return s+x.s;},0)),liste:arrets.slice(0,12)};
  const S=Object.keys(ids).map(function(id){return ids[id];}).filter(function(o){return o.sortie;});
  B.sorties={n:S.length,causes:S.reduce(function(h,o){h[o.sortie]=(h[o.sortie]|0)+1;return h;},{}),liste:S.map(function(o){return o.pseudo+' '+o.sortie+' à '+o.sortieA+' s';})};
  B.jamaisVus=Object.keys(ids).filter(function(id){return !ids[id].vu;}).length;
  B.classesBots=Object.keys(ids).map(function(id){return ids[id].classe||'?';}).join('');
  B.joueurEnVol=L.length?r1(100*moiVol/L.length):null;
  return B;
}
function ligne(c,B){
  const f=function(x,n){return String(x==null?'—':x).padStart(n);};
  return '  '+c+'   '+f(B.secondes,5)+' s '+f(B.bots,2)+' bots │ sol : méd '+f(B.sol.mediane,6)+' m  p95 '+f(B.sol.p95,6)+' m  >3 m '+f(B.sol.plus3,5)+' %  >10 m '+f(B.sol.plus10,5)+' %  de '+f(B.sol.bas,7)+' à '+f(B.sol.haut,6)+' m  hors largeur '+f(B.sol.horsLargeur,5)+' % │ vol '+f(B.vol.part,5)+' % (jusqu\'à '+f(B.vol.haut,6)+' m) │ arrêts '+f(B.arrets.n,2)+' ('+f(B.arrets.secondes,5)+' s) │ sorties '+f(B.sorties.n,1)+' '+JSON.stringify(B.sorties.causes);
}
module.exports={bilan:bilan,ligne:ligne};

async function main(){
  const serveur=spawn(process.execPath,[path.join(RACINE,'serveur-multi','serveur.cjs')],{env:Object.assign({},process.env,{PORT:String(PORT),JOURNAL:'0'}),stdio:'ignore',detached:true});enfants.push(serveur);
  let pret=false;for(let i=0;i<50;i++){try{await getJson('http://127.0.0.1:'+PORT+'/sante');pret=true;break;}catch(e){await dort(200);}}
  if(!pret)throw new Error('le serveur de salles ne répond pas (port '+PORT+' pris, ou module ws absent : NODE_PATH)');
  const jeu=(function(){try{return (fs.readFileSync(path.join(RACINE,'VERSION PRINCIPALE','sw.js'),'utf8').match(/cashcar-v\d+/)||['?'])[0];}catch(e){return '?';}})();
  console.log('MESURE DES BOTS SUR LA ROUTE — '+TAG+' — carte '+CARTE+' — '+(TEL?'téléphone (?tel=1)':'ordinateur')+' — jeu '+jeu+' ('+RACINE+')');
  const tout={tag:TAG,carte:CARTE,tel:TEL,jeu:jeu,racine:RACINE,ecrit:new Date().toISOString(),classes:{}};
  for(const c of CLASSES){
    if(VERROU&&fs.existsSync(VERROU)){spawnSync(VERROU,['prendre',QUI],{stdio:'ignore'});tenu=true;}
    let d=null,err=null;
    try{d=await course(c);}catch(e){err=e.message;}
    rendre();
    if(!d){console.log('  '+c+'   ÉCHEC : '+err);tout.classes[c]={echec:err};continue;}
    fs.writeFileSync(path.join(SORTIE,'bots-route-'+TAG+'-'+CARTE+'-'+c+'.json'),JSON.stringify(d));
    const B=bilan(d);B.erreursPage=d.erreurs.length;tout.classes[c]=B;
    console.log(ligne(c,B));
    fs.writeFileSync(path.join(SORTIE,'bots-route-'+TAG+'-'+CARTE+'.json'),JSON.stringify(tout,null,1));
  }
}
if(require.main===module)main().then(()=>{tueTout();process.exit(0);},e=>{console.error('ÉCHEC :',e.message);tueTout();process.exit(1);});
