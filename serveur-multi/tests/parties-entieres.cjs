/* ===== LE TEST DES PARTIES ENTIÈRES (24/12/2026 : « une partie entière du menu au menu, 2 et 24 pilotes, bots seuls, course quittée ») =====
   `node tests/parties-entieres.cjs [leger|reel]` : un vrai serveur sur ce poste, rien ne sort du Mac.
     LÉGER (de simples prises, 25 s) : 24 pilotes cherchent au même instant → trois courses de 8, sans bot, chacune jugée de 1 à 8 ; 2 pilotes en salle privée sans bot ;
       un pilote et 7 bots qui abandonne aussitôt : les bots seuls ne tiennent pas la salle ouverte.
     RÉEL (deux vrais jeux sans écran, 60 à 90 s) : recherche, course, victoire et 2e place, niveau et argent dans la sauvegarde ; REJOUER ; une course QUITTÉE ; une appli TUÉE en course puis
       relancée : chaque course compte une fois et une seule, et la banque ne bouge que de ce que l'écran annonce. Sort avec 0 si tout est vert. */
'use strict';
const path=require('path'),{fork}=require('child_process'),WebSocket=require('ws'),{demarrer}=require('../serveur.cjs');
const quoi=process.argv[2]||'tout',dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); },controles=[];
function controle(nom,ok,detail){ controles.push(!!ok); console.log((ok?'  OK   ':'  RATÉ ')+nom+(detail?' — '+detail:'')); }
async function jusque(f,ms){ const t=Date.now(); while(Date.now()-t<ms){ const r=f(); if(r)return r; await dormir(40); } return null; }
function Prise(url,nom){ const c={nom:nom,id:null,code:null,salle:null,depart:null,feu:null,fin:null,elimines:[],erreurs:[],vus:{},d:0,vivant:true};
  c.ouvrir=function(){ return new Promise(function(ok,ko){ const ws=c.ws=new WebSocket(url); ws.on('open',function(){ ok(c); }); ws.on('error',ko); ws.on('message',function(b){ const m=JSON.parse(b.toString());
    if(m.t==='bienvenue'){ c.id=m.id; c.code=m.salle.code; c.salle=m.salle; } else if(m.t==='salle')c.salle=m; else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); } else if(m.t==='feu')c.feu=m;
    else if(m.t==='etats')m.l.forEach(function(x){ c.vus[x[0]]=1; }); else if(m.t==='elimine')c.elimines.push(m); else if(m.t==='fin')c.fin=m; else if(m.t==='erreur')c.erreurs.push(m.code); }); }); };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.rouler=function(v){ c.h=setInterval(function(){ if(!c.vivant)return; c.d+=v/15; c.dire({t:'etat',ts:Date.now(),e:[0,+c.d.toFixed(2),0,0,-c.d,0,0,0,1,v,0]}); },66); };
  c.mourir=function(){ c.vivant=false; clearInterval(c.h); c.dire({t:'mort',cause:'chute'}); }; return c; }

