/* ===== LE TEST DU COUPERET PAR CLASSE (2026-12-12) : de faux clients, un vrai serveur =====
   `node tests/couperet.cjs` : 4 clients dans une salle de classe « T » (minutes ramenées à des secondes), chacun déclare une distance.
   Contrôles : le départ donne la classe et le couperet · le 1er couperet tombe à l'heure sur le moins loin · le 2e un pas plus tard sur le suivant ·
   le dernier vivant gagne (fin « survivant ») · une classe inconnue retombe sur E · la table réelle donne bien E 4 min … S 20 min à 8 voitures. */
'use strict';
const os=require('os'),path=require('path');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WebSocket=require('ws');
const {demarrer,REGLAGES}=require('../serveur.cjs');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
function Client(url,nom){
  const c={nom:nom,elimines:[],fin:null,attentes:[]};
  c.ouvrir=function(){ return new Promise(function(ok,ko){ const ws=new WebSocket(url); c.ws=ws; ws.on('open',function(){ ok(c); }); ws.on('error',ko);
    ws.on('message',function(d){ const m=JSON.parse(d.toString());
      if(m.t==='bienvenue'){ c.id=m.id; c.salle=m.salle; } else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); }
      else if(m.t==='feu')c.t0=m.t0; else if(m.t==='elimine')c.elimines.push(Object.assign({a:Date.now()},m)); else if(m.t==='fin')c.fin=m;
      c.attentes=c.attentes.filter(function(a){ if(a.t===m.t){ a.ok(m); return false; } return true; }); }); }); };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' »')); },ms).unref(); }); };
  return c;
}
(async function(){
  const vide=path.join(os.tmpdir(),'cashcar-bots-vide-'+process.pid); require('fs').mkdirSync(vide,{recursive:true});
  const classes=Object.assign({},REGLAGES.classes,{T:{premier:1500,pas:1000}});
  const S=await demarrer({port:0,bots:vide,decompteMs:300,silence:true,classes:classes});
  const url='ws://127.0.0.1:'+S.port,C=[];
  for(let i=0;i<4;i++)C.push(await Client(url,'c'+i).ouvrir());
  C[0].dire({t:'creer',pseudo:'c0',voiture:0,v:1,classe:'T'}); await C[0].attendre('bienvenue',3000);
  for(let i=1;i<4;i++){ C[i].dire({t:'rejoindre',code:C[0].salle.code,pseudo:'c'+i,voiture:0,v:1}); await C[i].attendre('bienvenue',3000); }
  controle('la salle dit sa classe',C[0].salle.classe==='T');
  const feux=C.map(function(c){ return c.attendre('feu',8000); }); C[0].dire({t:'lancer'}); await Promise.all(feux);
  controle('le départ donne la classe et le couperet',C[1].depart.classe==='T'&&C[1].depart.couperet.premier===1500&&C[1].depart.couperet.pas===1000);
  const t0=C[0].t0, dist=[400,100,300,200];   /* c1 le moins loin, puis c3, puis c2 */
  const pose=setInterval(function(){ C.forEach(function(c,i){ const d=dist[i]+(Date.now()-t0)/10; c.dire({t:'etat',ts:Date.now(),e:[0,d,0,0,-d,0,0,0,1,30,0]}); }); },66);
  await C[0].attendre('fin',9000).catch(function(){}); clearInterval(pose);
  const E=C[0].elimines;
  const ecart=function(k,a){ return E[k]?Math.round(E[k].a-t0-a):null; };
  controle('1er couperet : le moins loin (c1), à 1,5 s',E[0]&&E[0].id===C[1].id&&E[0].cause==='couperet'&&Math.abs(ecart(0,1500))<200,'à '+ecart(0,1500)+' ms près');
  controle('2e couperet : le suivant (c3), un pas plus tard',E[1]&&E[1].id===C[3].id&&Math.abs(ecart(1,2500))<200,'à '+ecart(1,2500)+' ms près');
  controle('3e couperet : c2, et le dernier vivant gagne',E[2]&&E[2].id===C[2].id&&C[0].fin&&C[0].fin.raison==='survivant'&&C[0].fin.classement[0].id===C[0].id);
  /* une salle sans classe connue : E */
  const z=await Client(url,'z').ouvrir(); z.dire({t:'creer',pseudo:'z',voiture:0,v:1,classe:'X'}); await z.attendre('bienvenue',3000);
  controle('une classe inconnue retombe sur E',z.salle.classe==='E');
  const K=REGLAGES.classes,duree=function(k){ return (K[k].premier+6*K[k].pas)/60000; };
  /* (13/12, pistes SURVIVANT 11/B7) A et S raccourcies, calées sur ce que les traces de bots couvrent (tests/relais.cjs) ; l'ordre croissant est gardé */
  const D6=['E','D','C','B','A','S'].map(duree);
  controle('la table : à 8 voitures, E 4 · D 4,5 · C 5 · B 6 · A 6,2 · S 6,67 min, toujours croissante',D6.map(function(x){ return Math.round(x*100)/100; }).join(' ')==='4 4.5 5 6 6.2 6.67'&&D6.every(function(x,i){ return !i||x>D6[i-1]; }),D6.map(function(x){ return x.toFixed(2); }).join(' '));
  for(const c of C.concat([z]))c.ws.close(); S.fermer();
  console.log((verts===total?'TOUT VERT':'RATÉ')+' : '+verts+'/'+total); process.exit(verts===total?0:1);
})().catch(function(e){ console.error(e); process.exit(1); });
