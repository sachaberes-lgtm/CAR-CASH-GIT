/* ===== LE TEST DE L'ARBITRAGE DES CHOCS (jalon 5) : de faux clients, un vrai serveur =====
   `node tests/chocs.cjs` : 3 clients + 1 bot dans une salle dont les chocs sont allumés, puis une salle où ils sont coupés.
   Contrôles : le départ dit « chocs » · un choc accepté arrive UNE fois aux deux, à personne d'autre · le même contact redit par l'autre est refusé ·
   trop loin : refusé · après le repos : de nouveau accepté · contre un bot : le joueur seul le reçoit · contre un mort : refusé ·
   salle sans chocs : rien ne passe. (2026-12-12) Les protections : aucun choc juste après le départ, et une voiture qui vient d'être choquée
   ne l'est plus pendant chocProtegeMs, par personne ; puis de nouveau. Les chocs sont allumés par défaut. Sort avec 0 si tout est vert. */
'use strict';
const os=require('os'),path=require('path');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WebSocket=require('ws');
const {demarrer}=require('../serveur.cjs');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };

function Client(url,nom){
  const c={nom:nom,id:null,salle:null,depart:null,chocs:[],bots:{},elimines:[],erreurs:[],attentes:[]};
  c.ouvrir=function(){ return new Promise(function(ok,ko){ const ws=new WebSocket(url); c.ws=ws; ws.on('open',function(){ ok(c); }); ws.on('error',ko);
    ws.on('message',function(d){ const m=JSON.parse(d.toString());
      if(m.t==='bienvenue'){ c.id=m.id; c.salle=m.salle; } else if(m.t==='salle')c.salle=m;
      else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); }
      else if(m.t==='choc')c.chocs.push(m);
      else if(m.t==='elimine')c.elimines.push(m);
      else if(m.t==='etats'){ for(const x of m.l)c.bots[x[0]]=x.slice(2); }
      else if(m.t==='erreur')c.erreurs.push(m.code);
      c.attentes=c.attentes.filter(function(a){ if(a.t===m.t){ a.ok(m); return false; } return true; }); }); }); };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms).unref(); }); };
  c.pose=function(e){ c.dire({t:'etat',ts:Date.now(),e:e}); };
  return c;
}
const en=function(dist,x){ return [0,dist,x||0,0,-dist,0,0,0,1,30,0]; };
const enNitro=function(dist,x,nitro){ return [0,dist,x||0,0,-dist,0,0,0,1,30,0,nitro]; }; /* (2026-12-12) e[11] : la nitro tenue (s) */

async function salle(S,n,nBots,classe){
  const url='ws://127.0.0.1:'+S.port,C=[];
  for(let i=0;i<n;i++)C.push(await Client(url,'c'+i).ouvrir());
  C[0].dire({t:'creer',pseudo:'c0',voiture:0,v:1,classe:classe||'C'}); await C[0].attendre('bienvenue',3000);
  for(let i=1;i<n;i++){ C[i].dire({t:'rejoindre',code:C[0].salle.code,pseudo:'c'+i,voiture:0,v:1}); await C[i].attendre('bienvenue',3000); }
  for(let i=0;i<nBots;i++)C[0].dire({t:'bot',n:1});
  for(const c of C)c.dire({t:'pret',v:true});
  await dormir(200);
  const feux=C.map(function(c){ return c.attendre('feu',8000); });
  C[0].dire({t:'lancer'});
  const F=await Promise.all(feux);
  await dormir(Math.max(0,F[0].t0-Date.now())+150);
  return C;
}

