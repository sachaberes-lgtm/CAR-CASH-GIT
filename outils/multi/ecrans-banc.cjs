/* ===== LE BANC DES ÉCRANS DU SURVIVANT (2026-12-13, session MULTI ESTHÉTIQUE, Sacha : « tu inspectes, tu testes… il faut que ça soit à la hauteur du reste du jeu ») =====
   Ouvre chaque écran du mode (JOUER, l'entrée, la recherche, PARTIE TROUVÉE, la fin, ÉLIMINÉ, le spectateur, abandon, connexion perdue) dans un Chrome sans écran
   et SANS SON (--mute-audio, sauvegarde sfx/mus/vox coupés), à chaque taille, en prend une image et MESURE : le panneau qui défile, ce qui sort de l'écran, un texte coupé.
     node outils/multi/ecrans-banc.cjs [--base=http://localhost:8823] [--tailles=844x390,667x375,390x844,375x667,844x528,1280x800] [--ecrans=choix,fin,…] [--sortie=dossier]
     node outils/multi/ecrans-banc.cjs --tailles=844x390 --course=40     (une VRAIE partie classée : JOUER, puis une image toutes les 3 s pendant 40 × 3 s)
   Le serveur de salles doit tourner (il sert aussi le jeu). CHROME=… pour un autre Chrome. Les images et mesures.json vont dans --sortie (par défaut %TEMP%/cc-ecrans-multi). */
