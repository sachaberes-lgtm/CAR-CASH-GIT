/* ===== LES IMPRÉVUS DU SURVIVANT (25/12/2026 : « une partie ne casse jamais, quoi qu'il arrive au réseau, au téléphone ou aux autres joueurs ») =====
   LE VRAI SERVEUR (serveur.cjs, ses vrais réglages) et LE VRAI JEU sans écran (ml/reel, écrans du Survivant compris) sur UNE MÊME HORLOGE VIRTUELLE, reliés par un faux réseau : retard, à-coups,
   coupure, serveur endormi ou relancé. 3 minutes d'arrière-plan se jouent en quelques secondes, et le résultat ne dépend pas de la charge du Mac. Aucune prise n'est ouverte : rien ne sort du poste.
   « Suspendu » = le jeu ne tourne plus du tout pendant que le serveur continue (ce que fait iOS), puis tout repart d'un coup ; `ferme` : le système a aussi fermé sa prise.
     node tests/imprevus.cjs               toutes les épreuves, une ligne chacune
     node tests/imprevus.cjs <nom> [--fil] [&sans=…]   une épreuve (ou le début de son nom), le fil des états, un interrupteur du jeu
   Sort avec 0 si tout est vert. */
'use strict';
const path=require('path'),fs=require('fs'),EV=require('events'),{creer}=require('../../ml/reel/jeu-reel.js');
const ARGS=process.argv.slice(2),FIL=ARGS.includes('--fil'),PLUS=ARGS.filter(function(x){ return x[0]==='&'; }).join(''),QUI=ARGS.find(function(x){ return /^[a-zA-Z]/.test(x); })||''; /* plusieurs noms : a,b,c */
const micro=function(){ return new Promise(function(ok){ setImmediate(ok); }); };
/* ----- le monde : une heure, une file ----- */
const W={t:0,q:[],id:1,D0:Date.UTC(2026,10,22,12,0,0),decale:3700}; /* decale : l'horloge du serveur n'est pas celle du téléphone */
W.pose=function(f,ms,a,rep){ const x={id:W.id++,f:f,a:a||[],t:W.t+Math.max(0,+ms||0),rep:rep?Math.max(1,+ms||0):0}; W.q.push(x); return {id:x.id,unref:function(){ return this; },ref:function(){ return this; }}; };
W.ote=function(h){ const id=h&&h.id; const i=W.q.findIndex(function(x){ return x.id===id; }); if(i>=0)W.q.splice(i,1); };
W.passe=function(jusqua){ for(;;){ let b=null; for(const x of W.q)if(x.t<=jusqua&&(!b||x.t<b.t||(x.t===b.t&&x.id<b.id)))b=x; if(!b)break; W.t=Math.max(W.t,b.t); if(b.rep)b.t+=b.rep; else W.q.splice(W.q.indexOf(b),1); b.f.apply(null,b.a); } W.t=jusqua; };
class DateS extends Date{ constructor(...a){ if(a.length)super(...a); else super(W.D0+W.t+W.decale); } static now(){ return W.D0+Math.round(W.t)+W.decale; } }
/* ----- le vrai serveur, sur cette heure ----- */
function Serveur(regl){ let WSS=null,surReq=null;
  const mod={exports:{}},src=fs.readFileSync(path.join(__dirname,'..','serveur.cjs'),'utf8');
  const req=function(n){ if(n==='http')return {createServer:function(f){ surReq=f; return {on:function(){},once:function(){},listen:function(p,cb){ cb(); },address:function(){ return {port:1}; },close:function(cb){ cb&&cb(); }}; }};
    if(n==='ws')return {WebSocketServer:class extends EV{ constructor(){ super(); this.clients=new Set(); WSS=this; } close(cb){ cb&&cb(); } }}; return require(n[0]==='.'?path.join(__dirname,'..',n):n); }; req.main=null;
  new Function('require','module','exports','__dirname','Date','setTimeout','setInterval','clearTimeout','clearInterval',src)(req,mod,mod.exports,path.join(__dirname,'..'),DateS,function(f,ms,...a){ return W.pose(f,ms,a); },function(f,ms,...a){ return W.pose(f,ms,a,true); },W.ote,W.ote);
  const S={vivant:true}; return mod.exports.demarrer(Object.assign({port:0,silence:true},regl||{})).then(function(x){ Object.assign(S,x); S.wss=WSS;
    S.arrive=function(ws){ ws.readyState=1; WSS.clients.add(ws); WSS.emit('connection',ws,{headers:{'user-agent':'iPhone'},socket:{remoteAddress:'1'}}); };
    S.sante=function(){ let o=null; surReq({url:'/sante',headers:{}},{writeHead:function(){},end:function(x){ o=JSON.parse(x); }}); return o; };
    S.tue=function(){ S.vivant=false; for(const ws of [...WSS.clients])ws.casse(); S.fermer(); }; return S; }); }
