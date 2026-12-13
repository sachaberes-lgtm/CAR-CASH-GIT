/* ===== LE TEST DES FRUITS-POUVOIRS (2026-12-12, session POUVOIRS) : de faux clients, un vrai serveur =====
   `node tests/pouvoirs.cjs` : 3 clients + 1 bot dans une salle. Contrôles :
     · le 1er qui touche un fruit le prend, toute la salle le sait (une fois chacun) ; le même fruit réclamé par un autre : refusé ;
     · GRENADE : les voitures à portée (même piste) sont cibles, avec leur distance ; ni le loin, ni soi ;
     · MÛRE et DURIAN : toutes les autres voitures vivantes, bots compris (on voit l'effet sur eux), pas soi ;
     · LES BOTS (choix de la session des règles, note 21) : la grenade ou une flaque les font TOMBER, éliminés « chute » un instant plus tard ;
     · PASTÈQUE : la place de la flaque est relayée, bornée ; une place absurde est refusée ;
     · ANANAS : un seul « pare » par ananas, et seulement après en avoir pris un ;
     · fruit inconnu, id trop long, deux fruits trop vite : refusés ; un éliminé ne prend plus rien ;
     · une course neuve oublie les fruits pris. Sort avec 0 si tout est vert. */
'use strict';
const os=require('os'),path=require('path');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WebSocket=require('ws');
const {demarrer,rangee}=require('../serveur.cjs');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };

function Client(url,nom){
  const c={nom:nom,id:null,salle:null,depart:null,pouvoirs:[],pares:[],elims:[],chutes:[],bots:{},erreurs:[],attentes:[]};
  c.ouvrir=function(){ return new Promise(function(ok,ko){ const ws=new WebSocket(url); c.ws=ws; ws.on('open',function(){ ok(c); }); ws.on('error',ko);
    ws.on('message',function(d){ const m=JSON.parse(d.toString());
      if(m.t==='bienvenue'){ c.id=m.id; c.salle=m.salle; } else if(m.t==='salle')c.salle=m;
      else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); }
      else if(m.t==='pouvoir')c.pouvoirs.push(m);
      else if(m.t==='pare')c.pares.push(m);
      else if(m.t==='elimine')c.elims.push(Object.assign({a:Date.now()},m));
      else if(m.t==='chute')c.chutes.push(Object.assign({a:Date.now()},m));
      else if(m.t==='etats'){ for(const x of m.l)c.bots[x[0]]=x.slice(2); }
      else if(m.t==='erreur')c.erreurs.push(m.code);
      c.attentes=c.attentes.filter(function(a){ if(a.t===m.t){ a.ok(m); return false; } return true; }); }); }); };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' » en '+ms+' ms')); },ms).unref(); }); };
  c.pose=function(e){ c.dire({t:'etat',ts:Date.now(),e:e}); };
  return c;
}
const en=function(dist,x,piste){ return [piste||0,dist,x||0,0,-dist,0,0,0,1,30,0]; };
/* attendre qu'une chose arrive (le PC peut être chargé : jamais un délai fixe pour ce qui DOIT arriver) */
const vu=async function(f,ms){ const t0=Date.now(); while(!f()&&Date.now()-t0<(ms||3000))await dormir(15); };
const ids=function(L){ return (L||[]).map(function(x){ return Array.isArray(x)?x[0]:x; }).sort().join(','); };

