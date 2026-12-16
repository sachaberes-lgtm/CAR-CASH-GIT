/* ===== LES BOTS MIS À JOUR PAR LE SERVEUR (2026-12-16, session maj-bots-serveur : « les joueurs de l'App Store reçoivent les nouvelles versions des bots dès qu'elles sortent, par le serveur, sans nouvelle mise à jour sur l'App Store ») =====
   Ce que l'app sait des bots (la voiture d'un bot selon sa classe, son habit ; demain les pilotes eux-mêmes : leur JS et leurs poids) peut venir d'un PAQUET DE BOTS
   servi par le serveur de salles (cashcar-survivant, `GET /bots-app/manifeste.json` puis `GET /bots-app/f/<sha256>`, serveur-multi/bots-app.cjs ; publié par
   outils/multi/publier-bots-app.cjs). Seulement du JavaScript et des données, lus par la WebView déjà validée : aucun code natif (contrat Apple 3.3.1(B)).
   LE JOUEUR NE RISQUE RIEN : un paquet n'est pris que si
     · la SIGNATURE du manifeste (ECDSA P-256 / SHA-256, WebCrypto) est bonne pour la clé publique embarquée ici (BOTSMAJ.CLE ; la privée n'est jamais dans le dépôt) ;
     · son format et son CONTRAT (l'API qu'on lui donne) sont ceux de ce jeu ; son NUMÉRO est plus haut que tout ce qu'on a déjà pris (ni retour en arrière rejoué, ni paquet plus vieux que les bots embarqués) ;
     · chaque fichier a la TAILLE et l'EMPREINTE SHA-256 dites par le manifeste ; les données se lisent ; le code se compile ;
     · l'AUTOTEST passe : pour chaque classe et 48 aleas, une voiture qui existe dans CE jeu, un habit de SA table, la même réponse deux fois ; chaque pilote rend, sur sa
       vue étalon, exactement la réponse écrite dans le manifeste (des poids abîmés changent la réponse).
   Sinon : rien ne change, les bots embarqués restent (ceux de multi-coeur.js). Un paquet bien signé qui ne se bâtit pas (code, autotest, étalon) est noté (ccBotsMajRefus) et
   jamais retenté ; un fichier abîmé en route ou une signature fausse ne le sont pas (une coupure ou un tiers ne doivent pas pouvoir condamner un numéro) : on relira plus tard.
   En jeu, chaque réponse du paquet est encore contrôlée : une seule mauvaise réponse (ou une erreur) l'écarte pour de bon et les bots embarqués reprennent à l'instant.
   QUAND : le paquet gardé (ccBotsMaj) est revérifié au lancement ; le serveur est lu 6 s après le démarrage, puis au retour dans l'app (au plus une fois par 10 min) et
   toutes les 30 min. Un paquet neuf ne s'applique jamais pendant une salle ou une course (MULTI.salle / MULTI.on) : il attend qu'on en sorte.
   LE RETRAIT : un manifeste signé `retrait:true` (numéro neuf) remet les bots embarqués partout.
   Crochets : window.dbgBotsMaj() (l'état), dbgBotsMaj.verifier() (lire le serveur tout de suite), dbgBotsMaj.comparer(n) (paquet contre embarqués, n aleas par classe).
   `?botsmaj=0` : coupé ; `?botsmaj=<adresse>/` : un autre serveur (la signature reste exigée). Mode d'emploi : serveur-multi/bots-app/LISEZ-MOI.md. */