/* le bout « serveur » d'une prise */
function BoutS(){ const ws=new EV(); ws.readyState=0; ws.fini=function(){ if(ws.readyState===3)return; ws.readyState=3; ws.srv&&ws.srv.wss.clients.delete(ws); ws.emit('close'); };
  ws.casse=function(){ ws.fini(); ws.versJeu({ferme:true}); }; ws.close=ws.casse; ws.terminate=ws.casse; ws.send=function(d){ if(ws.readyState===1)ws.versJeu({d:String(d)}); }; ws.ping=function(d){ if(ws.readyState===1)ws.versJeu({ping:d==null?'':String(d)}); }; return ws; }
/* ----- le réseau entre le jeu et le serveur ----- */
const NET={etat:'ok',ms:20,gigue:0,tours:1,srv:null,file:[]};
/* un pilote tenu par une simple prise (sans retard) : il charge, roule à v m/s, tombe quand on veut */
function Pilote(nom,v){ const p={nom:nom,d:0,v:v||30,elimines:[],erreurs:[],vivant:true},ws=BoutS(); p.ws=ws; ws.srv=NET.srv;
  ws.versJeu=function(m){ if(m.ping!=null){ W.pose(function(){ ws.emit('pong',Buffer.from(m.ping)); },1); return; } if(m.ferme){ p.coupe=true; return; } m=JSON.parse(m.d);
    if(m.t==='bienvenue'){ p.id=m.id; p.code=m.salle.code; } else if(m.t==='salle')p.salle=m; else if(m.t==='depart'){ p.depart=m; p.dire({t:'charge'}); } else if(m.t==='feu'){ p.feu=m; if(!p.h)p.h=W.pose(function(){ if(!p.vivant||W.t<m.t0-W.D0-W.decale)return; p.d+=p.v*.066; p.dire({t:'etat',ts:DateS.now(),e:[0,+p.d.toFixed(2),0,-500,-p.d,0,0,0,1,p.v,0]}); },66,[],true); }
    else if(m.t==='elimine'){ p.elimines.push(m); if(m.id===p.id)p.vivant=false; } else if(m.t==='fin')p.fin=m; else if(m.t==='erreur')p.erreurs.push(m.code); };
  p.dire=function(o){ if(ws.readyState===1)ws.emit('message',JSON.stringify(o),false); };
  p.cherche=function(){ p.dire({t:'chercher',pseudo:nom,voiture:0,v:1,av:1,classe:'E'}); }; p.meurt=function(){ p.vivant=false; p.dire({t:'mort',cause:'chute'}); }; p.part=function(){ W.ote(p.h); ws.fini(); };
  NET.srv.arrive(ws); return p; }