async function leger(){
  const bots=function(code){ const X=S.salles.get(code); let n=0; if(X)X.joueurs.forEach(function(j){ if(j.bot)n++; }); return X?n:-1; }; /* le jeu ne sait pas qui est un bot : on le demande au serveur */
  const S=await demarrer({port:0,silence:true,publiqueAttenteMs:2500,publiqueAttenteAlea:0,publiquePleineMs:300,decompteMs:1500,finApresHumainMs:1500,salleVideMs:4000}),url='ws://127.0.0.1:'+S.port;
  console.log('24 PILOTES, 2 PILOTES, BOTS SEULS (port '+S.port+')');
  const C=[]; for(let i=0;i<24;i++)C.push(Prise(url,'P'+(i+1))); await Promise.all(C.map(function(c){ return c.ouvrir(); }));
  C.forEach(function(c){ c.dire({t:'chercher',pseudo:c.nom,voiture:0,v:1,av:1,classe:'E'}); });
  await jusque(function(){ return C.every(function(c){ return c.feu; }); },15000);
  const salles={}; C.forEach(function(c){ (salles[c.code]||(salles[c.code]=[])).push(c); }); const L=Object.keys(salles).map(function(k){ return salles[k]; });
  controle('24 pilotes ensemble : trois courses de 8, sans un seul bot',C.every(function(c){ return c.feu; })&&L.length===3&&L.every(function(l){ return l.length===8; })&&L.every(function(l){ return l[0].salle.joueurs.length===8&&bots(l[0].code)===0; }),
    L.map(function(l){ return l.length; }).join(' + ')+' · erreurs '+JSON.stringify([].concat.apply([],C.map(function(c){ return c.erreurs; }))));
  controle('dans chaque salle, la même graine et la même heure de départ pour les 8',L.every(function(l){ return l.every(function(c){ return c.depart&&c.feu&&c.depart.graine===l[0].depart.graine&&c.feu.t0===l[0].feu.t0; }); }));
  C.forEach(function(c,i){ c.rouler(25+i%8); }); await dormir(3500);
  controle('en course, chacun voit les 7 autres et aucun pilote d\'une autre salle',L.every(function(l){ const ids=l.map(function(c){ return c.id; }).sort().join(); return l.every(function(c){ return Object.keys(c.vus).concat(c.vus[c.id]?[]:[c.id]).sort().join()===ids; }); }));
  for(let r=0;r<7;r++){ L.forEach(function(l){ l[r].mourir(); }); await dormir(150); } /* les sept premiers tombent un à un : le 8e gagne */
  await jusque(function(){ return C.every(function(c){ return c.fin; }); },12000);
  controle('le 8e gagne, le classement va de 1 à 8 et il est le même chez les 8, dans les trois salles',L.every(function(l){ const a=l[0].fin&&l[0].fin.classement.map(function(x){ return x.id+x.rang; }).join(); return a&&l.every(function(c){ return c.fin&&c.fin.classement.map(function(x){ return x.id+x.rang; }).join()===a; })&&
    l[0].fin.classement.map(function(x){ return x.rang; }).join()==='1,2,3,4,5,6,7,8'&&l[0].fin.classement[0].id===l[7].id&&l[0].fin.classement[7].id===l[0].id; }),L.map(function(l){ return l[0].fin&&l[0].fin.raison; }).join(' · '));
  C.forEach(function(c){ clearInterval(c.h); c.dire({t:'quitter'}); c.ws.close(); }); await dormir(400);
  const [A,B]=[Prise(url,'A'),Prise(url,'B')]; await A.ouvrir(); await B.ouvrir(); A.dire({t:'creer',pseudo:'A',voiture:0,v:1,classe:'E'}); await jusque(function(){ return A.code; },3000);
  B.dire({t:'rejoindre',code:A.code,pseudo:'B',voiture:0,v:1}); await jusque(function(){ return B.code; },3000); B.dire({t:'pret',ok:true}); A.dire({t:'pret',ok:true}); await dormir(100); A.dire({t:'lancer'});
  await jusque(function(){ return A.feu&&B.feu; },8000); A.rouler(25); B.rouler(28); await dormir(2200); B.mourir(); await jusque(function(){ return A.fin&&B.fin; },6000);
  controle('2 pilotes, salle privée, aucun bot : l\'un tombe, l\'autre gagne',A.fin&&B.fin&&A.fin.classement.length===2&&A.fin.classement[0].id===A.id&&A.fin.classement[1].id===B.id,A.fin?A.fin.raison:'pas de fin — '+A.erreurs.concat(B.erreurs).join());
  clearInterval(A.h); A.ws.close(); B.ws.close();
  const D=Prise(url,'D'); await D.ouvrir(); D.dire({t:'chercher',pseudo:'D',voiture:0,v:1,av:1,classe:'E'}); await jusque(function(){ return D.feu; },15000); const nB=bots(D.code);
  D.rouler(25); await dormir(2500); const code=D.code,vus=Object.keys(D.vus).length; D.dire({t:'quitter'}); clearInterval(D.h); D.ws.close(); await jusque(function(){ return !S.salles.has(code); },20000);
  controle('1 pilote et 7 bots : les bots roulent, et une fois seuls ils ne tiennent pas la salle ouverte',nB===7&&vus>=7&&!S.salles.has(code),nB+' bots, '+vus+' caisses vues, salle fermée : '+!S.salles.has(code));
  await S.fermer();
}

