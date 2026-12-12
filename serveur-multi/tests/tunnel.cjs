/* ===== LE TEST PAR L'ADRESSE PUBLIQUE (jalon 6, 2026-12-11, Sacha : « rends la partie joignable depuis l'extérieur avec un tunnel cloudflared ») =====
   Les autres tests démarrent leur propre serveur et lui parlent en direct. Celui-ci passe PAR INTERNET : il parle à un serveur DÉJÀ lancé, par son
   adresse publique (celle qu'affiche LANCER-REPETITION.cmd), comme le feront un téléphone en 4G et un PC ailleurs.
     node tests/tunnel.cjs --adresse https://xxxx.trycloudflare.com [--duree 60] [--tranche 280] [--bots 2] [--hz 15]
   1. LA PAGE : /sante répond ; le jeu arrive entier, compressé, IDENTIQUE au fichier de ce PC ; une 2e visite ne le retélécharge pas ; sw.js n'est pas servi.
   2. LA SALLE, par wss:// : deux faux joueurs (« PC » crée, « TEL » rejoint par le code), des bots, LANCER, le départ commun, puis --duree secondes de
      course à 15 positions par seconde chacun. Mesuré chez eux : l'aller-retour, le temps d'une position de l'un à l'autre, la cadence du relais,
      le plus long trou, les coupures. Puis les morts, et le classement comparé.
      --duree 600 = la tenue de 10 minutes : les courses s'enchaînent (le serveur tranche une course à 5 min) sur les mêmes prises, sans coupure permise.
     --tranche 25 = des courses de 25 s : on enchaîne deux courses en une minute. La pause entre deux courses n'est PAS un trou du relais (comptée
     comme tel le 11/12, elle donnait un faux « trou de 4,2 s »).
   Sort avec 0 si tout est vert. Les mêmes courses sont aussi jugées côté serveur : `node bilan.cjs`. */