/* ----- le vrai jeu ----- */
const ETAT="JSON.stringify((function(){var E=MULTI.E,S=MULTI.salle,t=function(i){var x=document.getElementById(i);return x&&x.textContent||'';};return {ec:E.ouvert||'',on:!!MULTI.on,lien:MULTI.etatLien,moi:MULTI.moi&&MULTI.moi.id,code:MULTI.moi&&MULTI.moi.code,ph:S&&S.phase,n:S&&S.joueurs.length,parti:!!started,fini:!!gameOver,mode:mode,retenue:!!MULTI._retenue,mort:!!E.mort,trouve:!!(E.rech&&E.rech.trouve),t0:!!(MULTI.course&&MULTI.course.t0>0),rechS:t('muRechS'),prepa:t('muPrepaT'),err:t('muErr1'),perdu:t('muPerduS'),finS:t('muFinS'),rechQ:t('muRechQ'),solo:document.getElementById('muReveilSolo').hidden===false,titre:t('muFinT'),pause:!!paused,pn:PILOTE.etat().n|0,pp:PILOTE.etat().p,z:runStats.zones|0,s:Math.round(s)};})())";
function Jeu(query){ const J=creer({silence:true,query:'&allege=1&pagepublique=1&survivant=0'+(query||'')+PLUS}),ev=J.ev,B=J.g.sandbox,G={J:J,ev:ev,pannes:[],fils:[],dort:false,attente:[],sondes:0};
  ev('COTON_OUV.file.length=0;cotonTranche=function(){};LANG="fr";1'); Object.defineProperty(B,'__introCouvre',{get:function(){ return false; },set:function(){},configurable:true});
  { const w0=B.console.warn; B.console.warn=function(a){ const m=[].map.call(arguments,function(x){ return x&&x.stack||x; }).join(' '); if(/^(MULTI|PILOTE|mod)/.test(m))G.pannes.push(m.slice(0,300)); }; }
  const LS=new Map(); B.localStorage={getItem:function(k){ return LS.has(String(k))?LS.get(String(k)):null; },setItem:function(k,v){ LS.set(String(k),String(v)); },removeItem:function(k){ LS.delete(String(k)); }};
  /* la prise vue du jeu */
  B.WebSocket=function(url){ const w={readyState:0,url:url,der:0}; let s=null; if(!/^ws:\/\/faux/.test(url))throw new Error('adresse interdite au banc : '+url); G.prises=(G.prises|0)+1; G.prise=w;
    const retard=function(){ const t=Math.max(w.der,W.t+NET.ms+Math.random()*NET.gigue); w.der=t; return t-W.t; };
    const aJeu=function(m){ if(w.mort)return; if(G.dort){ G.attente.push([w,m]); return; } w.livre(m); };
    w.livre=function(m){ if(w.readyState===3||w.mort)return; if(m.ouvre){ w.readyState=1; w.onopen&&w.onopen({}); } else if(m.ferme){ w.readyState=3; w.onclose&&w.onclose({}); } else if(m.ping!=null){ const va=function(){ W.pose(function(){ if(s&&s.readyState===1)s.emit('pong',Buffer.from(m.ping)); },retard()); }; if(NET.etat==='muet')NET.file.push(va); else if(NET.etat==='ok')va(); } else w.onmessage&&w.onmessage({data:m.d}); };
    const ouvre=function(){ if(w.readyState===3||w.annule)return; if(NET.etat==='coupe'){ aJeu({ferme:true}); return; } if(NET.etat!=='ok'||!NET.srv||!NET.srv.vivant){ W.pose(ouvre,100); return; }
      s=BoutS(); s.srv=NET.srv; w.bout=s; s.versJeu=function(m){ if(NET.etat==='muet'){ NET.file.push(function(){ s.versJeu(m); }); return; } W.pose(aJeu,retard(),[m]); }; NET.srv.arrive(s); W.pose(aJeu,retard(),[{ouvre:true}]); };
    W.pose(ouvre,NET.ms*2*NET.tours);
    w.send=function(d){ if(w.readyState!==1)return; const x=String(d); G.dits&&G.dits.push(x); const va=function(){ W.pose(function(){ if(s&&s.readyState===1)s.emit('message',x,false); },retard()); }; if(NET.etat==='muet')NET.file.push(va); else if(NET.etat==='ok')va(); }; /* muet : rien n'est perdu, tout arrive en retard (TCP répète) */
    w.close=function(){ if(w.readyState===3)return; const av=w.readyState; w.annule=true; w.readyState=2; if(s&&NET.etat==='ok')W.pose(function(){ s.fini(); },NET.ms); W.pose(function(){ w.readyState=2; aJeu({ferme:true}); },1); };
    w.arrache=function(){ w.mort=true; w.readyState=3; if(s&&s.readyState===1&&NET.etat==='ok')s.fini(); G.attente.push([w,'arrachee']); };
    return w; };
  B.fetch=function(){ G.sondes++; return new Promise(function(ok,ko){ const f=function(){ if(NET.etat==='coupe')return ko(new Error('réseau')); if(NET.etat!=='ok'||!NET.srv||!NET.srv.vivant){ W.pose(f,100); return; } const o=NET.srv.sante(); ok({json:function(){ return Promise.resolve(o); }}); }; W.pose(f,NET.ms*2); }); };
  W.t=J.g.clk.t; W.q.length=0;
  ev("MULTI.ADRESSE='ws://faux';MULTI.url=null;SAVE.d.tuto=1;SAVE.d.bank=1000;SAVE.d.pilote={c:0,p:40,max:0,n:0,v:0,pod:0,b:0};started=false;gameOver=false;MULTI.E.poserPlaces=function(){};MODER.reglesOk=function(){return true;};document.getElementById('muPseudo').value='MOI';E9pod=0;1".replace('E9pod=0;',''));
  ev("if(MULTI.podiumPuis)MULTI.podiumPuis=function(m,f){ f(); };1"); /* le podium est une scène 3D : hors sujet ici, le résultat vient tout de suite */
  if(!B.HTMLCanvasElement){ B.HTMLCanvasElement=function(){}; B.HTMLCanvasElement.prototype={getContext:function(){ return null; },toDataURL:function(){ return ''; }}; } /* absent du faux navigateur : la carte « espace » s'arrêtait au milieu de sa construction */
  /* une erreur au départ ne doit pas passer inaperçue (l'horloge du simulateur avale celles des minuteries) */
  B.__panne=function(q,e){ G.pannes.push(q+' : '+String(e&&e.stack||e).slice(0,700)); };
  ev("(function(){for(const n of ['partir','depart','recu','rattraper']){const f=MULTI[n];if(typeof f==='function')MULTI[n]=function(){try{return f.apply(this,arguments);}catch(e){window.__panne('MULTI.'+n,e);throw e;}};}})();1");
  const boucle=ev('loop'),tenu={},touche=function(k,b){ if(!!tenu[k]===!!b)return; tenu[k]=b; J.touche(k,b); };
  G.etat=function(){ return JSON.parse(ev(ETAT)); };
  /* une image : 1/30 s */
  G.image=async function(){ const t=W.t+1000/30; W.passe(t); await micro(); if(G.dort)return; J.g.clk.t=t; J.g.tick(); if(G.attente.length){ const L=G.attente; G.attente=[]; for(const [w,m] of L){ if(m==='arrachee'){ w.onclose&&w.onclose({}); } else w.livre(m); } }
    if(!G.mains){ const e=J.etat(); if(e.mode==='drive'&&!e.gameOver){ const c=e.lat+3*e.psi; touche('ArrowRight',c>.35); touche('ArrowLeft',c<-.35); } }
    boucle(t); if((++G.n&3)===0)G.note(); };
  G.n=0; let der=''; G.note=function(){ const e=G.etat(),k=[e.ec,e.on,e.lien,e.moi,e.code,e.ph,e.parti,e.fini,e.retenue,e.mort,e.trouve,e.t0,e.rechS,e.prepa,e.err,e.perdu,e.finS,e.solo,e.rechQ].join('|'); if(k!==der){ der=k; G.dit(JSON.stringify(e)); } return e; };
  const t0=W.t; G.dit=function(x){ const l=((W.t-t0)/1000).toFixed(1).padStart(7)+' '+x; G.fils.push(l); if(FIL)console.log(l.slice(0,560)); };
  G.passe=async function(s){ const f=W.t+s*1000; while(W.t<f)await G.image(); return G.etat(); };
  G.jusque=async function(f,s){ const fin=W.t+s*1000; for(;;){ const e=G.etat(); if(f(e))return e; if(W.t>=fin)return null; await G.image(); } };
  G.suspend=async function(s,ferme){ G.dit('>>> SUSPENDU '+s+' s'+(ferme?', prise fermée par le système':'')); B.document.hidden=true; J.g.fire('visibilitychange',{}); G.dort=true; const w=G.prise,f=W.t+s*1000; while(W.t<f){ W.passe(Math.min(f,W.t+200)); await micro(); } if(ferme&&w&&w.readyState===1){ G.attente=[]; w.arrache(); } G.dort=false; B.document.hidden=false; J.g.fire('visibilitychange',{}); G.dit('>>> REVENU'); };
  G.joue=async function(){ ev("MULTI.E.montre('muEntree');MULTI.E.jouerClasse();1"); await G.passe(.1); };
  G.serveurVoit=function(){ const e=G.etat(),X=e.code&&NET.srv.salles.get(e.code),j=X&&X.joueurs.get(e.moi); return j?{vivant:j.vivant,connecte:j.connecte,cause:j.cause,rang:j.rang,prog:Math.round(j.prog),phase:X.phase}:null; };
  G.roule=function(e){ const j=G.serveurVoit(); return !!(e.on&&!e.retenue&&e.t0&&e.parti&&!e.fini&&j&&j.vivant&&j.connecte); };
  G.enCourse=async function(){ const e=await G.jusque(G.roule,90); if(!e)throw new Error('la course ne part pas '+JSON.stringify([G.serveurVoit(),G.etat()])); return e; };
  G.coupe=function(c){ NET.etat=c||'coupe'; G.dit('>>> RÉSEAU '+NET.etat); if(NET.etat==='coupe'){ const w=G.prise,b=w&&w.bout; if(b){ b.fini(); if(w.readyState===1)G.attente.push([w,{ferme:true}]); } } else if(G.prise)G.muette=G.prise; };
  G.remet=function(){ NET.etat='ok'; const L=NET.file; NET.file=[]; for(const f of L)f(); G.dit('>>> RÉSEAU REVENU'); };
  G.explose=function(){ ev("MULTI._chanceMu=true;CHANCE.inv=0;explode('test');1"); };
  /* LA RÈGLE : en 20 s au plus, une situation juste. Je roule et le serveur me compte ; ou l'écran du résultat ; ou « en solo » ; ou un écran qui me dit quoi faire. Jamais une caisse que le serveur a sortie. */
  const NET_=function(e){ return G.roule(e)?'en course':e.ec==='muFin'?'résultat':(e.ec==='muPerdu'&&e.perdu)?'perdu, dit':(!e.on&&e.parti&&!e.fini&&!e.ec&&!e.pause)?'en solo':e.ec==='muEntree'?'entrée':(e.ec==='muRecherche'&&e.moi&&e.ph==='attente'&&!e.trouve)?'recherche':(!e.ec&&!e.on&&e.fini)?'mort solo':''; };
  /* à l'échéance, une grille en plein chargement ou en décompte a 25 s de plus pour partir : un écran bloqué, lui, le reste */
  G.juste=async function(s){ const fin=W.t+(s||20)*1000; let fantome=0,pire=0,e=null; const pas=async function(){ await G.passe(.25); e=G.etat(); const j=G.serveurVoit(); if(e.on&&e.parti&&!e.fini&&!e.retenue&&e.t0&&!(j&&j.vivant)){ fantome++; pire=Math.max(pire,fantome); } else fantome=0; };
    while(W.t<fin)await pas(); while(!NET_(e)&&W.t<fin+25000)await pas(); const bien=NET_(e); return {ok:!!bien&&pire<12,quoi:bien,fantome:pire/4,e:e}; };
  return G; }

