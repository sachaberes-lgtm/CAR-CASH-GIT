/* LE BANC DES SONS DE LA LIGNE DE DÉPART (2026-12-12) : code/multi/multi-depart-sons.js rendu HORS LIGNE (OfflineAudioContext : aucun son ne sort),
   dans un vrai Chrome sans écran (--mute-audio), avec le vrai lecteur (sfx.js) et la vraie banque (sons-banque.js), à travers une copie du bus du jeu
   (creux de l'oreille, compresseur, épaule, limiteur : graphe-audio.js, initAudio). Un seul rendu de 73,5 s : des sons de la banque pour repère, puis
   chaque événement du contrat, la chauffe pilotée image par image (60 i/s ; 0 → 1 en 2,2 s tenue, retombe en 0,5 s, comme multi-depart.js), et des 'fin' — on mesure pour chaque fenêtre : le début et la durée
   (au-dessus de −60 dBFS), la crête avant et après le bus, le niveau (pondération K, fenêtre de 200 ms, comme la banque), et le silence après 'fin'.
   node outils/multi/son-depart-mesure.cjs [--cdp=9800] [--port=9810] [--json=fichier]      Sort 0 si tout est dans les clous, 1 sinon.
   --page=1 : contrôle AUSSI la page d'écoute (maquettes/survivant/son-depart.html) dans ce Chrome muet : un vrai clic sur DÉPART PARFAIT puis sur
   FAUX DÉPART, le niveau à la sortie du morceau relevé toutes les 100 ms, les événements partis, aucune exception. --page=seul : la page seulement ;
   --fichier=1 : la page ouverte comme d'un double-clic (file://), pas par le petit serveur du banc. */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const CDP=+(opt.cdp||9800),PORT=+(opt.port||9810),RACINE=path.resolve(__dirname,'..','..');
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});