async function salle(S,n,nBots){
  const url='ws://127.0.0.1:'+S.port,C=[];
  for(let i=0;i<n;i++)C.push(await Client(url,'c'+i).ouvrir());
  C[0].dire({t:'creer',pseudo:'c0',voiture:0,v:1}); await C[0].attendre('bienvenue',3000);
  for(let i=1;i<n;i++){ C[i].dire({t:'rejoindre',code:C[0].salle.code,pseudo:'c'+i,voiture:0,v:1}); await C[i].attendre('bienvenue',3000); }
  for(let i=0;i<nBots;i++)C[0].dire({t:'bot',n:1});
  for(const c of C)c.dire({t:'pret',v:true});
  await dormir(200);
  const feux=C.map(function(c){ return c.attendre('feu',8000); });
  C[0].dire({t:'lancer'});
  const F=await Promise.all(feux);
  /* les bots de test ne meurent pas d'eux-mêmes ici (le factice tombe entre 20 et 90 s) : seuls les fruits les font tomber */
  let nb=0; S.salles.get(C[0].salle.code).joueurs.forEach(function(j){ if(j.bot){ const k=nb++,ph=k*1.7; j.pilote={source:'test',etat:function(t){ const s=28*Math.max(0,t)/1000+3000+80*k; /* loin des joueurs du test, et à 80 m l'un de l'autre : une grenade n'en touche qu'un */ return {e:[0,Math.round(s*100)/100,Math.round(150*Math.sin(t/900+ph))/100,0,-Math.round(s*100)/100,0,0,0,1,28,0]}; }}; } });
  await dormir(Math.max(0,F[0].t0-Date.now())+150);
  return C;
}