const EPREUVES={}; let G=null,rates=0;
const juge=function(nom,ok,detail){ if(!ok)rates++; console.log((ok?'  OK   ':'  RATÉ ')+nom+(detail?' — '+(typeof detail==='string'?detail:JSON.stringify(detail)).slice(0,ok&&!FIL?170:700):'')); return ok; };
const ajoute=function(n,f){ EPREUVES[n]=f; };
/* ===== L'ARRIÈRE-PLAN ===== */
for(const [s,ferme] of [[5,false],[30,false],[30,true],[180,false],[180,true]]){ const x=s+'s'+(ferme?'Ferme':'');
  ajoute('fondRecherche'+x,async function(){ await G.joue(); await G.passe(3); await G.suspend(s,ferme); const r=await G.juste(60); juge('recherche, app derrière '+x+' : une situation juste',r.ok,r); }); /* prise restée ouverte : la partie trouvée a couru sans moi, l'écran dit « Connexion perdue. » ; prise fermée : la recherche repart */
  ajoute('fondTrouvee'+x,async function(){ await G.joue(); await G.jusque(function(e){ return e.trouve&&e.ph==='attente'; },30); await G.suspend(s,ferme); const r=await G.juste(60); juge('PARTIE TROUVÉE, app derrière '+x+' : une situation juste',r.ok,r); });
  ajoute('fondTrouveeAmis'+x,async function(){ await G.joue(); const P=['ANA','BEN'].map(function(n){ return Pilote(n); }); P.forEach(function(p){ p.cherche(); }); await G.jusque(function(e){ return e.trouve&&e.ph==='attente'; },30); await G.suspend(s,ferme);
    const r=await G.juste(25); juge('PARTIE TROUVÉE à trois, app derrière '+x+' : rien de fantôme',r.ok,r); P.forEach(function(p){ p.part(); }); });
  ajoute('fondGrille'+x,async function(){ await G.joue(); await G.jusque(function(e){ return e.on&&e.t0; },40); await G.passe(2); await G.suspend(s,ferme); const r=await G.juste(20); juge('grille, app derrière '+x,r.ok,r); });
  ajoute('fondCourse'+x,async function(){ await G.joue(); await G.enCourse(); await G.passe(5); await G.suspend(s,ferme); const r=await G.juste(20); juge('course, app derrière '+x,r.ok,r); });
  ajoute('fondCourseAmis'+x,async function(){ await G.joue(); const P=['ANA','BEN'].map(function(n){ return Pilote(n); }); P.forEach(function(p){ p.cherche(); }); await G.enCourse(); await G.passe(5); await G.suspend(s,ferme); const r=await G.juste(20); juge('course à trois, app derrière '+x,r.ok,r); P.forEach(function(p){ p.part(); }); });
  ajoute('fondFin'+x,async function(){ await G.joue(); await G.enCourse(); await G.passe(3); G.explose(); if(!await G.jusque(function(e){ return e.ec==='muFin'&&!e.on; },40))throw new Error('pas de résultat'); await G.passe(1); await G.suspend(s,ferme); const e=await G.passe(15);
    juge('résultat, app derrière '+x+' : il est toujours là',e.ec==='muFin',e); G.ev("MULTI.quitter();MULTI.E.salle=null;MULTI.E.jouerClasse();1"); const e2=await G.jusque(G.roule,60); juge('puis REJOUER part',!!e2,G.etat()); });
}
/* ===== LE SERVEUR QUI DORT : la prise et la demande de santé attendent sa réponse, comme chez l'hébergeur ===== */
for(const s of [5,30,70,85])ajoute('reveil'+s,async function(){ NET.etat='dort'; const t=W.t; W.pose(function(){ NET.etat='ok'; },s*1000); await G.joue(); let solo=null,muet=0; const e=await G.jusque(function(e){ if(e.solo&&solo==null)solo=(W.t-t)/1000; return e.moi||e.ec!=='muRecherche'; },110),dt=(W.t-t)/1000;
  juge('serveur réveillé en '+s+' s : j\'entre dans une salle '+(dt-s).toFixed(1)+' s après, sans quitter l\'écran',!!(e&&e.moi)&&dt-s<16&&(s<8||(solo>0&&solo<8)),'solo proposé à '+solo+' s · '+JSON.stringify(e)); const e2=await G.jusque(G.roule,60); juge('et la course part, le bouton solo parti',!!e2&&!e2.solo,G.etat()); });
