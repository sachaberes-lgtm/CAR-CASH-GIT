/* ===== LE SERVEUR PUBLIC DURCI (13/12, session DEBUG MULTI 2) — sans jeu, de simples prises =====
   1. une distance inventée (« etat » à 1e9 m) ne fait plus gagner : le crédit de distance la borne (REGLAGES.distMax, distRafale) ; un vrai bond d'1 km passe ;
   2. derrière l'hébergeur (proxy:true, X-Forwarded-For), une même adresse n'ouvre pas plus de maxPrisesParIp prises ; une autre adresse passe ;
   3. la reprise après une coupure redonne la dernière « fin » (bienvenue.fin, avec le numéro de course) et la cause de mon élimination (salle.joueurs[].cause).
   `node tests/durcir.cjs` ; sort avec 0 si tout est vert. */
'use strict';
const WS=require('ws');
const {demarrer}=require('../serveur.cjs');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
function prise(url,ip){
  return new Promise(function(ok){
    const w=new WS(url,ip?{headers:{'X-Forwarded-For':ip+', 10.0.0.1'}}:undefined),P={w:w,msgs:[],ouvert:false,ferme:false};
    w.on('message',function(d){ try{ P.msgs.push(JSON.parse(d.toString())); }catch(e){} });
    w.on('open',function(){ P.ouvert=true; ok(P); }); w.on('close',function(){ P.ferme=true; ok(P); }); w.on('error',function(){});
    P.dire=function(o){ if(w.readyState===1)w.send(JSON.stringify(o)); };
    P.attendre=async function(t,ms){ const a=Date.now(); while(Date.now()-a<(ms||5000)){ const m=P.msgs.find(function(x){ return x.t===t; }); if(m)return m; await dormir(20); } return null; };
  });
}
(async function(){
  console.log('LE SERVEUR PUBLIC DURCI');
  /* 1 et 3 : une salle à 2 humains, sans bot ni décompte long */
  const S=await demarrer({port:0,silence:true,decompteMs:200,chargeMaxMs:500,repriseMs:60000,proxy:true,maxPrisesParIp:3});
  const url='ws://127.0.0.1:'+S.port;
  const a=await prise(url,'1.1.1.1'),b=await prise(url,'2.2.2.2');
  a.dire({t:'creer',pseudo:'A',voiture:0,v:1}); const ba=await a.attendre('bienvenue');
  b.dire({t:'rejoindre',code:ba.salle.code,pseudo:'B',voiture:0,v:1}); await b.attendre('bienvenue');
  a.dire({t:'lancer'}); await a.attendre('depart'); a.dire({t:'charge'}); b.dire({t:'charge'});
  await a.attendre('feu'); await dormir(400);
  const salle=S.salles.get(ba.salle.code),jA=salle.joueurs.get(ba.id);
  a.dire({t:'etat',ts:Date.now(),e:[0,500,0,0,0,0,0,0,1,50,0,0]}); await dormir(80);
  a.dire({t:'etat',ts:Date.now(),e:[0,1500,0,0,0,0,0,0,1,50,0,0]}); await dormir(80); /* un raccourci d'1 km en 0,1 s : un vrai bond du jeu */
  controle('un vrai bond d\'1 km passe',jA.prog===1500,'distance retenue '+Math.round(jA.prog)+' m');
  a.dire({t:'etat',ts:Date.now(),e:[0,1e9,0,0,0,0,0,0,1,50,0,0]}); await dormir(80);
  controle('une distance inventée (1e9 m) est bornée',jA.prog<1e5&&S.stats.distBornees>=1,'distance retenue '+Math.round(jA.prog)+' m · bornées '+S.stats.distBornees);
  /* 3 : B se coupe, A meurt → fin (survivant B), B revient */
  const jeton=(await b.attendre('bienvenue')).jeton,idB=(await b.attendre('bienvenue')).id; b.w.terminate(); await dormir(100);
  a.dire({t:'mort',cause:'chute'}); await dormir(200);
  controle('la course finit pendant la coupure de B',salle.phase==='fin','phase '+salle.phase);
  const b2=await prise(url,'2.2.2.2'); b2.dire({t:'reprendre',code:ba.salle.code,jeton:jeton}); const bv=await b2.attendre('bienvenue');
  controle('à la reprise, B reçoit la fin manquée, avec le numéro de course',!!(bv&&bv.reprise&&bv.fin&&bv.fin.t==='fin'&&bv.fin.n===1&&bv.fin.classement.length===2),bv&&bv.fin?'fin n°'+bv.fin.n+', '+bv.fin.classement.map(function(c){ return c.rang+'.'+c.pseudo; }).join(' '):'pas de fin');
  const ja=bv&&bv.salle.joueurs.find(function(x){ return x.id===ba.id; });
  controle('la salle dit la cause d\'une élimination',!!(ja&&ja.cause==='chute'),ja?'A : '+ja.cause:'');
  controle('la salle ne dit pas de cause aux vivants',!!(bv&&!bv.salle.joueurs.find(function(x){ return x.id===idB; }).cause),'');
  /* 2 : la limite par adresse */
  const L=[]; for(let i=0;i<5;i++)L.push(await prise(url,'9.9.9.9'));
  await dormir(150);
  const ouvertes=L.filter(function(p){ return p.ouvert&&!p.ferme; }).length;
  controle('une même adresse n\'ouvre pas plus de 3 prises (réglage du test)',ouvertes===3&&S.stats.ipRefusees>=2,ouvertes+' ouvertes sur 5 · refusées '+S.stats.ipRefusees);
  const autre=await prise(url,'8.8.8.8'); await dormir(100);
  controle('une autre adresse passe',autre.ouvert&&!autre.ferme,'');
  L.forEach(function(p){ try{ p.w.close(); }catch(e){} }); await dormir(200);
  const neuve=await prise(url,'9.9.9.9'); await dormir(100);
  controle('les places se libèrent quand les prises se ferment',neuve.ouvert&&!neuve.ferme,'');
  [a,b2,autre,neuve].forEach(function(p){ try{ p.w.close(); }catch(e){} });
  await S.fermer();
  /* sans hébergeur (proxy faux) : pas de limite, les tests locaux ouvrent des dizaines de prises */
  const S2=await demarrer({port:0,silence:true,proxy:false,maxPrisesParIp:3});
  const M=[]; for(let i=0;i<6;i++)M.push(await prise('ws://127.0.0.1:'+S2.port)); await dormir(100);
  controle('sans hébergeur, pas de limite par adresse',M.every(function(p){ return p.ouvert&&!p.ferme; }),M.filter(function(p){ return p.ouvert&&!p.ferme; }).length+' ouvertes sur 6');
  M.forEach(function(p){ try{ p.w.close(); }catch(e){} }); await S2.fermer();
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts');
  process.exit(verts===total?0:1);
})().catch(function(e){ console.error(e); process.exit(1); });
