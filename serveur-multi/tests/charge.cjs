/* ===== LE TEST DE CHARGE DU SERVEUR (jalon 1) : de faux clients, un vrai serveur, des chiffres =====
   `node tests/charge.cjs [--duree 30] [--hz 20]` : démarre le serveur sur un port libre et joue UNE course à 8 clients :
     salle pleine refusée · code inconnu refusé · départ commun · 20 états/s par client · une coupure sans retour (c3) ·
     une coupure avec reprise (c5) · l'hôte qui disparaît (c0) · des morts une à une · le classement comparé chez tous · le retour en salle.
   Imprime une quinzaine de lignes et sort avec 0 si tous les contrôles sont verts. Priorité basse : ne vole rien à ce qui tourne déjà. */
'use strict';
const os=require('os'),http=require('http');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WebSocket=require('ws');
const {demarrer}=require('../serveur.cjs');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const DUREE=Math.max(20,+arg('duree',30))*1000,HZ=+arg('hz',20),REPRISE=3000;
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
const controles=[];
function controle(nom,ok,detail){ controles.push(ok); console.log((ok?'  OK   ':'  RATÉ ')+nom+(detail?' — '+detail:'')); }

function Client(url,nom){
  const c={nom:nom,id:null,jeton:null,code:null,salle:null,ws:null,latences:[],paquets:[],elimines:[],erreurs:[],depart:null,fin:null,bienvenue:null,
           vivant:true,dist:0,envoyes:0,horloge:null,attentes:[]};
  c.ouvrir=function(){ return new Promise(function(ok,ko){
    const ws=new WebSocket(url); c.ws=ws;
    ws.on('open',function(){ ok(c); }); ws.on('error',ko);
    ws.on('message',function(d){ c.sur(JSON.parse(d.toString())); });
  }); };
  c.sur=function(m){
    const t=Date.now();
    if(m.t==='bienvenue'){ c.id=m.id; c.jeton=m.jeton; c.code=m.salle.code; c.salle=m.salle; c.bienvenue=m; }
    else if(m.t==='salle')c.salle=m;
    else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); }
    else if(m.t==='feu')c.feu=m;
    else if(m.t==='etats'){ c.paquets.push(t); for(const x of m.l)if(x[0]!==c.id)c.latences.push(t-x[1]); }
    else if(m.t==='elimine')c.elimines.push(Object.assign({vuA:t},m));
    else if(m.t==='fin')c.fin=m;
    else if(m.t==='erreur')c.erreurs.push(m.code);
    c.attentes=c.attentes.filter(function(a){ if(a.t===m.t&&(!a.si||a.si(m))){ a.ok(m); return false; } return true; });
  };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms,si){ return new Promise(function(ok,ko){
    c.attentes.push({t:t,ok:ok,si:si});
    setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms).unref();
  }); };
  c.rouler=function(){ const v=28+Math.random()*6; c.horloge=setInterval(function(){
    if(!c.vivant||c.ws.readyState!==1)return;
    c.dist+=v/HZ; c.envoyes++;
    c.dire({t:'etat',ts:Date.now(),e:[0,Math.round(c.dist*100)/100,0,0,-Math.round(c.dist*100)/100,0,0,0,1,v,0]});
  },1000/HZ); };
  c.mourir=function(){ c.vivant=false; c.dire({t:'mort',cause:'chute'}); };
  return c;
}
function centile(a,p){ if(!a.length)return NaN; const b=a.slice().sort(function(x,y){return x-y;}); return b[Math.min(b.length-1,Math.floor(p*b.length))]; }

