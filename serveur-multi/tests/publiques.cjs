/* ===== LE TEST DES PARTIES PUBLIQUES (2026-12-12, session PUBLIQUES) : de faux clients, un vrai serveur =====
   `node tests/publiques.cjs` (≈ 10 s, ports libres choisis par le système). Contrôles :
     · deux joueurs de la même classe se retrouvent dans la même salle publique (publique:true, sans hôte, departDans) ; une classe à deux crans : une autre salle (le mélange des classes voisines : tests/matchmaking.cjs) ;
     · `bot`, `lancer`, `retour` et `rejoindre` par le code y sont refusés ;
     · `annuler` : réponse `annule`, la place est rendue, on peut rechercher ; la salle que son seul humain quitte (ou dont il est coupé) disparaît ;
     · le départ automatique après le délai, les bots qui complètent jusqu'à 8 (arrivés un par un), `publique:true` dans `depart` ;
     · la classe des bots = la classe de la salle, publique comme privée ; une salle privée dit `publique:false` ;
     · 8 humains : départ tout de suite, sans bot ; le 9e ouvre une autre salle ; un humain prend la place d'un bot dans une salle pleine ;
     · les courses enregistrées : la plus longue au bot de plus haut niveau, jamais deux fois la même ;
     · une coupure pendant la course publique : la reprise par code + jeton marche comme en salle privée. */
