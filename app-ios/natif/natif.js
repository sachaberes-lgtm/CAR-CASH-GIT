/* CASH CAR — LA COLLE NATIVE (app iOS Capacitor, branche ios-capacitor).
   preparer-www.js copie ce fichier dans www/ et le charge en TOUT PREMIER dans www/index.html (juste après <meta charset>),
   avant le moindre script du jeu. Hors de l'app (navigateur, Vercel, portails), il ne fait RIEN : la garde ci-dessous sort.
   Le jeu sait déjà vivre sous Capacitor (window.Capacitor) : copie de la sauvegarde dans Preferences (P0-03, SAVE.flush),
   service worker et mise à jour toute seule coupés, plein écran natif, vibrations par le plugin Haptics. Ce fichier ajoute
   ce que le jeu ne fait pas lui-même :
   1. le rendu natif : barre d'état cachée, pas de rebond, pas de zoom, pas de sélection ni de loupe, fond sombre sous la page ;
   2. le service worker coupé PAR CONSTRUCTION (register refuse, les anciens sont désinscrits) ;
   3. aucun lien qui sort de l'app (la garde native GardeNavigation.swift fait la même chose côté iOS) ;
   4. le son débloqué au premier toucher, et relancé après un appel ou Siri (état « interrupted ») — sans jamais rallumer
      un contexte que le JEU a mis en veille lui-même (son coupé, pause) ;
   5. l'écran de lancement natif retiré dès que le jeu a peint son propre écran ;
   6. en version DEBUG seulement (Xcode ▶) : chaque requête qui sortirait de l'app est écrite dans la console de Xcode,
      plus un bilan à 15 s et à 60 s — c'est le banc du « mode hors ligne ». La version App Store n'écrit rien ;
   7. les mises à jour en direct du jeu (sans l'App Store), placées avant le 6 qui s'arrête hors DEBUG. */