(async function(){
  const S=await demarrer({port:0,repriseMs:REPRISE,silence:true});
  const url='ws://127.0.0.1:'+S.port, cpu0=process.cpuUsage(), tDebut=Date.now();
  console.log('SERVEUR DE SALLES — test de charge : 8 clients, '+HZ+' états/s, '+(DUREE/1000)+' s (port '+S.port+')');
  const C=[]; for(let i=0;i<10;i++)C.push(Client(url,'c'+i));
  await Promise.all(C.map(function(c){ return c.ouvrir(); }));

  /* la salle */
  C[9].dire({t:'creer',pseudo:'vieux',voiture:0,v:0}); const eV=await C[9].attendre('erreur',2000); /* un jeu d'une autre version du protocole */
  C[0].dire({t:'creer',pseudo:'c0',voiture:3,v:1}); await C[0].attendre('bienvenue',2000);
  const code=C[0].code;
  for(let i=1;i<8;i++){ C[i].dire({t:'rejoindre',code:code,pseudo:'c'+i,voiture:i,v:1}); await C[i].attendre('bienvenue',2000); }
  C[8].dire({t:'rejoindre',code:code,pseudo:'c8',v:1}); await C[8].attendre('erreur',2000);
  C[9].dire({t:'rejoindre',code:'ZZZZ',pseudo:'c9',v:1}); await C[9].attendre('erreur',2000);
  await dormir(150);
  controle('8 joueurs dans la salle '+code,C[7].salle.joueurs.length===8,C[7].salle.joueurs.length+' vus par le dernier entré');
  controle('9e joueur refusé, code inconnu refusé, autre version du protocole refusée',C[8].erreurs[0]==='salle_pleine'&&C[9].erreurs[1]==='salle_inconnue'&&eV.code==='version',C[8].erreurs[0]+' / '+C[9].erreurs[1]+' / '+eV.code);
  C[1].dire({t:'lancer'}); await C[1].attendre('erreur',2000);
  controle('LANCER refusé à un non-hôte',C[1].erreurs[0]==='refuse');

  /* le départ */
  for(let i=0;i<8;i++)C[i].dire({t:'pret',v:true});
  const departs=Promise.all(C.slice(0,8).map(function(c){ return c.attendre('depart',3000); })),feux=Promise.all(C.slice(0,8).map(function(c){ return c.attendre('feu',3000); }));
  const tLance=Date.now(); C[0].dire({t:'lancer'}); await departs; await feux;
  const d0={graine:C[0].depart.graine,t0:C[0].feu.t0};
  controle('même départ pour les 8 (graine, puis heure donnée quand tous ont chargé)',C.slice(0,8).every(function(c){ return c.depart.graine===d0.graine&&c.feu.t0===d0.t0; }),'graine '+d0.graine+', feu '+(Date.now()-tLance)+' ms après LANCER');
  await dormir(Math.max(0,d0.t0-Date.now())+80);
  for(let i=0;i<8;i++)C[i].rouler();
  const tCourse=Date.now(), a=function(part){ return dormir(Math.max(0,tCourse+part*DUREE-Date.now())); };

  /* c3 : coupure sans retour */
  await a(0.15);
  let tCoupe=Date.now(); C[3].ws.terminate(); clearInterval(C[3].horloge);
  const m3=await C[1].attendre('salle',2000,function(m){ return m.joueurs.some(function(j){ return j.id===C[3].id&&!j.connecte; }); });
  const vu3=Date.now()-tCoupe;
  const e3=await C[1].attendre('elimine',REPRISE+2000,function(m){ return m.id===C[3].id; });
  controle('coupure vue puis élimination après le délai de reprise',!!m3&&e3.cause==='deconnexion','vue en '+vu3+' ms, éliminé en '+(Date.now()-tCoupe)+' ms (délai '+REPRISE+')');

  /* c5 : coupure puis reprise avec son jeton */
  await a(0.30);
  C[5].ws.terminate(); await dormir(1000);
  const jeton5=C[5].jeton,id5=C[5].id; await C[5].ouvrir();
  C[5].dire({t:'reprendre',code:code,jeton:jeton5}); const b5=await C[5].attendre('bienvenue',2000);
  controle('reprise avec le jeton : même voiture, course rendue',b5.reprise&&b5.id===id5&&b5.course&&b5.course.graine===d0.graine);

  /* c0 : l'hôte disparaît */
  await a(0.45);
  tCoupe=Date.now(); C[0].ws.terminate(); clearInterval(C[0].horloge);
  const mh=await C[1].attendre('salle',2000,function(m){ return m.hote!==C[0].id; });
  const vuH=Date.now()-tCoupe;
  await C[1].attendre('elimine',REPRISE+2000,function(m){ return m.id===C[0].id; });
  controle('l\'hôte coupé est remplacé',mh.hote!==C[0].id,'nouvel hôte '+mh.hote+' en '+vuH+' ms');

  /* les morts, une à une ; c5 (celui qui est revenu) doit gagner */
  await a(0.70);
  const reste=[1,2,4,6,7], fins=Promise.all([1,2,4,5,6,7].map(function(i){ return C[i].attendre('fin',DUREE); }));
  for(const i of reste){ C[i].mourir(); await dormir(DUREE*0.25/reste.length); }
  await fins;
  const tFin=Date.now();
  const attendu=[5,7,6,4,2,1,0,3].map(function(i){ return C[i].id; }).join(',');
  const recus=[1,2,4,5,6,7].map(function(i){ return C[i].fin.classement.map(function(x){ return x.id; }).join(','); });
  controle('classement identique chez les 6 connectés et conforme',recus.every(function(r){ return r===attendu; }),'gagnant '+C[1].fin.classement[0].pseudo+', 8 classés');

  /* le retour en salle */
  const hote=C[1].salle.hote, ch=C.find(function(c){ return c.id===hote; });
  ch.dire({t:'retour'});
  const ms=await C[2].attendre('salle',2000,function(m){ return m.phase==='attente'; });
  controle('retour en salle d\'attente',ms.joueurs.length===6&&ms.joueurs.every(function(j){ return j.vivant&&j.connecte; }),ms.joueurs.length+' joueurs');

  /* les chiffres */
  const sante=await new Promise(function(ok){ http.get('http://127.0.0.1:'+S.port+'/sante',function(r){ let b=''; r.on('data',function(x){ b+=x; }); r.on('end',function(){ ok(JSON.parse(b)); }); }); });
  const obs=C[1], lat=obs.latences, ecarts=[]; for(let i=1;i<obs.paquets.length;i++)ecarts.push(obs.paquets[i]-obs.paquets[i-1]);
  const cadence=obs.paquets.length/((obs.paquets[obs.paquets.length-1]-obs.paquets[0])/1000);
  const envoyes=C.reduce(function(n,c){ return n+c.envoyes; },0), cpu=process.cpuUsage(cpu0);
  console.log('MESURES (vues par c1, connecté toute la course) :');
  console.log('  états envoyés par les clients : '+envoyes+' · reçus par le serveur : '+sante.recus+' messages · refusés : '+sante.refuses);
  console.log('  paquets groupés reçus : '+obs.paquets.length+' à '+cadence.toFixed(1)+' /s (attendu ~15) · plus long trou : '+Math.max.apply(null,ecarts)+' ms');
  console.log('  latence de relais (envoi d\'un joueur → réception chez un autre) : médiane '+centile(lat,.5)+' ms · p95 '+centile(lat,.95)+' ms · max '+Math.max.apply(null,lat)+' ms sur '+lat.length+' états');
  console.log('  processeur (serveur + 10 clients, '+((tFin-tDebut)/1000).toFixed(0)+' s) : '+((cpu.user+cpu.system)/1000).toFixed(0)+' ms · mémoire : '+(process.memoryUsage().rss/1048576).toFixed(0)+' Mo');
  controle('cadence du relais entre 13 et 16 paquets/s',cadence>13&&cadence<16);
  controle('latence p95 sous 100 ms en local',centile(lat,.95)<100);
  const verts=controles.filter(Boolean).length;
  console.log('RÉSULTAT : '+verts+'/'+controles.length+' contrôles verts');
  C.forEach(function(c){ clearInterval(c.horloge); try{c.ws.terminate();}catch(e){} });
  await S.fermer();
  process.exit(verts===controles.length?0:1);
})().catch(function(e){ console.error('TEST INTERROMPU :',e.message); process.exit(2); });