ajoute('reveilJamais',async function(){ NET.etat='dort'; const t=W.t; await G.joue(); const e=await G.jusque(function(e){ return e.ec!=='muRecherche'; },130); juge('serveur qui ne répond jamais : retour à l\'entrée avec un mot, en moins de 105 s',!!e&&e.ec==='muEntree'&&!!e.err&&W.t-t<105000,Math.round((W.t-t)/1000)+' s '+JSON.stringify(e)); });
ajoute('reveilSolo',async function(){ NET.etat='dort'; G.J.g.sandbox.__suite=0; const pris=G.ev("MULTI.E.montre(null);MULTI.E.sonde.vu=Date.now();MULTI.choix(function(){ if(MULTI.choix(function(){}))window.__suite=-9; else window.__suite++; })"),e0=G.etat(); G.ev("MULTI.E.actions.muSurv();MULTI.E.actions.muJouerClasse();1"); const e1=await G.jusque(function(e){ return e.solo; },20); G.ev("MULTI.E.actions.muReveilSolo();1"); const e=await G.passe(1); NET.etat='ok'; await G.passe(20); const e2=G.etat();
  juge('JOUER, SURVIVANT, puis JOUER EN SOLO pendant le réveil : le départ du solo est rappelé une fois, la recherche est rendue',!!pris&&e0.ec==='muChoix'&&!!e1&&G.ev('window.__suite')===1&&!e.ec&&!e2.moi&&!e2.ec&&NET.srv.salles.size===0,[pris,e0.ec,G.ev('window.__suite'),e2]); });
