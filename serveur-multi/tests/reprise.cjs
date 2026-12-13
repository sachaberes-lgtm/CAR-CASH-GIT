/* ===== LE TEST DE LA REPRISE APRÈS UNE COUPURE (13/12, session DEBUG MULTI 2) =====
   La note DEBUG-MULTI du 13/12 : « le jeu ne relit pas l'état du serveur au retour » — éliminé pendant la coupure on conduisait une voiture morte, une course
   finie pendant la coupure laissait MULTI.on vrai, et une coupure pile au lancement ne bâtissait jamais la piste. Depuis, MULTI.rattraper (multi-coeur.js)
   relit l'état que le serveur renvoie dans « bienvenue » (salle, course, dernière « fin »).
   CE TEST rejoue les trois pannes avec de vrais jeux sans écran (client-reel.cjs) qui passent par un RELAIS (un petit proxy TCP) :
     A. ÉLIMINÉ PENDANT LA COUPURE : 2 joueurs + 2 bots ; en course, le relais coupe net la prise du 1er et refuse les nouvelles pendant 6 s (le serveur
        laisse 3 s ici) → le serveur l'élimine « deconnexion » ; au retour, son jeu doit le savoir : partie finie, élimination annoncée.
     B. LA FIN PENDANT LA COUPURE : 1 joueur + 2 bots ; même coupure → le seul humain éliminé, la course finit (« bots_seuls ») ; au retour, l'écran de fin.
     C. LE DÉPART MANQUÉ : 1 joueur + 2 bots ; à LANCER, le relais avale tout ce qui va du serveur vers le jeu (le « depart » se perd) ; le jeu refait son lien
        (lien muet) et doit bâtir la piste puis partir.
     node tests/reprise.cjs            le jeu d'aujourd'hui
     node tests/reprise.cjs --sans     le témoin : le jeu SANS MULTI.rattraper (le comportement d'avant) — il doit RATER, sinon ce test ne prouve rien
     node tests/reprise.cjs --seul B   un seul scénario
   Priorité basse ; sort avec 0 si tout est vert. */
'use strict';
const net=require('net'),os=require('os'),path=require('path'),{fork}=require('child_process');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const {demarrer}=require('../serveur.cjs');
const SANS=process.argv.indexOf('--sans')>=0,CARTES=['nuages'];
const SEUL=(function(){ const i=process.argv.indexOf('--seul'); return i>0?String(process.argv[i+1]||'').toUpperCase():''; })();
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };

