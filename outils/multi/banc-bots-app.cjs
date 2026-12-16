#!/usr/bin/env node
/* ===== LE BANC DES BOTS MIS À JOUR PAR LE SERVEUR (2026-12-16, session maj-bots-serveur) =====
   Prouve, chiffres à l'appui, que l'ÉDITION APP STORE du jeu (fabriquée par app-ios/preparer-www.js) :
     · reçoit un paquet de bots du VRAI serveur de salles (serveur-multi/serveur.cjs, GET /bots-app/…) et s'en sert (ses réponses sont celles du paquet) ;
     · garde ses bots (embarqués, ou le dernier bon paquet) quand le serveur est éteint, muet, ou sert un paquet abîmé, mal signé, d'un autre contrat, plus vieux,
       dont le code est faux ou dont les poids sont abîmés ; écarte en jeu un paquet qui répond faux ; revient aux embarqués sur un retrait signé ;
     · n'applique jamais un paquet pendant une salle.
   Chrome du Mac sans fenêtre et MUET (--mute-audio), piloté par CDP (WebSocket de Node). Entre le jeu et le serveur, un RELAIS qui sait tomber en panne
   (passe · eteint · muet · 500). Les paquets d'essai sont signés avec la vraie clé (~/.cashcar/bots-app/cle-privee.pem) ; le « mal signé » avec une clé jetable.
   node outils/multi/banc-bots-app.cjs [--www <édition App Store déjà fabriquée>] [--json <sortie>]
   ⚠ sur le Mac partagé : sous verrou (/Users/sachaberes/cash-car/verrou-banc.sh prendre "bots-app" ; … ; rendre). */
'use strict';
const fs=require('fs'),path=require('path'),os=require('os'),http=require('http'),net=require('net'),crypto=require('crypto'),{spawn,execFileSync}=require('child_process');
const RAC=path.resolve(__dirname,'..','..');
const PUB=require('./publier-bots-app.cjs');
const BOTS_APP=require(path.join(RAC,'serveur-multi','bots-app.cjs'));
const SERVEUR=require(path.join(RAC,'serveur-multi','serveur.cjs'));
const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>=0?(process.argv[i+1]||''):d;};
const TRAV=path.join(RAC,'.banc-botsmaj'),WWW=path.resolve(arg('--www',path.join(TRAV,'www'))),SORTIE=arg('--json',path.join(TRAV,'resultats.json'));
const CLE=fs.readFileSync(path.join(os.homedir(),'.cashcar','bots-app','cle-privee.pem'),'utf8');
const AUTRE_CLE=crypto.generateKeyPairSync('ec',{namedCurve:'P-256'}).privateKey.export({type:'pkcs8',format:'pem'});
const attendre=ms=>new Promise(r=>setTimeout(r,ms));
const libre=p=>new Promise(ok=>{const s=net.createServer().once('error',()=>ok(false)).once('listening',()=>s.close(()=>ok(true))).listen(p,'127.0.0.1');});
async function port(base){ for(let p=base;p<base+200;p++)if(await libre(p))return p; throw new Error('pas de port'); }

/* ----- les paquets d'essai ----- */
const SRC=path.join(RAC,'serveur-multi','bots-app','source'),PAQ=path.join(TRAV,'paquets');
fs.rmSync(PAQ,{recursive:true,force:true}); fs.mkdirSync(PAQ,{recursive:true});
function source(nom,modif){ const d=path.join(PAQ,'src-'+nom); fs.mkdirSync(d,{recursive:true});
  let lo=fs.readFileSync(path.join(SRC,'logique.js'),'utf8'),dn=JSON.parse(fs.readFileSync(path.join(SRC,'donnees.json'),'utf8'));
  if(modif){ const r=modif(lo,dn); lo=r.lo; dn=r.dn; }
  fs.writeFileSync(path.join(d,'logique.js'),lo); fs.writeFileSync(path.join(d,'donnees.json'),JSON.stringify(dn,null,1)); return d; }
