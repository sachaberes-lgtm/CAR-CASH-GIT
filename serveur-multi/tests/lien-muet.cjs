/* ===== LE TEST DU LIEN MUET (jalon 6, 2026-12-11) =====
   Vu par le tunnel : la connexion du tunnel est tombée une seconde, les prises des joueurs sont restées « ouvertes » sans plus rien recevoir, et le jeu
   attendait une fermeture qui ne venait pas (éliminé « déconnecté » sans avoir rien tenté). Depuis, le jeu veille son lien (MULTI.veille, multi-coeur.js).
   CE TEST rejoue la panne : 1 vrai jeu sans écran passe par un RELAIS (un petit proxy TCP) pour rejoindre le serveur, avec 2 bots. En pleine course, le relais
   AVALE tout ce qui passe sur la prise en cours, dans les deux sens, SANS la fermer ; une prise neuve, elle, passe. Attendu : le jeu s'en aperçoit en quelques
   secondes, rouvre une prise, reprend SA place (même voiture, même course) et continue à rouler ; le serveur ne l'a jamais éliminé.
     node tests/lien-muet.cjs            le jeu d'aujourd'hui
     node tests/lien-muet.cjs --sans     le témoin : le même jeu sans sa veille — il doit RATER (sinon ce test ne prouve rien)
   Priorité basse ; sort avec 0 si tout est vert. */
'use strict';
const net=require('net'),os=require('os'),path=require('path'),{fork}=require('child_process');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const {demarrer}=require('../serveur.cjs');
const SANS=process.argv.indexOf('--sans')>=0,CARTES=['nuages']; /* nuages : la carte où le pilote simplet du test tient le plus longtemps (26 s mesurées) */
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };

(async function(){
  const S=await demarrer({port:0,coeurMs:30000,chargeMaxMs:90000,cartes:CARTES,silence:true});
  /* le relais : chaque prise du client → une prise vers le serveur ; `avaler()` rend muettes celles qui existent, sans les fermer */
  const paires=[];
  const relais=net.createServer(function(c){
    const s=net.connect(S.port,'127.0.0.1'),P={c:c,s:s,muet:false}; paires.push(P);
    c.on('data',function(d){ if(!P.muet)s.write(d); }); s.on('data',function(d){ if(!P.muet)c.write(d); });
    c.on('error',function(){}); s.on('error',function(){});
    c.on('close',function(){ if(!P.muet)s.destroy(); }); s.on('close',function(){ if(!P.muet)c.destroy(); });
  });
  await new Promise(function(ok){ relais.listen(0,'127.0.0.1',ok); });
  const avaler=function(){ let n=0; for(const P of paires)if(!P.muet){ P.muet=true; n++; } return n; };
  console.log('LE LIEN MUET — 1 vrai jeu sans écran + 2 bots, par un relais qui avale la prise en pleine course'+(SANS?' · TÉMOIN : le jeu SANS sa veille':''));
  const c=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:'ws://127.0.0.1:'+relais.address().port,nom:'TEMOIN',ips:30,cible:0,cartes:CARTES,sansVeille:SANS})],{stdio:['ignore','ignore','pipe','ipc']});
  try{ os.setPriority(c.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
  let err=''; c.stderr.on('data',function(d){ err+=d; });
  const vus={},attente={};
  const quand=function(t,ms){ if(vus[t])return Promise.resolve(vus[t]); return new Promise(function(ok,non){ attente[t]=ok; setTimeout(function(){ non(new Error('pas de « '+t+' » en '+ms+' ms')); },ms); }); };
  c.on('message',function(m){ vus[m.t]=m; if(attente[m.t]){ const f=attente[m.t]; delete attente[m.t]; f(m); } });
  let fini=true;
  try{
    await quand('charge',180000);
    c.send({c:'creer'}); await quand('salle',20000);
    c.send({c:'bot'}); c.send({c:'bot'}); await dormir(600);
    delete vus.depart; c.send({c:'lancer'}); await quand('depart',120000);
    const lib=await quand('libere',120000);
    const salle=Array.from(S.salles.values())[0],j=Array.from(salle.joueurs.values()).find(function(x){ return !x.bot; });
    await dormir(4000);
    const ws0=j.ws,prog0=j.prog,poses0=j.mes.c.poses,tGel=Date.now(),avalees=avaler();
    console.log('  à '+((tGel-lib.t0)/1000).toFixed(1)+' s de course : le relais avale '+avalees+' prise(s) (joueur à '+Math.round(prog0)+' m, '+poses0+' positions reçues)');
    /* le serveur voit-il le joueur revenir sur une prise NEUVE ? */
    let revenu=null; for(let i=0;i<120&&revenu===null;i++){ await dormir(100); if(j.ws&&j.ws!==ws0&&j.connecte)revenu=Date.now()-tGel; if(vus.mort||vus.fin)break; }
    controle('le jeu s\'aperçoit que son lien est muet et reprend sa place sur une prise neuve',revenu!==null,revenu!==null?'revenu en '+(revenu/1000).toFixed(1)+' s (le serveur laisse 15 s)':'pas revenu en 12 s'+(vus.mort?' (mort en course : « '+vus.mort.cause+' »)':''));
    await dormir(3000);
    const poses1=j.mes.c?j.mes.c.poses:0;
    controle('il roule toujours, et ses positions arrivent de nouveau',j.vivant&&j.connecte&&j.prog>prog0+30&&poses1>poses0+20,'vivant '+j.vivant+' · +'+Math.round(j.prog-prog0)+' m · +'+(poses1-poses0)+' positions depuis le gel'+(j.mes.c?' · plus long silence '+j.mes.c.trouMax+' ms':''));
    controle('le serveur ne l\'a ni coupé ni éliminé',j.vivant&&j.rang===0&&j.mes.c&&j.mes.c.coupures===0,j.mes.c?j.mes.c.coupures+' coupure(s), '+j.mes.c.reprises+' reprise(s)':'');
    delete vus.bilan; c.send({c:'bilan'}); const bil=await quand('bilan',20000);
    controle('côté jeu : un lien refait, de nouveau ouvert, toujours dans la salle',bil.muets===1&&bil.lien==='ouvert'&&bil.enSalle,bil.muets+' lien(s) muet(s) refait(s) · lien « '+bil.lien+' »');
    const botsVus=Object.keys(bil.aff||{}).filter(function(id){ const L=bil.aff[id]; return L.length&&L[L.length-1][0]>tGel+(revenu||0)+1000; }).length;
    controle('il revoit les autres voitures après la reprise',botsVus>=1,botsVus+' bot(s) affiché(s) plus d\'une seconde après le retour');
    if(!vus.fin&&!vus.mort)c.send({c:'mourir'});
    await quand('fin',15000).catch(function(){});
  }catch(e){ fini=false; console.log('  INTERROMPU : '+e.message+(err?' · '+err.split(/\r?\n/).filter(function(l){ return l.trim()&&!/preambule|^hub :|^\s+at /.test(l); }).join(' ').slice(-300):'')); }
  try{ c.send({c:'fin'}); }catch(e){}
  await dormir(500); try{ c.kill(); }catch(e){}
  for(const P of paires){ try{ P.c.destroy(); P.s.destroy(); }catch(e){} }
  relais.close(); await S.fermer();
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'+(fini?'':' (essai interrompu)')+(SANS?' — le témoin DOIT rater : '+(verts<total?'il rate, le test voit bien la panne':'il passe, LE TEST NE PROUVE RIEN'):''));
  process.exit(SANS?(verts<total?0:1):(verts===total&&fini?0:1));
})();