function Jeu(url,nom){ const c={nom:nom,vues:{},n:0,rep:{},pannes:[],erreurs:[]};
  c.p=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:url,nom:nom,ips:20,cartes:['nuages','ville','espace'],allege:true,cible:0,complet:true,query:''})],{stdio:['ignore','ignore','ignore','ipc']});
  c.p.on('message',function(m){ if(m.t==='ev'){ if(c.rep[m.n]){ c.rep[m.n](m.v); delete c.rep[m.n]; } return; } c.vues[m.t]=m; if(m.t==='panne')c.pannes.push(m.m); if(m.t==='erreur')c.erreurs.push(m.code); });
  c.ev=function(x){ return new Promise(function(ok,ko){ const n=++c.n; c.rep[n]=ok; c.p.send({c:'ev',x:x,n:n}); setTimeout(function(){ if(c.rep[n]){ delete c.rep[n]; ko(new Error(nom+' ne répond pas')); } },40000).unref(); }); };
  c.bilan=async function(){ return JSON.parse(await c.ev("JSON.stringify((function(){var P=PILOTE.etat();return {n:P.n|0,v:P.v|0,c:P.c|0,p:P.p|0,ec:!!P.ec,sus:!!SAVE.d.piloteEnCours,bank:Math.round(bank()),d:PILOTE.dernier?{rang:PILOTE.dernier.rang,n:PILOTE.dernier.n,d:PILOTE.dernier.d,du:PILOTE.dernier.prime+(PILOTE.dernier.survie|0)+(PILOTE.dernier.defis||[]).reduce(function(a,x){return a+x.r;},0)}:null,on:MULTI.on,fini:!!gameOver,vire:Math.round(commitExploits._vire||0)};})())")); };
  c.cherche=async function(){ c.vues.depart=c.vues.fin=c.vues.libere=null; await c.ev("PILOTE.dernier=null;MULTI.quitter();MULTI.chercher('"+nom+"','E');1"); };
  return c; }