/* le relais : chaque prise du jeu → une prise vers le serveur. couper() ferme net celles qui existent ; refuser rejette les neuves ; muetSC avale le sens serveur → jeu */
async function relais(port){
  const R={paires:[],refuse:false};
  R.srv=net.createServer(function(c){
    if(R.refuse){ c.destroy(); return; }
    const s=net.connect(port,'127.0.0.1'),P={c:c,s:s,muetSC:false}; R.paires.push(P);
    c.on('data',function(d){ s.write(d); }); s.on('data',function(d){ if(!P.muetSC)c.write(d); });
    c.on('error',function(){}); s.on('error',function(){});
    c.on('close',function(){ s.destroy(); }); s.on('close',function(){ c.destroy(); });
  });
  await new Promise(function(ok){ R.srv.listen(0,'127.0.0.1',ok); });
  R.url='ws://127.0.0.1:'+R.srv.address().port;
  R.couper=function(){ let n=0; for(const P of R.paires){ if(!P.c.destroyed){ n++; P.c.destroy(); P.s.destroy(); } } return n; };
  R.muet=function(){ let n=0; for(const P of R.paires){ if(!P.c.destroyed&&!P.muetSC){ P.muetSC=true; n++; } } return n; };
  R.fermer=function(){ for(const P of R.paires){ try{ P.c.destroy(); P.s.destroy(); }catch(e){} } R.srv.close(); };
  return R;
}
function client(url,nom,cible){
  const c=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:url,nom:nom,ips:30,cible:cible,cartes:CARTES,minuteries:true})],{stdio:['ignore','ignore','pipe','ipc']});
  try{ os.setPriority(c.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
  const C={p:c,vus:{},att:{},err:'',n:0};
  c.stderr.on('data',function(d){ C.err+=d; });
  c.on('message',function(m){ C.vus[m.t]=m; const f=C.att[m.t]; if(f){ delete C.att[m.t]; f(m); } });
  C.quand=function(t,ms){ if(C.vus[t])return Promise.resolve(C.vus[t]); return new Promise(function(ok,non){ C.att[t]=ok; setTimeout(function(){ non(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms); }); };
  C.oublier=function(t){ delete C.vus[t]; };
  C.ev=function(x){ const n=++C.n; return new Promise(function(ok){ const f=function(m){ if(m.t==='ev'&&m.n===n){ c.removeListener('message',f); ok(m.v); } }; c.on('message',f); c.send({c:'ev',n:n,x:x}); }); };
  C.envoyer=function(o){ c.send(o); };
  C.fin=async function(){ try{ c.send({c:'fin'}); }catch(e){} await dormir(400); try{ c.kill(); }catch(e){} };
  return C;
}
const ETAT='JSON.stringify({on:MULTI.on,fini:!!gameOver,boom:mode==="boom",moi:MULTI.moi&&MULTI.moi.id,lien:MULTI.etatLien,vu:!!MULTI._elimineVu,course:!!MULTI.course,parti:!!started})';
async function preparer(C){
  await C.quand('charge',400000);
  if(SANS)await C.ev('MULTI.rattraper=function(m){ MULTI.appel("salle",m.salle); };1'); /* le témoin : le « bienvenue » de reprise ne rattrape rien, comme avant */
}

async function scenarioA(){
  console.log('A. ÉLIMINÉ PENDANT LA COUPURE — 2 vrais jeux + 2 bots, la prise du 1er coupée 6 s (reprise laissée : 3 s)');
  const S=await demarrer({port:0,coeurMs:30000,chargeMaxMs:90000,repriseMs:3000,cartes:CARTES,silence:true}),R=await relais(S.port);
  const c1=client(R.url,'COUPE',0),c2=client('ws://127.0.0.1:'+S.port,'TEMOIN',1.6);
  try{
    await Promise.all([preparer(c1),preparer(c2)]);
    c1.envoyer({c:'creer'}); const sl=await c1.quand('salle',20000);
    c2.envoyer({c:'rejoindre',code:sl.code}); await dormir(800);
    c1.envoyer({c:'bot'}); c1.envoyer({c:'bot'}); await dormir(600);
    c1.envoyer({c:'lancer'}); await Promise.all([c1.quand('libere',300000),c2.quand('libere',300000)]);
    await dormir(3000);
    const salle=Array.from(S.salles.values())[0],j=Array.from(salle.joueurs.values()).find(function(x){ return x.pseudo==='COUPE'; });
    if(!j.vivant)throw new Error('COUPE est mort avant la coupure (le pilote simplet du test)');
    R.refuse=true; const n=R.couper(); const tCoupe=Date.now();
    console.log('  coupure de '+n+' prise(s) à '+Math.round(j.prog)+' m');
    for(let i=0;i<60&&j.vivant;i++)await dormir(100);
    controle('le serveur élimine le joueur coupé (« deconnexion »)',!j.vivant&&j.cause==='deconnexion','vivant '+j.vivant+' · cause '+j.cause+' · après '+((Date.now()-tCoupe)/1000).toFixed(1)+' s');
    const avant=JSON.parse(await c1.ev(ETAT));
    await dormir(Math.max(0,6000-(Date.now()-tCoupe))); R.refuse=false;
    let revenu=false; for(let i=0;i<150&&!revenu;i++){ await dormir(100); revenu=!!(j.ws&&j.connecte); }
    controle('le jeu revient dans sa salle',revenu,revenu?'revenu '+((Date.now()-tCoupe)/1000).toFixed(1)+' s après la coupure':'pas revenu');
    await dormir(1500);
    const e=JSON.parse(await c1.ev(ETAT));
    controle('pendant la coupure il roulait encore (la panne existe)',!avant.fini&&avant.on,'avant le retour : partie finie '+avant.fini+', en course '+avant.on);
    controle('au retour, son jeu sait qu\'il est éliminé : partie finie',e.fini&&e.vu,'partie finie '+e.fini+' · élimination vue '+e.vu+' · en course '+e.on);
    controle('l\'autre joueur roule toujours',Array.from(salle.joueurs.values()).find(function(x){ return x.pseudo==='TEMOIN'; }).vivant||salle.phase==='fin','phase '+salle.phase);
  }catch(err){ controle('A. scénario mené à son terme',false,err.message+' '+c1.err.split(/\r?\n/).filter(function(l){ return l.trim()&&!/preambule|^hub :|^\s+at /.test(l); }).join(' ').slice(-200)); }
  await c1.fin(); await c2.fin(); R.fermer(); await S.fermer();
}

async function scenarioB(){
  console.log('B. LA FIN PENDANT LA COUPURE — 1 vrai jeu + 2 bots, sa prise coupée 6 s (reprise laissée : 3 s) : la course finit sans lui');
  const S=await demarrer({port:0,coeurMs:30000,chargeMaxMs:90000,repriseMs:3000,finApresHumainMs:0,cartes:CARTES,silence:true}),R=await relais(S.port);
  const c1=client(R.url,'COUPE',0);
  try{
    await preparer(c1);
    c1.envoyer({c:'creer'}); await c1.quand('salle',20000);
    c1.envoyer({c:'bot'}); c1.envoyer({c:'bot'}); await dormir(600);
    c1.envoyer({c:'lancer'}); await c1.quand('libere',300000);
    await dormir(3000);
    const salle=Array.from(S.salles.values())[0];
    R.refuse=true; R.couper(); const tCoupe=Date.now();
    for(let i=0;i<60&&salle.phase!=='fin';i++)await dormir(100);
    controle('la course finit pendant la coupure',salle.phase==='fin','phase '+salle.phase+(salle.fin?' · raison '+salle.fin.raison:''));
    await dormir(Math.max(0,6000-(Date.now()-tCoupe))); c1.oublier('fin'); R.refuse=false;
    const fin=await c1.quand('fin',15000).catch(function(){ return null; });
    const e=JSON.parse(await c1.ev(ETAT));
    controle('au retour, son jeu reçoit la fin (écran de fin) et redevient le solo',!!fin&&fin.on===false&&!e.on,fin?'fin reçue, classement '+fin.classement+' · en course '+e.on:'aucune fin reçue · en course '+e.on+' · lien '+e.lien);
  }catch(err){ controle('B. scénario mené à son terme',false,err.message); }
  await c1.fin(); R.fermer(); await S.fermer();
}

async function scenarioC(){
  console.log('C. LE DÉPART MANQUÉ — 1 vrai jeu + 2 bots ; à LANCER, tout ce que dit le serveur est avalé (le « depart » se perd)');
  const S=await demarrer({port:0,coeurMs:30000,chargeMaxMs:90000,cartes:CARTES,silence:true}),R=await relais(S.port);
  const c1=client(R.url,'COUPE',0);
  try{
    await preparer(c1);
    c1.envoyer({c:'creer'}); await c1.quand('salle',20000);
    c1.envoyer({c:'bot'}); c1.envoyer({c:'bot'}); await dormir(600);
    R.muet(); c1.envoyer({c:'lancer'}); const tL=Date.now();
    const salle=Array.from(S.salles.values())[0];
    for(let i=0;i<50&&salle.phase==='attente';i++)await dormir(100);
    controle('le serveur lance (le « depart » part dans le vide)',salle.phase==='chargement','phase '+salle.phase);
    const dep=await c1.quand('depart',60000).catch(function(){ return null; });
    if(!dep||process.argv.indexOf('--sonde')>0)console.log('  sonde : '+await c1.ev(ETAT.replace('})',',file:MULTI._file.length,essais:MULTI._essais,muets:MULTI.mes.muets|0,url:MULTI.url,phase:MULTI.salle&&MULTI.salle.phase})'))+' · serveur : '+salle.phase+', '+Array.from(salle.joueurs.values()).filter(function(x){ return !x.bot; }).map(function(x){ return x.pseudo+(x.connecte?' connecté':' coupé'); }).join(', '));
    controle('le jeu refait son lien et bâtit la piste de la course',!!dep,dep?'piste bâtie '+((Date.now()-tL)/1000).toFixed(1)+' s après LANCER':'pas de départ en 60 s');
    const lib=dep?await c1.quand('libere',300000).catch(function(){ return null; }):null;
    controle('il part avec les autres',!!lib,lib?'libéré à l\'heure dite':'jamais libéré');
  }catch(err){ controle('C. scénario mené à son terme',false,err.message); }
  await c1.fin(); R.fermer(); await S.fermer();
}

(async function(){
  console.log('LA REPRISE APRÈS UNE COUPURE'+(SANS?' · TÉMOIN : le jeu SANS MULTI.rattraper':''));
  if(!SEUL||SEUL==='A')await scenarioA();
  if(!SEUL||SEUL==='B')await scenarioB();
  if(!SEUL||SEUL==='C')await scenarioC();
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'+(SANS?' — le témoin DOIT rater : '+(verts<total?'il rate, le test voit bien la panne':'il passe, LE TEST NE PROUVE RIEN'):''));
  process.exit(SANS?(verts<total?0:1):(verts===total?0:1));
})();
