/* ===== LE TEST DES VRAIS CLIENTS (jalon 2) : le serveur + plusieurs vrais jeux sans écran dans la même salle =====
   `node tests/clients-reels.cjs [--clients 4] [--fenetre 8] [--ips 30]` : chaque client est un processus qui charge le jeu publié et le
   joue en temps réel. Le scénario :
     1. tous dans une salle, LANCER : chacun bâtit sa piste → MÊME PISTE chez tous (empreinte ; un client est en régime téléphone) ;
     2. la barrière de chargement puis le départ commun → tous libérés à l'heure dite, personne n'a bougé avant ;
     3. LA FENÊTRE DE MESURE (--fenetre secondes de course, sans rien d'autre) : cadence des poses, écart entre la position AFFICHÉE d'un
        adversaire et sa VRAIE position au même instant ;
     4. un portail, chacun avec un palier moteur différent → MÊME PISTE encore, et chacun retrouve son palier ;
     5. un processus tué net → éliminé après le délai de reprise ; puis les morts une à une → délai d'annonce, classement identique partout.
   Priorité basse. Imprime une vingtaine de lignes, sort avec 0 si tout est vert. Sur une machine saturée (l'évolution des bots tourne à côté),
   les contrôles de cadence peuvent rater une passe : relancer avant de conclure. */
'use strict';
const os=require('os'),path=require('path'),{fork}=require('child_process');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const {demarrer}=require('../serveur.cjs');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const N=Math.max(3,+arg('clients',4)),FEN=Math.max(4,+arg('fenetre',8))*1000,IPS=+arg('ips',30),REPRISE=3000,LATENCE=Math.max(0,+arg('latence',0)|0); /* --latence : ms ajoutées dans chaque sens, chez chaque client (un réseau lent simulé) */
const CARTES=['nuages','ville','espace']; /* les cartes légères à bâtir : voir client-reel.cjs */
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
const controles=[];
function controle(nom,ok,detail){ controles.push(!!ok); console.log((ok?'  OK   ':'  RATÉ ')+nom+(detail?' — '+detail:'')); }
function centile(a,p){ if(!a.length)return NaN; const b=a.slice().sort(function(x,y){return x-y;}); return b[Math.min(b.length-1,Math.floor(p*b.length))]; }

function Client(i,url){
  const c={i:i,nom:'c'+i,id:null,vues:{},attentes:[],mort:null,vivantProc:true,erreurs:[],pannes:[]};
  c.p=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:url,nom:c.nom,ips:IPS,cartes:CARTES,allege:i===N-1,cible:[0,1.6,-1.6,.8,-.8,2.2][i%6],latence:LATENCE})],{stdio:['ignore','ignore','pipe','ipc']});
  c.p.stderr.on('data',function(d){ /* le bruit connu du faux navigateur (préambule, écran d'accueil sans DOM) n'est pas une panne */
    const s=String(d).split(/\r?\n/).filter(function(l){ return l.trim()&&!/preambule|^hub :|^\s+at |CASH CAR — build/.test(l); }).join(' ').trim(); if(s&&c.pannes.length<3)c.pannes.push(s.slice(0,300)); });
  c.p.on('exit',function(){ c.vivantProc=false; });
  c.p.on('message',function(m){
    c.vues[m.t]=m;
    if(m.t==='salle'&&m.id)c.id=m.id;
    if(m.t==='mort')c.mort=m;
    if(m.t==='erreur')c.erreurs.push(m.code);
    if(m.t==='panne')c.pannes.push(m.m);
    c.attentes=c.attentes.filter(function(a){ if(a.t===m.t&&(!a.si||a.si(m))){ a.ok(m); return false; } return true; });
  });
  c.dire=function(o){ if(c.vivantProc)try{ c.p.send(o); }catch(e){} };
  c.attendre=function(t,ms,si){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok,si:si});
    setTimeout(function(){ ko(new Error(c.nom+' : pas de « '+t+' » en '+ms+' ms'+(c.pannes.length?' — '+c.pannes[c.pannes.length-1]:'')+' [erreurs '+c.erreurs.slice(0,4).join(',')+' · salle '+JSON.stringify(c.vues.salle||null)+' · processus '+(c.vivantProc?'vivant':'mort')+']')); },ms).unref(); }); };
  c.vuOuAttendre=function(t,ms){ return c.vues[t]?Promise.resolve(c.vues[t]):c.attendre(t,ms); }; /* un message peut être arrivé avant qu'on l'attende */
  return c;
}
function auTemps(v,T){ /* la vraie position d'une caisse à l'instant T, entre deux images notées */
  let a=0,b=v.length-1; if(!v.length||T<v[0][0]||T>v[b][0])return null;
  while(b-a>1){ const m=(a+b)>>1; if(v[m][0]<=T)a=m; else b=m; }
  const p=v[a],q=v[b],u=q[0]>p[0]?(T-p[0])/(q[0]-p[0]):0;
  if(q[0]-p[0]>120||p[4]!==q[4])return null;
  return [p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u,p[3]+(q[3]-p[3])*u];
}