const {spawn}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const CHROME=process.env.CHROME||(process.platform==='darwin'?'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome':process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':'google-chrome');
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const BASE=opt.base||'http://localhost:8823',CDP=+(opt.cdp||9733),OUT=path.resolve(opt.sortie||path.join(os.tmpdir(),'cc-ecrans-multi'));fs.mkdirSync(OUT,{recursive:true});
/* une sauvegarde d'essai : le son COUPÉ, l'auto-école faite, un pilote de classe D avec quelques courses (ou --save=fichier.json) */
const SAVE=opt.save?fs.readFileSync(opt.save,'utf8'):JSON.stringify({"v":2,"best":46,"leaders":[{"n":"TOI","s":46}],"bestCar":92,"equipped":0,"sfx":false,"vox":false,"mus":false,"fruits":[],"vol":{"mus":0.62,"sfx":1,"vox":1},"tctl":"stick","q":"net","qChoisi":0,"sand":false,"carr":{"nuages":0,"ville":0,"espace":0,"paris":0},"volH":"monte","volHv":2,"figG":"tap","ex":{"eng":0,"tricks":0,"gaps":0,"bumps":0,"zones":0,"chain":0,"kmh":293,"surv":0,"runs":2,"pubs":0,"classe":1,"floor":0,"morts":{"nuages":{"air":1,"autre":1},"grotte-nuit":{"autre":1}},"temps":{"nuages":31.6,"grotte-nuit":6.8}},"mis":{"n":0,"ok":[0,0,0],"best":[0,0,0],"f":-1,"pop":1},"shop":{"own":[],"eq":{"peinture":"usine","aile":"panneaux","trainee":"nitro"}},"figs":["tailwhip","salto"],"figS":1,"figT0":0,"figEq":[],"pseudo":"","tuto":1,"shopVu":0,"ast":128,"bank":150054.45,"aura":420,"owned":[92],"pilote":{"c":1,"p":44,"max":1,"n":7,"v":1,"pod":3,"b":1,"g":1813866826,"dp":0,"sp":0,"s":1,"sc":0,"smx":1,"mp":[1,3,0,0,0,0],"jp":"","ec":0,"dj":{"j":"2026-12-13","l":[{"k":"courses","v":1,"n":3,"ok":false,"pa":false},{"k":"parfait","v":0,"n":1,"ok":false,"pa":false},{"k":"victoire","v":1,"n":1,"ok":true,"pa":true}]}},"auraMax":60,"auraH":{"s":420,"n":2},"gamme":3,"eco":3,"frenRec":0,"jour":{"d":"2026-12-13","n":1},"cad":{"t":0},"dj":{"d":"","k":"","v":0,"b":0,"ok":0,"y":""},"pass":null,"m2":{"v":1,"ok":["ligue1"],"pr":["ligue1"],"su":[],"mq":[],"vu":{},"nv":[],"fl":[],"r":{"kmh":293,"vie":31.6,"vol":6.01},"c":{"morts":2,"gagne":150054.45,"jours":1,"jd":"2026-12-13","cartes":["nuages","grotte"],"cartesP":[],"rejoue":0,"pu":0,"figs":0,"nitS":0,"nmaxS":0,"airS":12.02,"kmTot":2.13,"verglasKm":0,"pg":[],"pgv":1,"met":{"nuages":["midi"],"grotte":["midi"]},"sc":{"tri_voitures":1,"midi":2,"nuages":1,"myrtille":2,"cerise":1}},"vc":1,"vr":1},"plq":{"m":"fr","x":"HV-919-AG","ok":1},"prof":{"ne":1797172009338,"tA":1295,"dMax":33.4},"ai":{"air":0.46,"boost":0,"caution":0.54,"skill":1.08,"aggr":0.54,"airDur":4,"runs":2},"vib":true,"facile":1,"gaucher":0,"volInv":0,"cmd":"volant","vu":1797173620506,"permis":1,"bienv":0,"tutoProv":0,"cousin":0,"cousinTout":0,"spinJ":0,"chanceG":0,"spinBoost":0,"bankMax":150054.45,"bankMaxVu":0});
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
let chrome;
async function lance(){const udd=path.join(os.tmpdir(),'cc-ecrans-multi-profil-'+CDP+'-'+Date.now());fs.mkdirSync(udd,{recursive:true});
  chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--window-size=1280,800','--mute-audio',
    '--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--hide-scrollbars','about:blank'],{stdio:'ignore'});
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');return;}catch(e){await dort(200);}}throw new Error('Chrome ne répond pas');}
class Page{constructor(ws){this.ws=ws;this.n=0;this.att={};this.err=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&this.att[r.id]){const a=this.att[r.id];delete this.att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;this.err.push('EXC '+String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,3).join(' | ').slice(0,400));}
    else if(r.method==='Runtime.consoleAPICalled'&&(r.params.type==='error'||r.params.type==='warning')){this.err.push(r.params.type+': '+r.params.args.map(a=>a.value||a.description||'').join(' ').slice(0,300));}};}
  call(m,p){return new Promise((ok,ko)=>{const id=++this.n;this.att[id]={ok,ko};this.ws.send(JSON.stringify({id,method:m,params:p||{}}));});}
  async ev(e){const r=await this.call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error('page : '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text).slice(0,400));return r.result.value;}
  async photo(nom){const r=await this.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(OUT,nom+'.png'),Buffer.from(r.data,'base64'));}}
async function ouvre(){const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  const p=new Page(ws);await p.call('Page.enable');await p.call('Runtime.enable');return p;}
const MESURE="(function(){const P=document.querySelector('#multi .muP.on');if(!P)return {panneau:null};const r={panneau:P.id,defile:P.scrollHeight-P.clientHeight,large:P.scrollWidth-P.clientWidth,hors:[]};"+
  "for(const e of P.querySelectorAll('button,.muCarte,.muMode,.muPl,.pbtn')){const b=e.getBoundingClientRect();if(b.width<2)continue;if(b.bottom>innerHeight+.5||b.right>innerWidth+.5||b.left<-.5||b.top<-.5)r.hors.push((e.id||e.className).toString().slice(0,30)+' '+[b.left,b.top,b.right,b.bottom].map(Math.round).join(','));}"+
  "for(const e of P.querySelectorAll('*')){if(e.children.length)continue;if(!e.textContent.trim())continue;if(e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).overflow==='hidden')r.hors.push('COUPE '+(e.className||e.tagName)+' «'+e.textContent.trim().slice(0,20)+'»');}return r;})()";