const BOTSMAJ={
  FORMAT:'bots-app-1',
  CONTRAT:1,               /* l'API donnée à logique.js (voir plus bas, apiPaquet) : un paquet d'un autre contrat est refusé */
  NUMERO0:0,               /* les bots embarqués dans ce jeu valent le paquet n° NUMERO0 : un paquet de numéro ≤ est ignoré (à monter quand on embarque une logique plus neuve) */
  CLE:'MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAE8hmlG0b9Y8mrJWDAq1NfIK7ziGNmKnDOcopQl8UEcWXXuqaCz9QlbdEgaFNyknp/5XjTy6DGng5zizcXdLPdhA==', /* clé publique (SPKI, base64) ; la privée : ~/.cashcar/bots-app/ sur le Mac de Sacha */
  MAX_OCTETS:3*1048576,    /* un paquet plus gros est refusé (localStorage) */
  ATTENTE_MS:9000,         /* une lecture du serveur plus longue est abandonnée (le serveur gratuit dort : on réessaiera plus tard) */
  GARDE_MS:2500,DELAI_MS:6000,RETOUR_MS:600000,TOUS_MS:1800000,
  LS:'ccBotsMaj',LS_REFUS:'ccBotsMajRefus',LS_PLANCHER:'ccBotsMajPlancher',
  actif:null,attente:null,etat:'embarque',journal:[],mes:{lectures:0,echecs:0,pannes:0},_luA:0,_enCours:null
};
(function(){
  const B=BOTSMAJ,q=location.search,P=/[?&]botsmaj=([^&]*)/.exec(q),coupe=P&&P[1]==='0';
  const dit=function(m){ B.journal.push(Math.round(performance.now())+' '+m); if(B.journal.length>60)B.journal.shift(); };
  const ls=function(k,v){ try{ if(v===undefined)return localStorage.getItem(k); if(v===null)localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} return null; };
  B.adresse=function(){
    if(P&&P[1]&&!coupe)return decodeURIComponent(P[1]).replace(/\/?$/,'/');
    const a=String(MULTI.ADRESSE||''); if(!a)return '';
    return a.replace(/^ws(s?):\/\//,'http$1://').replace(/\/+$/,'')+'/bots-app/';
  };
  const refus=function(){ try{ const r=JSON.parse(ls(B.LS_REFUS)||'[]'); return Array.isArray(r)?r:[]; }catch(e){ return []; } };
  const refuser=function(n,raison){ const r=refus(); if(r.indexOf(n)<0)r.push(n); ls(B.LS_REFUS,JSON.stringify(r.slice(-20))); dit('refusé n° '+n+' : '+raison); };
  const plancher=function(){ return Math.max(B.NUMERO0,(+ls(B.LS_PLANCHER))|0); };

  /* ----- les outils de la vérification ----- */
  const octets=function(b64){ const s=atob(b64),u=new Uint8Array(s.length); for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i); return u; };
  const hex=function(buf){ const u=new Uint8Array(buf); let s=''; for(let i=0;i<u.length;i++)s+=(u[i]<16?'0':'')+u[i].toString(16); return s; };
  const sub=function(){ const c=typeof crypto!=='undefined'&&crypto.subtle; if(!c)throw new Error('pas de WebCrypto'); return c; };
  let cleP=null;
  const signatureBonne=function(corps,sig){
    if(typeof corps!=='string'||typeof sig!=='string')return Promise.resolve(false);
    if(!cleP)cleP=sub().importKey('spki',octets(B.CLE),{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
    return cleP.then(function(k){ return sub().verify({name:'ECDSA',hash:'SHA-256'},k,octets(sig),new TextEncoder().encode(corps)); }).catch(function(){ return false; });
  };
  const empreinte=function(u8){ return sub().digest('SHA-256',u8).then(hex); };
  const avecDelai=function(url){
    const ac=typeof AbortController!=='undefined'?new AbortController():null,t=setTimeout(function(){ if(ac)ac.abort(); },B.ATTENTE_MS);
    return fetch(url,{cache:'no-store',signal:ac?ac.signal:undefined,credentials:'omit'}).then(function(r){ if(!r.ok)throw new Error('HTTP '+r.status); return r.arrayBuffer(); })
      .finally(function(){ clearTimeout(t); });
  };

  /* le manifeste : {corps,sig} → le corps lu et contrôlé (rejette en cas de doute) */
  const lireManifeste=function(man){
    if(!man||typeof man.corps!=='string'||typeof man.sig!=='string')return Promise.reject(new Error('manifeste illisible'));
    return signatureBonne(man.corps,man.sig).then(function(ok){
      if(!ok)throw new Error('signature fausse');
      const c=JSON.parse(man.corps);
      if(c.format!==B.FORMAT)throw new Error('format '+c.format);
      if(c.contrat!==B.CONTRAT)throw new Error('contrat '+c.contrat+' (ce jeu : '+B.CONTRAT+')');
      if(!Number.isInteger(c.numero)||c.numero<1)throw new Error('numéro');
      if(!Array.isArray(c.fichiers))throw new Error('fichiers');
      let tot=0; for(const f of c.fichiers){ if(!f||typeof f.f!=='string'||!/^[0-9a-f]{64}$/.test(f.h)||!Number.isInteger(f.o)||f.o<0)throw new Error('fichier mal décrit'); tot+=f.o; }
      if(tot>B.MAX_OCTETS)throw new Error('trop gros ('+tot+' o)');
      if(!c.retrait&&!c.fichiers.some(function(f){ return f.f===c.logique; }))throw new Error('pas de logique');
      return c;
    });
  };
  /* un fichier : sa taille et son empreinte, puis son texte (UTF-8 strict) */
  const fichierBon=function(f,u8){
    if(u8.length!==f.o)return Promise.reject(new Error(f.f+' : taille '+u8.length+' au lieu de '+f.o));
    return empreinte(u8).then(function(h){ if(h!==f.h)throw new Error(f.f+' : empreinte fausse'); return new TextDecoder('utf-8',{fatal:true}).decode(u8); });
  };

  /* ----- ce que le paquet voit du jeu (le CONTRAT 1) : des copies, rien de vivant ----- */
  const apiPaquet=function(donnees){
    const voitures=[]; for(let i=0;i<CARS.length;i++){ const c=CARS[i]; voitures.push(Object.freeze({maxKmh:c&&+c.maxKmh||0,retire:!!(c&&c.retire),forme:!!(c&&c.shape)})); }
    let cosm=null;
    if(typeof COSM!=='undefined'&&COSM){ cosm={}; for(const cat of ['peinture','aile','trainee'])cosm[cat]=Object.freeze((COSM[cat]||[]).map(function(d){ return Object.freeze(d?{id:d.id,r:d.r,retire:!!d.retire}:null); })); Object.freeze(cosm); }
    return Object.freeze({CLASSES:Object.freeze(MULTI.CLASSES.slice()),voitures:Object.freeze(voitures),cosm:cosm,hacher:MULTI.hacher,u01:MULTI.u01,donnees:donnees});
  };
  /* le bac : le texte est le corps d'une fonction ; les noms du dehors y valent undefined (la vraie garde est la signature : seul le Mac de Sacha signe) */
  const BAC=['window','document','fetch','XMLHttpRequest','WebSocket','localStorage','sessionStorage','indexedDB','navigator','location','Capacitor','self','globalThis','MULTI','SAVE','require','process'];
  const compiler=function(texte,noms){ /* eslint-disable-next-line no-new-func */ return Function.apply(null,noms.concat(BAC,['"use strict";\n'+texte])); };
  const geler=function(o){ return JSON.parse(JSON.stringify(o)); };

  B.voitOk=function(v){ const c=Number.isInteger(v)&&v>=0&&v<CARS.length?CARS[v]:null; return !!(c&&!c.retire&&c.shape); };
  B.habitOk=function(h){
    if(h===null)return true; if(!h||typeof h!=='object')return false;
    for(const cat of ['peinture','aile','trainee']){ const i=h[cat]; if(!Number.isInteger(i)||i<0)return false; if(i===0)continue;
      const L=typeof COSM!=='undefined'&&COSM&&COSM[cat]; if(!L||i>=L.length||!L[i]||L[i].retire)return false; }
    return true;
  };
  const ALEAS=(function(){ const L=[0,1,2,0x7fffffff,0xffffffff]; let x=0x9E3779B9; while(L.length<48){ x=(Math.imul(x^(x>>>15),2246822507)+0x6D2B79F5)>>>0; L.push(x); } return L; })();

  /* le paquet bâti et éprouvé : {numero, version, voitureDeClasse, habitBot, pilotes} ou une erreur */
  B.batir=function(c,textes){
    const t0=performance.now();
    const donnees=c.donnees?Object.freeze(JSON.parse(textes[c.donnees])):Object.freeze({});
    const L=compiler(textes[c.logique],['API'])(apiPaquet(donnees));
    if(!L||typeof L!=='object')throw new Error('la logique ne rend rien');
    const pk={numero:c.numero,version:String(c.version||c.numero),date:c.date,voitureDeClasse:null,habitBot:null,pilotes:{}};
    if(typeof L.voitureDeClasse==='function')pk.voitureDeClasse=L.voitureDeClasse;
    if(typeof L.habitBot==='function')pk.habitBot=L.habitBot;
    for(const cl of MULTI.CLASSES)for(const a of ALEAS){
      if(pk.voitureDeClasse){ const v=pk.voitureDeClasse(cl,a); if(!B.voitOk(v)||pk.voitureDeClasse(cl,a)!==v)throw new Error('autotest voiture '+cl+'/'+a+' → '+v); }
      if(pk.habitBot){ const h=pk.habitBot(cl,a); if(!B.habitOk(h)||JSON.stringify(pk.habitBot(cl,a))!==JSON.stringify(h))throw new Error('autotest habit '+cl+'/'+a); }
    }
    for(const p of (c.pilotes||[])){
      const m={exports:{}}; compiler(textes[p.f],['module','exports'])(m,m.exports); const E=m.exports;
      if(!E||typeof E.decide!=='function')throw new Error('pilote '+p.niveau+' sans decide');
      if(!p.etalon)throw new Error('pilote '+p.niveau+' sans étalon');
      const r=E.decide(geler(p.etalon.vue),{}),rr=r===undefined?null:geler(r);
      if(JSON.stringify(rr)!==JSON.stringify(p.etalon.attendu))throw new Error('pilote '+p.niveau+' : réponse à l\'étalon différente (poids abîmés ?)');
      pk.pilotes[p.niveau]={id:p.id,nom:E.nom,profil:E.profil?geler(E.profil):null,decide:E.decide};
    }
    pk.autotestMs=Math.round((performance.now()-t0)*10)/10;
    return pk;
  };

  /* ----- prendre, garder, écarter ----- */
  const occupe=function(){ return !!(MULTI.on||MULTI.salle||B._salleBanc); }; /* _salleBanc : dbgBotsMaj.salle(true), le banc fait comme si une salle était ouverte */
  const poser=function(pk){ B.actif=pk; B.attente=null; B.etat=pk?'paquet':'embarque'; dit(pk?'actif : n° '+pk.numero+' ('+pk.version+')':'actif : bots embarqués'); };
  const prendre=function(pk){ if(occupe()){ B.attente={pk:pk}; dit('n° '+(pk?pk.numero:'retrait')+' attend la fin de la salle'); } else poser(pk); };
  setInterval(function(){ if(B.attente&&!occupe())poser(B.attente.pk); },2000);
  B.panne=function(quoi,e){
    const pk=B.actif; if(!pk)return; B.mes.pannes++;
    refuser(pk.numero,'panne en jeu ('+quoi+(e&&e.message?' : '+e.message:'')+')');
    try{ const g=JSON.parse(ls(B.LS)||'null'); if(g&&g.n===pk.numero)ls(B.LS,null); }catch(e2){ ls(B.LS,null); }
    B.actif=null; B.attente=null; B.etat='embarque'; dit('retour aux bots embarqués');
  };

  /* ----- les deux portes du jeu : le paquet s'il répond juste, sinon les bots embarqués ----- */
  const V0=MULTI.voitureDeClasse,H0=MULTI.habitBot;
  B.embarques={voitureDeClasse:V0,habitBot:H0};
  MULTI.voitureDeClasse=function(classe,alea){
    const pk=B.actif;
    if(pk&&pk.voitureDeClasse){ try{ const v=pk.voitureDeClasse(String(classe),alea>>>0); if(B.voitOk(v))return v; B.panne('voiture',new Error('réponse '+v)); }catch(e){ B.panne('voiture',e); } }
    return V0.apply(this,arguments);
  };
  MULTI.habitBot=function(classe,alea){
    const pk=B.actif;
    if(pk&&pk.habitBot&&typeof COSM!=='undefined'){ try{ const h=pk.habitBot(String(classe),alea>>>0); if(B.habitOk(h))return h; B.panne('habit',new Error('réponse hors table')); }catch(e){ B.panne('habit',e); } }
    return H0.apply(this,arguments);
  };
  /* un pilote du paquet (null : aucun ; les bots embarqués n'en ont pas, ils roulent sur le serveur) ; ses erreurs écartent le paquet */
  B.pilote=function(niveau){
    const pk=B.actif,p=pk&&pk.pilotes[niveau]; if(!p)return null;
    return {id:p.id,nom:p.nom,profil:p.profil,decide:function(vue,m){ try{ return p.decide(vue,m); }catch(e){ B.panne('pilote '+niveau,e); return {}; } }};
  };

  /* ----- le paquet gardé, revérifié au lancement (signature, empreintes, autotest : rien n'est cru sur parole, même ici) ----- */
  const relireGarde=function(){
    let g=null; try{ g=JSON.parse(ls(B.LS)||'null'); }catch(e){}
    if(!g||!g.man||!g.textes){ if(ls(B.LS))ls(B.LS,null); return Promise.resolve(); }
    return lireManifeste(g.man).then(function(c){
      if(c.numero<=B.NUMERO0)throw new Error('plus vieux que les bots embarqués');
      if(refus().indexOf(c.numero)>=0)throw new Error('déjà refusé');
      return Promise.all(c.fichiers.map(function(f){ const t=g.textes[f.f]; if(typeof t!=='string')throw new Error(f.f+' manque'); return fichierBon(f,new TextEncoder().encode(t)); }))
        .then(function(){ const pk=B.batir(c,g.textes); poser(pk); });
    }).catch(function(e){ ls(B.LS,null); dit('paquet gardé écarté : '+(e&&e.message)); });
  };

  /* ----- lire le serveur ----- */
  B.verifier=function(){
    if(B._enCours)return B._enCours;
    const base=B.adresse(); if(coupe||!base){ B.etat=B.actif?B.etat:'embarque'; return Promise.resolve('coupé'); }
    B._luA=Date.now(); B.mes.lectures++;
    const t0=performance.now();
    const p=avecDelai(base+'manifeste.json?t='+Date.now()).then(function(buf){
      let man; try{ man=JSON.parse(new TextDecoder().decode(buf)); }catch(e){ throw new Error('manifeste illisible'); }
      return lireManifeste(man).then(function(c){
        const actuel=Math.max(plancher(),B.actif?B.actif.numero:0,B.attente&&B.attente.pk?B.attente.pk.numero:0);
        if(c.numero<=actuel)return 'à jour (n° '+c.numero+')';
        if(refus().indexOf(c.numero)>=0)return 'n° '+c.numero+' déjà refusé';
        if(c.retrait){ ls(B.LS,null); ls(B.LS_PLANCHER,String(c.numero)); prendre(null); return 'retrait n° '+c.numero; }
        const textes={};
        return Promise.all(c.fichiers.map(function(f){ return avecDelai(base+'f/'+f.h).then(function(b){ return fichierBon(f,new Uint8Array(b)); }).then(function(t){ textes[f.f]=t; }); }))
          .then(function(){
            let pk; try{ pk=B.batir(c,textes); }catch(e){ refuser(c.numero,e&&e.message); throw e; }
            ls(B.LS_PLANCHER,String(c.numero));
            try{ localStorage.setItem(B.LS,JSON.stringify({n:c.numero,man:man,textes:textes})); }catch(e){ dit('pas gardé (place) : servi pour cette fois'); }
            prendre(pk); return (B.attente?'reçu (attend la fin de la salle) n° ':'pris n° ')+c.numero+' ('+pk.version+')';
          }); /* un fichier abîmé en route (empreinte, taille) n'est PAS mis sur la liste des refus : on réessaiera ; seul un paquet signé qui échoue à se bâtir l'est */
      });
    }).then(function(r){ B.mes.dernier={ok:true,r:r,ms:Math.round(performance.now()-t0)}; dit('serveur : '+r); return r; },
            function(e){ B.mes.echecs++; B.mes.dernier={ok:false,r:String(e&&e.message||e),ms:Math.round(performance.now()-t0)}; dit('serveur : échec — '+(e&&e.message)); return 'échec : '+(e&&e.message); })
      .finally(function(){ B._enCours=null; });
    B._enCours=p; return p;
  };

  /* la comparaison du banc : le paquet actif contre les bots embarqués, n aleas par classe (identiques = le paquet ne change pas les bots) */
  B.comparer=function(n){
    const pk=B.actif,r={voitures:0,voituresEgales:0,habits:0,habitsEgaux:0};
    if(!pk)return r; let x=12345;
    for(const cl of MULTI.CLASSES)for(let i=0;i<(n||500);i++){ x=(Math.imul(x,1103515245)+12345)>>>0; const a=x;
      if(pk.voitureDeClasse){ r.voitures++; if(pk.voitureDeClasse(cl,a)===V0(cl,a))r.voituresEgales++; }
      if(pk.habitBot&&typeof COSM!=='undefined'){ r.habits++; if(JSON.stringify(pk.habitBot(cl,a))===JSON.stringify(H0(cl,a)))r.habitsEgaux++; } }
    return r;
  };

  window.dbgBotsMaj=function(){ const pk=B.actif; return {etat:B.etat,adresse:B.adresse(),actif:pk?{numero:pk.numero,version:pk.version,autotestMs:pk.autotestMs,pilotes:Object.keys(pk.pilotes)}:null,
    attente:B.attente?(B.attente.pk?B.attente.pk.numero:'retrait'):null,plancher:plancher(),refus:refus(),mes:JSON.parse(JSON.stringify(B.mes)),journal:B.journal.slice(-20)}; };
  window.dbgBotsMaj.salle=function(on){ B._salleBanc=!!on; return occupe(); };
  window.dbgBotsMaj.verifier=B.verifier; window.dbgBotsMaj.comparer=B.comparer; window.dbgBotsMaj.pilote=B.pilote;
  window.dbgBotsMaj.voiture=function(c,a){ return MULTI.voitureDeClasse(c,a); }; window.dbgBotsMaj.habit=function(c,a){ return MULTI.habitBot(c,a); };

  if(coupe){ B.etat='coupe'; return; }
  /* (démarrage de l'iPhone) rien pendant le démarrage : le paquet gardé est revérifié 2,5 s après (≈ 10 ms de calcul, mesuré au banc), le serveur lu 6 s plus tard */
  B.pret=new Promise(function(ok){ setTimeout(ok,B.GARDE_MS); }).then(relireGarde).then(function(){ return new Promise(function(ok){ setTimeout(ok,B.DELAI_MS); }); }).then(B.verifier);
  setInterval(function(){ if(!document.hidden)B.verifier(); },B.TOUS_MS);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden&&Date.now()-B._luA>B.RETOUR_MS)B.verifier(); });
})();