'use strict';
const https=require('https'),http=require('http'),zlib=require('zlib'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const WebSocket=require('ws');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const ADRESSE=String(arg('adresse','')).replace(/\/+$/,''),DUREE=Math.max(15,+arg('duree',60))*1000,NBOTS=Math.max(0,Math.min(6,+arg('bots',2)|0)),HZ=+arg('hz',15),TRANCHE=Math.max(15,Math.min(280,+arg('tranche',280)))*1000;
if(!/^https?:\/\//.test(ADRESSE)){ console.error('donner --adresse https://….trycloudflare.com (celle que LANCER-REPETITION.cmd affiche)'); process.exit(2); }
const WSS=ADRESSE.replace(/^http/,'ws'),LOCAL=path.join(__dirname,'..','..','VERSION PRINCIPALE','index.html');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
const controles=[];
function controle(nom,ok,detail){ controles.push(!!ok); console.log((ok?'  OK   ':'  RATÉ ')+nom+(detail?' — '+detail:'')); }
function centile(a,p){ if(!a.length)return NaN; const b=a.slice().sort(function(x,y){ return x-y; }); return b[Math.min(b.length-1,Math.floor(p*b.length))]; }

/* une requête : {code, tete, corps (tel que reçu), octets, ms} */
function demander(chemin,tete){
  return new Promise(function(ok,ko){
    const t0=Date.now(),lib=/^https:/.test(ADRESSE)?https:http;
    const r=lib.get(ADRESSE+chemin,{headers:Object.assign({'Accept-Encoding':'gzip','User-Agent':'cashcar-test-tunnel'},tete||{})},function(res){
      const L=[]; res.on('data',function(d){ L.push(d); }); res.on('end',function(){ const b=Buffer.concat(L); ok({code:res.statusCode,tete:res.headers,corps:b,octets:b.length,ms:Date.now()-t0}); });
    });
    r.on('error',ko); r.setTimeout(120000,function(){ r.destroy(new Error('pas de réponse en 120 s')); });
  });
}

/* un faux joueur : il cale son horloge comme le jeu (ping → pong), envoie ses positions, note ce qu'il reçoit */
function Joueur(nom){
  const c={nom:nom,id:null,code:null,salle:null,ws:null,rtt:[],rttMin:1e9,decalage:0,relais:[],paquets:[],posesBots:0,botsEnRelief:{},fermetures:0,erreurs:[],depart:null,feu:null,fin:null,
           vivant:false,dist:0,envoyes:0,horloge:null,pinger:null,attentes:[]};
  c.heure=function(){ return Date.now()+c.decalage; };
  c.ouvrir=function(){ return new Promise(function(ok,ko){
    const ws=new WebSocket(WSS,{headers:{'User-Agent':'cashcar-test-tunnel ('+nom+')'}}); c.ws=ws;
    ws.on('open',function(){ c.pinger=setInterval(function(){ c.dire({t:'ping',c:Date.now()}); },1000); for(let i=0;i<5;i++)setTimeout(function(){ c.dire({t:'ping',c:Date.now()}); },i*150); ok(c); });
    ws.on('error',function(e){ ko(e); }); ws.on('close',function(){ c.fermetures++; clearInterval(c.pinger); });
    ws.on('message',function(d){ let m; try{ m=JSON.parse(d.toString()); }catch(e){ return; } c.sur(m); });
  }); };
  c.sur=function(m){
    const n=Date.now();
    if(m.t==='pong'){ const r=n-m.c; if(r>=0){ c.rtt.push(r); if(r<=c.rttMin*1.25){ c.decalage=m.s+r/2-n; if(r<c.rttMin)c.rttMin=r; } } return; }
    if(m.t==='bienvenue'){ c.id=m.id; c.code=m.salle.code; c.salle=m.salle; }
    else if(m.t==='salle')c.salle=m;
    else if(m.t==='depart'){ c.depart=m; c.feu=null; c.fin=null; c.paquets.push(0); c.dire({t:'charge'}); } /* 0 : la frontière entre deux courses, aucun écart ne la traverse */
    else if(m.t==='feu')c.feu=m;
    else if(m.t==='etats'){ c.paquets.push(n); const t=c.heure();
      for(const x of m.l){ if(x[0]===c.id)continue;
        if(String(x[0]).charAt(0)==='b'){ c.posesBots++; if(Math.abs(x[5])>.5)c.botsEnRelief[x[0]]=1; } /* x = [id, ts, piste, dist, x, y, z, …] : une trace a du relief (y), le pilote factice roule à y = 0 */
        else c.relais.push(t-x[1]); } }
    else if(m.t==='fin')c.fin=m;
    else if(m.t==='erreur')c.erreurs.push(m.code);
    c.attentes=c.attentes.filter(function(a){ if(a.t===m.t&&(!a.si||a.si(m))){ a.ok(m); return false; } return true; });
  };
  c.dire=function(o){ if(c.ws&&c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms,si){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok,si:si}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' » en '+ms+' ms'+(c.erreurs.length?' (erreurs : '+c.erreurs.join(',')+')':''))); },ms).unref(); }); };
  /* la cadence ne dépend pas du grain de l'horloge de Windows (un setInterval de 66 ms y bat toutes les 78 ms) : on bat souvent, on envoie quand l'heure est venue */
  c.rouler=function(){ const v=30+Math.random()*5; let du=Date.now(); c.vivant=true; c.dist=0; clearInterval(c.horloge); c.horloge=setInterval(function(){
    const n=Date.now(); if(!c.vivant||n+3<du)return; du=Math.max(du+1000/HZ,n+500/HZ); c.dist+=v/HZ; c.envoyes++;
    c.dire({t:'etat',ts:Math.round(c.heure()),e:[0,Math.round(c.dist*10)/10,0,0,-Math.round(c.dist*100)/100,0,0,0,1,Math.round(v*10)/10,0]});
  },8); };
  c.mourir=function(){ c.vivant=false; clearInterval(c.horloge); c.dire({t:'mort',cause:'test'}); };
  return c;
}