(async function(){
  /* aucune trace : les bots sont factices, leur pose se lit dans les « etats » */
  const vide=path.join(os.tmpdir(),'cashcar-bots-vide-'+process.pid); require('fs').mkdirSync(vide,{recursive:true});
  const S=await demarrer({port:0,chocs:true,chocReposMs:400,chocDepartMs:0,chocProtegeMs:300,bots:vide,decompteMs:300,silence:true});
  console.log('SALLE AVEC CHOCS : 3 clients + 1 bot');
  const [a,b,c]=await salle(S,3,1);
  controle('le départ dit que la salle a des chocs',a.depart&&a.depart.chocs===true&&b.depart.chocs===true);
  a.pose(en(100,0)); b.pose(en(101,1.5)); c.pose(en(500,0)); await dormir(150);
  a.dire({t:'choc',avec:b.id,cote:1,long:1}); await dormir(150);
  controle('un choc accepté arrive une fois à chacun des deux',a.chocs.length===1&&b.chocs.length===1&&a.chocs[0].a===a.id&&a.chocs[0].b===b.id&&a.chocs[0].cote===1,'a '+a.chocs.length+' · b '+b.chocs.length);
  controle('…et à personne d\'autre',c.chocs.length===0);
  b.dire({t:'choc',avec:a.id,cote:-1,long:-1}); await dormir(150);
  controle('le même contact redit par l\'autre : refusé (un seul choc par paire)',a.chocs.length===1&&b.chocs.length===1);
  a.dire({t:'choc',avec:c.id,cote:1,long:0}); await dormir(150);
  controle('trop loin l\'un de l\'autre : refusé',a.chocs.length===1&&c.chocs.length===0);
  a.dire({t:'choc',avec:a.id,cote:1,long:0}); a.dire({t:'choc',avec:'zz',cote:1,long:0}); a.dire({t:'choc'}); await dormir(100);
  controle('contre soi-même, contre un inconnu, message vide : ignorés',a.chocs.length===1&&a.ws.readyState===1);
  await dormir(450);
  a.pose(en(120,0)); b.pose(en(121,1.5)); await dormir(100);
  b.dire({t:'choc',avec:a.id,cote:-1,long:-1}); await dormir(150);
  controle('après le repos : un nouveau choc est accepté',a.chocs.length===2&&b.chocs.length===2&&b.chocs[1].a===b.id);
  /* contre le bot : je me mets à sa place */
  const idBot=Object.keys(a.bots).find(function(id){ return id!==a.id&&id!==b.id&&id!==c.id; }),eb=a.bots[idBot];
  if(eb){ c.pose(eb.slice()); await dormir(120); c.dire({t:'choc',avec:idBot,cote:1,long:0}); await dormir(150); }
  controle('contre un bot : le joueur seul le reçoit',!!eb&&c.chocs.length===1&&c.chocs[0].b===idBot&&a.chocs.length===2&&b.chocs.length===2,idBot||'pas de bot vu');
  b.dire({t:'mort',cause:'test'}); await dormir(600);
  a.pose(en(140,0)); a.dire({t:'choc',avec:b.id,cote:1,long:1}); await dormir(150);
  controle('contre un éliminé : refusé',a.chocs.length===2);
  for(const x of [a,b,c])x.ws.close();
  await S.fermer();

  /* (2026-12-12) LES PROTECTIONS, avec les réglages par défaut sauf leurs durées (raccourcies pour le test) */
  console.log('LES PROTECTIONS : 3 clients, réglages par défaut (chocs allumés), départ protégé 1 s, choqué protégé 0,6 s');
  const S3=await demarrer({port:0,bots:vide,decompteMs:300,chocDepartMs:1000,chocProtegeMs:600,chocReposMs:400,silence:true});
  const [f,g,h]=await salle(S3,3,0);
  controle('par défaut, la salle a des chocs',f.depart&&f.depart.chocs===true);
  f.pose(en(100,0)); g.pose(en(101,1.5)); h.pose(en(102,-1.5)); await dormir(100);
  f.dire({t:'choc',avec:g.id,cote:1,long:1}); await dormir(150);
  controle('juste après le départ : refusé',f.chocs.length===0&&g.chocs.length===0);
  await dormir(900);
  f.dire({t:'choc',avec:g.id,cote:1,long:1}); await dormir(150);
  controle('après la protection du départ : accepté',f.chocs.length===1&&g.chocs.length===1);
  h.dire({t:'choc',avec:g.id,cote:1,long:-1}); await dormir(150);
  controle('une voiture qui vient d\'être choquée ne l\'est pas par une autre',g.chocs.length===1&&h.chocs.length===0);
  await dormir(500);
  h.dire({t:'choc',avec:g.id,cote:1,long:-1}); await dormir(150);
  controle('…puis de nouveau, la protection passée',g.chocs.length===2&&h.chocs.length===1);
  /* (2026-12-12) LE COUP DE BÉLIER : f arrive par derrière sur g, nitro tenue 1,5 s → retenu ; h fait pareil sans nitro → choc ordinaire */
  await dormir(700);
  f.pose(enNitro(200,0,1.5)); g.pose(enNitro(203,0,0)); h.pose(enNitro(197,0,0)); await dormir(100);
  f.dire({t:'choc',avec:g.id,cote:1,long:3,belier:1}); await dormir(150);
  controle('coup de bélier (nitro tenue 1,5 s, par l\'arrière) : retenu et dit aux deux',f.chocs.length===2&&g.chocs.length===3&&f.chocs[1].belier===1&&g.chocs[2].belier===1);
  await dormir(700);
  h.dire({t:'choc',avec:g.id,cote:1,long:6,belier:1}); await dormir(150);
  controle('bélier réclamé sans nitro : choc ordinaire',g.chocs.length===4&&h.chocs.length===2&&!g.chocs[3].belier);
  for(const x of [f,g,h])x.ws.close();
  await S3.fermer();

  /* (2026-12-12, DA) M24 : UN BÉLIER CONTRE UN BOT le jette dans le vide (éliminé, « chute ») ; et EN CLASSE E, pas de bélier */
  console.log('BÉLIER CONTRE UN BOT, et CLASSE E');
  const S4=await demarrer({port:0,bots:vide,decompteMs:300,chocDepartMs:0,chocProtegeMs:300,chocReposMs:300,silence:true});
  const [u,w]=await salle(S4,2,1,'C'); await dormir(200);
  const idB=Object.keys(u.bots).find(function(id){ return id!==u.id&&id!==w.id; }),eB=idB&&u.bots[idB];
  if(eB){ const e=eB.slice(0,11); e[1]=e[1]-3; e.push(1.5); u.pose(e); await dormir(120); u.dire({t:'choc',avec:idB,cote:1,long:3,belier:1}); await dormir(200); }
  const el=u.elimines.find(function(x){ return x.id===idB; }),elW=w.elimines.find(function(x){ return x.id===idB; });
  controle('bélier contre un bot : le bot tombe (éliminé « chute », dit à tous, avec celui qui l\'a éjecté)',!!eB&&u.chocs.length===1&&u.chocs[0].belier===1&&!!el&&el.cause==='chute'&&el.ejecte&&el.ejecte.par===u.id&&!!elW,idB||'pas de bot vu');
  for(const x of [u,w])x.ws.close();
  await S4.fermer();
  const S5=await demarrer({port:0,bots:vide,decompteMs:300,chocDepartMs:0,chocProtegeMs:300,chocReposMs:300,silence:true});
  const [x1,x2]=await salle(S5,2,0,'E');
  controle('la salle est en classe E',x1.depart&&x1.depart.classe==='E');
  x1.pose(enNitro(200,0,1.5)); x2.pose(enNitro(203,0,0)); await dormir(100);
  x1.dire({t:'choc',avec:x2.id,cote:1,long:3,belier:1}); await dormir(150);
  controle('classe E : un bélier n\'est qu\'un choc ordinaire (l\'auto-tamponneuse reste)',x1.chocs.length===1&&x2.chocs.length===1&&!x2.chocs[0].belier);
  for(const x of [x1,x2])x.ws.close();
  await S5.fermer();

  console.log('SALLE SANS CHOCS (CHOCS=0)');
  const S2=await demarrer({port:0,chocs:false,bots:vide,decompteMs:300,silence:true});
  const [d,e]=await salle(S2,2,0);
  controle('le départ dit que la salle n\'a pas de chocs',d.depart&&d.depart.chocs===false);
  d.pose(en(100,0)); e.pose(en(101,1.5)); await dormir(120);
  d.dire({t:'choc',avec:e.id,cote:1,long:1}); await dormir(200);
  controle('un « choc » envoyé quand même : rien ne passe',d.chocs.length===0&&e.chocs.length===0&&d.ws.readyState===1);
  for(const x of [d,e])x.ws.close();
  await S2.fermer();
  try{ require('fs').rmdirSync(vide); }catch(x){}
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts');
  process.exit(verts===total?0:1);
})().catch(function(x){ console.log('INTERROMPU : '+x.message); process.exit(1); });