const ECRANS={
  choix:["dbgMultiEcran('muChoix')",3200],
  entree:["dbgMultiEcran('muEntree')",2200],
  entreeD:["(dbgMultiEcran('muEntree'),document.querySelector('#muProg [data-cl=\"B\"]').click(),1)",2200],
  recherche:["(dbgMuEcrans('recherche'),1)",2600],
  trouve:["(dbgMuEcrans('trouve'),1)",2200],
  fin:["(dbgMuEcrans('fin',{rang:3,n:8,raison:'survivant',dernier:{d:12,p0:40,p:52,c0:1,c:1}}),1)",3200],
  fin1:["(dbgMuEcrans('fin',{rang:1,n:8,raison:'survivant',dernier:{d:22,p0:60,p:82,c0:1,c:1,prime:20000}}),1)",3200],
  fin6:["(dbgMuEcrans('fin',{rang:6,n:8,raison:'bots_seuls',dernier:{d:-6,p0:30,p:24,c0:1,c:1}}),1)",3200],
  entreeDef:["(dbgMultiEcran('muEntree'),document.getElementById('muDefMini').click(),1)",1400],
  verdict:["(dbgMultiEcran(null),dbgMultiEcran('verdict'),1)",2000],
  spect:["(dbgMultiEcran('muSpect'),document.getElementById('muSpectNom').textContent='CLEMENTT · 1er',document.getElementById('muSpectNom').parentNode.style.setProperty('--tc','#ff4a64'),document.getElementById('muSpectS').innerHTML='TA PLACE : <span style=\"color:#ffd75e\">7e</span> SUR 7',document.getElementById('muSpectNouv').hidden=false,1)",1500],
  aband:["dbgMultiEcran('muAband')",1200],
  perdu:["dbgMultiEcran('muPerdu')",1200],
  portail:["(dbgMultiEcran(null),dbgMuPortail(),1)",1650]}; /* (2026-12-13) le voile aux trois feux, pris à 1,65 s : deux feux allumés */