(function(){
  'use strict';
  var C=window.Capacitor;
  if(!C||typeof C.isNativePlatform!=='function'||!C.isNativePlatform())return; // navigateur : rien
  var P=C.Plugins||{}, DEBUG=!!C.DEBUG, ICI=location.origin; // capacitor://localhost
  var dit=function(){if(DEBUG)try{console.log.apply(console,['[natif]'].concat([].slice.call(arguments)));}catch(e){}};
  document.documentElement.classList.add('natif');
  /* ---- 0. LE BANC iPHONE (2026-11-07, passe 3 P7) : preparer-www.js --banc "<scénario>" remplace BANC par le scénario (aussi écrit dans www/banc.json) ;
     banc-iphone.js (dans le jeu) joue alors toute seule le protocole et note tout dans la boîte noire. Une app normale EFFACE le drapeau (le localStorage survit aux mises à jour). */
  var BANC=null; /*@BANC@*/
  try{if(BANC)localStorage.setItem('ccBancAuto',JSON.stringify(BANC));else localStorage.removeItem('ccBancAuto');}catch(e){}
  /* ---- 0 bis. DES INTERRUPTEURS DANS L'APP (2026-11-07, passe 3) : preparer-www.js --qs "&gouv=max&img=max" remplace QS ; la page de l'app est capacitor://localhost SANS query : on pose la query avant les scripts du jeu (natif.js est chargé en premier), tous les /[?&]x=/.test(location.search) la voient. Sans --qs : rien. */
  var QS=null; /*@QS@*/
  /* (2026-11-13, ios-fond) LE BANC DE CHALEUR, PILOTÉ DU MAC. Une app de DEV lancée par `devicectl … process launch` avec la variable CC_QS (JeuViewController.poseScriptDebut la pose dans
     `window.__ccQSsup`, build Debug seulement) reçoit des interrupteurs EN PLUS de ceux cuits par --qs : un seul build, tous les essais. `chaleur=vide` : page noire, rien ne tourne (le plancher :
     écran + système). `chaleur=accueil|course|pause` : le jeu se conduit seul (crochets dbg*), SANS toucher à la sauvegarde du joueur (`__ccBancChaleur` → SAVE.neuf : rien de lu, rien d'écrit)
     et sans son (le contexte audio ne démarre jamais) sauf `chalson=1`. Une app normale n'a ni la variable ni rien de tout cela. */
  try{if(window.__ccQSsup)QS=(QS||'')+String(window.__ccQSsup);}catch(e){}
  try{if(QS&&!location.search)history.replaceState(null,'',location.pathname+'?'+String(QS).replace(/^[?&]/,''));}catch(e){}
  /* (2026-11-17, lot qualité MESURE-RAFALES) LA SONDE NATIVE : dans l'app de mesure (`perfrec=2`) seulement, le côté natif (JeuViewController.swift, SondeNatif) bat chaque seconde —
     pression mémoire, sentinelle Swift, retard du battement — dans window.__ccSw (boîte de vol, M[24-26]). `sans=sondenatif` la laisse éteinte. Une app normale n'envoie rien. */
  /* (2026-11-18, lot qualité sondecalme — vol 1118-0416, build 121) LA SONDE CALME : la sentinelle Swift ne tourne plus sur le fil principal de l'app (« go:fond », voir
     SondeNatif « LA SONDE CALME »), et le pouls Debug (rAF permanent + elementFromPoint toutes les 4 s, en bas de ce fichier) se tait. `?sans=sondecalme` : tout comme avant
     (« go » : l'ancien battement sur .main, le pouls). `?sondemain=1` : seulement le coût natif d'avant (battement sur .main + pouls), la mesure corrigée de la page gardée —
     le contrôle A/B du vol. `?pouls=1` : le pouls seul. */
  var SONDE_AVANT=/[?&]sans=[^&]*sondecalme/.test(location.search)||/[?&]sondemain=1\b/.test(location.search);
  try{if(/[?&]perfrec=2\b/.test(location.search)&&!/[?&]sans=[^&]*sondenatif/.test(location.search))window.webkit.messageHandlers.ccSonde.postMessage(SONDE_AVANT?'go':'go:fond');}catch(e){}
  var CHAL=null;try{CHAL=(/[?&]chaleur=(\w+)/.exec(location.search)||[])[1]||null;}catch(e){}
  /* (2026-11-17, banc fiable) LE BATTEMENT : toutes les 10 s, une ligne « CCBANC … » part dans le journal du téléphone (JeuViewController.swift, BancBattement, Debug + CC_QS : NSLog,
     le côté natif y ajoute th= eco= branché= batterie= autreSon=, et écrit « CCBANC état=muet » si la page se tait 25 s : page morte). Le Mac la lit par `pymobiledevice3 syslog live`. */
  /* (2026-12-13, optimisation-ultime) LE MÊME BATTEMENT DANS LA CONSOLE : `devicectl device process launch --console` rend la console de l'app au Mac, même quand l'iPhone n'est joint
     que par le réseau (pas de usbmux, donc pas de `pymobiledevice3 syslog`). `chalbat=5` : la période en secondes (10 par défaut). `dbgBancPlus` (le jeu) y ajoute les images lentes
     (h= : intervalles entre images dessinées ≤20/≤36/≤52/≤70/≤110/>110 ms), la pire image, les appels de dessin par image, la mémoire GPU, le cran du pilote, l'état thermique, le multi. */
  var bat=function(o){var t='';for(var k in o)t+=k+'='+String(o[k]).replace(/\s+/g,'_')+' ';try{window.webkit.messageHandlers.ccBanc.postMessage(t);}catch(e){}if(DEBUG)try{console.log('CCBANC '+t);}catch(e){}};
  var BAT_S=10;try{BAT_S=Math.max(2,Math.min(60,+((/[?&]chalbat=(\d+)/.exec(location.search)||[])[1]||10)));}catch(e){}
  if(CHAL)setInterval(function(){try{
    if(CHAL==='vide'){bat({'état':'vide'});return;}
    var e=typeof window.dbgBancEtat==='function'?window.dbgBancEtat():null;if(!e){bat({'état':'charge'});return;}
    var fr0=bat.fr==null?e.fr:bat.fr,t0=bat.t||Date.now();bat.fr=e.fr;bat.t=Date.now();
    var ips=Math.round((e.fr-fr0)*1000/Math.max(1,Date.now()-t0)*10)/10;
    var o={'état':e.etat,mode:e.mode,carte:e.carte,'météo':e.meteo,moteur:e.moteur,'km/h':e.kmh,ips:ips,ms:e.ms,rendu_ms:Math.round(e.rendu_ms/Math.max(1,(e.fr-fr0))*10)/10,QL:e.ql,DPR:e.dpr,cad:e.cad,zones:e.zones};
    try{var pl=typeof window.dbgBancPlus==='function'?window.dbgBancPlus():null;if(pl)for(var kp in pl)o[kp]=pl[kp];}catch(x){}
    bat(o);
  }catch(x){bat({'état':'erreur',x:String(x&&x.message||x).slice(0,60)});}},BAT_S*1000);
  if(CHAL&&DEBUG){addEventListener('error',function(e){try{console.log('CCBANC état=erreur-js x='+String(e&&e.message||'?').slice(0,120).replace(/\s+/g,'_')+' l='+((e&&e.lineno)|0));}catch(x){}});
    addEventListener('unhandledrejection',function(e){try{console.log('CCBANC état=promesse-rejetée x='+String(e&&e.reason&&(e.reason.message||e.reason)||'?').slice(0,120).replace(/\s+/g,'_'));}catch(x){}});}
  if(CHAL==='pub'){ /* (2026-11-24) le banc de la pub : son état au journal, et les pubs de test muettes (voir plus bas, CHAL==='pub') */
    addEventListener('error',function(e){bat({'état':'erreur-js',x:String(e&&e.message||'?').slice(0,90),l:(e&&e.lineno)|0,f:String(e&&e.filename||'').split('/').pop().slice(0,24)});});
    addEventListener('unhandledrejection',function(e){bat({'état':'promesse-rejetée',x:String(e&&e.reason&&(e.reason.message||e.reason)||'?').slice(0,90)});});
    try{var AM9=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.AdMob;if(AM9&&!/[?&]chalson=1/.test(location.search))AM9.setApplicationMuted({muted:true});}catch(e){}
    setInterval(function(){try{if(typeof window.dbgPub!=='function'){bat({'état':'pub-charge'});return;}var p9=window.dbgPub(),a9=p9.admob,c9=typeof window.dbgChance==='function'?window.dbgChance():{};
      bat({'état':'pub',app:p9.app,init:a9.init,consent:a9.consent,permis:a9.permis,choix:a9.choix,video:a9.recompense,entre:a9.entre,vues:a9.n,pleins:a9.nEntre,sens:a9.sens,erreur:a9.erreur,essais:a9.essais,dernier:a9.etat,dispo:p9.dispo,
        silence:!!(p9.on||p9.entre.on),cpt:p9.entre.n,eternelle:p9.pubs,fin:!!c9.gameOver,offre:!!c9.ok,reprise:!!c9.used,t:c9.t,banque:c9.bank});}catch(x){bat({'état':'pub-erreur',x:String(x&&x.message||x).slice(0,60)});}},2000);}
  if(CHAL==='vide'){try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}
    try{document.write('<body style="margin:0;background:#000"><plaintext style="display:none">');}catch(e){} /* tout ce qui suit dans la page devient du texte : aucun script du jeu ne tourne */
    setInterval(function(){try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}},2000);return;}
  if(CHAL){window.__ccBancChaleur=1;
    if(!/[?&]chalson=1/.test(location.search)){try{var ACx=window.AudioContext||window.webkitAudioContext;if(ACx)ACx.prototype.resume=function(){return Promise.resolve();};}catch(e){}
      try{HTMLMediaElement.prototype.play=function(){return Promise.resolve();};}catch(e){}}
    var chT0=0,chP=0;
    setInterval(function(){try{
      if(typeof window.dbgState!=='function')return;
      var sp=document.getElementById('splash');if(sp)sp.remove();
      try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}
      /* les réglages d'essai : chaldpr=0.5 (plafond de résolution forcé, repris si le gouverneur le change) · chalrendu=0 (plus aucun dessin 3D : il reste le script) */
      try{var mD=/[?&]chaldpr=([\d.]+)/.exec(location.search);if(mD&&typeof window.dbgBancDpr==='function')window.dbgBancDpr(+mD[1]);}catch(e){} /* (17/11) par crochet : curDPR n'est pas visible d'ici. Reposé à chaque tour (une seule fois, build 1195, le plafond se perdait au départ de la course) ; le crochet ne touche à rien si le plafond est déjà le bon */
      try{if(/[?&]chalrendu=0/.test(location.search)&&!window.__chR&&typeof window.dbgBancSansRendu==='function'){window.__chR=1;window.dbgBancSansRendu();}}catch(e){}
      try{if(/[?&]chalhud=0/.test(location.search)&&typeof window.dbgBancSansHud==='function')window.dbgBancSansHud(true);}catch(e){}
      try{var mC=/[?&]carte=(\w+)/.exec(location.search),mM=/[?&]meteo=(\w+)/.exec(location.search);if(mC&&typeof window.dbgBancCarte==='function')window.dbgBancCarte(mC[1],mM?mM[1]:null);}catch(e){} /* (17/11) la même carte et la même météo à chaque portail */
      if(CHAL==='accueil')return;
      if(CHAL==='pub'){ /* (2026-11-24, la pub AdMob) LE BANC DE LA PUB AU SIMULATEUR (Debug + CC_QS « &chaleur=pub », jamais une app normale) : la caisse roule seule
           (auto-école passée), meurt au bout de `pubmort` s (25 par défaut, la partie vieillie à `pubt` s : 30 par défaut, 130 pour la pub « partie > 2 min »,
           800 $ pour que le ×2 soit dû) ; à l'écran de fin RIEN n'est touché : le testeur touche lui-même CONTINUER, ×2, REJOUER, comme un joueur.
           Les pubs de test de Google sont muettes (setApplicationMuted) ; l'état de la pub part au journal toutes les 2 s (« CCBANC état=pub … »). */
        try{window.dbgTuto('permis');}catch(e){}
        var s9=window.dbgState();
        if(!s9.started){chT0=0;window.dbgJouer();return;}
        if(s9.gameOver){chT0=0;return;}
        if(!chT0)chT0=Date.now();
        var c9=typeof window.dbgChance==='function'?window.dbgChance():{};
        if(c9.mode!=='drive'){window.dbgAuto(false);return;} /* l'explosion, la chute, la reprise : le pilote ne touche à rien (il n'a jamais connu la mort : le banc de chaleur est immortel) */
        window.dbgAuto(true,0,{});
        var qM=+((/[?&]pubmort=(\d+)/.exec(location.search)||[])[1]||25),qT=+((/[?&]pubt=(\d+)/.exec(location.search)||[])[1]||30);
        if(Date.now()-chT0>qM*1000){chT0=Date.now();try{window.dbgChance('t',qT);window.dbgChance('$',800);window.dbgChance('mort');}catch(e){}}
        return;}
      try{window.dbgTuto('permis');}catch(e){}
      if(CHAL==='multi'){ /* (2026-12-13, optimisation-ultime) LE BANC DU SURVIVANT SUR LE VRAI iPHONE (Debug + CC_QS « &chaleur=multi&essai=1&bots=7 », jamais une app normale) :
           l'intro passée toute seule, l'essai en un clic de multi-ecrans.js crée la salle au pseudo ESSAI, y met les bots et lance ; ici le pilote automatique conduit
           dès que la course est là (immortel aux obstacles sauf `chalmortel=1` : le couperet du serveur, lui, élimine toujours le dernier). UNE course par lancement de l'app. */
        try{if(typeof window.dbgTuto==='function')window.dbgTuto('fait');}catch(e){} /* (2026-12-13, opti-banc-iphone) AVANT l'intro : la sauvegarde neuve (__ccBancChaleur) n'a pas fait l'auto-école ; sans ça le toucher de l'intro lançait la leçon puis l'écran de fin, et l'essai attendait « école » pour toujours */
        try{var I9=window.__ccIntroAuto;if(I9&&!I9.fini()){if(!I9.lance())I9.lancer();else if(I9.pret())I9.tapBoule();}}catch(e){}
        var m9=null;try{m9=window.dbgMulti&&window.dbgMulti();}catch(e){}
        if(m9&&m9.on&&m9.jeu&&m9.jeu.parti&&!m9.jeu.fini){
          try{if(!/[?&]chalmortel=1/.test(location.search))window.dbgImmortel(true);}catch(e){}
          if(m9.jeu.mode==='drive'||m9.jeu.mode==='fly')window.dbgAuto(true,0,{vol:true,nit:2});
        }
        return;}
      try{var I8=window.__ccIntroAuto;if(I8&&!I8.fini()){if(!I8.lance())I8.lancer();else if(I8.pret())I8.tapBoule();return;}}catch(e){} /* (2026-12-13) l'intro d'abord : lancée sous la course, elle la figeait à ~25 s (__introCouvre) */
      try{window.dbgImmortel(true);}catch(e){}
      try{if(/[?&]chalpal=1/.test(location.search)&&typeof window.dbgBancPal==='function')window.dbgBancPal(true);}catch(e){}
      var st=window.dbgState();
      if(!st.started||st.gameOver){chT0=0;chP=0;window.dbgJouer();return;}
      if(!chT0)chT0=Date.now();
      /* (2026-12-13) `chalmort=150` : la course finit toute seule au bout de 150 s (une vraie mort), puis repart : la boîte de vol (`perfrec=2`) ne range une course qu'à sa fin,
         et un lancement suivant par `--terminate-existing` tue l'app sans la laisser ranger. Chaque tour de 150 s donne donc une course relue par outils/banc-perf/lire-vol.sh. */
      try{var mM9=+((/[?&]chalmort=(\d+)/.exec(location.search)||[])[1]||0);if(mM9>=20&&Date.now()-chT0>mM9*1000&&st.mode==='drive'){chT0=Date.now();window.dbgAuto(false);window.dbgImmortel(false);if(typeof window.dbgBoom==='function')window.dbgBoom();return;}}catch(e){}
      if(CHAL==='pause'){if(!st.paused&&!chP&&Date.now()-chT0>25000){chP=1;window.__panBascule();}return;}
      if(/[?&]challent=1/.test(location.search))window.dbgAuto(true,0,{}); /* la conduite calme : ni nitro ni vol */
      else window.dbgAuto(true,0,{vol:true,nit:2});
    }catch(e){}},1500);}
  /* (2026-11-12, ios-ultime) L'ENREGISTREUR DE MESURE NE SURVIT PAS À L'APP DE MESURE : `ccPerfRecOn` (boîte de vol ?perfrec=2, enregistreur ?perfrec=1) reste dans le localStorage après une mise à jour ; une app construite sans `perfrec` dans --qs l'efface, comme le drapeau du banc. */
  try{if(!QS||!/perfrec=/.test(String(QS))){localStorage.removeItem('ccPerfRecOn');var nBV=+(localStorage.getItem('ccBVn')||0);if(nBV){for(var kBV=Math.max(0,nBV-300);kBV<nBV;kBV++)localStorage.removeItem('ccBV'+kBV);localStorage.removeItem('ccBVn');}} /* (2026-11-13) …et les courses de la boîte de vol s'en vont avec lui : elles partagent les ≈ 5 Mo de stockage de la sauvegarde */}catch(e){}

  /* ---- 1. LE RENDU NATIF ---- (la page du jeu est déjà en position fixe : on ne fait que fermer les fuites) */
  try{var st=document.createElement('style');st.id='natifCss';
    st.textContent='html,body{background:#000;overscroll-behavior:none;-webkit-text-size-adjust:100%;text-size-adjust:100%;'+
      '-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}'+
      'input,textarea,[contenteditable]{-webkit-user-select:text;user-select:text}';
    (document.head||document.documentElement).appendChild(st);}catch(e){}
  var barre=function(){try{if(P.StatusBar)P.StatusBar.hide();}catch(e){}};
  barre(); // Info.plist la cache déjà au lancement (UIStatusBarHidden) ; ceci la garde cachée au retour d'arrière-plan
  document.addEventListener('visibilitychange',function(){if(!document.hidden)barre();});

  /* ---- 2. PAS DE SERVICE WORKER DANS L'APP ---- (le jeu ne l'enregistre déjà plus sous Capacitor : ceindre et bretelles) */
  try{var sw=navigator.serviceWorker;
    if(sw){sw.register=function(){return Promise.reject(new Error('service worker coupé dans l’app'));};
      if(sw.getRegistrations)sw.getRegistrations().then(function(rs){rs.forEach(function(r){r.unregister();});}).catch(function(){});}
  }catch(e){}

  /* ---- 2 bis. LES FICHIERS SON LUS PAR fetch (2026-11-09, debug iOS au simulateur) ----
     Capacitor sert les fichiers MÉDIA de l'app (m4a, mp3, mp4… : WebViewAssetHandler.swift) sans statut HTTP quand la requête n'a pas
     de plage : fetch() reçoit alors status 0, donc r.ok === false, alors que le fichier est là et complet. Tout chargeur du jeu qui
     écrit « if(!r.ok) throw » croit le fichier absent, dans l'app SEULEMENT : les sons de la mort repassaient par l'ancien chemin
     <audio> (waCharge), et le lecteur à paliers de la musique (pouce-bleu-jeu.js, `lit`) refusait chaque fichier. Ici, une réponse
     locale à statut 0 est rendue avec le statut 200 (même corps, mêmes en-têtes). Un fichier vraiment absent répond 404 : inchangé. */
  try{var fetch0=window.fetch;
    if(fetch0)window.fetch=function(u){
      var p=fetch0.apply(this,arguments),a=typeof u==='string'?u:String((u&&u.url)||'');
      if(/^[a-z][a-z0-9+.-]*:/i.test(a)&&a.indexOf(ICI)!==0)return p; // une autre origine : on n'y touche pas
      return p.then(function(r){
        if(r&&r.status===0&&r.type!=='opaque'&&r.type!=='error'&&r.type!=='opaqueredirect'){
          try{return new Response(r.body,{status:200,statusText:'OK',headers:r.headers});}catch(e){}}
        return r;});};
  }catch(e){}

  /* ---- 3. AUCUN LIEN QUI SORT DE L'APP ---- */
  var interne=function(u){try{return new URL(u,location.href).origin===ICI;}catch(e){return false;}};
  document.addEventListener('click',function(e){
    var a=e.target&&e.target.closest&&e.target.closest('a[href]');if(!a)return;
    var h=a.getAttribute('href')||'';if(h.charAt(0)==='#')return;
    if(a.target==='_blank'||!interne(a.href)){e.preventDefault();e.stopPropagation();dit('lien bloqué',a.href);}
  },true);
  document.addEventListener('submit',function(e){var f=e.target;
    if(f&&f.action&&!interne(f.action)){e.preventDefault();dit('formulaire bloqué',f.action);}},true);
  var wo=window.open;
  window.open=function(u){if(u&&!interne(String(u))){dit('window.open bloqué',u);return null;}return wo.apply(window,arguments);};

  /* ---- 4. LE SON DÉBLOQUÉ AU PREMIER TOUCHER ----
     Chaque contexte audio créé (le jeu, la musique GLISSE, la banque de sons) est retenu. Au toucher, un contexte qui dort
     SANS que le jeu l'ait endormi (politique d'autoplay, ou « interrupted » après un appel) est relancé, et reçoit une fois un
     échantillon muet (le vieux déverrouillage d'iOS). Un contexte que le jeu a mis en veille (suspend : son coupé, pause) n'est
     jamais touché : c'est le jeu qui le réveillera. */
  var AC0=window.AudioContext||window.webkitAudioContext,CTX=[],baisseT=0; // baisseT : l'heure où le fondu de sortie (4 ter) a commencé, 0 = sortie à plein
  if(AC0)try{
    var AC=function(){var c=Reflect.construct(AC0,arguments,new.target||AC);CTX.push(c);return c;};
    AC.prototype=AC0.prototype;Object.setPrototypeOf(AC,AC0);
    var su=AC0.prototype.suspend,re=AC0.prototype.resume;
    /* (SON-CYCLE) un suspend() demandé pendant le FONDU DE SORTIE (4 ter) attend la fin du fondu (≤ 100 ms) : le jeu endort son contexte sec dès `hidden` (init.js, visibilitychange) */
    AC0.prototype.suspend=function(){this.__ccVeille=true;var me=this,args=arguments,reste=baisseT?baisseT+100-Date.now():0;
      if(reste>0&&reste<=100)return new Promise(function(ok){setTimeout(function(){ok(me.__ccVeille&&me.state==='running'?su.apply(me,args):undefined);},reste);});
      return su.apply(this,arguments);};
    AC0.prototype.resume=function(){this.__ccVeille=false;return re.apply(this,arguments);};
    window.AudioContext=AC;if(window.webkitAudioContext)window.webkitAudioContext=AC;
  }catch(e){dit('déverrouillage audio indisponible',e&&e.message);}
  /* (2026-11-13, Sacha : « ça a coupé ma musique ») L'AUTRE MUSIQUE PAR L'INTERRUPTION. Quand une autre app prend le son (le joueur lance sa musique depuis le centre de contrôle, l'app
     restant devant), WebKit passe les contextes du jeu à « interrupted ». Le veilleur et `reveil` les RELANÇAIENT : le jeu reprenait le son et coupait la musique du joueur. Désormais un
     contexte interrompu, page visible, vaut « une autre musique joue » : le jeu se tait (`cc:autreson`), plus rien n'est relancé, et Swift (GardeThermique, toutes les 5 s) lit
     `__ccAutreSonJS` puis rend le son quand iOS dit que plus personne d'autre ne joue. `?sans=autreson` (le jeu) coupe toute la règle. */
  var autreParInterruption=function(){if(window.__ccAutreSon===2)return false; /* (2026-11-13) une autre musique joue mais le joueur a rallumé les EFFETS : le contexte a le droit de tourner, par-dessus */if(window.__ccAutreSon===1)return true;if(document.hidden)return false;
    for(var i=0;i<CTX.length;i++){var c=CTX[i];if(c&&c.state==='interrupted'){window.__ccAutreSon=1;window.__ccAutreSonJS=1;
      try{window.__ccNote&&window.__ccNote('son','contexte interrompu, page visible : une autre app a pris le son → jeu muet');}catch(e){}
      try{window.dispatchEvent(new CustomEvent('cc:autreson',{detail:{on:1}}));}catch(e){}return true;}}
    return false;};
  var reveil=function(){if(autreParInterruption())return; /* (2026-11-13) une autre musique joue : aucun contexte réveillé ni amorcé (voir le veilleur) */
    for(var i=0;i<CTX.length;i++){var c=CTX[i];if(!c||c.state==='closed')continue;
      if(c.state!=='running'&&!c.__ccVeille){try{var p9=re.call(c);if(p9&&p9.catch)p9.catch(function(e){dit('son pas relancé',e&&e.message);});}catch(e){}} /* (28/10, boîte noire : « Failed to start the audio device ») au retour d'arrière-plan, sans geste, iOS refuse souvent : le refus est écouté (plus de promesse rejetée), le prochain toucher réessaie */
      if(!c.__ccAmorce&&c.state!=='closed'){try{var b=c.createBuffer(1,1,22050),s=c.createBufferSource();
        s.buffer=b;s.connect(c.destination);s.start(0);c.__ccAmorce=true;}catch(e){}}}
  };
  ['touchend','pointerup','click','keydown'].forEach(function(t){addEventListener(t,reveil,{capture:true,passive:true});});
  /* (SON-CYCLE) au retour, iOS refuse souvent le resume() tant que l'app n'est pas tout à fait active (« Failed to start the audio device », boîte noire du 28/10) : quatre essais espacés,
     sans attendre le toucher. `ccActif` vient de Swift (SceneDelegate : sceneDidBecomeActive, fin d'une interruption audio). Un contexte que le jeu a endormi (__ccVeille) n'est jamais touché. */
  var reessais=function(){[0,250,800,2000].forEach(function(d){setTimeout(function(){if(!document.hidden)reveil();},d);});};
  document.addEventListener('visibilitychange',function(){if(!document.hidden)reessais();});
  addEventListener('ccActif',reessais);

  /* ---- 4 ter. LE FONDU DE SORTIE (2026-11-12, SON-CYCLE) ----
     Quitter l'app coupait le son SEC : au geste d'accueil la musique continuait par-dessus l'écran d'accueil, puis `visibilitychange` (hidden) suspendait tout d'un coup, à n'importe quel point de l'onde
     (clic, queue de son figée qui ressort au retour). Ici chaque contexte du jeu a un GAIN DE SORTIE posé entre tout ce qu'il joue et sa destination (connect() vers la destination est redirigé : un seul
     patch, au branchement). Swift envoie `ccInactif` dès que l'app perd le premier plan (geste d'accueil, verrouillage, centre de contrôle, appel, sélecteur d'apps) : fondu de 90 ms ; `pause` (Capacitor,
     passage en arrière-plan) et `hidden` le font aussi s'il n'a pas eu lieu, et DIFFÈRENT de ≤ 100 ms l'endormissement des contextes (suspend ci-dessus, musVide plus bas). Retour : `ccActif`,
     `visibilitychange` visible (le jeu remet ses boucles à zéro d'abord : +150 ms) ou le PREMIER TOUCHER — un fondu qui ne se relèverait pas rendrait l'app muette, le toucher est le filet.
     INTERRUPTEUR : `?fondu=0` dans l'adresse (preparer-www.js --qs) ou la clé localStorage `ccFondu0` = le comportement d'avant (coupure sèche, rien de redirigé). */
  var FONDU=!/[?&]fondu=0\b/.test(location.search);try{if(localStorage.getItem('ccFondu0'))FONDU=false;}catch(e){}
  var AN=window.AudioNode,cn0=AN&&AN.prototype.connect,DN=window.AudioDestinationNode;
  var sortieDe=function(c){var g=c.__ccSortie;if(!g&&cn0){try{g=c.createGain();cn0.call(g,c.destination);c.__ccSortie=g;}catch(e){g=null;}}return g;};
  if(FONDU&&cn0&&DN)try{AN.prototype.connect=function(d){
    if(d instanceof DN&&d.context&&CTX.indexOf(d.context)>=0){var g=sortieDe(d.context);if(g&&g!==this)arguments[0]=g;}
    return cn0.apply(this,arguments);};}catch(e){dit('fondu de sortie indisponible',e&&e.message);}
  var rampe=function(c,v,tau,delai){var g=c.__ccSortie;if(!g||c.state==='closed')return;
    try{var P=g.gain,t=c.currentTime,t1=t+(delai||0);P.cancelScheduledValues(t);P.setValueAtTime(P.value,t);
      if(v===0)P.setTargetAtTime(0,t,tau);else{P.setTargetAtTime(1,t1,tau);P.setValueAtTime(1,t1+tau*6);}}catch(e){}};
  var baisse=function(){if(!FONDU||baisseT)return;baisseT=Date.now()||1;CTX.forEach(function(c){rampe(c,0,.03);});};
  var releve=function(delai){if(!baisseT)return;baisseT=0;CTX.forEach(function(c){rampe(c,1,.05,delai);});};
  addEventListener('ccInactif',baisse);
  addEventListener('ccActif',function(){releve(0);});
  document.addEventListener('pause',baisse);
  document.addEventListener('visibilitychange',function(){if(document.hidden)baisse();else releve(.15);},true);
  ['touchstart','pointerdown'].forEach(function(t){addEventListener(t,function(){releve(0);},{capture:true,passive:true});});
  /* ---- 4 quater. LE VEILLEUR DU SON (2026-11-13, Sacha : « quand on quitte l'appli et qu'on revient il n'y a plus de son ») ----
     Le retour du son tient à une chaîne d'événements (ccActif de Swift, visibilitychange, le réveil du jeu) dont un seul maillon manquant laisse l'app muette, sans erreur. Toutes les 1,5 s, page visible :
       · un fondu de sortie resté baissé depuis plus de 2 s alors qu'on est revenu → on le relève ;
       · un gain de sortie resté sous 0,9 sans fondu en cours → on le remet à 1 ;
       · un contexte « interrupted », ou suspendu sans que le jeu l'ait voulu → resume() ;
       · le contexte du jeu endormi alors que le jeu VEUT du son (`__ccSonVeut`, exposé par graphe-audio.js : ni pause, ni tout coupé) → `__ccSonReveil()`.
     Chaque rattrapage s'écrit dans la boîte noire (genre « son », 6 lignes au plus par session) avec l'état trouvé : c'est aussi la mesure qui manquait. */
  var veilN=0,visT=Date.now();
  document.addEventListener('visibilitychange',function(){if(!document.hidden)visT=Date.now();},true);
  addEventListener('ccActif',function(){visT=Date.now();});
  setInterval(function(){try{
    for(var k9=CTX.length-1;k9>=0;k9--){if(!CTX[k9]||CTX[k9].state==='closed')CTX.splice(k9,1);} /* (2026-11-13, finition · contextes fermés) les contextes que l'intro ferme (et leur gain de sortie __ccSortie, posé sur eux) ne restent plus tenus jusqu'à la fin de la session */
    if(document.hidden||Date.now()-visT<900)return; /* (2026-11-13) une autre musique joue (window.__ccAutreSon, posé par Swift) : le veilleur ne réveille AUCUN contexte — un contexte relancé rouvrait la session audio et pouvait couper la musique du joueur */
    var fait=[];
    if(autreParInterruption())return;
    if(baisseT&&Date.now()-baisseT>900){releve(0);fait.push('fondu relevé');}
    for(var i=0;i<CTX.length;i++){var c=CTX[i];if(!c||c.state==='closed')continue;
      var g=c.__ccSortie;if(g&&!baisseT&&c.state==='running'&&g.gain.value<.9){var v0=g.gain.value;rampe(c,1,.05,0);fait.push('gain de sortie '+v0.toFixed(2)+' → 1');}
      /* (2026-11-13, Sacha, build 99 : « j'étais en pause un petit moment, et quand je suis revenu le son ne marche plus ; j'ai désactivé dans les réglages pour que ça se relance »)
         L'HORLOGE ARRÊTÉE. Après une longue pause, iOS a rendu la sortie audio : le contexte se dit « running » mais son horloge n'avance plus — rien ne sort, et rien ici ne le voyait
         (le veilleur ne relançait que les contextes non « running »). Couper puis rallumer SON le réparait : c'est ce qu'on fait seul. Un contexte « running » dont l'heure n'a pas
         bougé entre deux passages (1,4 s) est endormi puis réveillé, une fois toutes les 5 s au plus. */
      if(c.state==='running'&&!baisseT){var h9=c.currentTime;if(c.__ccH===h9&&Date.now()-(c.__ccCoup||0)>5000){c.__ccCoup=Date.now();
          (function(cx,ix){try{var q9=su.call(cx);var suite=function(){try{var r9=re.call(cx);if(r9&&r9.catch)r9.catch(function(){});}catch(e){}};if(q9&&q9.then)q9.then(suite,suite);else suite();}catch(e){}})(c,i);
          fait.push('contexte '+i+' running mais horloge arrêtée : endormi puis réveillé');}
        c.__ccH=h9;}else c.__ccH=-1;
      if(c.state!=='running'&&!c.__ccVeille&&window.__ccAutreSon!==1){try{var p9=re.call(c);if(p9&&p9.catch)p9.catch(function(){});}catch(e){}fait.push('contexte '+i+' '+c.state+' relancé');}}
    if(typeof window.__ccSonVeut==='function'&&window.__ccSonVeut()){try{window.__ccSonReveil();}catch(e){}fait.push('contexte du jeu endormi alors que le jeu veut du son : réveil');}
    if(fait.length&&veilN<6&&window.__ccNote){veilN++;window.__ccNote('son','veilleur : '+fait.join(' · ')+' · états '+CTX.map(function(c){return c?c.state+(c.__ccVeille?'(veille)':''):'-';}).join(','));}
  }catch(e){}},700); /* (2026-11-12 soir, build 67 lu : un fondu resté baissé au retour, rattrapé après 2 s de silence) le veilleur passe plus souvent et attend moins : 0,9 s au lieu de 2 s */

  /* ---- 5. L'ÉCRAN DE LANCEMENT ---- (2026-11-05, Opus : jury IOS-20) launchAutoHide:false dans capacitor.config.json : l'écran natif
     ne s'efface plus seul au bout de 4 s (sur un iPhone lent, le grand script n'avait pas fini : un fond violet nu pendant des secondes).
     Le vrai signal, c'est ici : DOMContentLoaded arrive APRÈS l'exécution du grand script de la page. Filet : 30 s quoi qu'il arrive. */
  var cache=function(){try{if(P.SplashScreen)P.SplashScreen.hide({fadeOutDuration:250});}catch(e){}};
  if(document.readyState!=='loading')setTimeout(cache,60);else document.addEventListener('DOMContentLoaded',function(){setTimeout(cache,60);});
  setTimeout(cache,30000);
  /* LE SERPENT D'iOS (2026-11-06) : filet, si l'intro ne l'a pas éteint (intro sautée ou plantée), le menu qui paraît le retire. */
  document.addEventListener('cc:revele',function(){try{if(P.SerpentNatif)P.SerpentNatif.retire();}catch(e){}});
  /* (2026-11-09, debug iOS) LA PAGE SE RECHARGE (TOUT EFFACER, ENTRER UN CODE, RELANCER, contexte 3D perdu) : iOS ne reposait jamais son serpent
     (il n'est montré qu'à l'ouverture de l'app) et la page cache le sien — écran noir pendant tout le rechargement. On le redemande au début de
     chaque chargement : sans effet au premier (il tourne déjà), sans effet non plus sur un binaire plus ancien (méthode absente : rejet avalé). */
  try{if(P.SerpentNatif&&P.SerpentNatif.montre){var pm=P.SerpentNatif.montre();if(pm&&pm.catch)pm.catch(function(){});}}catch(e){}

  /* ---- 8. PAS DE LECTEUR MULTIMÉDIA SUR L'ÉCRAN D'ACCUEIL (2026-11-06, Sacha : « ça lance une fenêtre de musique ou vidéo
     qu'on voit même sur l'écran d'accueil ») ----
     La musique du jeu est un <audio> dans la WebView : iOS l'inscrit comme « lecture en cours » (centre de contrôle, écran
     verrouillé) et, quand l'appli part en arrière-plan, le jeu ne fait que PAUSE — la fiche reste affichée après la sortie.
     Une fiche n'existe que tant que l'élément a une source : au départ on le vide (source mémorisée + position), au retour on
     le remplit AVANT que le jeu relance la musique (écouteur en capture, posé avant ceux du jeu : natif.js charge en premier). */
  var musSauve=null;
  var ctxDort=function(){ // tout le son se coupe : les contextes Web Audio (effets, voix) qui tournaient s'endorment aussi
    if(!AC0||!su)return;
    for(var i=0;i<CTX.length;i++){var c=CTX[i];
      if(c&&c.state==='running'&&!c.__ccParti){try{c.__ccParti=true;var p9=su.call(c);if(p9&&p9.catch)p9.catch(function(){});}catch(e){}}}
  };
  var ctxReveil=function(){ // au retour : seuls ceux que NOUS avons endormis sont relancés (les autres restent au jeu)
    if(!AC0||!re)return;
    for(var i=0;i<CTX.length;i++){var c=CTX[i];
      if(c&&c.__ccParti){c.__ccParti=false;if(c.state!=='closed'&&!c.__ccVeille){try{var p9=re.call(c);if(p9&&p9.catch)p9.catch(function(){});}catch(e){}}}}
  };
  var musVide=function(){try{
    ctxDort();
    var el=document.getElementById('musique');if(!el||musSauve)return;
    var s=el.getAttribute('src');if(!s)return;
    musSauve={s:s,t:el.currentTime||0};
    el.pause();el.removeAttribute('src');el.load();
    if(navigator.audioSession)navigator.audioSession.type='ambient'; // plus de session « lecture » tant qu'on est parti
    if(navigator.mediaSession){navigator.mediaSession.metadata=null;navigator.mediaSession.playbackState='none';}
    dit('musique : source retirée (arrière-plan)');
  }catch(e){}};
  var musRend=function(){try{
    ctxReveil();
    var m=musSauve;musSauve=null;if(!m)return;
    var el=document.getElementById('musique');if(!el||el.getAttribute('src'))return; // le jeu a déjà choisi autre chose : on n'y touche pas
    el.src=m.s;
    el.addEventListener('loadedmetadata',function r(){el.removeEventListener('loadedmetadata',r);try{if(m.t>0&&m.t<(el.duration||1e9))el.currentTime=m.t;}catch(e){}});
    dit('musique : source rendue');
  }catch(e){}};
  /* (SON-CYCLE) à `hidden`, la source de la musique n'est retirée qu'APRÈS le fondu (≤ 100 ms ; tout de suite s'il a déjà eu lieu au `ccInactif`, ou fondu éteint) et seulement si la page est encore cachée */
  document.addEventListener('visibilitychange',function(){
    if(document.hidden){var reste=baisseT?baisseT+100-Date.now():0;
      if(reste>0&&reste<=100)setTimeout(function(){if(document.hidden)musVide();},reste);else musVide();}
    else musRend();},true);
  addEventListener('pagehide',musVide);

  /* ---- 7. LES MISES À JOUR EN DIRECT (2026-10-14, oui de Sacha) ----
     Le jeu (les fichiers de www/) se met à jour SANS passer par l'App Store : publier-maj.js fabrique l'édition App Store d'une
     nouvelle version (mêmes coupes que l'app, jamais le jeu web tel quel) et la pose sur la branche `app-maj` du dépôt public.
     Ici, une fois le jeu démarré (__gameReady, le signal de son propre chien de garde) :
     a. on dit au module (Capgo, @capgo/capacitor-updater, mode manuel, statistiques COUPÉES : statsUrl vide) que cette version
        marche. Sans ce feu vert avant appReadyTimeout, il revient tout seul à la version d'avant : une mise à jour qui casse le
        démarrage ne bloque jamais un joueur ;
     b. on lit latest.json. Si sa version diffère de la nôtre (maj.json, écrit par preparer-www.js) et que l'app native est assez
        récente (natifMin), le module télécharge SEULEMENT les fichiers changés (le manifeste donne chaque fichier par son
        empreinte sha256 ; les autres sont repris de la version installée) ;
     c. la version reçue s'applique au tout début du lancement SUIVANT (majPose), jamais en arrière-plan ni en pleine course.
     Rien n'est envoyé : la lecture de fichiers publics, sans identifiant. Hors ligne, ou si le dépôt ne répond pas, rien ne change. */
  var MAJ='https://raw.githubusercontent.com/sachaberes-lgtm/CAR-CASH-GIT/app-maj/'; // (preparer-www.js --maj <adresse> : un essai)
  var U=P.CapacitorUpdater;
  if(U){
    var vSup=function(a,b){a=String(a||'0').split('.');b=String(b||'0').split('.'); // a ≥ b, numéro de version par numéro
      for(var i=0;i<Math.max(a.length,b.length);i++){var x=+a[i]||0,y=+b[i]||0;if(x!==y)return x>y;}return true;};
    var lire=function(u){var H=P.CapacitorHttp; // la requête native : ni CORS ni « contenu mixte » ; repli fetch
      if(H&&H.get)return H.get({url:u,headers:{'Cache-Control':'no-cache'}}).then(function(r){
        if(r.status!==200)throw new Error('HTTP '+r.status);return typeof r.data==='string'?JSON.parse(r.data):r.data;});
      return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.json();});};
    /* LA MÉMOIRE DES ÉCHECS (essai au simulateur, 14/10) : le module revient bien seul à la version d'avant quand une mise à jour
       ne démarre pas, mais il la gardait en cache et la RÉAPPLIQUAIT au passage en arrière-plan suivant — une minute d'écran de
       panne à chaque fois. On note donc la version qu'on applique (ccMajEssai) ; si ensuite on tourne sur une AUTRE version et
       qu'elle n'attend plus son tour (getNextBundle), c'est qu'elle a été appliquée puis rejetée : elle part dans ccMajRefus.
       Une version qui démarre (__gameReady) efface sa marque. (2026-12-26) DEUX échecs avant le refus définitif, et non un seul :
       un premier démarrage interrompu (app quittée, iPhone au bout de ses forces) n'est pas une version cassée. */
    var ls=function(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch(e){}return null;};
    var refus=function(){try{return JSON.parse(ls('ccMajRefus')||'[]');}catch(e){return [];}};
    var refusee=function(v){return refus().filter(function(x){return x===v;}).length>1;};
    var ici0=fetch('maj.json',{cache:'no-store'}).then(function(r){return r.json();}).catch(function(){return {};});
    var bilanEssai=function(){var essai=ls('ccMajEssai');if(!essai)return Promise.resolve();
      return ici0.then(function(ici){
        if(ici.version===essai){ls('ccMajEssai',null);dit('maj : la version '+essai+' a démarré');return;}
        return U.getNextBundle().then(function(n){if(n&&n.version===essai)return; // pas encore appliquée : elle attend son tour
          var r=refus();r.push(essai);ls('ccMajRefus',JSON.stringify(r.slice(-20)));ls('ccMajEssai',null);
          dit('maj : la version '+essai+' a échoué'+(refusee(essai)?', elle ne sera plus retentée':' une fois'));}).catch(function(){});});};
    /* LA VERSION REÇUE S'APPLIQUE AU DÉBUT D'UN LANCEMENT (2026-12-26, chasse aux bugs iOS). On la confiait à U.next : le module ne l'applique PAS au lancement, il l'applique au premier départ
       en arrière-plan, en rechargeant la page (installNext, dans appMovedToBackground). Répondre à un message en pleine course faisait donc perdre la course ; et le jeu neuf démarrait app
       cachée, sans écran, peut-être suspendu : passé 60 s sans feu vert le module le retirait, et il était refusé pour toujours. Ici on garde son numéro (ccMajPret) et on l'applique au tout
       début du chargement suivant, app devant, avant que le jeu ait démarré : U.set recharge la page sur elle. Une seule fois (la marque part d'abord), et jamais vers un jeu plus vieux que
       celui-ci : une app plus récente a pu arriver de l'App Store entre-temps. */
    var plusNeuf=function(d,ici){return !!ici.version&&d.version!==ici.version&&Date.parse(d.date||'')>Date.parse(ici.date||'');};
    var majPose=function(ici){
      var m=null;try{m=JSON.parse(ls('ccMajPret')||'null');}catch(e){}
      if(!m)return;
      if(document.hidden){ // page chargée app cachée : on attend qu'elle passe devant, sauf si le jeu a démarré d'ici là (ce sera pour le lancement d'après)
        var devant=function(){if(document.hidden)return;document.removeEventListener('visibilitychange',devant);if(!window.__gameReady)majPose(ici);};
        document.addEventListener('visibilitychange',devant);return;}
      ls('ccMajPret',null);
      if(!m.id||!plusNeuf(m,ici)||refusee(m.version))return;
      ls('ccMajEssai',m.version);dit('maj : la version '+m.version+' s’applique');
      try{window.stop();}catch(e){} // le reste de cette page ne servira pas
      setTimeout(function(){location.reload();},8000); // filet : si rien ne s'est rechargé, le jeu en place repart
      U.set({id:m.id}).catch(function(e){dit('maj : impossible à appliquer',e&&e.message);ls('ccMajEssai',null);location.reload();});};
    ici0.then(majPose);
    var majVerif=function(){
      if(navigator.onLine===false)return;
      var der;
      Promise.all([ici0,U.getBuiltinVersion().catch(function(){return {};}),lire(MAJ+'latest.json?t='+Date.now())])
      .then(function(t){var ici=t[0]||{},natif=(t[1]||{}).version;der=t[2]||{};
        if(!der.version||!der.manifest||der.version===ici.version){dit('maj : à jour',ici.version);return null;}
        /* (2026-11-09, debug iOS) JAMAIS EN ARRIÈRE : « diffère » ne suffit pas. Une app plus récente que la dernière mise à jour publiée
           (constaté : app du jeu v1393, latest.json du 3/11 = v1087) la téléchargeait et repartait 300 versions en arrière au lancement
           suivant. Les deux fichiers portent leur date de fabrication (maj.json : preparer-www.js ; latest.json : publier-maj.js, daté du
           jour de la publication, donc un retour en arrière VOULU reste possible : il suffit de le publier). */
        /* (2026-12-24, équipe APP) SANS DATE LISIBLE, ON NE BOUGE PAS. La garde ne jouait que si les DEUX dates existaient : un maj.json illisible (ici = {}) la sautait, et l'app téléchargeait alors
           la publication en ligne, qui est encore celle du 13/12 — l'ancien jeu, avec sa machine à sous. Une date qui manque d'un côté ou de l'autre = rien à faire. */
        var dI=Date.parse(ici.date||''),dD=Date.parse(der.date||'');
        if(!ici.version||!(dI>0)||!(dD>0)){dit('maj : version ou date illisible, rien');return null;}
        if(dD<=dI){dit('maj : '+der.version+' est plus ancienne que cette app, ignorée');return null;}
        if(refusee(der.version)){dit('maj : '+der.version+' a déjà échoué ici, ignorée');return null;}
        if(der.natifMin&&!vSup(natif,der.natifMin)){dit('maj : demande une app plus récente',der.natifMin,natif);return null;}
        return U.list().then(function(l){
          /* (2026-12-26, chasse aux bugs iOS) UN TÉLÉCHARGEMENT COUPÉ N'EST PAS UNE VERSION PRÊTE. L'app fermée en route laisse un dossier à moitié plein, marqué « downloading » : on le prenait
             pour la version toute faite — lancée avec des fichiers en moins, ou bien, s'il lui manquait la page, refusée à chaque lancement sans jamais rien retélécharger. Seules comptent
             les versions finies (« pending », « success »). Les restes (coupés, en erreur, dépassés) sont effacés : le module les garde sinon pour toujours, 60 Mo à chaque fois. Un téléchargement
             lancé par la page d'avant, dans la même ouverture de l'app, court peut-être encore : on ne touche à rien, il servira au lancement suivant. */
          var L9=(l&&l.bundles)||[],fini=function(b){return b.status==='pending'||b.status==='success';},deja=L9.filter(function(b){return b.version===der.version&&fini(b);})[0];
          if(!deja&&enRoute()&&L9.some(function(b){return b.status==='downloading';})){dit('maj : un téléchargement court déjà');return null;}
          L9.forEach(function(b){if(b!==deja&&b.status!=='success'&&b.version!==ici.version&&U.delete)U.delete({id:b.id}).catch(function(){});});
          if(deja)return deja;
          dit('maj : téléchargement',der.version);enRoute(1);
          return U.download({url:MAJ+'latest.json',version:der.version,
            manifest:der.manifest.map(function(e){return {file_name:e.f,file_hash:e.h,download_url:MAJ+'f/'+e.h};})})
            .then(function(b){enRoute(0);return b;},function(e){enRoute(0);throw e;});});})
      .then(function(b){if(b&&b.id){ls('ccMajPret',JSON.stringify({id:b.id,version:der.version,date:der.date}));dit('maj : prête pour le prochain lancement',der.version);}})
      .catch(function(e){dit('maj : rien',e&&e.message);});};
    /* `ccMajRoute` : un téléchargement lancé dans CETTE ouverture de l'app (sessionStorage part avec elle, et survit à un rechargement de la page) */
    var enRoute=function(v){try{if(v===undefined)return sessionStorage.getItem('ccMajRoute')==='1';if(v)sessionStorage.setItem('ccMajRoute','1');else sessionStorage.removeItem('ccMajRoute');}catch(e){}return false;};
    var tours=0,guet=setInterval(function(){
      if(!window.__gameReady&&++tours<240)return;clearInterval(guet);
      if(!window.__gameReady)return; // jamais démarré : pas de feu vert, le module reviendra à la version d'avant
      U.notifyAppReady().catch(function(){});
      setTimeout(function(){bilanEssai().then(majVerif);},4000);},500);
    /* UNE MISE À JOUR QUI PLANTE AU DÉMARRAGE S'EN VA TOUT DE SUITE (2026-12-26, chasse aux bugs iOS). Le module attendait 60 s, app devant, avant de rendre la version d'avant : une minute sur
       l'écran de panne, où RELANCER rechargeait la même version cassée ; et le compte repartait de zéro si le joueur fermait l'app avant. L'écran de panne du jeu dit déjà que c'est perdu : on
       revient aussitôt. Seulement pour une version à l'essai (jamais encore démarrée ici), et jamais sur l'écran « trop lent » (data-lent), qui peut se retirer seul. */
    var tCale=0,guetCale=setInterval(function(){
      if(window.__gameReady||++tCale>240){clearInterval(guetCale);return;}
      var c=document.getElementById&&document.getElementById('ccCrash');if(!c||(c.dataset&&c.dataset.lent))return;clearInterval(guetCale);
      ici0.then(function(ici){if(!ici.version||ls('ccMajEssai')!==ici.version||!U.reset)return;
        dit('maj : la version '+ici.version+' plante au démarrage, retour à celle d’avant');U.reset({toLastSuccessful:true}).catch(function(){});});},500);
    // une version qui ne démarre jamais ne donne pas le feu vert ; au lancement d'après (la version d'avant), bilanEssai la classe
  }

  /* ---- 8. LE RELEVÉ DU CHARGEMENT ---- (2026-11-07, Perf 3 / P4) combien de temps entre le lancement de la page (performance.timeOrigin) et le jeu prêt ?
     Mesure si WKWebView garde le bytecode d'un script EXTERNE (www/ fabriqué avec --jeu-fichier) d'un lancement à l'autre.
     Écrit dans la boîte noire (__ccNote 'chargement', lisible par câble : outils/banc-perf/boite-noire.sh) et, en DEBUG, dans la console. Rien ne sort de l'appareil. */
  (function(){
    var t={dcl:null,pret:null},fini=false;
    var ms=function(x){return x==null?'?':Math.round(x);};
    var rapport=function(){
      if(fini)return;fini=true;
      var jeu='en ligne',tr='-',du='-',fi=null;
      try{var R=performance.getEntriesByType('resource');
        for(var i=0;i<R.length;i++)if(/\/jeu(\.[0-9a-f]+)?\.js(\?|$)/.test(R[i].name)){fi=R[i];break;}
        if(fi){tr=Math.round(fi.transferSize||0);du=ms(fi.duration);}}catch(e){}
      /* (build 14, 13 Pro) le schéma capacitor:// ne remonte PAS toujours le script dans les entrées resource : le mode se lit sur la balise de la page */
      try{var sc=document.querySelector('script[src*="jeu."]');if(sc||fi)jeu='fichier';}catch(e){}
      var m='jeu '+jeu+' · origine→DCL '+ms(t.dcl)+' ms · origine→prêt '+ms(t.pret)+' ms · DCL→prêt '+ms(t.pret==null||t.dcl==null?null:t.pret-t.dcl)+' ms'+
        (fi?' · jeu.js transfert '+tr+' o, durée '+du+' ms (début '+ms(fi.startTime)+', fin '+ms(fi.responseEnd)+')':(jeu==='fichier'?' · jeu.js : aucune entrée resource':''));
      dit('CHARGEMENT '+m);
      try{if(window.__ccNote)window.__ccNote('chargement',m);}catch(e){}
    };
    var pret=function(){if(t.pret!=null)return;t.pret=performance.now();setTimeout(rapport,300);};
    document.addEventListener('DOMContentLoaded',function(){t.dcl=performance.now();});
    var v=window.__gameReady;
    if(v){pret();}
    else{try{Object.defineProperty(window,'__gameReady',{configurable:true,enumerable:true,get:function(){return v;},set:function(x){v=x;if(x)pret();}});}catch(e){}
      var n=0,g=setInterval(function(){if(window.__gameReady)pret();if(t.pret!=null||++n>400)clearInterval(g);},50);}
  })();

  /* ---- 9. LA VIGNETTE « EN LECTURE » ---- (2026-11-08, Perf 3 / P4) la musique du jeu joue par un <audio> (musique.js, #musique) : iOS enregistre alors l'app comme
     lecteur média et laisse une vignette « En lecture » sur l'écran d'accueil après avoir quitté l'app. À l'arrière-plan on décharge donc l'<audio> (pause, source vidée,
     mediaSession effacée) et au retour on remet la source et la position AVANT que le jeu ne relance sa musique (son propre écouteur visibilitychange, branché après
     celui-ci : musicJoue ne refait pas la source). Côté natif, AppDelegate.swift relâche la session audio en arrière-plan. */
  (function(){
    var gardes=[]; // [{el, src, t, jouait}]
    var efface=function(){try{var M=navigator.mediaSession;if(!M)return;M.metadata=null;M.playbackState='none';
      ['play','pause','stop','seekbackward','seekforward','seekto','previoustrack','nexttrack'].forEach(function(a){try{M.setActionHandler(a,null);}catch(e){}});}catch(e){}};
    var decharge=function(){
      if(gardes.length)return; // déjà déchargé
      try{var L=document.querySelectorAll('audio,video');
        for(var i=0;i<L.length;i++){var el=L[i],src=el.getAttribute('src');
          if(!src)continue; // sans source (ou source <source>) : rien à vider
          gardes.push({el:el,src:src,t:el.currentTime||0,jouait:!el.paused});
          try{el.pause();}catch(e){}
          el.removeAttribute('src');try{el.load();}catch(e){}}}catch(e){}
      efface();
      if(gardes.length)dit('vignette lecture : '+gardes.length+' média(s) déchargé(s)');
    };
    var recharge=function(){
      var G=gardes;gardes=[];
      G.forEach(function(g){try{
        if(g.el.getAttribute('src'))return; // le jeu a déjà remis une source : on n'y touche pas
        g.el.setAttribute('src',g.src);g.el.load();
        if(g.t>0)g.el.addEventListener('loadedmetadata',function f(){g.el.removeEventListener('loadedmetadata',f);try{g.el.currentTime=g.t;}catch(e){}});
      }catch(e){}});
      if(G.length)dit('vignette lecture : '+G.length+' média(s) rechargé(s)');
    };
    document.addEventListener('visibilitychange',function(){if(document.hidden)decharge();else recharge();});
    addEventListener('pagehide',decharge);
    addEventListener('pageshow',function(){if(!document.hidden)recharge();});
    document.addEventListener('freeze',decharge);
    window.__ccVignette={decharge:decharge,recharge:recharge}; // banc : window.__ccVignette.decharge()
  })();

  /* ---- 10. LA PAGE A-T-ELLE ÉTÉ TUÉE ? (2026-11-12, ios-ultime) ----
     Un processus web tué par iOS ne laisse aucune trace : la page suivante démarre comme si de rien n'était. Ici la page marque « avant-plan » tant qu'elle est visible
     et « fond » dès qu'elle part (visibilitychange, pause de Capacitor, pagehide). Au chargement suivant, si la marque est restée « avant-plan », la page d'avant est
     morte sans prévenir : processus web tué (même session : `ccVieS` survit au rechargement du processus web, À VÉRIFIER), app tuée ou plantage (nouvelle session).
     Écrit dans la boîte noire (genre « contexte », protégé du plafond). Un 2e lancement à froid après un balayage de l'app au premier plan compte aussi (faux positif connu). */
  (function(){
    var K='ccVie',lsv=function(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){}return null;};
    var av=lsv(K),t0=+lsv(K+'T')||0,mm=null;try{mm=sessionStorage.getItem('ccVieS');}catch(e){}
    if(av==='avant')document.addEventListener('DOMContentLoaded',function(){try{
      window.__ccNote('contexte','page d’avant non fermée proprement ('+(mm?'même session : processus web tué':'nouvelle session : app tuée, redémarrée ou plantée')+') · dernier signe de vie il y a '+Math.round((Date.now()-t0)/1000)+' s');}catch(e){}});
    var pose=function(){lsv(K,document.hidden?'fond':'avant');lsv(K+'T',String(Date.now()));try{sessionStorage.setItem('ccVieS','1');}catch(e){}};
    pose();
    document.addEventListener('visibilitychange',pose);
    document.addEventListener('pause',function(){lsv(K,'fond');});
    document.addEventListener('resume',pose);
    addEventListener('pagehide',function(){lsv(K,'fond');});
    setInterval(function(){if(!document.hidden)lsv(K+'T',String(Date.now()));},15000);
  })();

  /* ---- 6. LE BANC DU HORS-LIGNE (DEBUG seulement) ---- */
  if(!DEBUG)return;
  var dehors={},nDehors=0,nIci=0;
  var note=function(u,via){if(!u)return;var s=String(u);
    if(/^(data|blob|about|javascript):/i.test(s))return;
    if(interne(s)){nIci++;return;}
    if(!dehors[s]){dehors[s]=1;nDehors++;console.warn('[natif] RÉSEAU HORS DE L’APP ('+via+') : '+s);}};
  try{var f0=window.fetch;if(f0)window.fetch=function(r){note(r&&r.url?r.url:r,'fetch');return f0.apply(this,arguments);};}catch(e){}
  try{var xo=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u){note(u,'xhr');return xo.apply(this,arguments);};}catch(e){}
  try{if(navigator.sendBeacon){var sb=navigator.sendBeacon.bind(navigator);navigator.sendBeacon=function(u){note(u,'beacon');return sb.apply(null,arguments);};}}catch(e){}
  ['WebSocket','EventSource'].forEach(function(k){try{var K=window[k];if(!K)return;
    var W=function(u){note(u,k);return Reflect.construct(K,arguments,new.target||W);};W.prototype=K.prototype;Object.setPrototypeOf(W,K);window[k]=W;}catch(e){}});
  try{['HTMLImageElement','HTMLScriptElement','HTMLMediaElement','HTMLSourceElement','HTMLIFrameElement'].forEach(function(n){
    var K=window[n];if(!K)return;var d=Object.getOwnPropertyDescriptor(K.prototype,'src');if(!d||!d.set)return;
    Object.defineProperty(K.prototype,'src',{configurable:true,enumerable:d.enumerable,get:d.get,
      set:function(v){note(v,n.replace(/^HTML|Element$/g,''));return d.set.call(this,v);}});});}catch(e){}
  try{new PerformanceObserver(function(l){l.getEntries().forEach(function(en){note(en.name,'ressource');});}).observe({type:'resource',buffered:true});}catch(e){}
  addEventListener('error',function(e){console.error('[natif] ERREUR JS : '+(e.message||e)+' @ '+(e.filename||'')+':'+(e.lineno||0));});
  addEventListener('unhandledrejection',function(e){var r=e.reason;console.warn('[natif] promesse rejetée : '+(r&&r.message||r));});
  var bilan=function(t){console.log('[natif] BILAN RÉSEAU '+t+' : '+nDehors+' adresse(s) hors de l’app, '+nIci+' chargement(s) locaux'+
    ' · localStorage cashcarSave '+(function(){try{return localStorage.cashcarSave?'présent':'absent';}catch(e){return 'illisible';}})()+
    ' · langue de l’appareil vue par la page : '+navigator.language+' ['+(navigator.languages||[]).join(',')+'] → jeu en '+document.documentElement.lang);};
  setTimeout(function(){bilan('15 s');},15000);setTimeout(function(){bilan('60 s');},60000);
  // le pouls : images par seconde, ce qui couvre le milieu de l'écran, l'état du jeu (toutes les 4 s). (lot sondecalme) Éteint sauf ?pouls=1, ?sondemain=1, ?sans=sondecalme
  if(SONDE_AVANT||/[?&]pouls=1\b/.test(location.search)){
  var nIm=0;(function f(){nIm++;requestAnimationFrame(f);})();
  setInterval(function(){try{var e=document.elementFromPoint(innerWidth/2,innerHeight/2),d=window.dbgState?window.dbgState():null;
    console.log('[natif] POULS '+Math.round(nIm/4)+' i/s · centre '+(e?(e.id?'#'+e.id:e.tagName)+(e.className&&e.className.baseVal===undefined?'.'+String(e.className).split(' ').join('.'):''):'∅')+
      ' · son ['+CTX.map(function(c){return c.state+(c.__ccVeille?'(veille)':'');}).join(',')+']'+
      ' · erreur '+(window.__loopErr||'—')+' · état '+(d?JSON.stringify(d).slice(0,220):'—'));}catch(err){console.log('[natif] POULS ?',err.message);}nIm=0;},4000);
  }
  window.ccNatif={bilan:bilan,dehors:dehors,ctx:CTX}; // console Safari (Développement › Simulateur)
  dit('colle native prête',navigator.userAgent);
})();
