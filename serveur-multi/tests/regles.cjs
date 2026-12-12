/* ===== LE TEST DES RÈGLES DE COURSE (2026-12-12) : 2 vrais jeux sans écran + 2 bots rejoués =====
   `node tests/regles.cjs` : l'accélération automatique pour tous, la pause refusée en course (« ABANDONNER ? »), ABANDONNER élimine,
   l'éliminé regarde la course derrière un vivant (MULTI.camSpect), la classe et le couperet arrivent au départ, et tout est rendu à la fin.
   Priorité basse ; sort avec 0 si tout est vert. Sur une machine saturée, relancer avant de conclure. */
'use strict';
const os=require('os'),path=require('path'),{fork}=require('child_process');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const {demarrer}=require('../serveur.cjs');
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
const attendre=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };
function Client(nom,url,cible){
  const c={nom:nom,vues:{},att:[]};
  c.p=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:url,nom:nom,ips:30,cible:cible,palier:1})],{stdio:['ignore','ignore','pipe','ipc']});
  try{ os.setPriority(c.p.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
  c.err=''; c.p.stderr.on('data',function(d){ c.err+=d; });
  c.p.on('exit',function(k){ console.log('  (processus '+nom+' terminé, code '+k+')'); });
  c.p.on('message',function(m){ c.vues[m.t]=m; c.att=c.att.filter(function(a){ if(a.t===m.t){ a.ok(m); return false; } return true; }); });
  c.dire=function(o){ try{ c.p.send(o); }catch(e){} };
  c.quand=function(t,ms){ if(c.vues[t])return Promise.resolve(c.vues[t]); return new Promise(function(ok,ko){ c.att.push({t:t,ok:ok}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms); }); };
  c.demande=function(o,t,ms){ delete c.vues[t]; c.dire(o); return c.quand(t,ms||20000); };
  return c;
}
(async function(){
  const S=await demarrer({port:0,coeurMs:30000,chargeMaxMs:90000,chocs:false,silence:true});
  const url='ws://127.0.0.1:'+S.port,A=Client('ABANDON',url,1.6),B=Client('VIVANT',url,-1.6);
  console.log('LES RÈGLES DE COURSE : 2 vrais jeux + 2 bots (port '+S.port+')');
  let ok2=true;
  try{
    await Promise.all([A.quand('charge',240000),B.quand('charge',240000)]);
    const g0=await A.demande({c:'apres'},'apres');
    const sa=await A.demande({c:'creer'},'salle');
    await B.demande({c:'rejoindre',code:sa.code},'salle');
    A.dire({c:'bot'}); A.dire({c:'bot'}); B.dire({c:'pret'}); A.dire({c:'pret'}); await attendre(800);
    A.dire({c:'lancer'});
    A.dire({c:'ligne',v:0}); B.dire({c:'ligne',v:0}); /* au milieu de la route : le pilote simplet tombe parfois seul, et sans humain en vie la course s'arrête */
    await Promise.all([A.quand('libere',150000),B.quand('libere',150000)]);
    await attendre(3000);
    const cad=await A.demande({c:'cadence'},'cadence',30000);
    const ra=await A.demande({c:'regles'},'regles'),rb=await B.demande({c:'regles'},'regles');
    controle('accélération automatique chez les deux joueurs',ra.gaz&&rb.gaz);
    controle('la classe et le couperet arrivent au départ',ra.classe==='E'&&ra.couperet&&ra.couperet.premier===60000,ra.classe+' '+JSON.stringify(ra.couperet));
    controle('en course, la pause est refusée : « ABANDONNER ? » et la course ne s\'arrête pas',ra.refusee&&ra.dit&&!ra.paused);
    const ab=await A.demande({c:'abandon'},'abandon');
    controle('ABANDONNER solde la partie',ab.gameOver);
    await attendre(1500);
    const sp=await A.demande({c:'spect'},'spect',60000);
    if(!sp.on||B.vues.mort)console.log('  (la course s\'est arrêtée pendant la mesure : '+(B.vues.mort?'VIVANT est mort, '+B.vues.mort.cause:'?')+')');
    if(sp.erreur)console.log('  erreur du spectateur : '+sp.erreur);
    controle('l\'éliminé suit un vivant',!!sp.id&&sp.suivables.indexOf(sp.id)>=0,'suit '+sp.id+' parmi '+sp.suivables.join(','));
    const dR=sp.distRendu||[];
    controle('à chaque image dessinée, la caméra est derrière lui (moins de 20 m)',dR.length>0&&dR.every(function(d){ return d<20; }),dR.map(function(d){ return d.toFixed(1); }).join(' / ')+' m (hors rendu : '+(sp.dist!=null?sp.dist.toFixed(1):'?')+' m)');
    controle('le rendu continue après la mort : chaque tour de la boucle du jeu dessine la course',sp.direct&&sp.direct.images===sp.direct.appels,JSON.stringify(sp.direct));
    await attendre(500); B.dire({c:'mourir'});
    await Promise.all([A.quand('fin',45000),B.quand('fin',45000)]) /* (12/12 soir) 45 s : le test abandonne par MULTI.solder (rien n'est dit au serveur), qui ne sort ABANDON qu'à l'inactivité (30 s) ou au couperet */.catch(function(e){ const sl=Array.from(S.salles.values())[0]; console.log('  diagnostic : salle '+(sl&&sl.phase)+' · vivants '+(sl?Array.from(sl.joueurs.values()).filter(function(j){ return j.vivant; }).map(function(j){ return j.pseudo+(j.bot?'(bot)':''); }).join(','):'?')+' · mort de B '+JSON.stringify(B.vues.mort||null)); throw e; });
    await attendre(500);
    const fa=await A.demande({c:'apres'},'apres');
    controle('à la fin : le spectateur s\'arrête et l\'accélération est rendue au solo',!fa.on&&!fa.spect&&fa.gaz===g0.gaz,'avant la course '+g0.gaz+', après '+fa.gaz);
    controle('aucune panne dans les clients',!A.vues.panne&&!B.vues.panne,(A.vues.panne||B.vues.panne||{}).m);
  }catch(e){ ok2=false; console.log('  INTERROMPU : '+e.message+' · '+(A.err+B.err).split(/\r?\n/).filter(function(l){ return /Error|at M\.|multi/i.test(l); }).slice(-8).join(' | ')); }
  for(const c of [A,B]){ c.dire({c:'fin'}); }
  await attendre(500); for(const c of [A,B])try{ c.p.kill(); }catch(e){}
  await S.fermer();
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'+(ok2?'':' (essai interrompu)'));
  process.exit(verts===total&&ok2?0:1);
})();