(async()=>{
  await lance();
  const tailles=(opt.tailles||'844x390').split(','),ecrans=(opt.ecrans||Object.keys(ECRANS).join(',')).split(',');
  const res={};
  for(const t of tailles){
    const [W,H]=t.split('x').map(Number),tel=Math.min(W,H)<=500;
    const p=await ouvre();
    await p.call('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:tel});
    if(tel)await p.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
    await p.call('Page.navigate',{url:BASE+'/sante'});await dort(600);
    await p.ev('localStorage.setItem("cashcarSave",'+JSON.stringify(SAVE)+'),1');if(opt.lang)await p.ev('localStorage.setItem("ccLang","'+opt.lang+'"),1'); /* --lang=en : le jeu en anglais */
    await p.call('Page.navigate',{url:BASE+'/?colonne=0&intro=0&lecon=non'+(opt.q||'')});
    for(let i=0;i<60;i++){await dort(500);try{if(await p.ev('typeof dbgMultiEcran==="function"'))break;}catch(e){}}
    await dort(1500);
    /* l'intro (la boule de chiffres, « TOUCHE ») : on la touche comme un joueur */
    for(let i=0;i<40;i++){let it=null;try{it=await p.ev('window.__intro==null?"":String(window.__intro)');}catch(e){}if(it==='')break;
      if(i%4===0){await p.call('Input.dispatchMouseEvent',{type:'mousePressed',x:W/2,y:H/2,button:'left',clickCount:1});await dort(60);await p.call('Input.dispatchMouseEvent',{type:'mouseReleased',x:W/2,y:H/2,button:'left',clickCount:1});}
      await dort(500);}
    await dort(2500);
    if(opt.js)await p.ev(fs.readFileSync(opt.js,'utf8'));
    res[t]={};
    if(opt.course){ /* une vraie partie classée : JOUER, puis une image toutes les 3 s */
      await p.ev("(dbgMultiEcran('muChoix'),1)");await dort(1500);
      await p.ev("(document.getElementById('muSurv').click(),1)");await dort(1500);await p.photo(t+'-c00-entree');
      await p.ev("(document.getElementById('muJouerClasse').click(),1)");
      const journal=[];
      if(opt.portail){ /* (2026-12-13, session JOUABILITÉ) --course=1 --portail=1 : LE PORTAIL À TROIS FEUX (multi/multi-portail.js). La course partie, la caisse est lâchée dans le
           portail (dbgPortailVol) ; une image de la tête du HUD, puis le voile à 0,6 / 1,6 / 2,6 s (1, 2, 3 feux) et après ; le journal dit quand le voile s'est posé et levé. */
        let parti=false;for(let i=0;i<150&&!parti;i++){await dort(1000);try{parti=await p.ev("(function(){const e=dbgPortailEtat();return !dbgMuEcrans().ouvert&&e.mode==='drive'&&e.s>60;})()");}catch(e){}}
        await dort(1200);await p.photo(t+'-p0-hud');
        const tete=await p.ev("document.getElementById('muTete').innerText.replace(/\\s+/g,' ')");
        const lache=await p.ev("(window.__pf={t0:performance.now(),l:[]},window.__pfI=setInterval(function(){const v=document.getElementById('voileSerpent'),e=dbgPortailEtat();__pf.l.push([Math.round(performance.now()-__pf.t0),v&&v.classList.contains('on')?1:0,v&&v.classList.contains('on')&&v.classList.contains('muPF')?1:0,e.zones,e.att?1:0,e.s,(dbgPortvEtale().ph|0)]);},50),JSON.stringify(dbgPortailVol(0,10,150,0,0,-60)))");
        let n9=0;for(const ms of [600,1000,1000,900,900]){await dort(ms);await p.photo(t+'-p'+(++n9));}
        for(let i=0;i<180;i++){await dort(500);let v9=1;try{v9=await p.ev("(function(){const v=document.getElementById('voileSerpent');return v&&v.classList.contains('on')?1:0;})()");}catch(e){}if(!v9)break;} /* jusqu'à la levée du voile (90 s au plus : une machine chargée bâtit lentement) */
        await dort(600);await p.photo(t+'-p6-apres');
        const L=JSON.parse(await p.ev("(clearInterval(__pfI),JSON.stringify(__pf.l))"));
        const pose=(L.find(x=>x[2])||[null])[0],leve=(L.filter(x=>x[2]).pop()||[null])[0],z0=L[0]&&L[0][3],zone=(L.find(x=>x[3]!==z0)||[null])[0];
        res[t].portail={tete,lache,voilePoseMs:pose,voileLeveMs:leve,dureeMs:pose!=null&&leve!=null?leve-pose:null,zoneChangeMs:zone,batiFiniMs:(L.find(x=>x[6]===4)||[null])[0],fin:L.slice(-1)[0],erreurs:p.err.slice(0,25)};continue;}
      for(let k=1;k<=+opt.course;k++){await dort(3000);
        let st={};try{st=await p.ev("(function(){const o=dbgMuEcrans();const v=document.querySelector('#multi .muP.on');return {o:o.ouvert,rech:o.rech,verdict:document.body.classList.contains('muVerdictOn'),spect:!!document.querySelector('#muSpect.on,#muSpect:not([hidden])'),on:typeof MULTI!=='undefined'?1:0,err:o.err,txt:(v?v.innerText:'').replace(/\s+/g,' ').slice(0,140)};})()");}catch(e){st={e:e.message};}
        journal.push(k*3+'s '+JSON.stringify(st));await p.photo(t+'-c'+String(k).padStart(2,'0'));}
      res[t].journal=journal;res[t].erreurs=p.err.slice(0,25);continue;}
    for(const e of ecrans){const E=ECRANS[e];if(!E)continue;
      try{await p.ev(E[0]);}catch(x){res[t][e]={err:String(x.message)};continue;}
      await dort(E[1]);
      await p.photo(t+'-'+e);res[t][e]=await p.ev(MESURE);}
    res[t].erreurs=p.err.slice(0,15);
  }
  fs.writeFileSync(path.join(OUT,'mesures.json'),JSON.stringify(res,null,1));console.log(JSON.stringify(res,null,1));
  chrome.kill('SIGKILL');process.exit(0);
})().catch(e=>{console.error(e);try{chrome.kill('SIGKILL');}catch(x){}process.exit(1);});