ajoute('reveilAmis',async function(){ NET.etat='dort'; G.ev("MULTI.E.montre('muEntree');MULTI.E.actions.muCreer();1"); const e1=await G.passe(9); await G.passe(21); NET.etat='ok'; const e=await G.jusque(function(e){ return e.moi; },15); juge('salle d\'amis, serveur réveillé en 30 s : on le dit, puis ma salle s\'ouvre',/réveille/.test(e1.err)&&!!e&&e.ec==='muSalle',[e1.err,e]); });
ajoute('reveilFeuille',async function(){ const A=Pilote('ANA'); A.dire({t:'creer',pseudo:'ANA',voiture:1,v:1,classe:'E'}); await G.passe(1); const code=[...NET.srv.salles.keys()][0]; NET.etat='dort'; G.ev("MULTI.E.montre('muEntree');MULTI.E.feuille(true);document.getElementById('muCode').value='"+code+"';MULTI.E.actions.muRejoindre();1"); await G.passe(12); G.ev("MULTI.E.actions.muFeuilleX();1"); await G.passe(3); NET.etat='ok'; const e=await G.passe(20); juge('feuille du code refermée pendant le réveil : je n\'entre pas dans la salle après coup',!!code&&!e.moi&&e.ec==='muEntree'&&NET.srv.salles.get(code).joueurs.size===1,[code,e]); });
/* ===== LE RÉSEAU LENT : ms dans chaque sens, à-coups, 4 allers-retours pour ouvrir une prise chiffrée ===== */
for(const [ms,gi] of [[150,100],[400,300],[750,500],[1000,500]])ajoute('lent'+ms,async function(){ Object.assign(NET,{ms:ms,gigue:gi,tours:4}); G.ev("MULTI.E.sonder();1"); await G.passe(5); const t=W.t; await G.joue(); const e=await G.jusque(function(e){ return e.moi||e.ec!=='muRecherche'; },110); juge('réseau à '+ms+' ms (+'+gi+' d\'à-coups) dans chaque sens : j\'entre dans une salle',!!(e&&e.moi),((W.t-t)/1000).toFixed(1)+' s '+JSON.stringify(e||G.etat())); if(!e||!e.moi)return;
  await G.enCourse(); const p0=G.prises; let coupes=0,n=0; const f=W.t+25000; while(W.t<f){ const x=await G.passe(.25); if(x.fini)break; n++; if(x.lien!=='ouvert')coupes++; } juge('… 25 s de course sans que le lien soit refait',coupes===0&&G.prises===p0,'prises '+(G.prises-p0)+', '+n+' relevés');
  G.coupe(); await G.passe(2); NET.etat='ok'; const r=await G.juste(25); juge('… puis 2 s de coupure : je reprends ma place',r.ok&&(r.quoi==='en course'||r.quoi==='résultat'),r); });
