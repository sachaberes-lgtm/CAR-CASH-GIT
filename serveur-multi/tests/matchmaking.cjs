/* ===== LE TEST DU MATCHMAKING ENTRE HUMAINS (2026-12-13, session MATCHMAKING) : de faux clients, un vrai serveur =====
   `node tests/matchmaking.cjs` (≈ 15 s, ports libres choisis par le système). Contrôles :
     · deux humains de la même classe qui cherchent AU MÊME INSTANT : la même salle, puis LA MÊME COURSE (même graine, chacun dans l'ordre de l'autre,
       chacun reçoit les poses de l'autre, la fin les classe tous les deux) ;
     · classes voisines (E + D) : la même salle, de la classe du plus haut (D), ses bots aussi ; chaque humain garde son blason (salle.joueurs[].classe) ;
     · deux crans d'écart (E + D + C) : C ouvre une autre salle ; la salle mélangée redescend en E quand le D s'en va ;
     · à choix égal, la salle de SA classe passe avant une voisine plus remplie ; entre voisines, la plus remplie ;
     · le match de montée reste à part : un montant ne croise ni un E ni un D ordinaire ;
     · publiqueEcart 0 : chaque classe seule, comme avant. */
'use strict';
const os=require('os'),path=require('path'),fs=require('fs');
try{ os.setPriority(os.constants.priority.PRIORITY_BELOW_NORMAL); }catch(e){}
const WebSocket=require('ws');
const {demarrer}=require('../serveur.cjs');
const dormir=function(ms){ return new Promise(function(ok){ setTimeout(ok,ms); }); };
let verts=0,total=0;
const controle=function(nom,ok,detail){ total++; if(ok)verts++; console.log('  '+(ok?'OK  ':'RATÉ')+' '+nom+(detail?' — '+detail:'')); };
function Client(url,nom){
  const c={nom:nom,erreurs:[],fin:null,depart:null,attentes:[],vus:{}};
  c.ouvrir=function(){ return new Promise(function(ok,ko){ const ws=new WebSocket(url); c.ws=ws; ws.on('open',function(){ ok(c); }); ws.on('error',ko);
    ws.on('message',function(d){ const m=JSON.parse(d.toString());
      if(m.t==='bienvenue'){ c.id=m.id; c.jeton=m.jeton; c.salle=m.salle; } else if(m.t==='salle')c.salle=m;
      else if(m.t==='depart'){ c.depart=m; c.dire({t:'charge'}); } else if(m.t==='feu')c.t0=m.t0; else if(m.t==='erreur')c.erreurs.push(m.code); else if(m.t==='fin')c.fin=m;
      else if(m.t==='etats')m.l.forEach(function(x){ c.vus[x[0]]=x; });
      c.attentes=c.attentes.filter(function(a){ if(a.t===m.t&&(!a.si||a.si(m))){ a.ok(m); return false; } return true; }); }); }); };
  c.dire=function(o){ if(c.ws.readyState===1)c.ws.send(JSON.stringify(o)); };
  c.attendre=function(t,ms,si){ return new Promise(function(ok,ko){ c.attentes.push({t:t,ok:ok,si:si}); setTimeout(function(){ ko(new Error(nom+' : pas de « '+t+' »')); },ms).unref(); }); };
  c.chercher=function(classe,montee){ const b=c.attendre('bienvenue',3000); c.dire({t:'chercher',pseudo:nom,voiture:3,classe:classe,v:1,montee:!!montee}); return b; };
  c.annuler=function(){ const a=c.attendre('annule',2000); c.dire({t:'annuler'}); return a; };
  return c;
}
const estBot=function(j){ return !!j.bot||j.alea!=null; }; /* (v1725) le serveur ne dit plus « bot » (botsCaches) : un bot se reconnaît à son alea */
const humainsDe=function(m){ return m.joueurs.filter(function(j){ return !estBot(j); }); };
const botsDe=function(m){ return m.joueurs.filter(estBot); };
(async function(){
  const vide=path.join(os.tmpdir(),'cashcar-bots-mm-'+process.pid); fs.mkdirSync(vide,{recursive:true});
  const ATTENTE=2500;
  const base={botsVivants:false,port:0,bots:vide,decompteMs:400,repriseMs:600,publiqueAttenteMs:ATTENTE,publiqueAttenteAlea:0,silence:true};

  /* ----- 1. deux humains, la même classe, au même instant : la même course ----- */
  const S=await demarrer(base),url='ws://127.0.0.1:'+S.port;
  console.log('MATCHMAKING — départ automatique après '+ATTENTE+' ms (port '+S.port+')');
  const a=await Client(url,'ALICE').ouvrir(),b=await Client(url,'BOB').ouvrir();
  const tA=Date.now(); await Promise.all([a.chercher('E'),b.chercher('E')]);
  controle('deux E au même instant : la même salle publique',a.salle.code===b.salle.code&&a.salle.publique===true,a.salle.code+' / '+b.salle.code);
  await Promise.all([a.attendre('depart',ATTENTE+3000),b.attendre('depart',ATTENTE+3000)]).catch(function(e){ console.log('  '+e.message); });
  controle('…et la même course : même graine, chacun dans l\'ordre de l\'autre, 8 voitures',!!a.depart&&!!b.depart&&a.depart.graine===b.depart.graine&&a.depart.ordre.indexOf(b.id)>=0&&b.depart.ordre.indexOf(a.id)>=0&&a.depart.ordre.length===8,
    a.depart&&('graine '+a.depart.graine+' · '+a.depart.ordre.join(',')));
  controle('le départ n\'a pas attendu plus que pour un joueur seul',!!a.depart&&Date.now()-tA<ATTENTE+1500,(Date.now()-tA)+' ms');
  await Promise.all([a.attendre('feu',3000),b.attendre('feu',3000)]).catch(function(){});
  await dormir(Math.max(0,a.t0-Date.now())+100);
  for(let i=1;i<=5;i++){ a.dire({t:'etat',ts:Date.now(),e:[0,40*i,0,0,-40*i,0,0,0,1,30,0,0]}); b.dire({t:'etat',ts:Date.now(),e:[0,30*i,2,0,-30*i,0,0,0,1,28,0,0]}); await dormir(80); }
  await dormir(200);
  controle('en course, chacun reçoit les poses de l\'autre',!!a.vus[b.id]&&!!b.vus[a.id],'A voit B à '+(a.vus[b.id]&&a.vus[b.id][3])+' m, B voit A à '+(b.vus[a.id]&&b.vus[a.id][3])+' m');
  /* (demande d'une session sœur) un humain éliminé pendant qu'un autre humain roule : la course continue (il la regarde en spectateur) ; elle s'arrête
     quand le DERNIER humain tombe (finSansHumain, après finApresHumainMs) */
  const eb=a.attendre('elimine',2000,function(m){ return m.id===b.id; }); b.dire({t:'mort',cause:'chute'}); await eb.catch(function(){});
  const nA=Object.keys(b.vus).length; b.vus={}; for(let i=6;i<=12;i++){ a.dire({t:'etat',ts:Date.now(),e:[0,40*i,0,0,-40*i,0,0,0,1,30,0,0]}); await dormir(80); } await dormir(800);
  controle('BOB éliminé, ALICE vivante : pas de fin, BOB reçoit toujours la course (spectateur)',!a.fin&&!b.fin&&!!b.vus[a.id]&&S.salles.get(a.salle.code).phase==='course',nA+' voitures vues avant, ALICE vue après : '+!!b.vus[a.id]);
  const tMort=Date.now(),fa=a.attendre('fin',S.reglages.finApresHumainMs+3000); a.dire({t:'mort',cause:'chute'}); await fa.catch(function(){}); await dormir(150);
  controle('le dernier humain tombe : la course s\'arrête (bots_seuls), après le délai du spectateur',!!a.fin&&a.fin.raison==='bots_seuls'&&!!b.fin,a.fin?a.fin.raison+' après '+(Date.now()-tMort)+' ms':'pas de fin');
  const cl=a.fin?a.fin.classement.filter(function(x){ return !estBot(x); }).map(function(x){ return x.pseudo; }):[];
  controle('la fin classe les deux humains',cl.indexOf('ALICE')>=0&&cl.indexOf('BOB')>=0,cl.join(', '));
  a.dire({t:'quitter'}); b.dire({t:'quitter'}); await dormir(100);

  /* ----- 2. classes voisines : E puis D, la même salle, de classe D ----- */
  const e1=await Client(url,'E1').ouvrir(),d1=await Client(url,'D1').ouvrir(),c1=await Client(url,'C1').ouvrir();
  await e1.chercher('E'); await e1.attendre('salle',2000,function(m){ return botsDe(m).length>=1; }).catch(function(){});
  await d1.chercher('D'); await dormir(80);
  const sm=d1.salle;
  controle('E puis D : la même salle',e1.salle.code===d1.salle.code,e1.salle.code+' / '+d1.salle.code);
  controle('la salle mélangée prend la classe du plus haut (D), ses bots aussi',sm.classe==='D'&&botsDe(sm).length>=1&&botsDe(sm).every(function(j){ return j.classe==='D'; }),botsDe(sm).map(function(j){ return j.classe+' '+j.pseudo; }).join(' · '));
  const hc={}; humainsDe(sm).forEach(function(j){ hc[j.pseudo]=j.classe; });
  controle('chaque humain garde sa classe dans la salle (son blason)',hc.E1==='E'&&hc.D1==='D',JSON.stringify(hc));
  await c1.chercher('C');
  controle('deux crans d\'écart (E et C) : C ouvre une autre salle',c1.salle.code!==e1.salle.code&&c1.salle.classe==='C');
  const vuE=e1.attendre('salle',2000,function(m){ return m.classe==='E'&&humainsDe(m).length===1; }); await d1.annuler(); await vuE.catch(function(){});
  controle('le D s\'en va : la salle redescend en E, ses bots aussi',e1.salle.classe==='E'&&botsDe(e1.salle).every(function(j){ return j.classe==='E'; }),e1.salle.classe+' · '+botsDe(e1.salle).map(function(j){ return j.classe; }).join(''));
  const dE=e1.attendre('depart',ATTENTE+3000),dC=c1.attendre('depart',ATTENTE+3000); await Promise.all([dE,dC]).catch(function(){});
  controle('chacune part dans sa classe (E et C)',!!e1.depart&&!!c1.depart&&e1.depart.classe==='E'&&c1.depart.classe==='C'&&e1.depart.publique===true);
  for(const x of [a,b,e1,d1,c1])x.ws.close(); await S.fermer();

  /* ----- 3. les préférences : sa classe d'abord, puis la voisine la plus remplie ----- */
  const S2=await demarrer(Object.assign({},base,{publiqueAttenteMs:60000,publiqueEcart:0})),url2='ws://127.0.0.1:'+S2.port;
  const x1=await Client(url2,'X1').ouvrir(),x2=await Client(url2,'X2').ouvrir(),y1=await Client(url2,'Y1').ouvrir(),y2=await Client(url2,'Y2').ouvrir(),x3=await Client(url2,'X3').ouvrir(),w1=await Client(url2,'W1').ouvrir();
  await x1.chercher('E'); await x2.chercher('E'); await y1.chercher('D');
  controle('publiqueEcart 0 : E et D chacun seul (l\'ancien comportement)',x1.salle.code===x2.salle.code&&y1.salle.code!==x1.salle.code);
  S2.reglages.publiqueEcart=1;
  await y2.chercher('D');
  controle('un D : la salle D (1 humain) passe avant la salle E voisine (2 humains)',y2.salle.code===y1.salle.code&&y2.salle.classe==='D');
  await w1.chercher('C');
  controle('un C sans salle C : la voisine (D), pas la E à deux crans',w1.salle.code===y1.salle.code&&w1.salle.classe==='C',w1.salle.code+' classe '+w1.salle.classe);
  await x3.chercher('D');
  /* salles : E (X1, X2 : E) et C (Y1, Y2 : D, W1 : C). Un D : aucune salle D ; la E (E..D : 1 cran) et la C (D..C : 1 cran) l'acceptent, la plus remplie gagne */
  controle('entre deux voisines, la plus remplie',x3.salle.code===y1.salle.code,'E : 2 humains, C : 3 humains → '+(x3.salle.code===y1.salle.code?'C':'E'));
  for(const x of [x1,x2,y1,y2,x3,w1])x.ws.close(); await S2.fermer();

  /* ----- 4. le match de montée reste à part ----- */
  const S3=await demarrer(Object.assign({},base,{publiqueAttenteMs:60000})),url3='ws://127.0.0.1:'+S3.port;
  const mo=await Client(url3,'MONTE').ouvrir(),dn=await Client(url3,'DNORM').ouvrir(),en=await Client(url3,'ENORM').ouvrir(),m2=await Client(url3,'MONTE2').ouvrir();
  await mo.chercher('E',true); await dn.chercher('D'); await en.chercher('E'); await m2.chercher('E',true);
  const f=S3.salles.get(mo.salle.code);
  controle('le montant E joue en salle D faible',mo.salle.classe==='D'&&!!f&&f.faible===true);
  controle('un D ordinaire n\'y entre pas, un E ordinaire non plus',dn.salle.code!==mo.salle.code&&en.salle.code!==mo.salle.code&&en.salle.code===dn.salle.code,'D et E ordinaires ensemble : '+(en.salle.code===dn.salle.code));
  controle('deux montants E : la même salle faible',m2.salle.code===mo.salle.code);
  for(const x of [mo,dn,en,m2])x.ws.close(); await S3.fermer();

  /* ----- 5. les bots « vivants » (v1725 : un bot peut porter la classe voisine de sa salle) : la salle qui monte les décale avec elle ----- */
  const S5=await demarrer(Object.assign({},base,{botsVivants:true,publiqueAttenteMs:8000})),url5='ws://127.0.0.1:'+S5.port;
  const v1=await Client(url5,'V1').ouvrir(),v2=await Client(url5,'V2').ouvrir();
  await v1.chercher('E'); await v1.attendre('salle',4000,function(m){ return botsDe(m).length>=3; }).catch(function(){});
  await v2.chercher('D'); await dormir(80);
  const ok5=function(c,s){ return Math.abs('EDCBAS'.indexOf(c)-'EDCBAS'.indexOf(s))<=1; };
  controle('bots vivants : la salle passe en D, chaque bot reste à un cran de D au plus',v2.salle.code===v1.salle.code&&v2.salle.classe==='D'&&botsDe(v2.salle).length>=3&&botsDe(v2.salle).every(function(j){ return ok5(j.classe,'D'); }),botsDe(v2.salle).map(function(j){ return j.classe; }).join(''));
  for(const x of [v1,v2])x.ws.close(); await S5.fermer();

  try{ fs.rmSync(vide,{recursive:true,force:true}); }catch(e){}
  console.log((verts===total?'TOUT VERT':'RATÉ')+' : '+verts+'/'+total); process.exit(verts===total?0:1);
})().catch(function(e){ console.error(e); process.exit(1); });
