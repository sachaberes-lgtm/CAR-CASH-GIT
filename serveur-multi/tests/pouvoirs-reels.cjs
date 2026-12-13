/* ===== LE TEST DES FRUITS-POUVOIRS AVEC DE VRAIS JEUX (2026-12-12, session POUVOIRS) =====
   2 vrais jeux sans écran (le jeu publié, VERSION PRINCIPALE/index.html) dans une salle, chocs coupés. Contrôlé :
     · les deux sèment les MÊMES rangées de fruits (mêmes ids, mêmes fruits) ;
     · A roule dans un vrai fruit contre les autres : il est à A, et il disparaît chez B ;
     · DURIAN de A : B ralenti (son avance × 0,6), pas A ;
     · MÛRE de A : l'écran de B taché 5 s, pas celui de A ;
     · ANANAS de B, puis DURIAN de A : l'ananas encaisse (B pas ralenti, A voit l'ananas de B s'user) ;
     · GRENADE de A, B tout près : B poussé en travers ;
     · PASTÈQUE : la flaque posée chez les deux au même endroit ; B roule dedans et glisse.
     node tests/pouvoirs-reels.cjs        (priorité basse ; sort avec 0 si tout est vert) */
'use strict';
const path=require('path'),os=require('os'),{fork}=require('child_process');
const {demarrer}=require('../serveur.cjs');
try{ os.setPriority(process.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
const attendre=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };

function Jeu(url,nom){
  const c={nom:nom,vus:{},attente:{},err:'',nEv:0,evs:{}};
  c.p=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:url,nom:nom,ips:30,cartes:['nuages','ville','espace'],cible:0})],{stdio:['ignore','ignore','pipe','ipc']});
  try{ os.setPriority(c.p.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
  c.p.stderr.on('data',function(d){ c.err+=d; });
  c.p.on('message',function(m){
    if(m.t==='ev'){ const f=c.evs[m.n]; delete c.evs[m.n]; if(f)f(m.v); return; }
    c.vus[m.t]=m; if(c.attente[m.t]){ const f=c.attente[m.t]; delete c.attente[m.t]; f(m); } });
  c.quand=function(t,ms){ if(c.vus[t])return Promise.resolve(c.vus[t]); return new Promise(function(ok,non){ c.attente[t]=ok; setTimeout(function(){ non(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms); }); };
  c.dire=function(o){ try{ c.p.send(o); }catch(e){} };
  /* lire une expression dans le jeu (la fermeture du jeu : lat, s, MULTI…) */
  c.ev=function(x){ const n=++c.nEv; return new Promise(function(ok,non){ c.evs[n]=ok; c.dire({c:'ev',n:n,x:x}); setTimeout(function(){ if(c.evs[n]){ delete c.evs[n]; non(new Error(nom+' : ev sans réponse : '+x)); } },20000); }); };
  c.json=async function(x){ const v=await c.ev('JSON.stringify('+x+')'); try{ return JSON.parse(v); }catch(e){ throw new Error(nom+' : '+v); } };
  return c;
}

(async function(){
  const S=await demarrer({port:0,pouvoirs:true,fruitsBanc:'dbg',rangReposMs:0,chocs:false,cartes:['nuages'],coeurMs:30000,chargeMaxMs:90000,silence:true,classes:{E:{premier:900000,pas:900000}}}); /* sans couperet pendant le test (classe E : le dernier explose à 60 s) */
  const url='ws://127.0.0.1:'+S.port,A=Jeu(url,'A'),B=Jeu(url,'B');
  let fini=true;
  try{
    await Promise.all([A.quand('charge',240000),B.quand('charge',240000)]);
    A.dire({c:'creer'}); const sa=await A.quand('salle',20000);
    B.dire({c:'rejoindre',code:sa.code}); await B.quand('salle',20000);
    await attendre(500); A.dire({c:'pret'}); B.dire({c:'pret'}); await attendre(500);
    A.dire({c:'lancer'});
    await Promise.all([A.quand('libere',180000),B.quand('libere',180000)]);
    /* un témoin de glisse chez B : compté à chaque image où sa caisse glisse */
    await B.ev('(function(){ if(window.__gl!=null)return 1; window.__gl=0; const i0=MULTI.image; MULTI.image=function(){ i0(); if(slipT>0)window.__gl++; }; return 1; })()');

    /* LES MÊMES FRUITS CHEZ LES DEUX */
    const semis='Object.keys(MULTI.P.fruits).sort().map(function(id){ const L=MULTI.P.fruits[id]; return id+":"+L[0].pow+":"+L.length+":"+L[0].lat; })';
    const fa=await A.json(semis),fb=await B.json(semis);
    const tous='pickups.filter(function(p){ return p.face===1&&p.pow; }).map(function(p){ return Math.round(p.s)+":"+p.pow+":"+p.lat.toFixed(1); }).join(" ")';
    const ta=await A.ev(tous),tb=await B.ev(tous);
    controle('les deux sèment les mêmes rangées (mêmes ids, mêmes fruits, aux mêmes places)',fa.length>0&&JSON.stringify(fa)===JSON.stringify(fb)&&ta===tb,fa.length+' fruits contre les autres · '+String(ta).split(' ').length+' fruits-pouvoirs posés (1re rangée : '+String(ta).split(' ').slice(0,3).join(' ')+')');
    controle('chaque fruit contre les autres a son jumeau sous la route',fa.every(function(x){ return x.split(':')[2]==='2'; }),fa.filter(function(x){ return x.split(':')[2]!=='2'; }).join(' '));
    const sansDragon=await A.ev('pickups.every(function(p){ return p.pow!=="x"; })');
    controle('pas de FRUIT DU DRAGON en multi',sansDragon===true);

    /* GRENADE, au départ : les deux caisses roulent encore côte à côte (A à −1,5 m, B à +1,5 m en travers) */
    A.dire({c:'ligne',v:-1.5}); B.dire({c:'ligne',v:1.5}); await attendre(700);
    const pos='{s:s,z:runStats.zones|0,lat:lat,side:side,mode:mode,rh:ROAD_HALF,x:carGroup.position.x,y:carGroup.position.y,z3:carGroup.position.z}';
    const gA=await A.json(pos),gB=await B.json(pos);
    B.dire({c:'ligne',v:null}); await B.ev('lat');
    const latB0=gB.lat,suite=[]; let latMax=latB0;
    /* (13/12 soir, tests-multi-rouges) la poussée se juge À L'ÉCART DE A, de quel côté qu'il soit : en 700 ms B n'a pas toujours rejoint sa ligne à +1,5 m (il part
       parfois de −4 m), il est alors à gauche de A et la grenade le pousse à gauche (−2,30 → −4,59 m vu le 13/12) — l'ancien test ne regardait que la droite */
    let sens=(latB0-gA.lat)<0?-1:1,sensVu=0; const lats=[]; /* le côté : celui de la poussée que B a reçue (MULTI.P.pousse), sinon B par rapport à A */
    await A.ev('dbgPouvoir("grenade")');
    for(let k=0;k<8;k++){ await attendre(150); const e=await B.json('{lat:+lat.toFixed(2),p:+MULTI.P.pousse.toFixed(2),m:mode,c:MULTI.P.mes.coups}'); suite.push(e.lat+'/'+e.p+(e.m!=='drive'?'/'+e.m:'')); lats.push(e.lat); if(!sensVu&&e.p)sensVu=e.p<0?-1:1; }
    if(sensVu)sens=sensVu; for(const l of lats)latMax=Math.max(latMax,latB0+sens*(l-latB0));
    const gb1=await B.json('dbgPouvoirs()'),latB1=gb1.lat;
    const d3=Math.hypot(gA.x-gB.x,gA.y-gB.y,gA.z3-gB.z3);
    controle('GRENADE de A, B à côté : B est poussé à l\'écart (de 1,5 à 5 m), sans tomber',gb1.mes.coups===1&&latMax-latB0>1.5&&latMax-latB0<6&&gb1.kmh>0,'B poussé de '+(latMax-latB0).toFixed(2)+' m (le pilote du test le ramène ensuite au milieu) · écart '+d3.toFixed(1)+' m (s '+gA.s.toFixed(0)+'/'+gB.s.toFixed(0)+') · B en travers '+latB0.toFixed(2)+' → '+latB1.toFixed(2)+' m (bord à '+gB.rh.toFixed(1)+') · suite '+suite.join(' '));
    await attendre(1500);

    A.dire({c:'ligne',v:-15}); B.dire({c:'ligne',v:15});
    /* pendant les contrôles des effets, les vrais fruits contre les autres sont mis de côté chez les deux (en vol, on les accroche à 11-14 m) */
    const cacheFruits=setInterval(function(){ A.ev('for(const p of pickups)if(p.mpf&&!p.taken){ p.taken=true; p._test=1; } 1').catch(function(){}); B.ev('for(const p of pickups)if(p.mpf&&!p.taken){ p.taken=true; p._test=1; } 1').catch(function(){}); },400); await A.ev('for(const p of pickups)if(p.mpf&&!p.taken){ p.taken=true; p._test=1; } 1'); await B.ev('for(const p of pickups)if(p.mpf&&!p.taken){ p.taken=true; p._test=1; } 1'); /* chacun sur une voie AU-DELÀ des fruits d'une rangée (à −9, 0 et +9 m, pris à moins de 3,8 m) : aucun fruit pris par hasard */
    /* DURIAN */
    await A.ev('dbgPouvoir("durian")'); await attendre(900);
    const da=await A.json('dbgPouvoirs()'),db=await B.json('dbgPouvoirs()'),vb=await B.ev('vitMult()');
    controle('DURIAN de A : B ralenti (avance × 0,6), pas A',db.lent>1.5&&db.lentK<.75&&vb<.75&&da.lent===0&&da.lentK===1,'B : reste '+db.lent+' s, avance × '+db.lentK+' · A × '+da.lentK);
    await attendre(3200);
    const db2=await B.json('dbgPouvoirs()');
    controle('…et 3 s plus tard B roule de nouveau à pleine avance',db2.lent===0&&db2.lentK>.98,'× '+db2.lentK);

    /* MÛRE */
    await A.ev('dbgPouvoir("mure")'); await attendre(900);
    const ma=await A.json('dbgPouvoirs()'),mb=await B.json('dbgPouvoirs()');
    controle('MÛRE de A : l\'écran de B est taché, pas celui de A',mb.tache>3&&ma.tache===0,'B : '+mb.tache+' s · A voit la mûre sur B : '+JSON.stringify(ma.autres));

    /* ANANAS puis DURIAN : l'ananas encaisse. D'abord, B débarrassé de tout effet (l'horloge du jeu sans écran prend du retard sur une machine chargée) */
    for(let i=0;i<40;i++){ const e=await B.json('dbgPouvoirs()'); if(e.lent===0&&e.bouclier===0)break; await attendre(250); }
    await B.ev('dbgPouvoir("ananas")'); await attendre(900);
    const aa=await A.json('dbgPouvoirs()'),ab=await B.json('dbgPouvoirs()');
    const idB=await B.ev('MULTI.moi.id');
    controle('ANANAS de B : B gardé, et A le voit',ab.bouclier>13&&aa.autres[idB]&&aa.autres[idB].bouclier>13,'B : '+ab.bouclier+' s');
    await A.ev('dbgPouvoir("durian")'); await attendre(900);
    const pa2=await A.json('dbgPouvoirs()'),pb2=await B.json('dbgPouvoirs()');
    controle('…le DURIAN de A est encaissé : B pas ralenti, son ananas usé, A le voit',pb2.lent===0&&pb2.bouclier===0&&pb2.mes.pares===1&&pa2.autres[idB].bouclier===0&&pa2.autres[idB].lent===0,'B : lent '+pb2.lent+', ananas '+pb2.bouclier+' · serveur : '+S.stats.pares+' pare');

    /* PASTÈQUE : la flaque posée devant B, au milieu de sa voie */
    const eb=await B.json('{s:s,lat:lat,face:side}');
    await A.ev('dbgPouvoir("pasteque",{s:'+Math.round(eb.s+70)+',lat:'+eb.lat.toFixed(2)+'})'); await attendre(700);
    const fa2=await A.json('MULTI.P.flaques.map(function(o){ return [o.s,o.lat,o.face0]; })'),fb2=await B.json('MULTI.P.flaques.map(function(o){ return [o.s,o.lat,o.face0]; })');
    controle('PASTÈQUE : la flaque est posée chez les deux, au même endroit',fa2.length===1&&JSON.stringify(fa2)===JSON.stringify(fb2)&&(await B.ev('OILS.length'))>=1,JSON.stringify(fb2));
    const t1=Date.now(); let gl=0;
    while(Date.now()-t1<12000){ await attendre(400); gl=await B.ev('window.__gl'); const e=await B.json('{s:s}'); if(gl>0||e.s>eb.s+110)break; }
    controle('…B roule dedans et glisse',gl>0,'images à glisser : '+gl);

    /* EN DERNIER (la conduite est longue, et le pilote du test ne sait pas sauter les trous) : A roule dans le prochain vrai fruit contre les autres */
    clearInterval(cacheFruits); await attendre(500); await A.ev('for(const p of pickups)if(p._test){ p.taken=false; delete p._test; } 1'); await B.ev('for(const p of pickups)if(p._test){ p.taken=false; delete p._test; } 1');
    await attendre(5200); await A.ev('MULTI.P.bouclier=0;MULTI.P.lentT=0;MULTI.P.tacheT=0;1');
    /* A ROULE DANS UN VRAI FRUIT */
    const cible=await A.json('(function(){ let b=null; for(const p of pickups)if(p.mpf&&p.face===1&&!p.taken&&p.s>s+60&&(!b||p.s<b.s))b=p; return b?{id:p9id(b),s:b.s,lat:b.lat,k:b.pow}:null; function p9id(p){ return p.mid; } })()');
    let priseOk=false,detail='aucun fruit devant';
    if(cible){
      const pris0=await A.ev('MULTI.P.mes.pris');
      A.dire({c:'ligne',v:cible.lat});
      const t0=Date.now();
      while(Date.now()-t0<60000){ await attendre(500); const e=await A.json('{s:s,pris:!!MULTI.P.pris["'+cible.id+'"]}'); if(e.pris||e.s>cible.s+30)break; } /* (12/12) la cible elle-même : les fruits d'un groupe se suivent à 45 m, A peut en prendre un autre en chemin */
      A.dire({c:'ligne',v:null}); await attendre(800);
      const pa=await A.json('{pris:MULTI.P.mes.pris,recus:MULTI.P.mes.recus}'),pb=await B.ev('MULTI.P.fruits["'+cible.id+'"].every(function(p){ return p.taken; })'),pbd=await B.ev('JSON.stringify({on:MULTI.on,s:Math.round(s),mode:mode,pris:!!MULTI.P.pris["'+cible.id+'"],L:(MULTI.P.fruits["'+cible.id+'"]||[]).map(function(p){ return p.face+":"+p.taken+":"+(pickups.indexOf(p)>=0); })})');
      priseOk=pa.pris>=pris0+1&&pa.recus>=1&&pb===true&&(await A.ev('!!MULTI.P.pris["'+cible.id+'"]'))===true;
      detail=cible.k+' à '+Math.round(cible.s)+' m · A : pris '+pa.pris+', confirmé '+pa.recus+' · caché chez B : '+pb+' '+pbd;
    }
    controle('A roule dans un vrai fruit : il est à lui, et il disparaît chez B',priseOk,detail);

    const bil=await A.json('{err:0}'); void bil;
  }catch(e){ console.log('  ERREUR : '+e.message); fini=false; }
  for(const x of [A,B]){ x.dire({c:'fin'}); if(x.err.trim())console.log('  [stderr '+x.nom+'] '+x.err.trim().split('\n').filter(function(l){ return !/^\s+at /.test(l); }).slice(0,8).join(' | ')); }
  await attendre(400); try{ A.p.kill(); B.p.kill(); }catch(e){}
  await S.fermer();
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'+(fini?'':' (test interrompu)'));
  process.exit(verts===total&&fini?0:1);
})();
