/* ===== LE TEST DU CONTRAT RÉSEAU DES PISTES SURVIVANT (13/12/2026) : de faux clients, un vrai serveur =====
   `node tests/contrat.cjs` (≈ 30 s) — passation/CHANTIER-PISTES-SURVIVANT.md, « Le contrat réseau ». Contrôles :
   plus de bot:true ni d'id « b… » · ping, classe, connecte des pilotes · enLigne · chercher{court} → decompteMs court dans depart et feu ·
   chercher{graine} → des rivaux qui reviennent · mort{par} → elimine{par} si le choc a été arbitré · emote relayée, bornée à une toutes les 2 s ·
   la fin attend finApresHumainMs après la mort du dernier humain (piste 1) · le répit du couperet (piste 40) et elimine{prochain} · lien{ok} à la coupure ·
   parti pendant la préparation = classé ABANDON (B9) · une salle à 7, un pilote qui quitte la recherche (9/24) · bots pas « prêts » à l'entrée (17). */
'use strict';
const os=require('os'),path=require('path'),fs=require('fs');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WebSocket=require('ws');
const {demarrer}=require('../serveur.cjs');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
function Client(url,nom){
  const c={nom:nom,id:null,salle:null,salles:[],depart:null,feu:null,fin:null,finA:0,elimines:[],emotes:[],liens:[],erreurs:[],etatsA:[],attentes:[]};
  c.ouvrir=function(){ return new Promise(function(ok,ko){ const ws=new WebSocket(url); c.ws=ws; ws.on('open',function(){ ok(c); }); ws.on('error',ko);
    ws.on('message',function(d){ const m=JSON.parse(d.toString());
      if(m.t==='bienvenue'){ c.id=m.id; c.jeton=m.jeton; c.salle=m.salle; } else if(m.t==='salle'){ c.salle=m; c.salles.push(m); }
      else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); } else if(m.t==='feu')c.feu=m;
      else if(m.t==='fin'){ c.fin=m; c.finA=Date.now(); } else if(m.t==='elimine')c.elimines.push(Object.assign({a:Date.now()},m));
      else if(m.t==='emote')c.emotes.push(m); else if(m.t==='lien')c.liens.push(m); else if(m.t==='etats')c.etatsA.push(Date.now());
      else if(m.t==='erreur')c.erreurs.push(m.code);
      c.attentes=c.attentes.filter(function(a){ if(a.t===m.t&&(!a.si||a.si(m))){ a.ok(m); return false; } return true; }); }); }); };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms,si){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok,si:si}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms).unref(); }); };
  c.pose=function(e){ c.dire({t:'etat',ts:Date.now(),e:e}); };
  return c;
}
const en=function(dist,x){ return [0,dist,x||0,0,-dist,0,0,0,1,30,0,0]; };