(async function(){
  const vide=path.join(os.tmpdir(),'cashcar-bots-vide-'+process.pid); require('fs').mkdirSync(vide,{recursive:true});
  const S=await demarrer({port:0,pouvoirs:true,fruitsBanc:true,rangReposMs:300,bots:vide,decompteMs:300,silence:true,fruitReposMs:250});
  console.log('SALLE : 3 clients + 1 bot');
  const [a,b,c]=await salle(S,3,2);
  a.pose(en(100,0)); b.pose(en(108,2)); c.pose(en(400,0)); await dormir(150);
  await vu(function(){ return Object.keys(a.bots).length>=5; });
  const idBots=Object.keys(a.bots).filter(function(id){ return id!==a.id&&id!==b.id&&id!==c.id; }).sort(),idBot=idBots[0];
  const sansBots=function(L){ return (L||[]).filter(function(x){ return idBots.indexOf(Array.isArray(x)?x[0]:x)<0; }); };

  /* GRENADE : b à ~8 m de a, c à 300 m */
  a.dire({t:'fruit',id:'z0.3800.0',k:'grenade'}); await vu(function(){ return a.pouvoirs.length&&b.pouvoirs.length&&c.pouvoirs.length; }); await dormir(100);
  const g=a.pouvoirs[0];
  controle('le fruit pris est dit à toute la salle, une fois chacun',a.pouvoirs.length===1&&b.pouvoirs.length===1&&c.pouvoirs.length===1&&g&&g.k==='grenade'&&g.de===a.id&&g.id==='z0.3800.0');
  controle('GRENADE : seul le joueur à portée est cible, avec sa distance',!!g&&ids(g.cibles)===b.id&&g.cibles[0][1]>7&&g.cibles[0][1]<9,g&&JSON.stringify(g.cibles));
  b.dire({t:'fruit',id:'z0.3800.0',k:'grenade'}); await dormir(150);
  controle('le même fruit réclamé par un autre : refusé (le 1er l\'a)',a.pouvoirs.length===1&&b.pouvoirs.length===1);

  /* MÛRE et DURIAN */
  b.dire({t:'fruit',id:'z0.3800.1',k:'mure'}); await vu(function(){ return b.pouvoirs.length>=2; });
  const m=b.pouvoirs[1];
  controle('MÛRE : toutes les autres voitures, bots compris, pas soi',idBots.length===2&&!!m&&m.k==='mure'&&ids(m.cibles)===[a.id,c.id].concat(idBots).sort().join(','),m&&JSON.stringify(m.cibles));
  c.dire({t:'fruit',id:'z0.5000.2',k:'durian'}); await vu(function(){ return c.pouvoirs.length>=3; });
  const d=c.pouvoirs[2];
  controle('DURIAN : toutes les autres voitures, bots compris, pas soi',!!d&&d.k==='durian'&&ids(d.cibles)===[a.id,b.id].concat(idBots).sort().join(','));

  /* PASTÈQUE */
  await dormir(300);
  a.dire({t:'fruit',id:'z0.6200.1',k:'pasteque',z:0,s:611.234,lat:-3.456,face:-1}); await vu(function(){ return b.pouvoirs.length>=4; });
  const p=b.pouvoirs[3];
  controle('PASTÈQUE : la place de la flaque est relayée (piste, distance, travers, face)',!!p&&p.k==='pasteque'&&p.z===0&&p.s===611.2&&p.lat===-3.46&&p.face===-1&&!p.cibles,p&&JSON.stringify(p));
  await dormir(300);
  a.dire({t:'fruit',id:'z0.6200.2',k:'pasteque',z:0,s:'x',lat:0}); a.dire({t:'fruit',id:'z0.6300.2',k:'pasteque',z:-4,s:10,lat:0}); await dormir(150);
  controle('PASTÈQUE sans place lisible : refusée',b.pouvoirs.length===4);

  /* ANANAS et « pare » */
  b.dire({t:'pare',k:'choc'}); await dormir(150);
  controle('« pare » sans ananas : refusé',a.pares.length===0);
  b.dire({t:'fruit',id:'z0.7000.0',k:'ananas'}); await vu(function(){ return a.pouvoirs.length>=5; });
  controle('ANANAS : dit à toute la salle, sans cible',a.pouvoirs.length===5&&a.pouvoirs[4].k==='ananas'&&a.pouvoirs[4].de===b.id&&!a.pouvoirs[4].cibles);
  b.dire({t:'pare',k:'grenade'}); await vu(function(){ return a.pares.length&&b.pares.length&&c.pares.length; });
  controle('l\'ananas encaisse : « pare » dit à toute la salle',a.pares.length===1&&c.pares.length===1&&b.pares.length===1&&a.pares[0].de===b.id&&a.pares[0].k==='grenade');
  b.dire({t:'pare',k:'grenade'}); await dormir(150);
  controle('un seul « pare » par ananas',a.pares.length===1);
  await dormir(260); b.dire({t:'fruit',id:'z0.7100.0',k:'ananas'}); await vu(function(){ return a.pouvoirs.length>=6; }); b.dire({t:'pare',k:'rien'}); await dormir(150);
  controle('« pare » d\'un coup inconnu : refusé',a.pares.length===1);

  /* refus divers */
  await dormir(300);
  const n0=a.pouvoirs.length;
  c.dire({t:'fruit',id:'z0.8000.0',k:'noix'}); c.dire({t:'fruit',id:'z0.8000.0123456789abcdefghij',k:'grenade'}); c.dire({t:'fruit',k:'grenade'}); c.dire({t:'fruit',id:7,k:'mure'});
  await dormir(150);
  controle('fruit inconnu, id trop long, sans id : refusés',a.pouvoirs.length===n0&&c.ws.readyState===1);
  c.dire({t:'fruit',id:'z0.8100.0',k:'mure'}); c.dire({t:'fruit',id:'z0.8200.1',k:'mure'}); await vu(function(){ return a.pouvoirs.length>n0; }); await dormir(250);
  controle('deux rangées trop vite par le même joueur : la 2e refusée',a.pouvoirs.length===n0+1,(a.pouvoirs.length-n0)+' : '+a.pouvoirs.slice(n0).map(function(x){ return x.id; }).join(' '));
  await dormir(300);
  c.dire({t:'mort',cause:'test'}); await dormir(500);
  c.dire({t:'fruit',id:'z0.9000.0',k:'durian'}); await dormir(150);
  controle('un éliminé ne prend plus rien',a.pouvoirs.length===n0+1);
  await dormir(300);
  a.dire({t:'fruit',id:'z0.9100.0',k:'durian'}); await vu(function(){ return a.pouvoirs.length>n0+1; });
  const d2=a.pouvoirs[a.pouvoirs.length-1];
  controle('DURIAN : l\'éliminé n\'est plus cible',!!d2&&d2.k==='durian'&&ids(sansBots(d2.cibles))===b.id,d2&&JSON.stringify(d2.cibles));
  b.pose(en(200,0,1)); await dormir(150); await dormir(150);
  a.dire({t:'fruit',id:'z0.9200.0',k:'grenade'}); await vu(function(){ return a.pouvoirs.length>n0+2; });
  const g2=a.pouvoirs[a.pouvoirs.length-1];
  controle('GRENADE : un joueur sur une autre piste n\'est pas cible',!!g2&&g2.k==='grenade'&&sansBots(g2.cibles).length===0,g2&&JSON.stringify(g2.cibles));
  controle('les compteurs du serveur',S.stats.pouvoirs===9&&S.stats.pares===1&&S.stats.fruitsRefuses>=9&&S.stats.botsTombes===0,JSON.stringify({pouvoirs:S.stats.pouvoirs,pares:S.stats.pares,refuses:S.stats.fruitsRefuses}));
  /* LES BOTS : la grenade et la flaque les font tomber (un bot de test meurt seul entre 20 et 90 s : on prend ceux qui roulent encore) */
  await dormir(300);
  const enVie=idBots.filter(function(id){ return !b.elims.some(function(e){ return e.id===id; }); });
  controle('deux bots encore en course pour la suite',enVie.length===2,enVie.join(','));
  idBots.splice(0,idBots.length,enVie[0],enVie[1]);
  const eb=a.bots[idBots[0]]; a.pose(eb.slice()); await dormir(120);
  let n1=a.pouvoirs.length; a.dire({t:'fruit',id:'z0.9300.0',k:'grenade'}); await vu(function(){ return a.pouvoirs.length>n1; });
  const g3=a.pouvoirs[a.pouvoirs.length-1],tg=Date.now();
  controle('GRENADE : un bot à portée est cible',!!g3&&ids(g3.cibles).indexOf(idBots[0])>=0,g3&&JSON.stringify(g3.cibles));
  await vu(function(){ return b.elims.some(function(e){ return e.id===idBots[0]; }); },4000);
  const e3=b.elims.find(function(e){ return e.id===idBots[0]; });
  controle('…il tombe : éliminé « chute », un instant plus tard (le temps qu\'on le voie partir)',!!e3&&e3.cause==='chute'&&e3.a-tg>=700&&e3.a-tg<2500,e3&&(e3.cause+' après '+(e3.a-tg)+' ms'));
  await dormir(300);
  a.pose(en(100,0)); await dormir(150);
  n1=a.pouvoirs.length; a.dire({t:'fruit',id:'z0.9350.1',k:'pasteque',z:0,s:90,lat:0,face:1}); await vu(function(){ return a.pouvoirs.length>n1; });
  b.dire({t:'glisse',id:idBots[1],f:'z0.9350.1'}); await dormir(300);
  controle('« glisse » d\'un bot loin de la flaque : refusé',b.chutes.length===0);
  a.pose(a.bots[idBots[1]].slice()); await dormir(150);
  n1=a.pouvoirs.length; a.dire({t:'fruit',id:'z0.9400.1',k:'pasteque',z:0,s:900,lat:0,face:1}); await vu(function(){ return a.pouvoirs.length>n1; });
  b.dire({t:'glisse',id:a.id,f:'z0.9400.1'}); b.dire({t:'glisse',id:idBots[1],f:'z0.9999.9'}); b.dire({t:'glisse',id:idBots[0],f:'z0.9400.1'}); await dormir(300);
  controle('« glisse » sur un joueur, sur une flaque inconnue, sur un bot déjà tombé : refusés',b.chutes.length===0);
  b.dire({t:'glisse',id:idBots[1],f:'z0.9400.1'}); a.dire({t:'glisse',id:idBots[1],f:'z0.9400.1'}); const tf=Date.now();
  await vu(function(){ return b.elims.some(function(e){ return e.id===idBots[1]; }); },4000); await dormir(200);
  const e4=b.elims.find(function(e){ return e.id===idBots[1]; });
  controle('FLAQUE : un bot vu dedans tombe — la chute dite une fois à toute la salle, puis « chute »',a.chutes.length===1&&b.chutes.length===1&&b.chutes[0].id===idBots[1]&&b.chutes[0].k==='pasteque'&&!!e4&&e4.cause==='chute'&&e4.a-tf>=700,e4&&('après '+(e4.a-tf)+' ms'));
  controle('les bots tombés, comptés',S.stats.botsTombes===2);
  for(const x of [a,b,c])x.ws.close();
  await S.fermer();

  /* une course neuve : les fruits pris de la course d'avant sont oubliés */
  console.log('DEUX COURSES DE SUITE');
  const S2=await demarrer({port:0,pouvoirs:true,fruitsBanc:true,rangReposMs:300,bots:vide,decompteMs:300,silence:true});
  const [e,f]=await salle(S2,2,0);
  e.pose(en(10,0)); f.pose(en(11,0)); await dormir(120);
  e.dire({t:'fruit',id:'z0.500.0',k:'mure'}); await vu(function(){ return f.pouvoirs.length>=1; });
  controle('1re course : le fruit est pris',f.pouvoirs.length===1);
  const salleS=S2.salles.get(e.salle.code);
  salleS.nCourse++; /* ce que fait lancer() au début d'une course neuve (la phase reste « course » ici) */
  await dormir(300); e.dire({t:'fruit',id:'z0.500.0',k:'mure'}); await vu(function(){ return f.pouvoirs.length>=2; });
  controle('course neuve : le même id se reprend',f.pouvoirs.length===2);
  for(const x of [e,f])x.ws.close();
  await S2.fermer();

  /* UN TRICHEUR : sans le mode banc, seul le fruit vraiment posé là (la graine de la salle le dit), sur sa piste, près de soi, se prend */
  console.log('LES FRUITS VÉRIFIÉS (sans mode banc)');
  const S3=await demarrer({port:0,pouvoirs:true,bots:vide,decompteMs:300,silence:true});
  const [g9,h9]=await salle(S3,2,0);
  const gr=S3.salles.get(g9.salle.code).graine;
  let sqOk=-1,iOk=-1,kOk=null;
  for(let sq=4000;sq<9000&&sqOk<0;sq+=10){ const L=rangee(gr,0,sq)[0]; for(let i=0;i<3;i++)if(L[i]==='mure'||L[i]==='durian'||L[i]==='ananas'){ sqOk=sq; iOk=i; kOk=L[i]; break; } }
  const autre=kOk==='mure'?'durian':'mure';
  g9.pose(en(sqOk/10,0)); await dormir(150);
  const n3=h9.pouvoirs.length;
  g9.dire({t:'fruit',id:'dbg.j1.1',k:'durian'});                                  /* l'id de dbgPouvoir */
  g9.dire({t:'fruit',id:'z0.'+sqOk+'.'+iOk,k:autre});                             /* le mauvais fruit */
  g9.dire({t:'fruit',id:'z1.'+sqOk+'.'+iOk,k:kOk});                               /* une autre piste */
  g9.dire({t:'fruit',id:'z0.'+(sqOk+5000)+'.'+iOk,k:kOk});                        /* 500 m plus loin */
  g9.dire({t:'fruit',id:'z0.'+sqOk+'.7',k:kOk});                                  /* une place qui n'existe pas */
  await dormir(300);
  controle('un fruit inventé (id du banc, mauvais genre, autre piste, trop loin, place 7) : refusé',h9.pouvoirs.length===n3,(h9.pouvoirs.length-n3)+' passés');
  g9.dire({t:'fruit',id:'z0.'+sqOk+'.'+iOk,k:kOk}); await vu(function(){ return h9.pouvoirs.length>n3; });
  controle('le vrai fruit de la rangée, pris tout près : accepté',h9.pouvoirs.length===n3+1&&h9.pouvoirs[n3].k===kOk,kOk+' en z0.'+sqOk+'.'+iOk);
  for(const x of [g9,h9])x.ws.close();
  await S3.fermer();

  console.log('RÉSULTAT : '+verts+'/'+total+' contrôles verts');
  process.exit(verts===total?0:1);
})().catch(function(e){ console.error(e); process.exit(2); });