async function reel(){
  const S=await demarrer({port:0,silence:true,maxVoitures:2,cartes:['nuages','ville','espace'],coeurMs:30000,chargeMaxMs:60000,repriseMs:3000,decompteMs:2500,publiqueAttenteMs:6000,publiqueAttenteAlea:0,publiquePleineMs:300,finApresHumainMs:1000}),url='ws://127.0.0.1:'+S.port;
  console.log('DEUX VRAIS JEUX, DU MENU AU MENU (port '+S.port+')'); const A=Jeu(url,'ALICE'); let B=Jeu(url,'BOB');
  await jusque(function(){ return A.vues.charge&&B.vues.charge; },180000); if(!B.vues.charge)throw new Error('les jeux ne se chargent pas');
  for(const c of [A,B])await c.ev("MULTI.HORS=MULTI.HORS||{};SAVE.d.tuto=1;SAVE.d.bank=1000;SAVE.d.pilote={c:0,p:40,max:0,n:0,v:0,pod:0,b:0};SAVE.flush();MULTI.url='"+url+"';1");
  const PARTIE="!!(MULTI.on&&!MULTI._retenue&&MULTI.course&&MULTI.course.t0>0&&MULTI.heure()>MULTI.course.t0)"; /* partie pour de vrai : l'heure du départ est passée, la caisse est lâchée */
  const course=async function(nom){ await A.cherche(); await B.cherche(); let pa=false,pb=false; for(let i=0;i<180&&!(pa&&pb);i++){ await dormir(500); pa=pa||await A.ev(PARTIE); pb=pb||await B.ev(PARTIE); } if(!pa||!pb)throw new Error(nom+' : la course ne part pas '+JSON.stringify([A.erreurs,B.erreurs,A.pannes,B.pannes]).slice(0,300)); await dormir(4000); };
  /* 1. une course entière : BOB tombe, ALICE gagne */
  await course('course 1'); const a0=await A.bilan(),b0=await B.bilan(); controle('course 1 partie : elle est « en cours » dans les deux sauvegardes, rien n\'est encore jugé',a0.ec&&b0.ec&&a0.n===0&&b0.n===0&&a0.on&&b0.on,JSON.stringify([a0,b0,A.vues.mort,B.vues.mort]).slice(0,500));
  B.p.send({c:'mourir'}); await jusque(function(){ return A.vues.fin; },20000); await dormir(1500); let a1=await A.bilan(),b1=await B.bilan();
  controle('ALICE gagne : 1re, une course, une victoire, des points',a1.d&&a1.d.rang===1&&a1.n===1&&a1.v===1&&a1.p>40,JSON.stringify(a1));
  controle('BOB 2e sur 2 : une course, pas de victoire, pas de prime',b1.d&&b1.d.rang===2&&b1.n===1&&b1.v===0&&b1.d.du===0,JSON.stringify(b1));
  controle('la banque monte de la prime annoncée et des pièces de la course, rien d\'autre',a1.bank-1000-a1.d.du-(a1.fini?a1.vire:0)===0&&b1.bank-1000===(b1.fini?b1.vire:0),'ALICE +'+(a1.bank-1000)+' (prime '+a1.d.du+', pièces '+(a1.fini?a1.vire:0)+') · BOB +'+(b1.bank-1000));
  /* 2. REJOUER, puis ALICE quitte la course */
  await course('course 2'); controle('REJOUER : une nouvelle course part, sans reste de la première',(await A.bilan()).n===1&&(await B.bilan()).n===1);
  a1=await A.bilan(); await A.ev('MULTI.quitter();1'); await dormir(2500); const a2=await A.bilan(),b2=await B.bilan();
  controle('ALICE quitte en pleine course : jugée 2e tout de suite, une seule fois, plus rien en suspens',a2.n===2&&a2.d&&a2.d.rang===2&&!a2.ec&&!a2.sus&&a2.bank===a1.bank,JSON.stringify(a2));
  controle('BOB gagne la course qu\'ALICE a quittée',b2.n===2&&b2.v===1&&b2.d&&b2.d.rang===1,JSON.stringify(b2));
  const a3=JSON.parse(await A.ev("SAVE.flush();SAVE.load();var r9=PILOTE.jugerAbsent();JSON.stringify({r:r9,n:PILOTE.etat().n,p:PILOTE.etat().p,bank:Math.round(bank()),sus:!!SAVE.d.piloteEnCours})"));
  controle('l\'appli d\'ALICE fermée puis rouverte : la course quittée n\'est pas jugée une 2e fois',a3.r===null&&a3.n===2&&a3.p===a2.p&&a3.bank===a2.bank&&!a3.sus,JSON.stringify(a3));
  /* 3. l'appli de BOB est tuée en pleine course */
  await course('course 3'); const b3=await B.bilan(),txt=await B.ev('JSON.stringify(SAVE.d)'),disque=await B.ev("(function(){try{return localStorage[SAVE.K]||'';}catch(e){return '';}})()"); B.p.kill('SIGKILL');
  await jusque(function(){ return A.vues.fin; },20000); await dormir(500); const a4=await A.bilan(); controle('BOB tué net : ALICE gagne après le délai de reprise',a4.n===3&&a4.v===2&&a4.d&&a4.d.rang===1,JSON.stringify(a4));
  B=Jeu(url,'BOB'); await jusque(function(){ return B.vues.charge; },120000);
  const b4=JSON.parse(await B.ev("SAVE.d=SAVE.san(JSON.parse("+JSON.stringify(disque||txt)+"));var r8=PILOTE.jugerAbsent(),r7=PILOTE.jugerAbsent();JSON.stringify({r:r8,encore:r7,n:PILOTE.etat().n,p:PILOTE.etat().p,bank:Math.round(bank()),sus:!!SAVE.d.piloteEnCours})"));
  controle('l\'appli de BOB relancée : la course perdue compte une fois (2e sur 2), sans argent en plus',b4.r&&b4.r.r===2&&b4.encore===null&&b4.n===b3.n+1&&b4.bank===b3.bank&&!b4.sus,JSON.stringify(b4)+(disque?' (lu sur le disque)':''));
  controle('aucune panne ni erreur dans les jeux',!A.pannes.length&&!B.pannes.length&&![].concat(A.erreurs,B.erreurs).some(function(c){ return c!=='hors_salle'; }), /* hors_salle : le « quitter » d'avant la 1re recherche, sans salle */JSON.stringify([A.pannes,B.pannes,A.erreurs,B.erreurs]).slice(0,400));
  A.p.kill(); B.p.kill(); await S.fermer();
}
(async function(){ let casse=0; for(const [n,f] of [['leger',leger],['reel',reel]])if(quoi==='tout'||quoi===n)try{ await f(); }catch(e){ casse++; console.log('  RATÉ '+n+' : '+(e&&e.stack||e)); }
  const ok=controles.filter(Boolean).length; console.log((ok===controles.length&&!casse?'TOUT VERT : ':'DES RATÉS : ')+ok+'/'+controles.length); process.exit(ok===controles.length&&!casse?0:1); })();
