/* LE MODE SURVIVANT AU TÉLÉPHONE, DEBOUT ET COUCHÉ (2026-12-12, Sacha : « tu adaptes la version au téléphone, mode vertical horizontal ») :
   pour chaque taille (844x390 et 667x375 couché, 390x844 et 375x667 debout, plus le cadre 1280x720 de l'ordinateur comme témoin), ce contrôle ouvre CHAQUE écran
   du mode dans un vrai Chrome sans écran (son coupé), en prend une image et MESURE ce qui cloche : un panneau qui défile, un bouton coupé, recouvert ou sous 44 px,
   un texte sous 8 px ou coupé, un bloc sous l'encoche (zones sûres simulées), la colonne de course ou la carte du pouvoir sur une commande tactile.
     node outils/multi/telephone-mesures.cjs [--base=http://localhost:8787] [--tailles=c844,c667,d390,d375,ordi] [--sortie=dossier] [--course=0] [--encoche=0]
   (le serveur de salles doit tourner ; --course=0 saute la vraie course : les écrans seuls, en quelques secondes par taille)
   Sort 0 si aucune taille de téléphone n'a de problème. Les images et mesures.json vont dans --sortie (par défaut %TEMP%/cc-telephone-survivant). */
const {spawn,spawnSync}=require('child_process'),fs=require('fs'),os=require('os'),path=require('path'),http=require('http');
const CHROME=process.env.CHROME||'C:/Program Files/Google/Chrome/Application/chrome.exe';
const opt={};for(const a of process.argv.slice(2)){const m=/^--([a-zA-Z0-9]+)=(.*)$/.exec(a);if(m)opt[m[1]]=m[2];}
const BASE=opt.base||'http://localhost:8787',CDP=+(opt.cdp||9547),OUT=path.resolve(opt.sortie||path.join(os.tmpdir(),'cc-telephone-survivant'));fs.mkdirSync(OUT,{recursive:true});
const COURSE=opt.course!=='0',ENCOCHE=opt.encoche!=='0';
const dort=ms=>new Promise(r=>setTimeout(r,ms));
const getJson=u=>new Promise((ok,ko)=>http.get(u,r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});}).on('error',ko));
const putJson=u=>new Promise((ok,ko)=>{const r=http.request(u,{method:'PUT'},r=>{let b='';r.on('data',d=>b+=d);r.on('end',()=>{try{ok(JSON.parse(b));}catch(e){ko(e);}});});r.on('error',ko);r.end();});
let chrome=null;
async function lanceChrome(){const udd=path.join(os.tmpdir(),'cc-telephone-'+Date.now());fs.mkdirSync(udd,{recursive:true});
  chrome=spawn(CHROME,['--headless=new','--remote-debugging-port='+CDP,'--user-data-dir='+udd,'--no-first-run','--no-default-browser-check','--window-size=1280,720',
    '--mute-audio','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows','--hide-scrollbars','about:blank'],{stdio:'ignore'});
  for(let i=0;i<150;i++){try{await getJson('http://127.0.0.1:'+CDP+'/json/version');return;}catch(e){await dort(200);}}throw new Error('Chrome ne répond pas');}
function tueChrome(){if(!chrome)return;try{spawnSync('taskkill',['/F','/T','/PID',String(chrome.pid)],{stdio:'ignore'});}catch(e){}chrome=null;}
class Page{constructor(ws){this.ws=ws;this.n=0;this.att={};this.err=[];
  ws.onmessage=m=>{const r=JSON.parse(m.data);if(r.id&&this.att[r.id]){const a=this.att[r.id];delete this.att[r.id];r.error?a.ko(new Error(JSON.stringify(r.error))):a.ok(r.result);}
    else if(r.method==='Runtime.exceptionThrown'){const d=r.params.exceptionDetails;this.err.push('EXCEPTION '+String((d.exception&&d.exception.description)||d.text).split('\n').slice(0,2).join(' | ').slice(0,300));}
    else if(r.method==='Runtime.consoleAPICalled'&&r.params.type==='error'){this.err.push('console: '+r.params.args.map(a=>a.value||a.description||'').join(' ').slice(0,300));}};}
  call(m,p){return new Promise((ok,ko)=>{const id=++this.n;this.att[id]={ok,ko};this.ws.send(JSON.stringify({id,method:m,params:p||{}}));});}
  async ev(e){const r=await this.call('Runtime.evaluate',{expression:e,awaitPromise:true,returnByValue:true,timeout:60000});if(r.exceptionDetails)throw new Error('page : '+String((r.exceptionDetails.exception&&r.exceptionDetails.exception.description)||r.exceptionDetails.text).slice(0,300));return r.result.value;}
  async photo(nom){const r=await this.call('Page.captureScreenshot',{format:'jpeg',quality:72});fs.writeFileSync(path.join(OUT,nom+'.jpg'),Buffer.from(r.data,'base64'));}}