'use strict';
const os=require('os'),path=require('path'),fs=require('fs');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WebSocket=require('ws');
const {demarrer,REGLAGES}=require('../serveur.cjs');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
function Client(url,nom){
  const c={nom:nom,salles:[],erreurs:[],fin:null,depart:null,attentes:[]};
  c.ouvrir=function(){ return new Promise(function(ok,ko){ const ws=new WebSocket(url); c.ws=ws; ws.on('open',function(){ ok(c); }); ws.on('error',ko);
    ws.on('message',function(d){ const m=JSON.parse(d.toString());
      if(m.t==='bienvenue'){ c.id=m.id; c.jeton=m.jeton; c.salle=m.salle; c.bienvenue=m; } else if(m.t==='salle'){ c.salle=m; c.salles.push(m); }
      else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); } else if(m.t==='feu')c.t0=m.t0; else if(m.t==='erreur')c.erreurs.push(m.code); else if(m.t==='fin')c.fin=m;
      c.attentes=c.attentes.filter(function(a){ if(a.t===m.t&&(!a.si||a.si(m))){ a.ok(m); return false; } return true; }); }); }); };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms,si){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok,si:si}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' »')); },ms).unref(); }); };
  c.chercher=function(classe){ c.dire({t:'chercher',pseudo:nom,voiture:3,classe:classe,v:1}); return c.attendre('bienvenue',3000); };
  return c;
}
const bots=function(m){ return m.joueurs.filter(function(j){ return j.bot||j.alea!=null; }); }; /* (13/12) le serveur ne dit plus « bot » : un bot se reconnaît à son alea */
(async function(){
  const vide=path.join(os.tmpdir(),'cashcar-bots-vide-'+process.pid); fs.mkdirSync(vide,{recursive:true});
  const ATTENTE=2500;
  const S=await demarrer({port:0,bots:vide,decompteMs:300,repriseMs:600,finApresHumainMs:300,publiqueAttenteMs:ATTENTE,publiqueAttenteAlea:0,silence:true});
  const url='ws://127.0.0.1:'+S.port;
  console.log('PARTIES PUBLIQUES — départ automatique après '+ATTENTE+' ms (port '+S.port+')');
  const a=await Client(url,'a').ouvrir(),b=await Client(url,'b').ouvrir(),c=await Client(url,'c').ouvrir(),d=await Client(url,'d').ouvrir();
  const tA=Date.now(); await a.chercher('C'); await b.chercher('C'); await c.chercher('A'); /* (13/12, MATCHMAKING) deux classes d'écart : B serait mélangée à C (publiqueEcart 1, voir tests/matchmaking.cjs) */
  controle('deux joueurs de classe C : la même salle',a.salle.code===b.salle.code&&b.salle.joueurs.filter(function(j){ return j.alea==null; }).length===2,a.salle.code+' / '+b.salle.code);
  controle('la salle se dit publique, de classe C, sans hôte, avec le temps avant le départ',b.salle.publique===true&&b.salle.classe==='C'&&b.salle.hote===null&&b.salle.departDans>0&&b.salle.departDans<=ATTENTE,'departDans '+b.salle.departDans+' ms');
  controle('une classe à deux crans (A) : une autre salle',c.salle.code!==a.salle.code&&c.salle.classe==='A'&&c.salle.publique===true);
  /* ce qui est interdit dans une salle publique */
  a.dire({t:'bot',n:1}); a.dire({t:'lancer'}); a.dire({t:'retour'}); d.dire({t:'rejoindre',code:a.salle.code,pseudo:'d',voiture:0,v:1}); await dormir(150);
  controle('bot, lancer et retour refusés aux joueurs',a.erreurs.join(',')==='refuse,refuse,refuse'&&S.salles.get(a.salle.code).phase==='attente',a.erreurs.join(','));
  controle('on n\'entre pas dans une salle publique par son code',d.erreurs.join(',')==='salle_inconnue',d.erreurs.join(','));
  /* annuler */
  await d.chercher('A'); const codeB=d.salle.code;
  const vu=c.attendre('salle',2000,function(m){ return m.joueurs.every(function(j){ return j.id!==d.id; }); });
  const an=d.attendre('annule',2000); d.dire({t:'annuler'}); await an; await vu;
  controle('annuler : réponse « annule », la place est rendue',codeB===c.salle.code&&c.salle.joueurs.filter(function(j){ return j.alea==null; }).length===1);
  await d.chercher('E'); const codeS=d.salle.code;
  controle('après une annulation, on peut rechercher (une salle E neuve)',codeS!==codeB&&d.salle.classe==='E'&&S.salles.has(codeS));
  const an2=d.attendre('annule',2000); d.dire({t:'annuler'}); await an2;
  controle('la salle que son seul humain quitte disparaît',!S.salles.has(codeS));
  d.chercher('X').catch(function(){}); await d.attendre('bienvenue',2000).catch(function(){}); const codeE=d.salle.code;
  controle('une classe inconnue retombe sur E',d.salle.classe==='E'&&d.salle.publique===true);
  d.ws.terminate();   /* une coupure sans prévenir : la place est gardée repriseMs, puis la salle sans humain disparaît */
  /* le départ automatique */
  await Promise.all([a.attendre('depart',ATTENTE+3000),c.attendre('depart',ATTENTE+3000)].concat(a.depart?[]:[])).catch(function(e){ console.log('  '+e.message); });
  const ecart=Date.now()-tA-ATTENTE;
  controle('départ automatique après le délai',!!a.depart&&!!b.depart&&Math.abs(ecart)<400,'à '+ecart+' ms près');
  controle('« depart » dit publique:true, la classe et son couperet',!!a.depart&&a.depart.publique===true&&a.depart.classe==='C'&&a.depart.couperet.premier===REGLAGES.classes.C.premier&&c.depart.publique===true&&c.depart.classe==='A');
  await dormir(100);
  const bA=bots(a.salle),bC=bots(c.salle);
  controle('les bots complètent jusqu\'à 8',a.depart.ordre.length===8&&bA.length===6&&bC.length===7,bA.length+' bots avec 2 humains, '+bC.length+' avec 1');
  const voisine=function(c,s){ return Math.abs('EDCBAS'.indexOf(c)-'EDCBAS'.indexOf(s))<=1; }; /* (13/12, piste 9) le blason d'un bot : sa classe ou une voisine */
  controle('la classe des bots = la classe de la salle, ou une voisine (±1, la plupart dans la classe)',bA.every(function(j){ return voisine(j.classe,'C'); })&&bC.every(function(j){ return voisine(j.classe,'A'); })&&bA.concat(bC).filter(function(j){ return j.classe===(bA.indexOf(j)>=0?'C':'A'); }).length>=7,bA.map(function(j){ return j.classe+' '+j.pseudo; }).join(' · '));
  controle('des bots différents (pseudo, alea)',new Set(bA.map(function(j){ return j.pseudo; })).size===6&&new Set(bA.map(function(j){ return j.alea; })).size===6);
  const paliers=new Set(a.salles.filter(function(m){ return m.phase==='attente'; }).map(function(m){ return bots(m).length; }));
  controle('pendant l\'attente, les bots arrivent un par un',paliers.size>=3,'salles vues avec '+Array.from(paliers).join(', ')+' bots');
  controle('la salle coupée de son seul humain a disparu',!S.salles.has(codeE));
  /* une coupure pendant la course publique : la reprise */
  await a.attendre('feu',3000).catch(function(){}); await dormir(400);
  b.ws.terminate(); await dormir(150);
  const b2=await Client(url,'b2').ouvrir(); b2.dire({t:'reprendre',code:a.salle.code,jeton:b.jeton}); await b2.attendre('bienvenue',2000).catch(function(){});
  controle('coupure en course publique : la reprise rend la place et redit publique',!!b2.bienvenue&&b2.bienvenue.reprise===true&&b2.id===b.id&&b2.bienvenue.course&&b2.bienvenue.course.publique===true&&b2.salle.publique===true);
  /* la fin : personne ne relance, chacun quitte ; la salle disparaît avec son dernier humain */
  const fin=a.attendre('fin',3000); a.dire({t:'mort',cause:'chute'}); b2.dire({t:'mort',cause:'chute'}); await fin.catch(function(){});
  const codeA=a.salle.code; a.dire({t:'chercher',pseudo:'a',voiture:0,classe:'C',v:1}); await dormir(100);
  controle('encore dans sa salle finie : « chercher » est refusé (quitter d\'abord)',a.erreurs[a.erreurs.length-1]==='deja_en_salle');
  a.dire({t:'quitter'}); b2.dire({t:'quitter'}); await dormir(150);
  controle('après la fin, la salle publique disparaît avec son dernier humain',!!a.fin&&!S.salles.has(codeA));
  await a.chercher('C');
  controle('rejouer : une nouvelle recherche, une salle neuve',a.salle.code!==codeA&&a.salle.phase==='attente'&&a.salle.publique===true);
  /* une salle privée : privée, et ses bots ont sa classe */
  const p=await Client(url,'p').ouvrir(); p.dire({t:'creer',pseudo:'p',voiture:0,v:1,classe:'A'}); await p.attendre('bienvenue',2000);
  p.dire({t:'bot',n:1}); p.dire({t:'bot',n:1}); p.dire({t:'bot',n:1}); await dormir(150);
  const dp=p.attendre('depart',2000); p.dire({t:'lancer'}); await dp;
  controle('salle privée : publique:false dans salle et depart, un hôte',p.salle.publique===false&&p.depart.publique===false&&p.salle.hote===p.id);
  controle('salle privée : ses bots ont sa classe (A)',bots(p.salle).length===3&&bots(p.salle).every(function(j){ return j.classe==='A'; }));
  for(const x of [a,b2,c,p])x.ws.close(); await S.fermer();

  /* 8 humains : départ tout de suite, sans bot ; le 9e ailleurs */
  const S2=await demarrer({port:0,bots:vide,decompteMs:300,publiqueAttenteMs:60000,publiqueAttenteAlea:0,silence:true}),url2='ws://127.0.0.1:'+S2.port,H=[];
  for(let i=0;i<9;i++)H.push(await Client(url2,'h'+i).ouvrir());
  const t8=Date.now(),dep=H[0].attendre('depart',3000); H[0].dire({t:'chercher',pseudo:'h0',voiture:0,classe:'D',v:1});
  for(let i=1;i<8;i++)await H[i].chercher('D');
  await dep.catch(function(){});
  controle('8 humains : la course part tout de suite, sans bot',!!H[0].depart&&H[0].depart.ordre.length===8&&H[0].depart.ordre.every(function(id){ return id.charAt(0)==='j'; })&&Date.now()-t8<2000,(Date.now()-t8)+' ms');
  await H[8].chercher('D');
  controle('le 9e ouvre une autre salle',H[8].salle.code!==H[0].salle.code&&H[8].salle.joueurs.length===1);
  for(const x of H)x.ws.close(); await S2.fermer();

  /* un humain prend la place d'un bot (2 voitures par salle : le 1er bot remplit la salle) */
  const S3=await demarrer({port:0,bots:vide,decompteMs:300,publiqueAttenteMs:4000,publiqueAttenteAlea:0,maxVoitures:2,silence:true}),url3='ws://127.0.0.1:'+S3.port;
  const u=await Client(url3,'u').ouvrir(),w=await Client(url3,'w').ouvrir();
  await u.chercher('E'); await u.attendre('salle',2000,function(m){ return bots(m).length===1; }).catch(function(){});
  const du=u.attendre('depart',2000); await w.chercher('E'); await du.catch(function(){});
  controle('salle pleine avec un bot : l\'humain qui arrive prend sa place, et à 2 humains sur 2 elle part',w.salle.code===u.salle.code&&!!u.depart&&u.depart.ordre.slice().sort().join(',')===[u.id,w.id].sort().join(','),u.depart&&u.depart.ordre.join(','));
  u.ws.close(); w.ws.close(); await S3.fermer();

  /* les courses enregistrées : la plus longue au bot de plus haut niveau */
  const dossier=path.join(os.tmpdir(),'cashcar-bots-publiques-'+process.pid); fs.mkdirSync(dossier,{recursive:true});
  const trace=function(i){ const dist=100*(i+1); return {nom:'t'+dist,source:'test',mort:'chute',duree:60000,dist:dist,t:[0,60000],e:[[0,0,0,0,0,0,0,0,1,0,0],[0,dist,0,0,-dist,0,0,0,1,30,0]]}; };
  fs.writeFileSync(path.join(dossier,'essai-p1.json'),JSON.stringify({format:'route-bots-1',proto:1,jeu:'test',graine:424242,carte:'nuages',palier:1,bots:[3,0,6,1,5,2,4,8,7].map(trace)}));
  const S4=await demarrer({port:0,bots:dossier,decompteMs:300,publiqueAttenteMs:700,publiqueAttenteAlea:0,silence:true}),url4='ws://127.0.0.1:'+S4.port;
  const z=await Client(url4,'z').ouvrir(); await z.chercher('A'); await z.attendre('depart',3000).catch(function(){});
  const R4=S4.salles.get(z.salle.code),L=R4?Array.from(R4.joueurs.values()).filter(function(j){ return j.bot; }).sort(function(x,y){ return x.niveau-y.niveau; }).map(function(j){ return +String(j.pilote.nom).slice(1); }):[];
  controle('la route enregistrée est prise (sa graine, sa carte)',!!z.depart&&z.depart.graine===424242&&z.depart.carte==='nuages'&&z.depart.palier===1);
  controle('les meilleures courses aux bots de plus haut niveau, jamais deux fois la même',L.length===7&&L.every(function(x,i){ return i===0||x>L[i-1]; }),'par niveau croissant : '+L.join(' < ')+' m');
  z.ws.close(); await S4.fermer(); BOTSvide();
  function BOTSvide(){ try{ fs.rmSync(dossier,{recursive:true,force:true}); fs.rmSync(vide,{recursive:true,force:true}); }catch(e){} }
  console.log((verts===total?'TOUT VERT':'RATÉ')+' : '+verts+'/'+total); process.exit(verts===total?0:1);
})().catch(function(e){ console.error(e); process.exit(1); });