function paquet(nom,o){ const sortie=path.join(PAQ,nom); const c=PUB.publier(Object.assign({sortie,clePem:CLE,force:true},o)); return {dir:sortie,corps:c}; }
/* réécrire un corps (et le resigner) : pour fabriquer des cas que l'outil refuse de faire */
function resigner(dir,f,cle){ const m=JSON.parse(fs.readFileSync(path.join(dir,'manifeste.json'),'utf8')),c=JSON.parse(m.corps); f(c,dir); const t=JSON.stringify(c);
  fs.writeFileSync(path.join(dir,'manifeste.json'),JSON.stringify({corps:t,sig:PUB.signer(t,cle||CLE)})); }
const MODIF2=(lo,dn)=>{ dn.vieille=.9; dn.habit.pop={azur:9,rgb:9}; return {lo,dn}; }; /* « une nouvelle version des bots » : 9 sur 10 gardent la voiture du dessous, autres teintes préférées */

/* ----- le relais qui tombe en panne ----- */
let MODE='passe',PORT_SRV=0;
const relais=http.createServer((req,res)=>{
  if(MODE==='eteint'){ req.socket.destroy(); return; }
  if(MODE==='muet')return; /* ne répond jamais */
  if(MODE==='500'){ res.writeHead(500,{'Access-Control-Allow-Origin':'*'}); return res.end(); }
  const p=http.request({host:'127.0.0.1',port:PORT_SRV,path:req.url,method:req.method,headers:req.headers},r=>{ res.writeHead(r.statusCode,r.headers); r.pipe(res); });
  p.on('error',()=>{ try{res.writeHead(502);res.end();}catch(e){} }); req.pipe(p);
});
/* ----- l'édition App Store, servie comme l'app la lit ----- */
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp3':'audio/mpeg','.m4a':'audio/mp4','.ogg':'audio/ogg','.woff2':'font/woff2','.ttf':'font/ttf','.svg':'image/svg+xml','.glb':'model/gltf-binary','.wasm':'application/wasm'};
const statique=http.createServer((req,res)=>{ let p=decodeURIComponent(req.url.split('?')[0]); if(p.endsWith('/'))p+='index.html';
  const f=path.join(WWW,path.normalize(p)); if(!f.startsWith(WWW)){res.writeHead(403);return res.end();}
  fs.readFile(f,(e,d)=>{ if(e){res.writeHead(404);return res.end();} res.writeHead(200,{'Content-Type':TYPES[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'}); res.end(d); }); });

/* ----- Chrome et CDP ----- */
let chrome=null,ws=null,idN=0;const ERREURS=[];const att=new Map();
function cdp(method,params,ms){ return new Promise((ok,ko)=>{ const id=++idN,t=setTimeout(()=>{att.delete(id);ko(new Error('CDP '+method+' : délai'));},ms||60000);
  att.set(id,{ok:r=>{clearTimeout(t);ok(r);},ko:e=>{clearTimeout(t);ko(e);}}); ws.send(JSON.stringify({id,method,params:params||{}})); }); }
async function ev(expr,ms){ const r=await cdp('Runtime.evaluate',{expression:expr,awaitPromise:true,returnByValue:true},ms||60000);
  if(r.exceptionDetails)throw new Error('évaluation : '+(r.exceptionDetails.exception&&r.exceptionDetails.exception.description||r.exceptionDetails.text)); return r.result.value; }
async function ouvrirChrome(pc){
  const prof=fs.mkdtempSync(path.join(os.tmpdir(),'banc-botsmaj-'));
  chrome=spawn('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',['--headless=new','--mute-audio','--no-first-run','--no-default-browser-check','--remote-debugging-port='+pc,'--user-data-dir='+prof,'--window-size=844,390','about:blank'],{detached:true,stdio:'ignore'});
  let cible=null; for(let i=0;i<120&&!cible;i++){ await attendre(500); try{ const l=await (await fetch('http://127.0.0.1:'+pc+'/json/list')).json(); cible=l.find(x=>x.type==='page'); }catch(e){} }
  if(!cible)throw new Error('Chrome ne répond pas');
  ws=new WebSocket(cible.webSocketDebuggerUrl); await new Promise((ok,ko)=>{ws.onopen=ok;ws.onerror=ko;});
  ws.onmessage=m=>{ const d=JSON.parse(m.data); if(d.method==='Runtime.exceptionThrown'){ const x=d.params.exceptionDetails; ERREURS.push(String(x.exception&&x.exception.description||x.text).slice(0,300)); } if(d.id&&att.has(d.id)){ const a=att.get(d.id); att.delete(d.id); d.error?a.ko(new Error(d.error.message)):a.ok(d.result); } };
  await cdp('Page.enable'); await cdp('Runtime.enable');
}
function fermerChrome(){ try{ if(ws)ws.close(); }catch(e){} try{ if(chrome)process.kill(-chrome.pid,'SIGKILL'); }catch(e){} }
async function charger(url){ await cdp('Page.navigate',{url}); for(let i=0;i<240;i++){ await attendre(250); try{ if(await ev('typeof window.dbgBotsMaj==="function"',5000))return; }catch(e){} } throw new Error('le jeu ne pose pas dbgBotsMaj — erreurs de la page : '+JSON.stringify(ERREURS.slice(0,5))); }
const etat=()=>ev('dbgBotsMaj()');
async function verifier(){ const t0=Date.now(); const r=await ev('dbgBotsMaj.verifier()',30000); return {r,ms:Date.now()-t0,e:await etat()}; }

/* ----- les scénarios ----- */
const R={date:new Date().toISOString(),www:WWW,lignes:[]};
let ok=0,ko=0;
function noter(nom,cond,detail){ (cond?ok++:ko++); R.lignes.push({nom,ok:!!cond,detail}); console.log((cond?'✓ ':'✗ ')+nom+'  '+JSON.stringify(detail)); }
const num=e=>e.actif?e.actif.numero:0;
async function sondeVoiture(){ return ev('(function(){const o={};for(const c of ["E","D","C","B","A","S"]){o[c]=[];for(let a=1;a<=8;a++)o[c].push(dbgBotsMaj.voiture(c,a*2654435761>>>0));}return o;})()'); }

(async()=>{
  if(!fs.existsSync(path.join(WWW,'index.html')))throw new Error('pas d\'édition App Store dans '+WWW+' : node app-ios/preparer-www.js --essai --sortie '+WWW+' --jeu-fichier');
  const pS=await port(9861),pR=await port(pS+1),pW=await port(pR+1),pC=await port(pW+1);
  const vide=path.join(PAQ,'vide'); fs.mkdirSync(vide,{recursive:true}); BOTS_APP.dossier(vide);
  const srv=await SERVEUR.demarrer({port:pS,journal:null,jeu:'',botsApp:vide}); PORT_SRV=srv.port;
  await new Promise(ok=>relais.listen(pR,'127.0.0.1',ok)); await new Promise(ok=>statique.listen(pW,'127.0.0.1',ok));
  const URL_JEU='http://127.0.0.1:'+pW+'/index.html?colonne=0&botsmaj='+encodeURIComponent('http://127.0.0.1:'+pR+'/bots-app/');
  console.log('serveur '+pS+' · relais '+pR+' · jeu '+pW+' · Chrome '+pC);
  const servir=d=>BOTS_APP.dossier(d);

  const P1=paquet('n1',{numero:1,source:SRC,version:'bots-1 copie'});
  const s2=source('n2',MODIF2);
  const P2=paquet('n2',{numero:2,source:s2,version:'bots-2 nouveaux',pilotes:path.join(RAC,'ml','paquet')});
  const P3=paquet('n3',{numero:3,source:s2}); { const f=P3.corps.fichiers.find(x=>x.f==='logique.js'),p=path.join(P3.dir,'f',f.h),b=fs.readFileSync(p); b[200]^=1; fs.writeFileSync(p,b); }
  const P4=paquet('n4',{numero:4,source:s2}); resigner(P4.dir,()=>{},AUTRE_CLE);
  const P5=paquet('n5',{numero:5,source:source('n5',(lo,dn)=>({lo:lo.replace("return L[a+(API.hacher('voit/'+(alea>>>0))%(b-a))];","return 9999;"),dn}))});
  const P6=paquet('n6',{numero:6,source:source('n6',(lo,dn)=>({lo:lo.replace("const COSM=API.cosm;","throw new Error('bot cassé'); const COSM=API.cosm;"),dn}))});
  const P7=paquet('n7',{numero:7,source:s2}); resigner(P7.dir,c=>{c.contrat=2;});
  const P8=paquet('n8',{numero:8,source:s2,pilotes:path.join(RAC,'ml','paquet')}); /* les poids d'un pilote abîmés EN ROUTE (le fichier servi n'est plus celui signé) */
  { const p=P8.corps.pilotes.find(x=>/tout-public-81d95/.test(x.f)),f=P8.corps.fichiers.find(x=>x.f===p.f),fp=path.join(P8.dir,'f',f.h);
    fs.writeFileSync(fp,fs.readFileSync(fp,'utf8').replace(/(WS=new Float64Array\(\[)(-?)0\./,(m,a,b)=>a+b+'1.')); }
  const P9=paquet('n9',{numero:9,source:source('n9',(lo,dn)=>({lo:lo.replace("function voitureDeClasse(classe,alea){","function voitureDeClasse(classe,alea){ if(alea===777)return -1;"),dn}))});
  const P10=paquet('n13',{numero:13,source:SRC,retrait:true});
  const P11=paquet('n11',{numero:11,source:s2,version:'bots-11'});
  const P12=paquet('n12',{numero:12,source:SRC}); { const f=P12.corps.fichiers.find(x=>x.f==='logique.js'),p=path.join(P12.dir,'f',f.h),b=fs.readFileSync(p); fs.writeFileSync(p,b.subarray(0,b.length-40)); }
  R.tailles={n1:P1.corps.fichiers.reduce((s,f)=>s+f.o,0),n2:P2.corps.fichiers.reduce((s,f)=>s+f.o,0)};

  await ouvrirChrome(pC);
  try{
    /* 0. aucun paquet publié : les bots embarqués */
    await charger(URL_JEU); let v=await verifier();
    noter('0 · serveur sans paquet → bots embarqués',v.e.etat==='embarque'&&!v.e.actif,{r:v.r,ms:v.ms});
    const emb=await sondeVoiture();

    /* 1. le paquet n° 1 (copie des embarqués) : pris, et identique alea par alea */
    servir(P1.dir); v=await verifier();
    const cmp1=await ev('dbgBotsMaj.comparer(500)');
    noter('1 · n° 1 publié → pris',num(v.e)===1,{r:v.r,ms:v.ms,autotestMs:v.e.actif&&v.e.actif.autotestMs,octets:R.tailles.n1});
    noter('1 · n° 1 = bots embarqués (6 classes × 500 aleas)',cmp1.voitures===3000&&cmp1.voituresEgales===3000&&cmp1.habits===3000&&cmp1.habitsEgaux===3000,cmp1);

    /* 2. le n° 2 (nouvelle logique + nouveaux poids + 3 pilotes ML) : pris ET utilisé */
    servir(P2.dir); v=await verifier();
    const cmp2=await ev('dbgBotsMaj.comparer(500)'),apres=await sondeVoiture();
    const diff=Object.keys(emb).reduce((n,c)=>n+emb[c].filter((x,i)=>x!==apres[c][i]).length,0);
    const pil=await ev('(function(){const p=dbgBotsMaj.pilote("expert");return p?{id:p.id,r:p.decide({mode:"sol",t:12.5,vitesse:48,demi:28,lat:0,cap:0,volant:0,nitro:1,jauge:1,virage:0,route:[],pieces:[],fruits:[],orbes:[],radar:null,dessous:null,palier:12},{})}:null;})()');
    noter('2 · n° 2 publié → pris',num(v.e)===2&&v.e.actif.pilotes.length===2,{r:v.r,ms:v.ms,autotestMs:v.e.actif&&v.e.actif.autotestMs,octets:R.tailles.n2,pilotes:v.e.actif&&v.e.actif.pilotes});
    noter('2 · le jeu SE SERT du n° 2 (réponses changées)',cmp2.voituresEgales<cmp2.voitures&&cmp2.habitsEgaux<cmp2.habits&&diff>0,{voitures:cmp2.voituresEgales+'/'+cmp2.voitures+' égales',habits:cmp2.habitsEgaux+'/'+cmp2.habits+' égaux',sondeChangees:diff+'/48'});
    noter('2 · pilote ML du paquet (JS + poids) chargé et appelable',pil&&pil.id==='892c70a351e4'&&pil.r&&pil.r.nitro===true,pil);

    /* 3. relance hors ligne : le paquet gardé reste */
    MODE='eteint'; await charger(URL_JEU); await attendre(1500); v=await verifier();
    noter('3 · relance, serveur éteint → n° 2 gardé, revérifié',num(v.e)===2&&/échec/.test(v.r),{r:v.r,ms:v.ms});
    MODE='muet'; v=await verifier();
    noter('3 · serveur muet → abandon au délai, n° 2 gardé',num(v.e)===2&&/échec/.test(v.r)&&v.ms<12000,{r:v.r,ms:v.ms});
    MODE='500'; v=await verifier(); noter('3 · serveur en erreur 500 → n° 2 gardé',num(v.e)===2&&/500/.test(v.r),{r:v.r,ms:v.ms});
    MODE='passe';

    /* 4. paquets refusés : rien ne change */
    const refus=async(nom,P,re)=>{ servir(P.dir); const w=await verifier(); noter(nom,num(w.e)===2&&re.test(w.r),{r:w.r,ms:w.ms}); return w; };
    await refus('4 · n° 3 fichier abîmé (1 bit) → refusé',P3,/empreinte/);
    await refus('4 · n° 12 fichier tronqué → refusé',P12,/taille/);
    await refus('4 · n° 4 signé par une autre clé → refusé',P4,/signature/);
    await refus('4 · n° 5 logique qui rend une voiture inexistante → refusé (autotest)',P5,/autotest/);
    await refus('4 · n° 6 logique qui lève une erreur → refusé',P6,/bot cassé/);
    await refus('4 · n° 7 contrat 2 (app trop vieille) → ignoré',P7,/contrat/);
    await refus('4 · n° 8 poids d\'un pilote ML abîmés en route (un chiffre) → refusé',P8,/empreinte|taille/);
    await refus('4 · n° 1 resservi (retour en arrière) → ignoré',P1,/à jour/);
    { const e=await etat(); noter('4 · paquets signés qui ne se bâtissent pas notés (5, 6) ; fichier abîmé, tronqué ou signature fausse NON notés (on relira)',[5,6].every(n=>e.refus.includes(n))&&![3,4,8,12].some(n=>e.refus.includes(n)),{refus:e.refus}); }
    { const w=await verifier(); noter('4 · relu : n° 1 toujours ignoré, n° 2 actif',num(w.e)===2,{r:w.r}); }
    servir(P5.dir); { const w=await verifier(); noter('4 · n° 5 resservi → pas retéléchargé',num(w.e)===2&&/déjà refusé/.test(w.r),{r:w.r}); }

    /* 5. le paquet gardé abîmé dans le téléphone → écarté à la relance */
    await ev('(function(){const g=JSON.parse(localStorage.getItem("ccBotsMaj"));g.textes["donnees.json"]=g.textes["donnees.json"].replace("0.9","0.1");localStorage.setItem("ccBotsMaj",JSON.stringify(g));return 1;})()');
    MODE='eteint'; await charger(URL_JEU); await attendre(1500);
    { const e=await etat(); const s=await sondeVoiture(); const egal=Object.keys(emb).every(c=>emb[c].every((x,i)=>x===s[c][i]));
      noter('5 · paquet gardé modifié dans le téléphone → écarté, bots embarqués',e.etat==='embarque'&&!e.actif&&egal&&e.journal.some(l=>/écarté/.test(l)),{journal:e.journal.filter(l=>/écarté|actif/.test(l))}); }
    MODE='passe';

    /* 6. un paquet qui passe l'autotest mais répond faux en jeu → écarté à la 1re mauvaise réponse */
    servir(P9.dir); v=await verifier();
    noter('6 · n° 9 pris (autotest passé)',num(v.e)===9,{r:v.r});
    const r777=await ev('dbgBotsMaj.voiture("C",777)'),e6=await etat();
    noter('6 · réponse fausse en jeu → voiture embarquée rendue, paquet écarté',r777===await ev('dbgBotsMaj.voiture("C",777)')&&e6.etat==='embarque'&&e6.refus.includes(9)&&r777>=0,{voiture:r777,etat:e6.etat,pannes:e6.mes.pannes});
    await charger(URL_JEU); await attendre(1500); { const e=await etat(); noter('6 · relance → n° 9 ne revient pas',!e.actif,{etat:e.etat}); }

    /* 7. jamais pendant une salle */
    servir(P11.dir); await ev('dbgBotsMaj.salle(true)'); v=await verifier();
    noter('7 · salle ouverte → n° 11 attend',v.e.attente===11&&num(v.e)===0,{r:v.r,attente:v.e.attente});
    await ev('dbgBotsMaj.salle(false)'); await attendre(2600); { const e=await etat(); noter('7 · salle fermée → n° 11 appliqué',num(e)===11,{actif:num(e)}); }

    /* 8. le retrait signé */
    servir(P10.dir); v=await verifier(); { const s=await sondeVoiture(); const egal=Object.keys(emb).every(c=>emb[c].every((x,i)=>x===s[c][i]));
      noter('8 · retrait n° 13 publié → bots embarqués',!v.e.actif&&egal&&v.e.plancher>=13,{r:v.r,plancher:v.e.plancher}); }
    servir(P2.dir); v=await verifier(); noter('8 · après le retrait, le vieux n° 2 ne revient pas',!v.e.actif&&/à jour/.test(v.r),{r:v.r});
    servir(P11.dir); v=await verifier(); noter('8 · le n° 11 resservi après le retrait n° 13 → ne revient pas',!v.e.actif&&/à jour/.test(v.r),{r:v.r});

    /* 9. le jeu ne s'en porte pas plus mal : pas d'erreur de page, la course démarre */
    R.journal=(await etat()).journal;
    R.erreursPage=await ev('(window.__loopErr||window.__banqErr||null)'); R.exceptions=ERREURS.slice(0,20);
    noter('9 · aucune erreur de boucle du jeu',!R.erreursPage,{err:R.erreursPage});
  }finally{
    fermerChrome(); relais.close(); statique.close(); await srv.fermer();
  }
  R.bilan={ok,ko}; fs.writeFileSync(SORTIE,JSON.stringify(R,null,1));
  console.log('\n'+(ko?'✗':'✓')+' banc des bots de l\'app : '+ok+' contrôles justes, '+ko+' faux — '+SORTIE);
  process.exit(ko?1:0);
})().catch(e=>{ console.error('✗ banc : '+(e&&e.stack||e)); fermerChrome(); process.exit(2); });