async function ouvre(){const t=await putJson('http://127.0.0.1:'+CDP+'/json/new?about:blank');const ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  const p=new Page(ws);p.cible=t.id;await p.call('Page.enable');await p.call('Runtime.enable');return p;}
/* dans la page : la fenêtre du jeu (le cadre de l'ordi, ou la page elle-même au téléphone) */
const W="(function(){const f=document.querySelector('iframe');return f&&f.contentWindow&&f.contentWindow.document.getElementById('overlay')?f.contentWindow:window;})()";
const DANS=code=>"(function(){const w="+W+",d=w.document;"+code+"})()";
const centre=sel=>DANS("const f=w!==window?document.querySelector('iframe').getBoundingClientRect():{left:0,top:0},k=w!==window?(f.width/w.innerWidth):1,e=d.querySelector("+JSON.stringify(sel)+");if(!e)return null;const r=e.getBoundingClientRect();if(r.width<8||r.height<8)return null;return {x:f.left+(r.left+r.width/2)*k,y:f.top+(r.top+r.height/2)*k};");
async function clic(p,pt,tactile){
  if(tactile){await p.call('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:pt.x,y:pt.y}]});await dort(60);await p.call('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  else{await p.call('Input.dispatchMouseEvent',{type:'mouseMoved',x:pt.x,y:pt.y});await p.call('Input.dispatchMouseEvent',{type:'mousePressed',x:pt.x,y:pt.y,button:'left',clickCount:1});await dort(50);await p.call('Input.dispatchMouseEvent',{type:'mouseReleased',x:pt.x,y:pt.y,button:'left',clickCount:1});}}

/* ===== LA MESURE (dans la page) : ce qui déborde, ce qui est coupé, recouvert, trop petit, sous l'encoche =====
   o = {sa:{top,right,bottom,left} les zones sûres simulées, blocs:{nom:sélecteur} des rectangles à relever, paires:[[a,b]] qui ne doivent pas se toucher, racines:[sélecteurs] où chercher les textes} */
const MESURE=o=>DANS("const o="+JSON.stringify(o)+",W=w.innerWidth,H=w.innerHeight,sa=o.sa||{top:0,right:0,bottom:0,left:0},pb=[],R={W:W,H:H,pb:pb,blocs:{},cibles:[]};"+
  "const nomDe=function(e){return e.id?'#'+e.id:(e.tagName.toLowerCase()+'.'+String(e.className&&e.className.baseVal!=null?e.className.baseVal:e.className).trim().split(/\\s+/).slice(0,2).join('.'));};"+
  "const vu=function(e){const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return null;for(let p=e;p&&p.nodeType===1;p=p.parentElement){const c=w.getComputedStyle(p);if(c.display==='none'||+c.opacity<.05||(p===e&&c.visibility==='hidden'))return null;}return r;};"+
  "const rr=function(r){return [Math.round(r.left),Math.round(r.top),Math.round(r.width),Math.round(r.height)];};"+
  "const hors=function(r){const t=[];if(r.left<sa.left-.5)t.push('gauche '+Math.round(sa.left-r.left));if(r.right>W-sa.right+.5)t.push('droite '+Math.round(r.right-(W-sa.right)));if(r.top<sa.top-.5)t.push('haut '+Math.round(sa.top-r.top));if(r.bottom>H-sa.bottom+.5)t.push('bas '+Math.round(r.bottom-(H-sa.bottom)));return t.join(', ');};"+
  /* le panneau ouvert : défile-t-il ? */
  "const P=d.querySelector('#multi .muP.on');if(P){R.panneau=P.id;R.defile=[P.scrollHeight-P.clientHeight,P.scrollWidth-P.clientWidth];if(R.defile[0]>1){let m=null,mb=-1e9;const rp=P.getBoundingClientRect();for(const e of P.querySelectorAll('*')){if(e.closest('.muFeuilleV,#muMonte'))continue;const r=e.getBoundingClientRect();if(r.width>1&&r.height>1&&w.getComputedStyle(e).position!=='fixed'&&r.bottom>mb){mb=r.bottom;m=e;}}pb.push('DÉFILE '+P.id+' : '+R.defile[0]+' px de trop en hauteur (le plus bas : '+(m?nomDe(m):'?')+' à '+Math.round(mb-rp.top+P.scrollTop)+' pour '+P.clientHeight+')');}if(R.defile[1]>1&&!/hidden|clip/.test(w.getComputedStyle(P).overflowX))pb.push('DÉFILE '+P.id+' : '+R.defile[1]+' px de trop en largeur');"+
  "  for(const f of P.querySelectorAll('.modIn')){const rf=vu(f);if(!rf)continue;if(f.scrollHeight-f.clientHeight>1)pb.push('DÉFILE la feuille : '+(f.scrollHeight-f.clientHeight)+' px');const h=hors(rf);if(h)pb.push('FEUILLE hors de la zone sûre ('+h+')');}}"+
  /* ce qu'on touche */
  "const racines=(o.racines||['#multi']).map(function(s){return d.querySelector(s);}).filter(Boolean);"+
  "const dedans=function(e){return racines.some(function(x){return x.contains(e);});};"+
  "const FV=[].find.call(d.querySelectorAll('#multi .muFeuilleV'),function(x){return !x.hidden&&vu(x);});"+
  "for(const e of d.querySelectorAll('#multi button,#multi input,#mdCmd button')){if(e.disabled||(FV&&!FV.contains(e)))continue;const r=vu(e);if(!r)continue;if(w.getComputedStyle(e).pointerEvents==='none')continue;const n=nomDe(e);R.cibles.push([n].concat(rr(r)));"+
  "  if(r.width<43.5||r.height<43.5)pb.push('PETIT '+n+' : '+Math.round(r.width)+' x '+Math.round(r.height));"+
  "  const h=hors(r);if(h)pb.push('COUPÉ '+n+' ('+h+')');"+
  "  else{const x=r.left+r.width/2,y=r.top+r.height/2,s=d.elementFromPoint(x,y);if(s&&s!==e&&!e.contains(s)&&!s.contains(e)&&!(e.labels&&[].some.call(e.labels,function(l){return l.contains(s);})))pb.push('RECOUVERT '+n+' par '+nomDe(s));}}"+
  /* ce qu'on lit */
  "for(const x of racines){const it=d.createTreeWalker(x,4);let t;const vus=new Set();while((t=it.nextNode())){if(!t.nodeValue.trim())continue;const e=t.parentElement;if(!e||vus.has(e))continue;vus.add(e);if(e.closest('svg')||e.closest('#muEtiq'))continue;const r=vu(e);if(!r)continue;"+
  "  const c=w.getComputedStyle(e),fs=parseFloat(c.fontSize),n=nomDe(e)+' « '+t.nodeValue.trim().slice(0,18)+' »';"+
  "  if(fs<7.9)pb.push('TEXTE '+fs+' px : '+n);"+
  "  const rg=d.createRange();rg.selectNodeContents(e);const rt=rg.getBoundingClientRect();if(rt.width<1)continue;"+
  "  let cl=null;for(let q=e;q&&q!==x.parentElement;q=q.parentElement){const cq=w.getComputedStyle(q);if(cq.overflowX!=='visible'||cq.overflowY!=='visible'){const rq=q.getBoundingClientRect();if(rt.right>rq.right+1.5||rt.left<rq.left-1.5||rt.bottom>rq.bottom+2.5||rt.top<rq.top-2.5){cl=q;break;}}}"+
  "  if(cl&&!(P&&cl===P))pb.push('TEXTE COUPÉ par '+nomDe(cl)+' : '+n);"+
  "  const h=hors(rt);if(h&&!(P&&R.defile[0]>1&&/bas/.test(h)))pb.push('HORS ZONE SÛRE ('+h+') : '+n);}}"+
  /* les blocs nommés et les paires qui ne doivent pas se toucher */
  "for(const k in (o.blocs||{})){const e=d.querySelector(o.blocs[k]),r=e&&vu(e);R.blocs[k]=r?rr(r):null;if(r&&o.zone&&o.zone.indexOf(k)>=0){const h=hors(r);if(h)pb.push('HORS ZONE SÛRE ('+h+') : '+k);}}"+
  "for(const pr of (o.paires||[])){const a=R.blocs[pr[0]],b=R.blocs[pr[1]];if(!a||!b)continue;const ix=Math.min(a[0]+a[2],b[0]+b[2])-Math.max(a[0],b[0]),iy=Math.min(a[1]+a[3],b[1]+b[3])-Math.max(a[1],b[1]);if(ix>1&&iy>1)pb.push('SE TOUCHENT : '+pr[0]+' et '+pr[1]+' ('+ix+' x '+iy+')');}"+
  "return R;");

const ETAT=DANS("if(!d.body)return {charge:true};const m=d.getElementById('multi'),D=d.getElementById('muDepart');let mu=null,dp=null;try{mu=w.dbgMulti?w.dbgMulti():null;}catch(e){}try{dp=w.dbgDepart?w.dbgDepart():null;}catch(e){}"+
  "const on=function(id){const e=d.getElementById(id);return !!(e&&e.classList.contains('on'));};"+
  "return {intro:w.__intro!=null||w.__introCouvre===true,play:d.body.classList.contains('play'),panneau:(function(){const e=m&&m.querySelector('.muP.on');return e?e.id:'';})(),"+
  "nb:parseInt((d.getElementById('muRechN')||{}).textContent)||0,trouve:!!(d.getElementById('muRecherche')&&d.getElementById('muRecherche').classList.contains('muTrouve')),"+
  "dep:D&&!D.hidden?D.className:null,carte:on('mdCarte'),titre:on('mdTitre'),col:on('muCourse'),avantGo:dp?dp.avantGo:null,on:!!(mu&&mu.on),phase:mu&&mu.phase,fini:!!(mu&&mu.jeu&&mu.jeu.fini)};");

/* les tailles : le nom, la fenêtre, les zones sûres d'un iPhone à encoche (en CSS : haut, droite, bas, gauche) */
const POSTES={c844:{w:844,h:390,tel:true,sa:{top:0,right:47,bottom:21,left:47}},c667:{w:667,h:375,tel:true,sa:{top:0,right:0,bottom:0,left:0}},
  d390:{w:390,h:844,tel:true,sa:{top:47,right:0,bottom:34,left:0}},d375:{w:375,h:667,tel:true,sa:{top:20,right:0,bottom:0,left:0}},ordi:{w:1280,h:720,tel:false,sa:{top:0,right:0,bottom:0,left:0}}};
const UA_TEL='Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1';
const NOMS=['SACHA','NITROMAX9','LEO','KARIM_DZ','WWWWWWWWW','ZOE','PILOTE777','MAMIE'];
/* les blocs de la course : la colonne, la carte du pouvoir, les commandes tactiles, les jauges du jeu */
const BLOCS={colonne:'#muCourse',tete:'#muTete',carte:'#mpAnn',nitro:'#tNitro',figures:'#tFig',volant:'#tStick',reglages:'#tGear',gauche:'#tLeft',droite:'#tRight',haut:'#tUp',bas:'#tDown',pave:'#tPad',jaugeNitro:'#nitroWrap',flow:'#flowHud',argent:'#cashHud',pcTouches:'#pcTouches'};
const PAIRES=[['colonne','nitro'],['colonne','figures'],['colonne','volant'],['colonne','reglages'],['colonne','gauche'],['colonne','droite'],['colonne','haut'],['colonne','bas'],['colonne','pave'],['colonne','jaugeNitro'],['colonne','flow'],['colonne','carte'],
  ['carte','nitro'],['carte','figures'],['carte','volant'],['carte','reglages'],['carte','jaugeNitro'],['carte','flow'],['carte','argent'],['carte','gauche'],['carte','droite'],['carte','haut'],['carte','bas']];

(async()=>{
  const tout={};let mauvais=0;
  await lanceChrome();
  try{
    for(const nomP of (opt.tailles||'c844,c667,d390,d375,ordi').split(',')){
      const P=POSTES[nomP];if(!P){console.log('taille inconnue : '+nomP);continue;}
      const p=await ouvre(),res=tout[nomP]={};let sa=P.sa;
      const metr=h=>p.call('Emulation.setDeviceMetricsOverride',{width:P.w,height:h||P.h,deviceScaleFactor:P.tel?2:1,mobile:P.tel,screenOrientation:P.tel?{type:P.w>P.h?'landscapePrimary':'portraitPrimary',angle:P.w>P.h?90:0}:undefined});
      const note=async(ecran,o)=>{await dort(120);const m=await p.ev(MESURE(Object.assign({sa:sa},o||{})));res[ecran]=m;await p.photo(nomP+'-'+ecran);
        console.log('  '+(m.pb.length?'✗':'✓')+' '+nomP+' · '+ecran+(m.panneau?' ['+m.panneau+']':'')+(m.pb.length?'\n      '+m.pb.join('\n      '):''));return m;};
      const ecran=async(id,ecrit)=>{await p.ev(DANS("w.dbgMultiEcran("+JSON.stringify(id)+");"+(ecrit||'')+"return 1;"));await dort(450);};
      try{
        await metr();
        if(P.tel){await p.call('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});await p.call('Emulation.setUserAgentOverride',{userAgent:UA_TEL,platform:'iPhone'});}
        if(ENCOCHE&&P.tel){try{await p.call('Emulation.setSafeAreaInsetsOverride',{insets:{top:sa.top,right:sa.right,bottom:sa.bottom,left:sa.left}});}catch(e){console.log('  (zones sûres non simulées : '+String(e.message).slice(0,80)+')');sa={top:0,right:0,bottom:0,left:0};}}
        else sa={top:0,right:0,bottom:0,left:0};
        await p.call('Page.addScriptToEvaluateOnNewDocument',{source:"try{if(!localStorage.cashcarSave)localStorage.cashcarSave=JSON.stringify({tuto:1,sfx:false,mus:false,vox:false,facile:0});}catch(e){}"});
        await p.call('Page.navigate',{url:BASE+'/?dev=1&lecon=non&plaque=0&survivant=1'});
        let pt=null;const t0=Date.now();
        while(!pt&&Date.now()-t0<90000){const e=await p.ev(ETAT);if(e.intro&&Date.now()-t0>6000)await clic(p,{x:P.w/2,y:P.h/2},P.tel);pt=(e.charge||e.panneau!=='muEntree')?null:await p.ev(centre('#muJouerClasse'));if(!pt)await dort(1200);}
        if(!pt)throw new Error('pas d\'écran SURVIVANT · '+JSON.stringify(await p.ev(ETAT)));
        res.zonesSures=await p.ev(DANS("const t=d.createElement('div');t.style.cssText='position:fixed;left:0;top:0;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';d.body.appendChild(t);const c=w.getComputedStyle(t),r=[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft].join(' ');t.remove();return r;"));
        console.log('— '+nomP+' ('+P.w+' x '+P.h+') · zones sûres vues par la page : '+res.zonesSures);
        await p.ev(DANS("const i=d.getElementById('muPseudo');i.value='SACHA';i.dispatchEvent(new Event('input',{bubbles:true}));return 1;"));
        await dort(900);
        /* ----- les écrans d'avant la course ----- */
        await note('1-entree');
        if(P.tel){ /* le clavier du téléphone : le pire cas (la page rétrécit de la hauteur du clavier) — le champ du pseudo doit rester visible une fois touché */
          const hc=P.w>P.h?Math.round(P.h*.46):Math.round(P.h*.6);await metr(hc);await dort(350);
          await p.ev(DANS("d.getElementById('muPseudo').focus();return 1;"));await dort(500);
          const k=await p.ev(DANS("const i=d.getElementById('muPseudo'),r=i.getBoundingClientRect(),c=d.getElementById('muPlq').getBoundingClientRect();return {H:w.innerHeight,champ:[Math.round(r.top),Math.round(r.bottom)],plaque:[Math.round(c.top),Math.round(c.bottom)],vv:w.visualViewport?Math.round(w.visualViewport.height):null};"));
          res['1b-clavier']={pb:[],clavier:k};if(k.champ[0]<0||k.champ[1]>k.H)res['1b-clavier'].pb.push('CHAMP DU PSEUDO caché par le clavier : '+k.champ.join('–')+' pour '+k.H+' px visibles');
          await p.photo(nomP+'-1b-clavier');console.log('  '+(res['1b-clavier'].pb.length?'✗':'✓')+' '+nomP+' · 1b-clavier (page réduite à '+hc+' px) champ '+k.champ.join('–')+', plaque '+k.plaque.join('–')+(res['1b-clavier'].pb.length?'\n      '+res['1b-clavier'].pb.join('\n      '):''));
          await p.ev(DANS("d.getElementById('muPseudo').blur();return 1;"));await metr();await dort(400);
          /* le clavier ouvert SANS que la page rétrécisse (iPhone, Chrome récent) : le champ doit être au-dessus du clavier, sinon le téléphone doit faire glisser la page */
          const hk=P.w>P.h?Math.round(P.h*.54):Math.round(P.h*.4),k2=await p.ev(DANS("const r=d.getElementById('muPseudo').getBoundingClientRect();return [Math.round(r.top),Math.round(r.bottom)];"));
          res['1b-clavier'].sansRetrecir={clavier:hk,libre:P.h-hk,champ:k2};if(k2[1]>P.h-hk){res['1b-clavier'].pb.push('CHAMP DU PSEUDO sous le clavier ('+hk+' px) : bas du champ à '+k2[1]+', '+(P.h-hk)+' px libres');console.log('      ✗ champ sous un clavier de '+hk+' px : '+k2.join('–')+' pour '+(P.h-hk)+' px libres');}
        }
        await ecran('muChoix');await note('0-choix');
        await ecran('muEntree',"d.getElementById('muFeuille').hidden=false;");await note('1c-salle-privee');
        await ecran('muEntree',"d.getElementById('muFeuille').hidden=true;");
        /* ----- les écrans à listes, remplis comme le jeu les écrit (huit pilotes, des pseudos de 9 signes) : la recherche, la partie trouvée, le chargement
           d'une salle privée, le classement et sa jauge, la montée de classe, la connexion perdue. Faits AVANT la course : rien ne les redessine sous nos pieds. ----- */
        const LIG="const noms="+JSON.stringify(NOMS)+",coul=['#ff3ec8','#00eaff','#ffd75e','#5ee37a','#ff8d2e','#b58cff','#ff4a64','#4a68f0'];"+
          "const car=function(i){const c=coul[i%8];return '<span class=\"muCar\"><svg viewBox=\"0 0 64 24\" shape-rendering=\"crispEdges\"><rect x=\"4\" y=\"10\" width=\"56\" height=\"8\" fill=\"'+c+'\"/><rect x=\"16\" y=\"4\" width=\"26\" height=\"7\" fill=\"'+c+'\"/><rect x=\"10\" y=\"16\" width=\"10\" height=\"8\" fill=\"#07050f\"/><rect x=\"44\" y=\"16\" width=\"10\" height=\"8\" fill=\"#07050f\"/></svg></span>';};"+
          "const B=d.querySelector('#muProg .muCran:not(.muSel) .muBl'),bl=B?B.outerHTML:'';";
        await ecran('muRecherche',LIG+"d.getElementById('muPlaces').innerHTML=noms.map(function(n,i){return '<div class=\"muLg'+(i===3?' muMoi':'')+'\"><span class=\"muNo\">'+(i+1)+'</span>'+car(i)+'<span class=\"muN\">'+n+'</span>'+bl+'</div>';}).join('');"+
          "d.getElementById('muCases').innerHTML=noms.map(function(){return '<i class=\"on\"></i>';}).join('');d.getElementById('muRechB').innerHTML=bl.replace('--bt:2','--bt:3');"+
          "d.getElementById('muRechN').innerHTML='7<small> / 8</small>';d.getElementById('muRechS').textContent='MATCH DE MONTEE · CLASSE D';d.getElementById('muRechT').textContent='RECHERCHE DE PILOTES...';d.getElementById('muRecherche').classList.remove('muTrouve');");
        await note('2-recherche');
        await p.ev(DANS("d.getElementById('muRecherche').classList.add('muTrouve');d.getElementById('muRechT').textContent='PARTIE TROUVEE !';d.getElementById('muPrepaT').textContent='EN ATTENTE DES AUTRES PILOTES...';d.getElementById('muConseilT').innerHTML='<b>LES RACCOURCIS</b> · couper dans le vide fait gagner des places… si tu te poses.';d.getElementById('muPrepaB').style.width='60%';return 1;"));
        await dort(300);await note('2b-partie-trouvee');
        await p.ev(DANS("d.getElementById('muRecherche').classList.remove('muTrouve');return 1;"));
        await ecran('muCharge',"d.getElementById('muChargeT').textContent='EN ATTENTE DES AUTRES...';d.getElementById('muChargeCarte').textContent='LE GRAND CANYON';d.getElementById('muCompte').textContent='3';"+
          "d.getElementById('muGrille').innerHTML="+JSON.stringify(NOMS)+".map(function(n,i){return '<li'+(i===3?' class=\"mdMoi\"':'')+' style=\"--c:#00eaff;animation:none\"><b>'+(i+1)+'</b><span class=\"mdP\">'+n+'</span><small>LA CAISSE DE BASE</small></li>';}).join('');");
        await note('3-chargement');
        await ecran('muFin',LIG+"d.getElementById('muFinS').textContent='Tu finis 4e sur 8. La course continue : 3 en vie.';"+
          "d.getElementById('muClassement').innerHTML=noms.map(function(n,i){return '<div class=\"muLg muLg2'+(i===3?' muMoi':'')+(i===0?' muGagne':'')+'\"><span class=\"muNo\">'+(i+1)+(i?'e':'er')+'</span>'+car(i)+'<span class=\"muN2\"><span class=\"muN\">'+n+'</span><small>'+(i?'DANS LE VIDE · 1240 M':'SURVIVANT')+'</small></span>'+bl+'</div>';}).join('');"+
          "w.dbgJauge({c0:1,p0:60,c:1,p:82,d:22,prime:20000,bouclier:2,zone:true});");
        await dort(2600);await note('9-classement');
        await p.ev(DANS("w.dbgJauge({c0:1,p0:82,c:2,p:14,d:32,saut:1,prime:50000,bouclier:3});return 1;"));await dort(2300);await note('9b-montee',{blocs:{montee:'#muMonte'}});
        await dort(1800);
        await ecran('muPerdu',"d.getElementById('muPerduS').textContent='Le serveur ne répond plus. Ta partie continue en solo.';");await note('10-connexion-perdue');
        await ecran('muEntree');
        /* ----- la recherche, le départ, la course (le vrai serveur), puis ce qui se pose sur la course : ABANDONNER ?, ÉLIMINÉ, le spectateur ----- */
        if(COURSE){
          pt=await p.ev(centre('#muJouerClasse'));await clic(p,pt,P.tel);
          const fait={},t1=Date.now();let e=null,tCol=0;
          const DEP={carte:'#mdCarte',titre:'#mdTitre',attente:'#mdAttente',feux:'#mdFeux',aide:'#mdAide',figure:'#mdFig',gaz:'#mdGaz',msg:'#mdMsg',reglages:'#tGear'},
            DEPP=[['carte','figure'],['carte','gaz'],['feux','aide'],['feux','reglages'],['aide','reglages'],['attente','reglages'],['titre','attente'],['aide','msg'],['msg','figure'],['msg','gaz']];
          while(Date.now()-t1<110000){
            e=await p.ev(ETAT);
            if(e.panneau==='muRecherche'&&e.nb>=5&&!e.trouve&&!fait.r){fait.r=1;await note('2v-recherche-vraie');}
            if(e.panneau==='muRecherche'&&e.trouve&&!fait.t){fait.t=1;await note('2w-partie-trouvee-vraie');}
            if(e.panneau==='muCharge'&&!fait.c){fait.c=1;await note('3v-chargement-vrai');}
            if(e.dep&&e.titre&&!fait.dt){fait.dt=1;await note('4a-depart-titre',{racines:['#muDepart','#muEtiq'],blocs:DEP,paires:DEPP,zone:[]});}
            if(e.dep&&e.carte&&!fait.dc){fait.dc=1;await dort(300);await note('4b-depart-carte',{racines:['#muDepart','#muEtiq'],blocs:DEP,paires:DEPP,zone:['carte','figure']});}
            if(e.dep&&/\bfeux\b/.test(e.dep)&&!fait.dx&&e.avantGo!=null&&e.avantGo<2600){fait.dx=1;await note('4d-depart-feux',{racines:['#muDepart'],blocs:DEP,paires:DEPP,zone:['feux','aide','figure','gaz']});}
            if(e.col&&!e.panneau){if(!tCol)tCol=Date.now();else if(Date.now()-tCol>3500)break;}
            await dort(180);
          }
          if(!(e&&e.col))throw new Error('la course n\'est pas partie · '+JSON.stringify(e));
          for(const k of ['r','dt','dc','dx'])if(!fait[k])console.log('      (pas vu : '+({r:'la recherche',dt:'le titre du départ',dc:'la carte du pilote',dx:'les feux'})[k]+')');
          await note('5-course',{racines:['#muCourse'],blocs:BLOCS,paires:PAIRES,zone:['colonne']});
          await p.ev(DANS("w.dbgAnnonce('durian','subi');const n=d.getElementById('mpAnn');if(n){n.querySelector('b').textContent='WWWWWWWWW';}return 1;"));await dort(700);
          await note('5b-carte-pouvoir',{racines:['#muCourse','#mpAnn'],blocs:BLOCS,paires:PAIRES,zone:['colonne','carte']});
          await p.ev(DANS("w.dbgAnnonce('ananas','mien');return 1;"));await dort(700);
          await note('5c-carte-pouvoir-mien',{racines:['#mpAnn'],blocs:BLOCS,paires:PAIRES,zone:['carte']});
          await dort(2300);
          await ecran('muAband');await note('6-abandonner');
          /* le spectateur, ouvert de force sur la course (seul humain de la salle, on ne peut pas le voir pour de vrai : le serveur arrête la course quand plus aucun humain
             ne roule). Les commandes tactiles du jeu sont rangées, comme après une vraie élimination. */
          await ecran('muSpect',"const t=d.getElementById('touchCtl');if(t)t.style.visibility='hidden';d.getElementById('muSpectNom').textContent='WWWWWWWWW · 3e';d.getElementById('muSpectS').innerHTML='TA PLACE : <span style=\"color:#ffd75e\">8e</span> SUR 8';");
          await note('8-spectateur',{blocs:Object.assign({bas:'.muSpectB',oeil:'.muOeil',suivi:'.muSuivi',quitter:'#muSpectQuit'},BLOCS),paires:[['colonne','bas'],['colonne','oeil'],['oeil','jaugeNitro'],['oeil','flow'],['oeil','argent'],['oeil','reglages']],zone:['oeil','bas']});
          await ecran(null,"const t=d.getElementById('touchCtl');if(t)t.style.visibility='';");
          /* ABANDONNER pour de vrai : la caisse explose, ÉLIMINÉ s'écrit, puis le vrai classement (avec sa jauge) */
          await ecran('muAband');pt=await p.ev(centre('#muAbandOui'));await clic(p,pt,P.tel);
          let v=false;for(let i=0;i<40&&!v;i++){await dort(150);v=await p.ev(DANS("return d.getElementById('muVerdict').classList.contains('on');"));}
          if(!v){await ecran('verdict');console.log('      (ÉLIMINÉ forcé : l\'abandon n\'a pas répondu)');}
          await dort(900);await note('7-elimine',{racines:['#muVerdict'],blocs:{verdict:'#muVerdict'}});
          let fin=false;for(let i=0;i<100&&!fin;i++){await dort(250);fin=(await p.ev(ETAT)).panneau==='muFin';}
          if(fin){await dort(3200);await note('9v-classement-vrai');}else console.log('      (pas vu : le vrai classement)');
        }else{
          await ecran('muAband');await note('6-abandonner');
          await ecran('verdict');await dort(900);await note('7-elimine',{racines:['#muVerdict'],blocs:{verdict:'#muVerdict'}});
          await ecran('muSpect',"d.getElementById('muSpectNom').textContent='WWWWWWWWW · 3e';d.getElementById('muSpectS').innerHTML='TA PLACE : <span style=\"color:#ffd75e\">5e</span> SUR 8';");
          await note('8-spectateur',{blocs:{bas:'.muSpectB',oeil:'.muOeil'},zone:['oeil','bas']});
        }
        const er=p.err.filter(x=>!/sw\.js|ServiceWorker|service worker|fetching the script|favicon/i.test(x));
        if(er.length){res.console=er.slice(0,5);console.log('  ✗ '+nomP+' · erreurs de console : '+er.slice(0,3).join(' ‖ '));}
      }catch(e){res.panne=String(e.message||e).slice(0,500);console.log('  ✗ '+nomP+' · PANNE '+res.panne);try{await p.photo(nomP+'-panne');}catch(_){}}
      const n=Object.keys(res).reduce((a,k)=>a+((res[k]&&res[k].pb)?res[k].pb.length:0),0)+(res.panne?1:0)+(res.console?1:0);
      console.log('= '+nomP+' : '+n+' problème(s)');if(P.tel)mauvais+=n;
      try{await getJson('http://127.0.0.1:'+CDP+'/json/close/'+p.cible).catch(()=>{});}catch(_){}
    }
  }finally{tueChrome();}
  fs.writeFileSync(path.join(OUT,'mesures.json'),JSON.stringify(tout,null,1));
  console.log('RÉSULTAT : '+mauvais+' problème(s) au téléphone · images et mesures.json dans '+OUT);
  process.exit(mauvais?1:0);
})().catch(e=>{console.log('PANNE '+e.message);tueChrome();process.exit(2);});