/* ----- ce qui tourne DANS la page ----- */
function DANS_LA_PAGE(){
  window.__banc=async function(){
    const attend=ms=>new Promise(r=>setTimeout(r,ms));
    for(let i=0;i<900;i++){const e=CCSON.etat();if(e.total>0&&e.decodes>=e.total)break;await attend(100);}
    const banque=CCSON.etat();
    const SR=48000,FIN=116,oac=new OfflineAudioContext(2,SR*FIN,SR);
    AC=oac;MASTER=oac.createGain();
    /* le bus du jeu (mix doux) */
    const epaule=function(g,kn){const n=4097,c=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n-1)*2-1,a=Math.abs(x)*g;c[i]=(x<0?-1:1)*(a<=kn?a:kn+(1-kn)*Math.tanh((a-kn)/(1-kn)));}return c;};
    const BUSOUT=oac.createGain(),or9=oac.createBiquadFilter(),cmp=oac.createDynamicsCompressor(),lim=oac.createWaveShaper(),e9=oac.createGain(),lim2=oac.createDynamicsCompressor();
    or9.type='peaking';or9.frequency.value=3100;or9.Q.value=.8;or9.gain.value=-2.5;
    cmp.threshold.value=-18;cmp.knee.value=14;cmp.ratio.value=3;cmp.attack.value=.006;cmp.release.value=.2;lim.oversample='2x';lim.curve=epaule(1.57,.7);
    e9.gain.value=.937;lim2.threshold.value=-1;lim2.knee.value=0;lim2.ratio.value=20;lim2.attack.value=.001;lim2.release.value=.1;
    MASTER.connect(BUSOUT);BUSOUT.connect(or9);or9.connect(cmp);cmp.connect(lim);lim.connect(e9);e9.connect(lim2);
    const mono=function(){const g=oac.createGain();g.channelCount=1;g.channelCountMode='explicit';g.channelInterpretation='speakers';return g;};
    const pre=mono(),post=mono(),mer=oac.createChannelMerger(2);MASTER.connect(pre);pre.connect(mer,0,0);lim2.connect(post);post.connect(mer,0,1);mer.connect(oac.destination);
    CCSON.init(oac,MASTER);
    const D=MULTI.D,E=[],TENU=[],APRES=[],FEN=[],SIL=[],PHOTOS=[];
    const ev=(t,nom,x)=>E.push({t:t,f:()=>D.son(nom,x)}),bq=(t,id,o)=>E.push({t:t,f:()=>CCSON.play(id,o)});
    const fen=(nom,a,b,quoi)=>FEN.push({nom:nom,a:a,b:b,quoi:quoi||''}),sil=(nom,a,b)=>SIL.push({nom:nom,a:a,b:b});
    const photo=(t,nom)=>E.push({t:t,f:()=>PHOTOS.push({nom:nom,t:t,e:window.dbgDepartSon()})});
    /* des sons de la banque, pour repère */
    bq(1,'ui.bip');fen('banque ui.bip',1,1.9,'repère');bq(2,'piece');fen('banque piece',2,2.9,'repère');bq(3,'drift.charge');fen('banque drift.charge',3,3.9,'repère');
    bq(4,'pad');fen('banque pad',4,5.9,'repère');bq(6,'turbo.ultra');fen('banque turbo.ultra',6,8.9,'repère');bq(9,'explosion',{var:0});fen('banque explosion',9,13.9,'repère');
    bq(14,'fig.explose',{var:1});fen('banque fig.explose',14,15.4,'repère');bq(15.5,'nitro.sec');fen('banque nitro.sec',15.5,17.4,'repère');
    /* la présentation seule, puis fin */
    ev(18,'presentation');fen('presentation (le souffle du début)',18,20);fen('ambiance de la grille (tenue)',20,22);photo(21,'ambiance');ev(22,'fin');sil('après fin (ambiance)',22.3,23.5);photo(23,'après fin 1');
    ev(24,'plan',1);fen('plan (coupe 1)',24,24.5);ev(24.6,'plan',2);fen('plan (coupe 2)',24.6,25.1);
    ev(26,'figure',0);fen('figure toupie',26,27.9);ev(28,'figure',1);fen('figure tonneau',28,29.9);ev(30,'figure',2);fen('figure salto',30,31.8);
    ev(31.8,'fin');sil('après fin (figures)',32.05,32.4);
    /* cinq feux sans appui, GO normal */
    for(let i=1;i<=5;i++){ev(32.5+i-1,'feu',i);fen('feu '+i,32.5+i-1,32.5+i-.12);}
    ev(37.5,'go','normal');APRES.push([37.5,40]);fen('go normal',37.5,39.9);ev(40,'fin');sil('après fin (go normal)',40.3,40.9);
    /* le départ entier : présentation, feux, NITRO tenue au 3e feu, GO parfait */
    ev(41,'presentation');for(let i=1;i<=5;i++)ev(42+i-1,'feu',i);TENU.push([44.05,46.9]);
    fen('chauffe qui monte (0 → 1, avec feux 3 à 5)',44.05,46.25);fen('chauffe à fond, au rupteur',46.3,46.85);photo(46.6,'chauffe à fond');
    ev(46.9,'go','parfait');APRES.push([46.9,49.6]);fen('go parfait',46.9,49.5);photo(47.6,'0,7 s après le go');ev(49.5,'fin');sil('après fin (go parfait)',49.8,50.6);photo(50.2,'après fin 2');
    ev(51,'go','bon');APRES.push([51,53.7]);fen('go bon',51,53.5);ev(53.6,'fin');
    /* le faux départ */
    ev(54,'presentation');ev(55,'feu',1);ev(55.4,'faux');fen('faux (avec l ambiance)',55.4,56);fen('moteur étouffé (tenu)',57.2,57.95);photo(57.5,'étouffé');
    for(let i=2;i<=5;i++)ev(56+i-2,'feu',i);ev(59.9,'go','mauvais');APRES.push([59.9,62.6]);fen('go mauvais',59.9,60.9);ev(60.9,'etourdiFin');fen('etourdiFin',60.9,62.4);ev(62.5,'fin');sil('après fin (faux départ)',62.8,63.5);
    /* la chauffe seule (ni ambiance ni feux) : montée, plein, relâchée */
    ev(63.9,'banc');TENU.push([64,67]);fen('chauffe seule qui monte',64,66.2);fen('chauffe seule à fond',66.3,66.95);fen('chauffe relâchée (retombe)',67,67.7);photo(66.7,'chauffe seule à fond');sil('chauffe retombée (voix rendue)',68.4,68.9);photo(68.6,'voix rendue');
    /* fin en pleine chauffe */
    ev(69,'presentation');TENU.push([69.2,72.5]);ev(71.7,'fin');fen('fin en pleine chauffe (le fondu)',71.7,71.95);sil('après fin (pleine chauffe)',71.95,73.3);photo(72.1,'après fin 3');
    /* ----- LA GRILLE QUI CHAUFFE (2026-12-13) : les moteurs démarrent au chargement (la ligne de départ n'existe pas encore : D.actif faux, MULTI.on faux),
       tournent, donnent des coups de gaz ; la présentation, les cinq feux (sans NITRO), le GO ; puis un départ entier AVEC ma chauffe ; puis un chargement abandonné ----- */
    const hors=(t,v)=>E.push({t:t,f:()=>{D.actif=!v;MULTI.on=!v;}});
    hors(73.9,true);ev(74,'moteurs');fen('grille : les trois démarreurs',74.2,76);fen('grille : au ralenti et coups de gaz rares (chargement)',76.5,82.9);photo(80,'grille : chargement');
    hors(82.95,false);ev(83,'presentation');fen('grille : la présentation (coups de gaz)',84.5,89.9);photo(86,'grille : présentation');
    for(let i=1;i<=5;i++){ev(90+i-1,'feu',i);fen('grille : feu '+i,90+i-1,90+i-.05);}
    fen('grille : le 5e feu, tout le monde tient',94.35,94.95);
    ev(95,'go','normal');APRES.push([95,97.7]);fen('grille : elle s élance',95,96.9);photo(95.6,'grille : 0,6 s après le go');photo(97.2,'grille : rendue');ev(97.6,'fin');sil('après fin (grille)',97.9,98.6);
    ev(99,'presentation');for(let i=1;i<=5;i++)ev(100+i-1,'feu',i);TENU.push([102.05,104.9]);
    fen('avec la grille : ma chauffe à fond',104.3,104.85);photo(104.6,'grille : sous ma chauffe');ev(104.9,'go','parfait');APRES.push([104.9,107.6]);fen('avec la grille : go parfait',104.9,107.5);ev(107.5,'fin');sil('après fin (départ entier avec la grille)',107.8,108.4);
    hors(108.9,true);ev(109,'moteurs');fen('grille : chargement abandonné (avant)',110.5,111.4);ev(111.5,'coupe');sil('grille : après un chargement abandonné',111.8,112.6);photo(112.2,'grille : coupée');hors(113,false);
    E.sort((a,b)=>a.t-b.t);
    const dans=(L,t)=>{for(const x of L)if(t>=x[0]&&t<x[1])return true;return false;};
    const e={chauffe:0,tenu:false,avant:true};let iE=0,coupsMax=0,voixImages=0;const DT=1/60;
    let erreurs=0;
    const image=function(i){const t=i*DT;
      try{
        while(iE<E.length&&E[iE].t<=t+1e-6){E[iE].f();iE++;}
        e.tenu=dans(TENU,t)&&(t<71.7||t>74);e.avant=!dans(APRES,t);
        if(!e.avant)e.chauffe=0;else e.chauffe=Math.max(0,Math.min(1,e.chauffe+(e.tenu?DT/2.2:-DT/.5)));
        D.sonImage(DT,e);
        const s=window.dbgDepartSon();if(s.coups>coupsMax)coupsMax=s.coups;if(s.voix)voixImages++;
      }catch(x){erreurs++;}
    };
    const N_IM=Math.floor(FIN/DT);
    const pas=function(i){if(i>=N_IM)return;oac.suspend(i*DT).then(function(){image(i);pas(i+1);oac.resume();});};
    image(0);pas(1);
    const t0=performance.now(),buf=await oac.startRendering(),msRendu=Math.round(performance.now()-t0);
    const A=buf.getChannelData(0),B=buf.getChannelData(1);
    /* la pondération K (BS.1770, 48 kHz) */
    const K=new Float32Array(A.length);{let x1=0,x2=0,y1=0,y2=0,u1=0,u2=0,v1=0,v2=0;
      for(let i=0;i<A.length;i++){const x=A[i],y=1.53512485958697*x-2.69169618940638*x1+1.19839281085285*x2+1.69065929318241*y1-0.73248077421585*y2;x2=x1;x1=x;y2=y1;y1=y;
        const v=y-2*u1+u2+1.99004745483398*v1-0.99007225036621*v2;u2=u1;u1=y;v2=v1;v1=v;K[i]=v;}}
    const db=x=>x>0?20*Math.log10(x):-200,r1=x=>Math.round(x*10)/10;
    const mesure=function(a,b){const i0=Math.round(a*SR),i1=Math.min(A.length,Math.round(b*SR));let cA=0,cB=0,deb=-1,fin=-1,s2=0,saut=0;const seuil=.001;
      for(let i=i0;i<i1;i++){const x=Math.abs(A[i]),y=Math.abs(B[i]);if(x>cA)cA=x;if(y>cB)cB=y;if(x>seuil){if(deb<0)deb=i;fin=i;}s2+=K[i]*K[i];if(i>i0){const d=Math.abs(A[i]-A[i-1]);if(d>saut)saut=d;}}
      let lm=-200;const W=Math.round(.2*SR),H=Math.round(.05*SR);
      for(let j=i0;j+W<=i1;j+=H){let q=0;for(let i=j;i<j+W;i++)q+=K[i]*K[i];const l=-0.691+10*Math.log10(q/W+1e-20);if(l>lm)lm=l;}
      return {debutMs:deb<0?null:Math.round((deb-i0)/SR*1000),dureeS:deb<0?0:Math.round((fin-deb)/SR*100)/100,creteAvant:r1(db(cA)),creteApres:r1(db(cB)),lufs200:r1(lm),lufs:r1(-0.691+10*Math.log10(s2/Math.max(1,i1-i0)+1e-20)),saut:saut};};
    /* la hauteur du bip du jeu (autocorrélation, 200 à 3000 Hz) */
    const hauteur=function(a,b){const i0=Math.round(a*SR),n=Math.round((b-a)*SR);let best=0,bl=0;for(let lag=Math.round(SR/3000);lag<=Math.round(SR/200);lag++){let q=0;for(let i=0;i<n-lag;i++)q+=A[i0+i]*A[i0+i+lag];if(q>best*1.02){best=q;bl=lag;}}return bl?Math.round(SR/bl*10)/10:0;};
    /* le spectre du bip (Goertzel, 100 à 4000 Hz) : ses trois raies les plus fortes */
    const raies=function(a,b){const i0=Math.round(a*SR),n=Math.round((b-a)*SR),L=[];for(let f=100;f<=4000;f+=2){const w=2*Math.PI*f/SR,c=2*Math.cos(w);let s1=0,s2=0;for(let i=0;i<n;i++){const h=.5-.5*Math.cos(2*Math.PI*i/n),s0=A[i0+i]*h+c*s1-s2;s2=s1;s1=s0;}L.push([f,s1*s1+s2*s2-c*s1*s2]);}
      const P=[];for(let i=1;i<L.length-1;i++)if(L[i][1]>L[i-1][1]&&L[i][1]>=L[i+1][1])P.push(L[i]);P.sort((x,y)=>y[1]-x[1]);const m=P[0][1];return P.slice(0,4).map(x=>x[0]+' Hz ('+Math.round(10*Math.log10(x[1]/m))+' dB)');};
    return {raiesBip:raies(1.02,1.14),banque:{decodes:banque.decodes,total:banque.total},msRendu:msRendu,erreurs:erreurs,coupsMax:coupsMax,voixImages:voixImages,images:N_IM,bipHz:hauteur(1.04,1.1),
      fenetres:FEN.map(f=>Object.assign({nom:f.nom,quoi:f.quoi},mesure(f.a,f.b))),silences:SIL.map(f=>Object.assign({nom:f.nom},mesure(f.a,f.b))),
      total:mesure(17.5,FIN),photos:PHOTOS,fin:window.dbgDepartSon()};
  };
}
const PAGE='<!doctype html><meta charset="utf-8"><title>banc : sons du départ</title>\n'+
  '<script>var MULTI={on:true,D:{actif:true}},AC=null,MASTER=null,SND={sfx:true},SONV2=true;function sfxOk(){return true;}function sfx(id,o){return window.CCSON.play(id,o);}</script>\n'+
  '<script src="/VERSION%20PRINCIPALE/sons-banque.js"></script>\n<script src="/VERSION%20PRINCIPALE/sfx.js"></script>\n<script src="/code/multi/multi-depart-sons.js"></script>\n'+
  '<script>('+DANS_LA_PAGE.toString()+')();</script>\n';
