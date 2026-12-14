/* ===== LE TEST DES BOTS REJOUÉS (jalon 4, 2026-12-10) =====
   1. LE CHARGEUR SEUL (sans jeu) : les fichiers de serveur-multi/bots/ se lisent, plan() rend une route qui a des traces, etat(t) redonne les relevés,
      interpole entre deux, annonce la mort à la bonne seconde ; plus de bots que de traces : la même trace repart en décalé.
   2. DANS UNE VRAIE SALLE : 1 vrai jeu sans écran (ml/reel) crée la salle, ajoute des bots, lance. Mesuré chez lui :
        · sa piste est-elle CELLE de l'enregistrement (empreinte du fichier = empreinte bâtie par le client) ? C'est ce qui met les bots sur la route ;
        · l'écart entre la caisse du bot qu'il AFFICHE et la trace, au même instant ;
        · les bots sortent-ils à la seconde de leur trace, avec sa cause ; le classement dit-il la même chose.
     node tests/bots-traces.cjs [--bots 3] [--vie 25] [--carte nuages] [--palier 1] [--dossier bots]      (priorité basse ; sort avec 0 si tout est vert) */
'use strict';
const path=require('path'),os=require('os'),{fork}=require('child_process');
const BOTS=require('../bots.cjs'),{demarrer}=require('../serveur.cjs');
const arg=function(n,d){ const i=process.argv.indexOf('--'+n); return i>0?process.argv[i+1]:d; };
const VIVANTS=process.argv.indexOf('--vivants')>0; /* (13/12) --vivants : les bots à relais (départs, cadence, faux lag, morts étalées) ; sans : rejoués tels quels (fidélité stricte) */
const PALIER=Math.max(1,+arg('palier',1)|0),CARTE=arg('carte',null),NB=Math.max(1,+arg('bots',3)|0),VIE=Math.max(8,+arg('vie',25)|0),DOSSIER=path.resolve(__dirname,'..',arg('dossier','bots'));
try{ os.setPriority(process.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
const centile=function(a,p){ if(!a.length)return 0; const b=a.slice().sort(function(x,y){ return x-y; }); return b[Math.min(b.length-1,Math.floor(p*b.length))]; };
const attendre=function(ms){ return new Promise(function(r){ setTimeout(r,ms); }); };

(async function(){
  /* ---------- 1. le chargeur ---------- */
  BOTS.dossier(DOSSIER);
  const R=BOTS.routes();
  console.log('LE CHARGEUR : '+R.length+' route(s) dans '+path.relative(process.cwd(),DOSSIER)+' — '+R.map(function(r){ return r.carte+' '+r.graine+' ('+r.bots.length+' bots, '+r.bots.map(function(b){ return Math.round(b.duree/1000)+' s'; }).join(' ')+')'; }).join(' · '));
  controle('des routes enregistrées existent',R.length>0);
  if(!R.length){ console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'); process.exit(1); }
  const p=BOTS.plan({graine:1,carte:null,nBots:NB,cartes:CARTE?[CARTE]:null,palier:PALIER});
  const r0=R.find(function(r){ return r.graine===p.graine&&r.carte===p.carte&&r.palier===PALIER; });
  controle('avec des bots, plan() rend une route qui a des traces',p.source==='traces'&&!!r0,p.carte+' '+p.graine);
  controle('sans bot, plan() garde la graine tirée',BOTS.plan({graine:777,carte:null,nBots:0}).graine===777);
  const B=r0.bots[0],pil=BOTS.pilote({graine:r0.graine,carte:r0.carte,palier:PALIER,index:0,plan:{choix:r0.bots.map(function(_,i){ return i; })}});
  const R0=BOTS.retard(0),k=Math.floor(B.t.length/2),e1=pil.etat(B.t[k]+R0).e,em=pil.etat((B.t[k]+B.t[k+1])/2+R0).e;
  controle('etat(t) redonne le relevé de la trace',!!e1&&e1.every(function(x,i){ return Math.abs(x-B.e[k][i])<.011; }));
  controle('entre deux relevés : entre les deux',!!em&&(B.e[k][0]!==B.e[k+1][0]||(em[1]>=Math.min(B.e[k][1],B.e[k+1][1])-.01&&em[1]<=Math.max(B.e[k][1],B.e[k+1][1])+.01)));
  controle('la mort à la seconde de la trace, avec sa cause',!pil.etat(B.duree+R0-1).mort&&pil.etat(B.duree+R0).mort===B.mort,(B.duree/1000).toFixed(1)+' s de course, « '+B.mort+' »');
  const TARD=BOTS.retard(r0.bots.length),pil2=BOTS.pilote({graine:r0.graine,carte:r0.carte,palier:PALIER,index:r0.bots.length,plan:null}),a=pil2.etat(B.t[k]+TARD).e,b=BOTS.pilote({graine:r0.graine,carte:r0.carte,palier:PALIER,index:0,plan:null}).etat(B.t[k]+R0).e;
  controle('plus de bots que de traces : la même course, décalée',!!a&&!!b&&Math.abs(a[1]-b[1])<.02,(TARD/1000).toFixed(2)+' s plus tard');
  {const p1=BOTS.pilote({graine:r0.graine,carte:r0.carte,palier:PALIER,index:1,plan:null}),t9=B.t[k];
   controle('aucun bot ne part au feu, ni deux au même instant',pil.fin-B.duree===BOTS.DECALAGE&&p1.fin-r0.bots[1].duree===2*BOTS.DECALAGE,'le 1er '+BOTS.DECALAGE+' ms après le feu, le 2e '+BOTS.DECALAGE+' ms après lui');}
  controle('une route inconnue : le pilote factice, pas une panne',BOTS.pilote({graine:999999,carte:'nuages',index:0}).source==='factice');

  /* ---------- 2. une vraie salle ---------- */
  console.log('LA VRAIE SALLE : 1 vrai jeu sans écran + '+NB+' bots, '+VIE+' s de course');
  /* pour VOIR un bot mourir pendant l'essai (les vrais tiennent 1 à 5 min) : une copie de la route où la 1re course est coupée à 8 s. La salle joue
     cette copie : même graine, même piste, NB courses. */
  const fs=require('fs'),COPIE=path.join(os.tmpdir(),'cashcar-bots-essai-'+process.pid); fs.mkdirSync(COPIE,{recursive:true});
  {const d=JSON.parse(fs.readFileSync(path.join(DOSSIER,r0.fichier),'utf8')); d.bots=d.bots.slice(0,Math.min(NB,d.bots.length));
   const b=d.bots[0],n=b.t.findIndex(function(x){ return x>8000; }); if(n>2){ b.t=b.t.slice(0,n); b.e=b.e.slice(0,n); b.duree=8000; }
   fs.writeFileSync(path.join(COPIE,r0.fichier),JSON.stringify(d));}
  BOTS.dossier(COPIE);
  const S=await demarrer({port:0,bots:COPIE,coeurMs:30000,chargeMaxMs:90000,silence:true,botsVivants:VIVANTS,botsCaches:VIVANTS,histoBots:true});
  /* (13/12 soir, opti-traces-bots : « rouge 3 fois sur 3 ») LA RÈGLE STRICTE SE MESURE SUR L'AFFICHAGE FIDÈLE : depuis le 12/12 le jeu montre les autres AU PRÉSENT
     (trajectoire prolongée jusqu'à 300 ms, écart fondu en 60 ms, M22) et écarte un bot de côté jusqu'à 2,3 m pour ne pas rouler dans un autre (ECART_MAX). Ces deux choix
     voulus mettent la caisse montrée à 1,8-3,5 m de la trace au p95 (MESURÉ : défaut 3,16 m, ?ecartbots=0 2,40 m, avec ?sans=horspiste,allocmulti,filetraf 3,53 m : les
     optimisations du soir n'y sont pour rien) ; ?present=0&ecartbots=0 : p95 0,41 m. Le seuil de 1,5 m (10/12) jugeait le rejeu de la trace, pas la prolongation : le
     témoin la montre donc à l'ancienne. La justesse de l'affichage au présent se mesure dans clients-reels.cjs (M22) ; --vivants garde l'affichage du jeu (seuil 3 m). */
  const c=fork(path.join(__dirname,'client-reel.cjs'),[JSON.stringify({url:'ws://127.0.0.1:'+S.port,nom:'TEMOIN',ips:30,cible:0,palier:PALIER,query:(VIVANTS?'':'&present=0&ecartbots=0')+arg('query','')}) /* (14/12) --query '&sans=x' : comparer un interrupteur */],{stdio:['ignore','ignore','pipe','ipc']});
  try{ os.setPriority(c.pid,os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
  let err=''; c.stderr.on('data',function(d){ err+=d; }); c.on('error',function(){});
  const vus={},attente={};
  const quand=function(t,ms){ if(vus[t])return Promise.resolve(vus[t]); return new Promise(function(ok,non){ attente[t]=ok; setTimeout(function(){ non(new Error('pas de « '+t+' » en '+ms+' ms')); },ms); }); };
  c.on('message',function(m){ vus[m.t]=m; if(attente[m.t]){ const f=attente[m.t]; delete attente[m.t]; f(m); } });
  let ok2=true;
  try{
    await quand('charge',180000);
    c.send({c:'creer'}); await quand('salle',20000);
    for(let i=0;i<NB;i++)c.send({c:'bot'});
    await attendre(600); delete vus.depart; c.send({c:'lancer'});
    const dep=await quand('depart',120000);
    const route=BOTS.routes().find(function(r){ return r.graine===dep.graine; });
    controle('le serveur a choisi une route enregistrée',!!route,dep.graine+(route?' · '+route.carte:''));
    controle('la piste bâtie par le joueur est celle de l\'enregistrement',!!route&&!!route.piste&&route.piste.sha===dep.empreinte.sha.slice(0,route.piste.sha.length),(route&&route.piste?route.piste.sha+' '+route.piste.L+' m':'?')+' / '+dep.empreinte.sha+' '+dep.empreinte.L+' m · '+dep.empreinte.carte);
    const lib=await quand('libere',120000);
    /* le témoin roule VIE secondes, puis on le fait mourir — s'il est mort tout seul avant (son pilote est simplet), la course est déjà finie */
    delete vus.fin; delete vus.mort;
    for(let i=0;i<VIE*10&&!vus.fin&&!vus.mort;i++)await attendre(100);
    const seul=!!(vus.fin||vus.mort); if(!seul)c.send({c:'mourir'});
    const fin=await quand('fin',15000); await attendre(800);
    if(seul)console.log('  (le témoin est mort tout seul après '+(vus.mort?Math.round(vus.mort.apres/100)/10+' s, « '+vus.mort.cause+' »':'?')+')');
    delete vus.bilan; c.send({c:'bilan'}); const bil=await quand('bilan',20000);
    /* l'écart affiché ↔ trace : chaque pose affichée d'un bot, contre sa trace au même instant */
    /* (13/12 soir, tests-multi-rouges) les poses montrées APRÈS la mort du témoin ne comptent pas : il passe en spectateur (finApresHumainMs), la caméra et l'affichage
       des autres changent de régime (sauts de 25-30 m vus 2 s après la mort), ce n'est plus la caisse vue en course */
    const finVue=vus.mort?vus.mort.a:Infinity;
    const salle=Array.from(S.salles.values())[0],ecarts=[]; let points=0; const parBot=[];
    if(route&&salle){ salle.joueurs.forEach(function(j){
      if(!j.bot||!j.pilote||!bil.aff[j.id])return;
      const liste=bil.aff[j.id]; let n=0,max=0;
      const H=j.histo||[]; let k=0;
      if(j.pilote.source==='trace'){ for(const x of liste){ const u=x[0]-lib.t0; if(u<200||x[4]>=finVue)continue; const r=j.pilote.etat(u); if(!r.e)continue; /* la règle stricte : la trace elle-même, comme avant */
        const d=Math.hypot(x[1]-r.e[2],x[2]-r.e[3],x[3]-r.e[4]); ecarts.push(d); n++; if(d>max)max=d; } points+=n; parBot.push(j.pseudo+' '+n+' poses, max '+max.toFixed(1)+' m'); return; }
      for(const x of liste){ const u=x[0]-lib.t0; if(u<200||x[4]>=finVue)continue; while(k<H.length-2&&H[k+1][0]<=u)k++; if(!H.length||u<H[0][0]||u>H[H.length-1][0]+100)continue;
        const A=H[k][1],B=H[Math.min(k+1,H.length-1)][1],f=H[k+1]&&H[k+1][0]>H[k][0]?Math.max(0,Math.min(1,(u-H[k][0])/(H[k+1][0]-H[k][0]))):0; if(A[0]!==B[0])continue;
        const d=Math.hypot(x[1]-(A[2]+(B[2]-A[2])*f),x[2]-(A[3]+(B[3]-A[3])*f),x[3]-(A[4]+(B[4]-A[4])*f)); ecarts.push(d); n++; if(d>max)max=d; }
      points+=n; parBot.push(j.pseudo+' '+n+' poses, max '+max.toFixed(1)+' m');
    }); }
    console.log('  écart caisse affichée ↔ trace : médiane '+centile(ecarts,.5).toFixed(2)+' m · p95 '+centile(ecarts,.95).toFixed(2)+' m · '+parBot.join(' · '));
    const vecu=Math.max(1,((vus.mort?vus.mort.a:Date.now())-lib.t0)/1000);
    controle('les bots sont affichés chez le joueur',points>=Math.min(NB,6)*Math.min(VIE,vecu-1.5)*5,points+' poses affichées en '+vecu.toFixed(0)+' s');
    controle('caisse affichée ↔ trace : p95 sous '+(VIVANTS?'3':'1,5')+' m',ecarts.length>0&&centile(ecarts,.95)<(VIVANTS?3:1.5));
    /* les morts des bots annoncées pendant la fenêtre : à la seconde de leur trace */
    const morts=bil.annonces.filter(function(x){ return x.cause!=='test'&&salle&&salle.joueurs.get(x.id)&&salle.joueurs.get(x.id).bot; });
    const justes=VIVANTS?morts.every(function(x,i){ return !i||x.a-morts[i-1].a>=5000||salle.joueurs.get(x.id).pilote.force; })
      :morts.every(function(x){ const j=salle.joueurs.get(x.id); return Math.abs((x.a-lib.t0)-j.pilote.fin)<400&&x.cause===j.pilote.mort; });
    controle(VIVANTS?'les bots morts pendant l\'essai : jamais deux à moins de 5 s (sauf faute de trace)':'un bot qui meurt pendant l\'essai sort à la seconde de sa trace, avec sa cause',justes,morts.length?morts.map(function(x){ const j=salle.joueurs.get(x.id); return 'annoncé à '+((x.a-lib.t0)/1000).toFixed(2)+' s, trace '+(j.pilote.fin!=null?(j.pilote.fin/1000).toFixed(2):'relais')+' s, « '+x.cause+' »'; }).join(' · '):'aucun bot n\'est mort (rien à comparer)');
    if(!VIVANTS)controle('au moins un bot est mort pendant l\'essai',morts.length>=1);
    /* le classement : le joueur mort, il ne reste que des bots → la course s'arrête ; les bots en vie classés devant, à la distance */
    const ordre=String(fin.classement).split(','),moi=vus.salle&&vus.salle.id;
    const enVie=Array.from(salle.joueurs.values()).filter(function(j){ return j.bot&&j.vivant; }).sort(function(a,b){ return b.prog-a.prog; }).map(function(j){ return j.id; });
    controle('plus d\'humain en vie : la course s\'arrête, les bots restants devant, classés à la distance',ordre.length===NB+1&&enVie.every(function(id,i){ return ordre[i]===id; })&&ordre[enVie.length]===moi,'classement '+ordre.join(' > ')+' · joueur '+moi+' · bots en vie '+enVie.join(','));
    controle('aucune panne dans le client',!vus.panne,vus.panne?String(vus.panne.m||'').slice(0,160):'');
  }catch(e){ ok2=false; console.log('  INTERROMPU : '+e.message+' · vus : '+Object.keys(vus).join(',')+(vus.mort?' (mort '+JSON.stringify(vus.mort)+')':'')+(err?' · '+err.slice(-300):'')); }
  try{ c.send({c:'fin'}); }catch(e){}
  await attendre(500); try{ c.kill(); }catch(e){}
  await S.fermer();
  try{ fs.rmSync(COPIE,{recursive:true,force:true}); }catch(e){}
  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts'+(ok2?'':' (essai interrompu)'));
  process.exit(verts===total&&ok2?0:1);
})();