/* ===== LES COUPURES ET LE SERVEUR RELANCÉ ===== */
for(const quand of ['Recherche','Grille','Course'])for(const c of ['coupe','muet'])ajoute(c+quand+'2s',async function(){ await G.joue(); await (quand==='Recherche'?G.passe(3):quand==='Grille'?G.jusque(function(e){ return e.on&&e.t0; },40):G.enCourse().then(function(){ return G.passe(4); })); G.coupe(c); await G.passe(2); G.remet(); const r=await G.juste(18); juge(quand+', réseau '+c+' 2 s : la partie continue',r.ok&&/en course|recherche/.test(r.quoi),r); });
for(const quand of ['Recherche','Trouvee','Grille','Course'])ajoute('relance'+quand,async function(){ await G.joue(); await (quand==='Recherche'?G.passe(3):quand==='Trouvee'?G.jusque(function(e){ return e.trouve; },30):quand==='Grille'?G.jusque(function(e){ return e.on&&e.t0; },40):G.enCourse().then(function(){ return G.passe(4); })); NET.srv.tue(); G.dit('>>> SERVEUR RELANCÉ'); await G.passe(3); NET.srv=await Serveur({cartes:['nuages','ville','espace']}); const r=await G.juste(15); juge('serveur relancé pendant : '+quand,r.ok,r); });
/* ===== LES AUTRES PILOTES ===== */
const table=async function(n){ await G.joue(); const P=[]; for(let i=0;i<n;i++){ P.push(Pilote('P'+(i+1),31)); P[i].cherche(); } const e=await G.enCourse(); return P; };
ajoute('huit',async function(){ const P=await table(7),X=[...NET.srv.salles.values()][0]; juge('huit vrais pilotes : une seule salle, aucun bot',NET.srv.salles.size===1&&X.joueurs.size===8&&![...X.joueurs.values()].some(function(j){ return j.bot; })); await G.passe(6); P[0].meurt(); P[1].meurt(); G.explose(); await G.passe(.2); const e=await G.passe(6); const rg=[P[0],P[1]].map(function(p){ return p.elimines.find(function(m){ return m.id===p.id; }).rang; }).concat(G.serveurVoit().rang);
  juge('trois morts à la même image : trois places différentes, mon écran ÉLIMINÉ',new Set(rg).size===3&&e.mort,'rangs '+rg.join()+' '+JSON.stringify(e)); P.slice(2,6).forEach(function(p){ p.meurt(); }); const f=await G.jusque(function(e){ return e.ec==='muFin'&&!e.on; },15); juge('les autres tombent : la course finit, le même classement pour tous',!!f&&P.every(function(p){ return p.fin&&p.fin.classement.length===8; }),f); P.forEach(function(p){ p.part(); }); });