(async function(){
  console.log('PAR L\'ADRESSE PUBLIQUE — '+ADRESSE+' · '+(DUREE/1000)+' s de course, 2 faux joueurs + '+NBOTS+' bot(s), '+HZ+' positions/s');

  /* ---------- 1. la page ---------- */
  const ouvert=function(r){ if(/gzip/.test(r.tete['content-encoding']||''))try{ return zlib.gunzipSync(r.corps); }catch(e){} return r.corps; }; /* Cloudflare compresse aussi les petites réponses */
  const s=await demander('/sante'); let sante=null; try{ sante=JSON.parse(ouvert(s).toString()); }catch(e){}
  controle('le serveur répond par l\'adresse publique',s.code===200&&!!sante&&sante.ok===true,'/sante en '+s.ms+' ms'+(s.tete['cf-ray']?' · par Cloudflare ('+String(s.tete['cf-ray']).split('-').pop()+')':' · sans Cloudflare'));
  const p=await demander('/'),gz=/gzip/.test(p.tete['content-encoding']||''),corps=ouvert(p);
  let memes=null; try{ memes=crypto.createHash('sha1').update(corps).digest('hex')===crypto.createHash('sha1').update(fs.readFileSync(LOCAL)).digest('hex'); }catch(e){}
  controle('le jeu arrive entier et compressé',p.code===200&&gz&&corps.length>1e6,(p.octets/1048576).toFixed(1)+' Mo reçus ('+(corps.length/1048576).toFixed(1)+' Mo une fois ouverts) en '+(p.ms/1000).toFixed(1)+' s');
  if(memes!==null)controle('la page reçue est celle de ce PC, au bit près',memes);
  const tete2={}; if(p.tete.etag)tete2['If-None-Match']=p.tete.etag; if(p.tete['last-modified'])tete2['If-Modified-Since']=p.tete['last-modified'];
  const p2=await demander('/',tete2);
  controle('une 2e visite ne retélécharge pas la page',p2.code===304,'réponse '+p2.code+' en '+p2.ms+' ms, '+p2.octets+' octets'+(p.tete.etag?'':' · l\'étiquette ETag n\'arrive pas (Cloudflare la retire aux pages), la date du fichier sert'));
  const sw=await demander('/sw.js');
  controle('sw.js n\'est pas servi (pas de cache d\'un essai à l\'autre)',sw.code===404,'réponse '+sw.code);

  /* ---------- 2. la salle ---------- */
  const A=Joueur('PC'),B=Joueur('TEL'); let t0p=Date.now();
  await Promise.all([A.ouvrir(),B.ouvrir()]);
  const msPrise=Date.now()-t0p;
  A.dire({t:'creer',pseudo:'PC',voiture:0,v:1}); await A.attendre('bienvenue',10000);
  B.dire({t:'rejoindre',code:A.code,pseudo:'TEL',voiture:1,v:1}); await B.attendre('bienvenue',10000);
  for(let i=0;i<NBOTS;i++)A.dire({t:'bot',n:1});
  A.dire({t:'pret',v:true}); B.dire({t:'pret',v:true});
  await A.attendre('salle',5000,function(m){ return m.joueurs.length===2+NBOTS&&m.joueurs.filter(function(j){ return !j.bot; }).every(function(j){ return j.pret; }); });
  controle('salle créée et rejointe par wss://',A.code===B.code&&A.salle.joueurs.length===2+NBOTS,'salle '+A.code+', '+A.salle.joueurs.length+' voitures, prises ouvertes en '+msPrise+' ms');

  const debut=Date.now(); let courses=0,classementsOk=true,departsOk=true,dernier='';
  while(Date.now()-debut<DUREE-5000){
    const reste=DUREE-(Date.now()-debut),tranche=Math.min(reste,TRANCHE); /* le serveur tranche une course à 300 s */
    const deps=Promise.all([A.attendre('depart',15000),B.attendre('depart',15000)]),feux=Promise.all([A.attendre('feu',30000),B.attendre('feu',30000)]);
    A.dire({t:'lancer'}); await deps; await feux; courses++;
    if(!(A.depart.graine===B.depart.graine&&A.feu.t0===B.feu.t0))departsOk=false;
    await dormir(Math.max(0,A.feu.t0-A.heure())+60);
    A.rouler(); B.rouler();
    await dormir(tranche-4000);
    const fins=Promise.all([A.attendre('fin',20000),B.attendre('fin',20000)]);
    B.mourir(); await dormir(700); A.mourir(); await fins;
    const ca=A.fin.classement.map(function(x){ return x.rang+'.'+x.pseudo; }).join(' '),cb=B.fin.classement.map(function(x){ return x.rang+'.'+x.pseudo; }).join(' ');
    if(ca!==cb||A.fin.classement.length!==2+NBOTS)classementsOk=false; dernier=ca+' ('+A.fin.raison+')';
    if(Date.now()-debut<DUREE-5000){ A.dire({t:'retour'}); await A.attendre('salle',5000,function(m){ return m.phase==='attente'; }); A.dire({t:'pret',v:true}); B.dire({t:'pret',v:true}); await dormir(300); }
  }
  const total=(Date.now()-debut)/1000;
  controle('départ commun : même route et même heure chez les deux',departsOk,courses+' course(s), graine '+A.depart.graine+(A.depart.carte?' ('+A.depart.carte+')':''));
  controle('classement identique chez les deux',classementsOk,dernier);

  /* ---------- les mesures ---------- */
  const trous=function(c){ let m=0; for(let i=1;i<c.paquets.length;i++){ if(!c.paquets[i]||!c.paquets[i-1])continue; const d=c.paquets[i]-c.paquets[i-1]; if(d>m)m=d; } return m; }; /* à l'intérieur d'une course seulement */
  const cad=function(c){ let n=0,dur=0; for(let i=1;i<c.paquets.length;i++){ if(!c.paquets[i]||!c.paquets[i-1])continue; const d=c.paquets[i]-c.paquets[i-1]; if(d<2000){ n++; dur+=d; } } return dur?n/(dur/1000):0; };
  console.log('MESURES ('+total.toFixed(0)+' s par l\'adresse publique) :');
  for(const c of [A,B])console.log('  '+c.nom+' : aller-retour médian '+centile(c.rtt,.5)+' ms · p95 '+centile(c.rtt,.95)+' ms · max '+Math.max.apply(null,c.rtt)+' ms ('+c.rtt.length+' mesures) · horloge calée à '+Math.round(c.decalage)+' ms'
    +' · '+c.envoyes+' positions envoyées · relais reçu à '+cad(c).toFixed(1)+' paquets/s · plus long trou '+trous(c)+' ms · '+c.posesBots+' positions de bots');
  const rel=A.relais.concat(B.relais);
  console.log('  une position, de l\'un à l\'autre (envoi → réception, par le tunnel dans les deux sens) : médiane '+Math.round(centile(rel,.5))+' ms · p95 '+Math.round(centile(rel,.95))+' ms · max '+Math.round(Math.max.apply(null,rel))+' ms sur '+rel.length);
  const rtts=A.rtt.concat(B.rtt);
  controle('aller-retour médian sous 150 ms, 95 % sous 300 ms',centile(rtts,.5)<150&&centile(rtts,.95)<300,Math.round(centile(rtts,.5))+' / '+Math.round(centile(rtts,.95))+' ms');
  controle('relais à 13–16 paquets par seconde chez les deux',[A,B].every(function(c){ const x=cad(c); return x>13&&x<16.5; }),cad(A).toFixed(1)+' / '+cad(B).toFixed(1));
  controle('une position va de l\'un à l\'autre en moins de 370 ms 95 fois sur 100 (au-delà l\'autre saccade)',rel.length>50&&centile(rel,.95)<370,'médiane '+Math.round(centile(rel,.5))+' ms'+(centile(rel,.5)<120?' : sous les 120 ms du retard d\'affichage, l\'autre roule lisse':''));
  controle('aucun trou de plus d\'une seconde dans le relais',Math.max(trous(A),trous(B))<1000,trous(A)+' / '+trous(B)+' ms');
  controle('aucune coupure en '+total.toFixed(0)+' s',A.fermetures===0&&B.fermetures===0&&A.ws.readyState===1&&B.ws.readyState===1,(A.fermetures+B.fermetures)+' prise(s) fermée(s)');
  if(NBOTS)controle('les bots roulent sur une route enregistrée (pas le pilote de secours)',A.posesBots>NBOTS*5&&Object.keys(A.botsEnRelief).length>0,A.posesBots+' positions de bots reçues, '+Object.keys(A.botsEnRelief).length+' bot(s) avec du relief');
  const verts=controles.filter(Boolean).length;
  console.log('RÉSULTAT : '+verts+'/'+controles.length+' contrôles verts');
  for(const c of [A,B]){ clearInterval(c.horloge); clearInterval(c.pinger); c.dire({t:'quitter'}); }
  await dormir(300); for(const c of [A,B])try{ c.ws.close(); }catch(e){}
  process.exit(verts===controles.length?0:1);
})().catch(function(e){ console.error('TEST INTERROMPU :',e.message); process.exit(2); });