(async function(){
  const vide=path.join(os.tmpdir(),'cashcar-bots-contrat-'+process.pid); fs.mkdirSync(vide,{recursive:true});
  console.log('LE CONTRAT RÉSEAU DES PISTES SURVIVANT');

  /* 1. partie publique : champs des pilotes, enLigne, court, graine, salle à 7, un pilote qui quitte */
  const S=await demarrer({port:0,bots:vide,decompteMs:2000,decompteCourtMs:700,publiqueAttenteMs:6000,publiqueAttenteAlea:.01,publiqueSeptAlea:1,publiqueQuitteAlea:1,publiquePleineMs:200,finApresHumainMs:900,silence:true});
  const url='ws://127.0.0.1:'+S.port;
  const a=await Client(url,'a').ouvrir();
  a.dire({t:'chercher',pseudo:'a',voiture:0,classe:'C',v:1,graine:123456789,court:true});
  await a.attendre('depart',10000).catch(function(e){ console.log('  '+e.message); });
  const J=(a.salle&&a.salle.joueurs)||[],bots=J.filter(function(j){ return j.id!==a.id; });
  controle('plus de « bot » dans salle, et des ids qui ne disent rien',J.every(function(j){ return !('bot' in j)&&j.id.charAt(0)==='j'; }),J.map(function(j){ return j.id; }).join(' '));
  controle('les bots : ping plausible, classe, connecte',bots.length>0&&bots.every(function(j){ return j.ping>=15&&j.ping<=260&&typeof j.classe==='string'&&j.connecte===true&&j.alea!=null; }),bots.map(function(j){ return j.ping+' ms '+j.classe; }).join(' · '));
  controle('l\'humain garde sa classe annoncée',J.some(function(j){ return j.id===a.id&&j.classe==='C'&&j.alea==null; }));
  controle('« enLigne » : le vrai nombre d\'humains connectés (ici 1), aucun nombre inventé',!!a.salle&&a.salle.enLigne===1,a.salle&&a.salle.enLigne);
  controle('une salle sur 8 part à 7 (forcée ici)',!!a.depart&&a.depart.ordre.length===7,a.depart&&a.depart.ordre.length);
  const unParti=function(c){ const vus=new Set(); let parti=false; for(const m of c.salles){ const ids=m.joueurs.map(function(j){ return j.id; }); vus.forEach(function(id){ if(ids.indexOf(id)<0&&m.phase==='attente')parti=true; }); ids.forEach(function(id){ vus.add(id); }); } return parti; };
  /* (24/12/2026) une salle vite pleine part avant que son pilote ait eu le temps de s'en aller (3 à 5 fois sur 100, au hasard du tirage) : on regarde alors une autre salle, trois au plus */
  let parti=unParti(a); for(let k=0;k<2&&!parti;k++){ const z=await Client(url,'z'+k).ouvrir(); z.dire({t:'chercher',pseudo:'z'+k,voiture:0,classe:'C',v:1,court:true}); await z.attendre('depart',10000).catch(function(){}); parti=unParti(z); try{ z.ws.close(); }catch(e){} }
  controle('un pilote quitte la recherche (forcé ici), un autre prend sa place',parti);
  controle('chercher{court} : depart{decompteMs} court',!!a.depart&&a.depart.decompteMs===700,a.depart&&a.depart.decompteMs);
  await a.attendre('feu',4000).catch(function(){});
  controle('feu{decompteMs} aussi',!!a.feu&&a.feu.decompteMs===700);
  const pseudos1=bots.map(function(j){ return j.pseudo; });
  /* 2. la fin attend finApresHumainMs après la mort du dernier humain ; les bots roulent encore pendant ce temps */
  await dormir(Math.max(0,a.feu.t0-Date.now())+300); a.pose(en(50));
  const mortA=Date.now(); a.dire({t:'mort',cause:'chute'});
  await a.attendre('fin',4000).catch(function(){});
  controle('piste 1 : la fin arrive finApresHumainMs (900 ms) après la mort du dernier humain',!!a.fin&&a.finA-mortA>=780&&a.finA-mortA<1600,a.fin?(a.finA-mortA)+' ms':'pas de fin');
  controle('… et les autres roulent encore pendant ce temps (états reçus)',a.etatsA.some(function(x){ return x>mortA+300&&x<a.finA; }));
  controle('« fin » : raison bots_seuls, pas « survivant » ; pas de bot:true, l\'alea des bots',!!a.fin&&a.fin.raison==='bots_seuls'&&a.fin.classement.every(function(c){ return !('bot' in c); })&&a.fin.classement.filter(function(c){ return c.alea!=null; }).length===6);
  controle('elimine{prochain} : l\'heure du prochain couperet',a.elimines.length>0&&typeof a.elimines[0].prochain==='number');
  /* 3. graine : les rivaux reviennent (sur plusieurs parties, des pseudos se répètent) */
  const tous=pseudos1.slice(); let revus=0;
  for(let k=0;k<5;k++){ a.dire({t:'quitter'}); await dormir(80); a.salles=[]; a.depart=null; a.dire({t:'chercher',pseudo:'a',voiture:0,classe:'C',v:1,graine:123456789}); await a.attendre('depart',10000).catch(function(){});
    for(const j of (a.salle?a.salle.joueurs:[])){ if(j.id===a.id)continue; if(tous.indexOf(j.pseudo)>=0)revus++; tous.push(j.pseudo); } }
  controle('chercher{graine} : des rivaux reviennent d\'une partie à l\'autre',revus>=2,revus+' pseudos déjà croisés sur '+tous.length);
  controle('sans court, le décompte normal',!!a.depart&&a.depart.decompteMs===2000,a.depart&&a.depart.decompteMs);
  a.ws.close(); await S.fermer();

  /* 4. salle privée à 3 humains : bots pas prêts à l'entrée, emotes, mort{par}, lien, répit du couperet, parti pendant la préparation */
  const S2=await demarrer({port:0,bots:vide,decompteMs:600,chocs:true,chocDepartMs:0,chocProtegeMs:200,chocReposMs:200,couperetRepitMs:5000,finApresHumainMs:400,repriseMs:3000,
    classes:{C:{premier:3000,pas:2000}},silence:true});
  const u2='ws://127.0.0.1:'+S2.port,A=await Client(u2,'A').ouvrir(),B=await Client(u2,'B').ouvrir(),D=await Client(u2,'D').ouvrir(),Q=await Client(u2,'Q').ouvrir();
  A.dire({t:'creer',pseudo:'A',voiture:0,v:1,classe:'C'}); await A.attendre('bienvenue',3000);
  for(const x of [B,D,Q]){ x.dire({t:'rejoindre',code:A.salle.code,pseudo:x.nom,voiture:0,v:1}); await x.attendre('bienvenue',3000); }
  A.dire({t:'bot',n:1}); await dormir(150);
  const bt=A.salle.joueurs.find(function(j){ return j.alea!=null; });
  controle('piste 17 : un bot n\'est pas « prêt » à la seconde où il entre',!!bt&&bt.pret===false);
  A.dire({t:'emote',k:'salut'}); A.dire({t:'emote',k:'gg'}); A.dire({t:'emote',k:'pirate'}); await dormir(150);
  controle('emote relayée à toute la salle, une toutes les 2 s, pictos connus seulement',B.emotes.length===1&&B.emotes[0].id===A.id&&B.emotes[0].k==='salut',JSON.stringify(B.emotes));
  const feux=[A,B,D].map(function(x){ return x.attendre('feu',8000); });
  A.dire({t:'lancer'}); await dormir(30); Q.dire({t:'quitter'}); /* Q part pendant la préparation */
  const F=await Promise.all(feux).catch(function(e){ console.log('  '+e.message); return []; });
  await dormir(Math.max(0,(F[0]?F[0].t0:Date.now())-Date.now())+250);
  controle('B9 : parti pendant la préparation = classé ABANDON',A.elimines.some(function(m){ return m.cause==='abandon'&&m.rang>0; }),JSON.stringify(A.elimines.map(function(m){ return m.cause+' '+m.rang; })));
  A.pose(en(100,0)); B.pose(en(100,1)); D.pose(en(300,0)); await dormir(120);
  A.dire({t:'choc',avec:B.id,cote:1,long:0}); await dormir(150);
  B.dire({t:'mort',cause:'vide',par:A.id}); await dormir(150);
  const eB=A.elimines.find(function(m){ return m.id===B.id; });
  controle('piste 31 : mort{par} → elimine{par} quand le choc a été arbitré',!!eB&&eB.par===A.id,JSON.stringify(eB));
  controle('piste 40 : après une mort, le prochain couperet attend au moins 5 s',!!eB&&eB.prochain-(eB.a-F[0].t0)>=4700,eB&&(eB.prochain-(eB.a-F[0].t0))+' ms');
  D.dire({t:'mort',cause:'vide',par:A.id}); await dormir(150);
  const eD=A.elimines.find(function(m){ return m.id===D.id; });
  controle('… sans choc arbitré, pas de « par »',!!eD&&!eD.par,JSON.stringify(eD));
  for(const x of [A,B,D,Q])x.ws.close(); await S2.fermer();

  /* 5. lien : une coupure en course se voit chez les autres */
  const S3=await demarrer({port:0,bots:vide,decompteMs:400,repriseMs:5000,silence:true}),u3='ws://127.0.0.1:'+S3.port,X=await Client(u3,'X').ouvrir(),Y=await Client(u3,'Y').ouvrir();
  X.dire({t:'creer',pseudo:'X',voiture:0,v:1}); await X.attendre('bienvenue',3000); Y.dire({t:'rejoindre',code:X.salle.code,pseudo:'Y',voiture:0,v:1}); await Y.attendre('bienvenue',3000);
  const fx=X.attendre('feu',6000); X.dire({t:'lancer'}); const f3=await fx.catch(function(){ return null; }); await dormir(Math.max(0,(f3?f3.t0:0)-Date.now())+200);
  const jY=Y.jeton; Y.ws.terminate(); await dormir(250);
  const Y2=await Client(u3,'Y2').ouvrir(); Y2.dire({t:'reprendre',code:X.salle.code,jeton:jY}); await dormir(300);
  controle('piste 23 : lien{ok:false} puis lien{ok:true} chez les autres',X.liens.length>=2&&X.liens[0].ok===false&&X.liens[1].ok===true&&X.liens[0].id===Y.id,JSON.stringify(X.liens));
  X.ws.close(); Y2.ws.close(); await S3.fermer();
  /* 6. piste 39 : un seul bélier mortel par attaquant et par course */
  const S4=await demarrer({port:0,bots:vide,decompteMs:300,chocDepartMs:0,chocProtegeMs:100,chocReposMs:100,silence:true}),u4='ws://127.0.0.1:'+S4.port,H=await Client(u4,'H').ouvrir();
  const poses={}; H.ws.on('message',function(d){ const m=JSON.parse(d.toString()); if(m.t==='etats')for(const x of m.l)poses[x[0]]=x.slice(2); });
  H.dire({t:'creer',pseudo:'H',voiture:0,v:1,classe:'C'}); await H.attendre('bienvenue',3000); H.dire({t:'bot',n:1}); H.dire({t:'bot',n:1}); await dormir(150);
  const fh=H.attendre('feu',6000); H.dire({t:'lancer'}); const f4=await fh.catch(function(){ return null; }); await dormir(Math.max(0,(f4?f4.t0:0)-Date.now())+1500);
  const ids=Object.keys(poses).filter(function(id){ return id!==H.id; }),belier=async function(id){ const e=poses[id]; if(!e)return; H.pose([e[0],e[1]-3,e[2],e[3],e[4]+3,0,0,0,1,40,0,1.2]); await dormir(90); H.dire({t:'choc',avec:id,cote:1,long:3,belier:1}); await dormir(200); };
  await belier(ids[0]); await belier(ids[1]);
  const tues=H.elimines.filter(function(m){ return m.cause==='chute'&&m.par===H.id; });
  controle('piste 39 : un seul bélier mortel par attaquant et par course',ids.length===2&&tues.length===1,ids.length+' bots, '+tues.length+' éjecté(s)');
  H.ws.close(); await S4.fermer();
  try{ fs.rmSync(vide,{recursive:true,force:true}); }catch(e){}
  console.log((verts===total?'TOUT VERT':'RATÉ')+' : '+verts+'/'+total); process.exit(verts===total?0:1);
})().catch(function(e){ console.error(e); process.exit(1); });