(async function(){
  /* coeurMs long : un jeu sans écran qui bâtit sa piste a le fil gelé et ne répond pas au battement (un navigateur y répond tout seul, hors du fil du jeu) */
  const S=await demarrer({port:0,repriseMs:REPRISE,coeurMs:30000,chargeMaxMs:60000,cartes:CARTES,silence:true});
  const url='ws://127.0.0.1:'+S.port;
  console.log('VRAIS CLIENTS — '+N+' jeux sans écran dans une salle, '+IPS+' images/s, fenêtre de mesure '+(FEN/1000)+' s'+(LATENCE?', réseau lent simulé : '+LATENCE+' ms dans chaque sens':'')+' (port '+S.port+')');
  const C=[]; for(let i=0;i<N;i++)C.push(Client(i,url));
  const charges=await Promise.all(C.map(function(c){ return c.attendre('charge',180000); }));
  console.log('  jeu chargé dans les '+N+' processus en '+Math.max.apply(null,charges.map(function(m){ return m.ms; }))+' ms au plus, dont la 1re construction (échauffement) '+charges.map(function(m){ return m.msChauffe; }).join('/')+' ms');

  /* 1. la salle, le lancement, la même piste */
  C[0].dire({c:'creer'}); const s0=await C[0].attendre('salle',8000); const code=s0.code;
  for(let i=1;i<N;i++){ C[i].dire({c:'rejoindre',code:code}); await C[i].attendre('salle',8000,function(m){ return !!m.id; }); }
  C.forEach(function(c){ c.dire({c:'pret'}); });
  const deps=Promise.all(C.map(function(c){ return c.attendre('depart',120000); }));
  const tLance=Date.now(); C[0].dire({c:'lancer'}); const D=await deps;
  const e0=D.map(function(m){ return m.empreinte; });
  controle('zone 0 : la même piste chez les '+N+' (dont 1 en régime téléphone)',e0.every(function(e){ return e.sha===e0[0].sha&&e.carte===e0[0].carte; }),
    e0[0].carte+', '+e0[0].L+' m, empreinte '+e0.map(function(e){ return e.sha.slice(0,6)+(e.allege?'(tél)':''); }).join(' ')+', bâtie en '+D.map(function(m){ return m.msPartir; }).join('/')+' ms');
  controle('personne en auto-école, tous retenus en pause avant le départ',D.every(function(m){ return !m.tuto&&m.pause; }));

  /* 2. la barrière de chargement, le départ commun */
  await Promise.all(C.map(function(c){ return c.vuOuAttendre('libere',90000); }));
  const t0=C[0].vues.libere.t0, lib=C.map(function(c){ return c.vues.libere.a-t0; });
  /* personne AVANT l'heure (c'est ça, l'équité) ; après, chacun part à sa 1re image : la médiane sous 150 ms, et moins de 2 s même si une image
     lourde tombe pile sur le départ (sans écran, les travaux « par tranches » du jeu passent d'un bloc : gel de 1,4 s MESURÉ sur ville/orage) */
  controle('départ commun : même heure chez tous, personne avant, libérés à leur 1re image après',C.every(function(c){ return c.vues.libere.t0===t0; })&&lib.every(function(x){ return x>=0&&x<2000; })&&centile(lib,.5)<150,
    'écart au signal '+lib.map(function(x){ return Math.round(x)+' ms'; }).join(', ')+' · départ '+((t0-tLance)/1000).toFixed(1)+' s après LANCER');

  /* 3. la fenêtre de mesure : on laisse rouler */
  await dormir(Math.max(0,t0+FEN-Date.now()));

  /* 4. un portail, chacun avec un palier moteur différent */
  const sauteurs=C.filter(function(c){ return !c.mort; });
  const sauts=Promise.all(sauteurs.map(function(c){ return c.attendre('saut',60000); }));
  C.forEach(function(c){ c.dire({c:'saut',palier:2+3*c.i}); });
  const Sa=(await sauts),ouSa=sauteurs.filter(function(c,k){ return !Sa[k].mort; }),Sv=Sa.filter(function(m){ return !m.mort; }),e1=Sv.map(function(m){ return m.empreinte; });
  controle('zone 1 : la même piste chez '+Sv.length+' joueurs aux paliers moteur différents',Sv.length>=2&&e1.every(function(e){ return e.sha===e1[0].sha&&e.carte===e1[0].carte; })&&e1[0].sha!==e0[0].sha,
    e1.length?e1[0].carte+', '+e1[0].L+' m, paliers joués '+Sv.map(function(m){ return m.palierApres; }).join('/')+', bâtie en '+Sv.map(function(m){ return m.ms; }).join('/')+' ms':'personne en vie');
  controle('le palier de chaque joueur lui est rendu après la construction',Sv.length>0&&Sv.every(function(m,k){ return m.palierApres===2+3*ouSa[k].i; }));

  /* 5. une coupure brutale, puis les morts une à une */
  await dormir(2000);
  const tue=C[2],tCoupe=Date.now(); let coupeOk=null;
  const enCourse=function(){ const R9=S.salles.get(code); return !!R9&&R9.phase==='course'; };
  if(!tue.mort&&enCourse()){ const att=new Promise(function(ok){ const h=setInterval(function(){ const R9=S.salles.get(code),j=R9&&Array.from(R9.joueurs.values()).find(function(x){ return x.id===tue.id; }); if(j&&!j.vivant){ clearInterval(h); ok(Date.now()-tCoupe); } },20); setTimeout(function(){ clearInterval(h); ok(null); },REPRISE+3000); });
    tue.p.kill('SIGKILL'); coupeOk=await att;
    controle('processus tué net : éliminé après le délai de reprise',coupeOk!==null,'en '+coupeOk+' ms (délai '+REPRISE+')'); }
  else controle('processus tué net : éliminé après le délai de reprise',false,'non mesuré : c2 était déjà mort ou la course déjà finie');
  for(const c of C.filter(function(x){ return x.vivantProc&&x.i!==0; })){ if(!c.mort&&enCourse()){ c.dire({c:'mourir'}); await dormir(1500); } }
  if(enCourse())C[0].dire({c:'mourir'});
  const F=await Promise.all(C.filter(function(c){ return c.vivantProc; }).map(function(c){ return c.vuOuAttendre('fin',20000); }));
  controle('classement identique chez les '+F.length+' clients encore connectés',F.every(function(m){ return m.classement===F[0].classement; })&&F[0].classement.split(',').length===N,F[0].classement);
  controle('le jeu redevient solo à la fin (MULTI.on faux)',F.every(function(m){ return m.on===false; }));
  console.log('  morts en course : '+(C.filter(function(c){ return c.mort; }).map(function(c){ return c.nom+' '+c.mort.cause+' à '+(c.mort.apres/1000).toFixed(1)+' s'; }).join(' · ')||'aucune'));

  /* les mesures, sur la fenêtre [1 s après le départ ; l'ordre du portail] */
  const vivants=C.filter(function(c){ return c.vivantProc; });
  const Bq=Promise.all(vivants.map(function(c){ return c.attendre('bilan',20000); }));
  vivants.forEach(function(c){ c.dire({c:'bilan'}); }); const B=await Bq;
  const parId={}; vivants.forEach(function(c,k){ parId[c.id]={c:c,b:B[k]}; });
  const ecarts=[],presents=[],delais=[],delaisBruts=[],vit=[],cad=[]; let affiches=0;
  B.forEach(function(b,k){
    const f0=t0+1000,f1=b.fen?b.fen.a:t0+FEN,fenV=b.vrai.filter(function(v){ return v[0]>=f0&&v[0]<=f1; });
    if(b.fen&&b.libere&&!(vivants[k].mort&&vivants[k].mort.a<b.fen.a))cad.push(b.fen.envoyes/((b.fen.a-b.libere.a)/1000));
    for(let i=IPS;i<fenV.length;i+=IPS){ const p=fenV[i-IPS],q=fenV[i],dt=(q[0]-p[0])/1000; if(dt>0)vit.push(Math.hypot(q[1]-p[1],q[2]-p[2],q[3]-p[3])/dt); }
    for(const id in b.aff){ const cible=parId[id]; if(!cible)continue; for(const a of b.aff[id]){ if(a[0]<f0||a[0]>f1)continue; affiches++; const v=auTemps(cible.b.vrai,a[0]); if(v)ecarts.push(Math.hypot(a[1]-v[0],a[2]-v[1],a[3]-v[2]));
      /* M22 : la caisse montrée contre la vraie place de l'autre À L'INSTANT OÙ ON LA MONTRE (ce que voit le joueur au moment d'un contact) */
      const w=a[4]!=null?auTemps(cible.b.vrai,a[4]):null; if(w)presents.push(Math.hypot(a[1]-w[0],a[2]-w[1],a[3]-w[2])); } }
    for(const an of b.annonces){ const cible=parId[an.id]; if(cible&&cible.c.mort&&an.cause!=='deconnexion'){ const brut=an.a-cible.c.mort.a; delaisBruts.push(brut); delais.push(brut-Math.max(0,(an.gel|0)-20)); } }
  });
  const vMed=centile(vit,.5);
  /* --sortie fichier.json : les bilans bruts (vraies positions, positions montrées, états reçus), pour étudier l'affichage hors ligne */
  if(arg('sortie',null)){ const ids=vivants.map(function(c){ return c.id; }); require('fs').writeFileSync(arg('sortie'),JSON.stringify({t0:t0,fen:FEN,ids:ids,B:B})); console.log('  bilans écrits dans '+arg('sortie')); }
  console.log('MESURES (fenêtre de '+((FEN-1000)/1000)+' s après le départ) :');
  console.log('  le départ vu par c0 (ms depuis « depart ») : '+B[0].jal);
  console.log('  c0 à la fin de la fenêtre : '+JSON.stringify(B[0].fen).slice(0,420));
  console.log('  retenue avant le départ : au plus '+Math.max.apply(null,B.map(function(b){ return b.sAvantDepart; })).toFixed(2)+' m parcourus · horloges calées à '+B.map(function(b){ return b.decalage+' ms'; }).join(', ')+' du serveur · plus long gel du fil en course : '+B.map(function(b){ return b.trouMax; }).join(' / ')+' ms');
  console.log('  poses envoyées : '+cad.map(function(x){ return x.toFixed(1); }).join(' / ')+' par seconde (visé 15) · vitesse médiane '+vMed.toFixed(0)+' m/s ('+(vMed*3.6).toFixed(0)+' km/h)');
  console.log('  adversaires affichés : '+affiches+' images, dont '+ecarts.length+' comparées à la vraie position au même instant');
  console.log('  écart affiché ↔ vrai à l\'instant qu\'elle représente : moyenne '+(ecarts.reduce(function(a,b){ return a+b; },0)/Math.max(1,ecarts.length)).toFixed(2)+' m · p95 '+centile(ecarts,.95).toFixed(2)+' m · max '+Math.max.apply(null,ecarts.length?ecarts:[NaN]).toFixed(2)+' m (120 ms de retard voulu = '+(vMed*.12).toFixed(1)+' m derrière le direct)');
  const moy=function(a){ return a.reduce(function(x,y){ return x+y; },0)/Math.max(1,a.length); };
  console.log('  M22, écart montré ↔ vrai AU PRÉSENT (à l\'instant où on la voit) : médiane '+centile(presents,.5).toFixed(2)+' m · moyenne '+moy(presents).toFixed(2)+' m · p95 '+centile(presents,.95).toFixed(2)+' m · max '+Math.max.apply(null,presents.length?presents:[NaN]).toFixed(2)+' m ('+presents.length+' points)');
  console.log('  mort annoncée aux autres : médiane '+Math.round(centile(delais,.5))+' ms · max '+Math.round(Math.max.apply(null,delais.length?delais:[NaN]))+' ms sur '+delais.length+' annonces'+' (brut, gel du client qui reçoit compris : médiane '+Math.round(centile(delaisBruts,.5))+' ms · max '+Math.round(Math.max.apply(null,delaisBruts.length?delaisBruts:[NaN]))+' ms)');
  controle('les caisses roulent pendant la mesure (plus de 20 m/s)',vMed>20);
  controle('poses à 13–16 par seconde',cad.length>0&&cad.every(function(x){ return x>13&&x<16.5; }));
  /* (2026-12-12, M22) les autres sont montrés AU PRÉSENT : on juge la caisse montrée contre la vraie place de l'autre à l'instant où on la voit (avant : 7 m
     de médiane à 210 km/h, par construction). Sans écran, sur un PC chargé, le jeu avance par à-coups (jusqu'à 3 pas d'un coup) : ce bruit compte dans la mesure.
     Le seuil grandit avec le réseau lent simulé (--latence). */
  const sMed=1.5+LATENCE/50,sP95=3+LATENCE/25;
  controle('M22 : la caisse montrée près de sa vraie place du moment (médiane sous '+sMed.toFixed(1)+' m, p95 sous '+sP95.toFixed(1)+' m)',presents.length>200&&centile(presents,.5)<sMed&&centile(presents,.95)<sP95,presents.length+' points');
  /* (13/12 soir, tests-multi-rouges) hors gel du processus qui la reçoit : chaque client fait tourner tout le jeu dans Node, une machine chargée le gèle 1 à 4 s
     (le portail bâtit sa piste) et l'annonce attendait derrière — 4,3 s vus, alors que le serveur la diffuse dans la même tâche que la mort (eliminer → diffuser) */
  controle('mort annoncée en moins de 300 ms (hors gel du client qui la reçoit)',delais.length>0&&Math.max.apply(null,delais)<300);
  const pannes=C.reduce(function(a,c){ return a.concat(c.pannes.map(function(p){ return c.nom+' : '+p; })); },[]);
  if(pannes.length)console.log('  PANNES : '+pannes.slice(0,3).join(' | '));
  controle('aucune panne dans les clients',pannes.length===0);
  const verts=controles.filter(Boolean).length;
  console.log('RÉSULTAT : '+verts+'/'+controles.length+' contrôles verts');
  C.forEach(function(c){ c.dire({c:'fin'}); }); await dormir(300); C.forEach(function(c){ try{ c.p.kill(); }catch(e){} });
  await S.fermer(); process.exit(verts===controles.length?0:1);
})().catch(function(e){ console.error('TEST INTERROMPU :',e.message); process.exit(2); });