const TYPES={'.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.json':'application/json'};
const serveur=http.createServer(function(q,r){
  let u=decodeURIComponent(q.url.split('?')[0]);
  if(u==='/__banc.html'){r.writeHead(200,{'content-type':TYPES['.html']});r.end(PAGE);return;}
  const f=path.join(RACINE,u);if(f.indexOf(RACINE)!==0||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);r.end('absent');return;}
  r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});fs.createReadStream(f).pipe(r);});
let chrome=null;
function tueChrome(){if(!chrome)return;try{spawnSync('taskkill',['/F','/T','/PID',String(chrome.pid)],{stdio:'ignore'});}catch(e){}chrome=null;}
(async()=>{
  let code=1;
  await new Promise((ok,ko)=>{serveur.once('error',ko);serveur.listen(PORT,'127.0.0.1',ok);});
  try{
    const udd=path.join(os.tmpdir(),'cc-son-depart-'+Date.now());fs.mkdirSync(udd,{recursive:true});
    chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--mute-audio','--autoplay-policy=no-user-gesture-required','--disable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','about:blank'],{stdio:'ignore'});
    for(let i=0;;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');break;}catch(e){if(i>150)throw new Error('Chrome ne répond pas');await dort(200);}}
    const cible=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank'),ws=new WebSocket(cible.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
    let n=0;const att={},fautes=[];
    ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&att[r.id]){const a=att[r.id];delete att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
      else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;fautes.push(String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,2).join(' | ').slice(0,300));}};
    const call=(m,p)=>new Promise((ok,ko)=>{const id=++n;att[id]={ok,ko};ws.send(JSON.stringify({id,method:m,params:p||{}}));});
    await call('Page.enable');await call('Runtime.enable');
    let ok=true;
    if(opt.page!=='seul'){
    await call('Page.navigate',{url:'http://127.0.0.1:'+PORT+'/__banc.html?sons=tout'});
    for(let i=0;;i++){const r=await call('Runtime.evaluate',{expression:"typeof window.__banc==='function'&&typeof window.dbgDepartSon==='function'&&!!window.CCSON",returnByValue:true});if(r.result.value)break;if(i>100)throw new Error('la page du banc ne se charge pas · '+fautes.join(' · '));await dort(200);}
    const r=await call('Runtime.evaluate',{expression:'window.__banc()',awaitPromise:true,returnByValue:true,timeout:600000});
    if(r.exceptionDetails)throw new Error('banc : '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text).slice(0,400));
    const R=r.result.value;if(opt.json)fs.writeFileSync(opt.json,JSON.stringify(R,null,1));
    const col=(s,w)=>{s=String(s);return s.length>=w?s:s+' '.repeat(w-s.length);};
    console.log('banque décodée : '+R.banque.decodes+'/'+R.banque.total+' · rendu de 116 s en '+R.msRendu+' ms · '+R.images+' images · erreurs levées : '+R.erreurs+' · bip du jeu : '+R.bipHz+' Hz · raies : '+R.raiesBip.join(', '));
    console.log(col('fenêtre',46)+col('début',8)+col('durée',8)+col('crête',9)+col('crête bus',11)+col('K 200 ms',10)+'K moyen');
    for(const f of R.fenetres)console.log(col(f.nom,46)+col(f.debutMs==null?'—':f.debutMs+' ms',8)+col(f.dureeS+' s',8)+col(f.creteAvant,9)+col(f.creteApres,11)+col(f.lufs200,10)+f.lufs);
    console.log('--- silences (crête avant le bus, dBFS)');
    ok=R.erreurs===0&&!fautes.length;
    for(const f of R.silences){const bon=f.creteAvant<-90;if(!bon)ok=false;console.log((bon?'  OK   ':'  RATÉ ')+col(f.nom,40)+f.creteAvant);}
    const fondu=R.fenetres.find(f=>/fondu/.test(f.nom)),avantF=R.fenetres.find(f=>/chauffe seule à fond/.test(f.nom));
    console.log('--- le fondu de fin en pleine chauffe : plus grand saut entre deux échantillons '+fondu.saut.toFixed(4)+' (à fond, sans fin : '+avantF.saut.toFixed(4)+')');
    const crete=Math.max.apply(null,R.fenetres.filter(f=>f.quoi!=='repère').map(f=>f.creteAvant)),creteB=Math.max.apply(null,R.fenetres.map(f=>f.creteApres));
    console.log('--- crête la plus haute du départ avant le bus : '+crete+' dBFS · après le bus (tout, banque comprise) : '+creteB+' dBFS'+(creteB<-0.5?'  OK (pas d écrêtage)':'  RATÉ'));
    if(!(creteB<-0.5)||!(crete<-3))ok=false;
    console.log('--- coups simultanés au plus : '+R.coupsMax+' (3 nœuds chacun) + la voix (9 nœuds) · images avec la voix : '+R.voixImages+'/'+R.images);
    for(const p of R.photos)console.log('  état à '+p.t+' s ('+p.nom+') : sortie '+p.e.sortie+' · voix '+p.e.voix+' · coups '+p.e.coups+' · cran '+p.e.cran+(p.e.niveaux?' · '+JSON.stringify(p.e.niveaux):''));
    console.log('--- reçus : '+JSON.stringify(R.fin.recus));
    /* la grille */
    {const F=n=>R.fenetres.find(f=>f.nom.indexOf(n)===0)||{lufs200:-200,lufs:-200},ph=n=>R.photos.find(q=>q.nom===n),dit=(c,t,d)=>{console.log((c?'  OK   ':'  RATÉ ')+t+(d?' — '+d:''));if(!c)ok=false;};
      console.log('--- la grille qui chauffe');
      const ral=F('grille : au ralenti').lufs,pre=F('grille : la présentation'),f5=F('grille : le 5e feu').lufs200,ch=F('avec la grille : ma chauffe à fond').lufs200,seule=F('chauffe seule à fond').lufs200;
      dit(F('grille : les trois démarreurs').lufs200>-40,'les démarreurs s entendent',F('grille : les trois démarreurs').lufs200+'');
      dit(ral>-46&&ral<-30,'pendant le chargement, la grille s entend sans forcer (K moyen entre -46 et -30)',ral+'');
      dit(pre.lufs>-42&&pre.lufs200<-24,'la présentation n est plus muette : la grille chauffe (K moyen > -42, coups de gaz < -24)','moyen '+pre.lufs+' · au plus fort '+pre.lufs200);
      dit(f5>pre.lufs+3,'la grille monte avec les feux (au 5e, 3 dB au-dessus de la présentation)','5e feu '+f5+' · présentation '+pre.lufs);
      const rt=ph('grille : sous ma chauffe')?ph('grille : sous ma chauffe').e.retrait:1,gr=Math.round((f5+20*Math.log10(rt))*10)/10;
      dit(seule>=gr+4&&ch-seule<=1.5,'MA chauffe à fond passe 4 dB au-dessus de la grille en retrait, qui ne la change pas de plus de 1,5 dB','ma chauffe seule '+seule+' · avec la grille '+ch+' · la grille au 5e feu '+f5+', en retrait '+gr);
      dit(F('avec la grille : go parfait').lufs200>=ch,'le GO parfait reste le plus fort',F('avec la grille : go parfait').lufs200+'');
      dit(ph('grille : chargement')&&ph('grille : chargement').e.grille===3&&ph('grille : chargement').e.avantLigne,'pendant le chargement : trois moteurs, avant la ligne de départ');
      dit(ph('grille : sous ma chauffe')&&ph('grille : sous ma chauffe').e.retrait<.75,'la grille recule sous ma chauffe',ph('grille : sous ma chauffe')&&ph('grille : sous ma chauffe').e.retrait+'');
      dit(ph('grille : rendue')&&ph('grille : rendue').e.grille===0,'après le GO, les moteurs de la grille sont rendus');
      dit(ph('grille : coupée')&&!ph('grille : coupée').e.sortie&&ph('grille : coupée').e.grille===0,'chargement abandonné : tout est rendu');}
    if(fautes.length){console.log('--- EXCEPTIONS dans la page :');for(const f of fautes)console.log('  '+f);}
    }
    if(opt.page){
      /* LA PAGE D'ÉCOUTE : de vrais clics, un analyseur posé sur MASTER (la sortie du morceau), relevé toutes les 100 ms */
      const ev=async x=>{const q=await call('Runtime.evaluate',{expression:x,awaitPromise:true,returnByValue:true});if(q.exceptionDetails)throw new Error('page : '+String((q.exceptionDetails.exception&&q.exceptionDetails.exception.description)||q.exceptionDetails.text).slice(0,300));return q.result.value;};
      const clic=async sel=>{const pt=await ev("(function(){const b=document.querySelector("+JSON.stringify(sel)+");if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return {x:r.left+r.width/2,y:r.top+r.height/2};})()");if(!pt)throw new Error('bouton absent : '+sel);
        await call('Input.dispatchMouseEvent',{type:'mouseMoved',x:pt.x,y:pt.y});await call('Input.dispatchMouseEvent',{type:'mousePressed',x:pt.x,y:pt.y,button:'left',clickCount:1});await dort(40);await call('Input.dispatchMouseEvent',{type:'mouseReleased',x:pt.x,y:pt.y,button:'left',clickCount:1});};
      fautes.length=0;
      await call('Emulation.setDeviceMetricsOverride',{width:1100,height:900,deviceScaleFactor:1,mobile:false});
      await call('Page.navigate',{url:opt.fichier?'file:///'+RACINE.replace(/\\/g,'/').replace(/ /g,'%20')+'/maquettes/survivant/son-depart.html':'http://127.0.0.1:'+PORT+'/maquettes/survivant/son-depart.html'}); /* --fichier=1 : ouverte comme d'un double-clic (file://) */
      for(let i=0;;i++){if(await ev("typeof window.dbgDepartSon==='function'&&!!window.CCSON&&document.readyState==='complete'"))break;if(i>100)throw new Error('la page d écoute ne se charge pas');await dort(200);}
      await dort(1500);
      const alerte=await ev("getComputedStyle(document.getElementById('alerte')).display!=='none'?document.getElementById('alerte').textContent:''");
      console.log('--- LA PAGE D ÉCOUTE'+(alerte?' · ALERTE affichée : '+alerte:' · chargée sans alerte'));if(alerte)ok=false;
      const releve="window.__niv=[];window.__t0=performance.now();clearInterval(window.__iv);window.__iv=setInterval(function(){if(!window.AC||!window.MASTER)return;if(!window.__an){window.__an=AC.createAnalyser();__an.fftSize=4096;MASTER.connect(__an);window.__buf=new Float32Array(4096);}__an.getFloatTimeDomainData(__buf);let m=0;for(let i=0;i<__buf.length;i++){const a=Math.abs(__buf[i]);if(a>m)m=a;}__niv.push([Math.round((performance.now()-__t0)/100)/10,m>1e-6?Math.round(20*Math.log10(m)):-120]);},100);";
      for(const [sel,nom,duree] of [['button[data-seq="parfait"]','DÉPART PARFAIT',18500],['button[data-seq="faux"]','FAUX DÉPART',18500]]){
        await ev("document.getElementById('journal').textContent='';"+releve+"0");
        await clic(sel);await dort(duree);
        const j=await ev("document.getElementById('journal').textContent"),niv=await ev("window.__niv"),e=await ev("window.dbgDepartSon()"),ctx=await ev("AC?AC.state:'aucun'");
        const evs=j.trim().split('\n').map(l=>l.replace(/^\S+\s+/,''));
        console.log('  '+nom+' : contexte '+ctx+' · événements : '+evs.join(', '));
        const tr=[];for(let t=0;t<duree/1000;t+=1){const L=niv.filter(x=>x[0]>=t&&x[0]<t+1).map(x=>x[1]);tr.push(L.length?Math.max.apply(null,L):null);}
        console.log('  crête par seconde à la sortie du morceau (dBFS) : '+tr.join(' '));
        const fin=niv.filter(x=>x[0]>duree/1000-.8).map(x=>x[1]),muet=fin.length&&Math.max.apply(null,fin)<=-90,entendu=tr.filter(x=>x!=null&&x>-60).length;
        console.log('  après fin : sortie '+e.sortie+' · voix '+e.voix+' · coups '+e.coups+' · '+(muet?'silence':'ENCORE DU SON')+' · secondes avec du son : '+entendu);
        if(!muet||e.sortie||e.voix||e.grille||entendu<14||!/moteurs/.test(j)||!/go /.test(j)||!/fin/.test(j))ok=false;
      }
      await ev("clearInterval(window.__iv);0");
      if(fautes.length){ok=false;console.log('--- EXCEPTIONS dans la page d écoute :');for(const f of fautes)console.log('  '+f);}
    }
    console.log(ok?'TOUT EST BON':'À REVOIR');code=ok?0:1;
  }catch(e){console.error('ÉCHEC : '+(e&&e.message||e));code=1;}
  finally{tueChrome();serveur.close();}
  process.exit(code);
})();