ajoute('tousTombent',async function(){ const pn0=G.etat().pn; const P=await table(7); await G.passe(5); P.forEach(function(p){ p.meurt(); }); const f=await G.jusque(function(e){ return e.ec==='muFin'&&!e.on; },15); juge('les sept autres tombent d\'un coup : je gagne, écran de victoire',!!f&&/VICTOIRE/.test(f.titre)&&f.pn===pn0+1,f||[G.serveurVoit(),G.etat()]); P.forEach(function(p){ p.part(); }); });
ajoute('tousPartent',async function(){ const P=await table(7); await G.passe(5); P.forEach(function(p){ p.part(); }); const f=await G.jusque(function(e){ return e.ec==='muFin'&&!e.on; },40); juge('les sept autres perdent leur réseau : je gagne après le délai de reprise',!!f&&/VICTOIRE/.test(f.titre),f); });
/* ===== LES GESTES ===== */
ajoute('abandonDecompte',async function(){ await G.joue(); await G.jusque(function(e){ return e.on&&e.t0; },40); await G.passe(2); G.ev("MULTI.sur.abandon();1"); await G.passe(.5); const e0=G.etat(); G.ev("MULTI.E.actions.muAbandOui();1"); const r=await G.juste(30); juge('ABANDONNER pendant le décompte : je sors de la course, rien ne reste bloqué',r.ok&&r.quoi!=='en course',[e0.ec,r]); });
ajoute('rejouerDeuxFois',async function(){ await G.joue(); await G.enCourse(); await G.passe(3); G.explose(); await G.jusque(function(e){ return e.ec==='muFin'&&!e.on; },40); G.ev("MULTI.E.actions.muRejouer();MULTI.E.actions.muRejouer();1"); const e=await G.jusque(G.roule,60); juge('REJOUER deux fois de suite : une seule salle, la course part',!!e&&NET.srv.salles.size===1,NET.srv.salles.size+' salle(s) '+JSON.stringify(G.etat())); });
ajoute('annuleRecherche',async function(){ for(let i=0;i<4;i++){ await G.joue(); await G.passe([0,.05,.4,3][i]); G.ev("MULTI.E.actions.muAnnuler();1"); await G.passe([0,.02,.1,0][i]); } await G.joue(); const e=await G.jusque(G.roule,60); juge('ANNULER puis JOUER aussitôt, quatre fois : une seule salle, la course part',!!e&&NET.srv.salles.size===1,NET.srv.salles.size+' salle(s) '+JSON.stringify(G.etat())); });
ajoute('pseudos',async function(){ const L=['','   ','ABCDEFGHIJKLMNOPQRSTUVWXYZ','😀😀😀😀😀😀😀😀','ABCDEFGHIJK😀','<img src=x onerror=1>','\u202eABC','a\u0000b\nc','👨‍👩‍👧‍👦👨‍👩‍👧‍👦','"\'&;<b>']; const o=[]; for(const p of L){ G.ev("document.getElementById('muPseudo').value="+JSON.stringify(p)+";1"); await G.joue(); await G.passe(.5); const e=G.etat(),X=NET.srv.salles.get(e.code),j=X&&X.joueurs.get(e.moi); o.push([p,j?j.pseudo:'REFUSÉ '+e.err]); G.ev("MULTI.E.actions.muAnnuler();1"); await G.passe(.3); }
  G.ev("document.getElementById('muPseudo').value='MOI';1"); juge('pseudos bizarres : tous entrent avec un nom propre',o.every(function(x){ return x[1]&&!/REFUSÉ/.test(x[1])&&x[1].length<=16&&!/[<>\u0000-\u001f\u202e]|[\ud800-\udbff](?![\udc00-\udfff])/.test(x[1]); }),JSON.stringify(o)); });
ajoute('jumeaux',async function(){ await G.joue(); const P=Pilote('MOI'); P.cherche(); const e=await G.enCourse(); await G.passe(5); const X=NET.srv.salles.get(G.etat().code),L=[...X.joueurs.values()].filter(function(j){ return !j.bot; }); juge('deux joueurs du même pseudo : deux pilotes distincts, tous deux en course',L.length===2&&L.every(function(j){ return j.vivant&&j.connecte; }),L.map(function(j){ return j.id+' '+j.pseudo; }).join()); P.part(); });
module.exports={W:W,NET:NET,EPREUVES:EPREUVES,Pilote:Pilote,Serveur:Serveur,Jeu:Jeu,ajoute:ajoute,juge:juge,jeu:function(){ return G; }};
if(require.main===module)(async function(){
  const L=QUI.split(',').reduce(function(a,q){ return a.concat(EPREUVES[q]?[q]:Object.keys(EPREUVES).filter(function(n){ return n.indexOf(q)===0; })); },[]); const t0=Date.now(); G=Jeu(''); console.log('jeu chargé en '+Math.round((Date.now()-t0)/1000)+' s, '+L.length+' épreuve(s) '+PLUS);
  for(const n of L){ const t=Date.now(),v0=W.t; Object.assign(NET,{etat:'ok',ms:20,gigue:0,tours:1,file:[]}); if(NET.srv)NET.srv.tue(); W.q.length=0; NET.srv=await Serveur({cartes:['nuages','ville','espace']}); G.fils.length=0; G.pannes.length=0; G.attente=[];
    G.ev("MULTI.quitter();MULTI.E.sortir&&MULTI.E.spectStop();MULTI.E.montre(null);MULTI.E.salle=null;MULTI.E.mort=false;MULTI.E.parti=false;MULTI.E.finVue=false;MULTI.E.attendFin=false;if(started){ paused=false; if(!gameOver){ try{ endGame(); }catch(e){} gameOver=true; } accueilRetour(); }1"); await G.passe(1);
    if(FIL)console.log('== '+n); try{ await EPREUVES[n](); }catch(e){ juge(n+' va au bout',false,String(e&&e.stack||e).slice(0,500)); } if(G.pannes.length)juge(n+' : aucune panne',false,G.pannes.slice(0,3).join(' / '));
    if(FIL)console.log('   ('+Math.round((W.t-v0)/1000)+' s de jeu en '+Math.round((Date.now()-t)/1000)+' s)'); }
  console.log(rates?'DES RATÉS : '+rates:'TOUT VERT'); process.exit(rates?1:0);
})();
