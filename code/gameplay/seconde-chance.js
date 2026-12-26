/* LA PUB QUI RESSUSCITE (2026-10-15, Sacha : « au lieu de payer il faut regarder une pub pour ressusciter ») — CONTINUER ne coûte plus
   rien : il lance une PUB RÉCOMPENSÉE, et la course reprend quand elle a été vue jusqu'au bout. Le jeu n'avait AUCUNE régie (le kit
   des portails est parti avec l'édition POKI, l'app iPhone déclare « aucune pub » à Apple) ; depuis le 15/10 soir, AdSense sur le SITE
   (« LA RÉGIE ADSENSE », juste au-dessus) — deux chemins :
   · UNE RÉGIE BRANCHÉE — la page ou l'app qui en a une (AdMob dans l'app iPhone, AdSense H5 sur le web…) pose, avant le jeu,
     `window.CC_PUB_RECOMPENSE = function(nom){ return une Promise }` : vrai = vue jusqu'au bout (on reprend), faux = fermée avant la fin
     (pas de reprise), rien / une erreur = aucune pub à montrer (la pub maison prend le relais). Le jeu se tait pendant (pubSilence).
   · LA PUB MAISON — sinon : PUBR.d secondes plein écran (#pubR, <style id="pubRecompense">) qui montrent une caisse de la boutique qu'on
     n'a pas encore, son nom, son prix ; le compte ROND et la barre disent le temps qui reste ; rien ne se touche ; le temps ne court que
     l'écran allumé. `pubRecompense(nom, fin)` : fin(vue) part UNE fois. `?pub=0` : pas de pub, reprise immédiate. Banc : dbgPub(). */
/* ===== LA VRAIE PUB DANS L'APP (2026-11-23, Sacha : « mettre de la VRAIE pub dans l'app iPhone », AdMob) =====
   Avant (2026-11-05, jury IOS-04, décision D1) l'app ne montrait AUCUNE pub. Maintenant, deux cas dans l'app (EN_APP) :
   · le module AdMob est là (AMOB.on, rendu/traces-pneus.js) → PUBR.app : CONTINUER et ×2 passent par une VRAIE vidéo récompensée ;
     REJOUER montre parfois une pub plein écran (pubEntre, plus bas).
     LE SECOURS (2026-11-24, Sacha, sur son iPhone avec NordVPN : « trouve un moyen pour que ça marche même si les gens ont des VPN ») :
     quand Google ne peut fournir AUCUNE vidéo (bloqueur de pubs d'un VPN, mode avion, rien en stock, pub ratée à l'affichage), c'est la
     PUB MAISON de 5 s (une caisse du jeu) qui passe, et la récompense est donnée — CONTINUER et ×2 ne sont plus jamais gris (PUBR.secours).
     Contourner le bloqueur est impossible sans enfreindre le règlement d'AdMob : on ne le fait pas. La pub maison ne compte pas pour
     L'ÉTERNELLE et ne rapporte rien. Avant (23/11) : plaques grises « PAS DE PUB » ; `PUBR.secours=false` les ramène.
   · un ancien binaire, sans le module → comme avant : seconde chance GRATUITE (PUBR.sans), pas de ×2 (DBL.on), pas de pub (html.ccSansPub).
   Le site garde la pub maison et AdSense, sans changement. `?pub=0` ne vaut qu'en DEV. */
const PUBR={on:false,d:5,t:0,tm:0,el:null,mus:false,finR:0,secours:true,app:EN_APP&&AMOB.on,sans:(EN_APP&&!AMOB.on)||qDev(/[?&]pub=0\b/)};
if(EN_APP&&!PUBR.app)try{document.documentElement.classList.add('ccSansPub');}catch(e){}
Object.assign(I18N,{'PUB':'AD','PAS DE PUB':'NO AD','EN BOUTIQUE':'IN THE SHOP','TA COURSE REPREND APRÈS LA PUB':'YOUR RUN RESUMES AFTER THE AD','TON GAIN ×2 APRÈS LA PUB':'YOUR WINNINGS ×2 AFTER THE AD'});
function pubDispo(){if(!PUBR.app||PUBR.secours)return true;try{return !!(typeof window.CC_PUB_PRETE==='function'&&window.CC_PUB_PRETE());}catch(e){return false;}} /* une vidéo récompensée est-elle chargée ? (le site et l'ancien app : toujours) */
function pubSilence(on){try{ // une régie montre SA pub par-dessus le jeu : le jeu se tait (la musique en pause, le contexte audio suspendu), puis reprend
  if(on){PUBR.mus=!!(musicEl&&!musicEl.paused);if(PUBR.mus)musicEl.pause();if(AC&&AC.state==='running')AC.suspend();}
  else{if(AC&&AC.state!=='running')acReveil(AC); /* (26/12/2026, chasse aux bugs iOS) après une vraie pub, l'iPhone rend le son dans l'état « interrupted » (à lui) et pas « suspended » : la reprise 3·2·1 restait muette */if(PUBR.mus&&musicVoulue&&!paused)musicJoue();PUBR.mus=false;}}catch(e){}}
function pubRecompense(nom,fin){
  if(PUBR.on||ENTRE.on)return false; /* un double appui, ou une pub plein écran en route : jamais deux pubs */
  PUBR.on=true;let fait=false;
  const fini=function(vue){if(fait)return;fait=true;PUBR.on=false;try{fin(!!vue);}catch(e){console.warn('pub',e);}};
  if(PUBR.sans){setTimeout(function(){fini(true);},0);return true;}
  const regie=window.CC_PUB_RECOMPENSE;
  if(typeof regie==='function'){
    let p=null;try{p=regie(nom);}catch(e){p=null;}
    if(p&&typeof p.then==='function'){pubSilence(true); // (15/10 soir, régie AdSense) on ne se tait que si la régie montre VRAIMENT une pub (une promesse) : « rien de prêt » rend null tout de suite
      p.then(function(v){pubSilence(false);PUBR.finR=performance.now();if(v===true)pubCompte();if(v===true||v===false)fini(v);else if(PUBR.app&&!PUBR.secours)fini(false);else pubMaison(fini,nom);},
        function(){pubSilence(false);PUBR.finR=performance.now();if(PUBR.app&&!PUBR.secours)fini(false);else pubMaison(fini,nom);});} /* vrai = vue, faux = fermée avant la fin (rien) ; rien de Google (null) : la pub maison, le SECOURS (2026-11-24) */
    else if(p===true||p===false){if(p)pubCompte();fini(p);}
    else if(PUBR.app&&!PUBR.secours)fini(false);
    else pubMaison(fini,nom);
    return true;}
  if(PUBR.app&&!PUBR.secours){fini(false);return true;}
  pubMaison(fini,nom);return true;
}
/* ===== LA PUB ENTRE LES COURSES (2026-11-23, Sacha : « 1 pub sur 3 en temps normal mais si la partie dépasse 2 minutes alors pub obligée ») =====
   Dans l'app avec AdMob seulement (PUBR.app). Au toucher de REJOUER sur l'écran de fin (moteur/mobile-tactile.js) : une pub plein écran
   si la partie a duré plus de ENTRE.tLong secondes de course (RUNX.t, seconde chance comprise), sinon une fois tous les ENTRE.tous REJOUER.
   Jamais sur l'écran de mort lui-même, jamais moins de ENTRE.apresR secondes après une vidéo récompensée, et jamais d'attente : pas de pub
   chargée (mode avion…) → la course part tout de suite (le compteur garde son compte pour le REJOUER suivant). Le jeu se tait pendant
   (pubSilence) ; la course suivante part quand la pub est fermée. Un double appui ne lance qu'une pub (ENTRE.on). Banc : dbgPub().entre. */
const ENTRE={n:0,tous:3,tLong:120,apresR:45,on:false,vu:0};
function pubEntre(go){
  if(ENTRE.on)return;
  if(!PUBR.app||PUBR.on||typeof window.CC_PUB_ENTRE!=='function'){go();return;}
  if(TUTO.quitte){go();return;} /* (2026-12-09, passe debug Vercel) une auto-école QUITTÉE n'est pas une partie (comme la seconde chance et le ×2) : REPRENDRE relance la leçon sans pub plein écran et sans compter dans le « 1 sur 3 » */
  ENTRE.n++;
  const long=(RUNX.t||0)>ENTRE.tLong,recente=PUBR.finR>0&&performance.now()-PUBR.finR<ENTRE.apresR*1000;
  if(recente||!(long||ENTRE.n>=ENTRE.tous)){go();return;}
  let p=null;try{p=window.CC_PUB_ENTRE();}catch(e){p=null;}
  if(!p||typeof p.then!=='function'){go();return;}
  ENTRE.on=true;ENTRE.n=0;ENTRE.vu++;pubSilence(true);
  const fin=function(){if(!ENTRE.on)return;ENTRE.on=false;pubSilence(false);go();};
  p.then(fin,fin);
}
/* (2026-10-19, Sacha au quiz : « vraies pubs seulement ») L'ÉTERNELLE — « REGARDE 100 PUBS » (SAVE.d.ex.pubs) ne se remplissait plus depuis le
   retrait du kit des portails : chaque pub d'une VRAIE régie (AdMob, AdSense) vue jusqu'au bout compte une. La pub maison ne compte pas. */
function pubCompte(){try{if(SAVE.d.ex){SAVE.d.ex.pubs=Math.min(1e6,(SAVE.d.ex.pubs|0)+1);SAVE.mark();}}catch(e){}}
function pubPrepare(nom){try{if(!PUBR.sans&&typeof window.CC_PUB_PREPARE==='function')window.CC_PUB_PREPARE(nom);}catch(e){}} // une offre de pub s'OUVRE (la plaque va paraître) : la régie peut aller chercher sa pub
function pubCaisse(){ // la caisse de la réclame : une qu'on peut ACHETER à l'argent du jeu et qu'on n'a pas encore (jamais une caisse en euros)
  const L=[],T=[];for(let i=0;i<CARS.length;i++){if(carRetiree(i)||carEuros(i))continue;T.push(i);const u=CAR_UNLOCK[i];if(u&&u.p>0&&!carOwned(i))L.push(i);}
  const P=L.length?L:T;return P.length?P[(Math.random()*P.length)|0]:0;}
function pubMaison(fini,nom){
  let el=PUBR.el;
  if(!el){el=PUBR.el=document.createElement('div');el.id='pubR';el.hidden=true;el.setAttribute('role','dialog');
    el.innerHTML='<i class="prTag" data-fr="PUB">'+TR('PUB')+'</i><span class="prRond" aria-hidden="true"><b></b></span><img class="prImg" alt=""><b class="prNom"></b>'+
      '<span class="prSous"></span><span class="prPied" data-fr="TA COURSE REPREND APRÈS LA PUB">'+TR('TA COURSE REPREND APRÈS LA PUB')+'</span><i class="prBar" aria-hidden="true"></i>';
    for(const ev of ['pointerdown','pointerup','touchstart','touchend','click'])el.addEventListener(ev,function(e){e.stopPropagation();if(e.cancelable&&ev!=='pointerdown'&&ev!=='pointerup')e.preventDefault();},{passive:false}); // rien ne traverse vers l'écran de fin
    document.body.appendChild(el);}
  const i=pubCaisse(),c=CARS[i]||{},u=CAR_UNLOCK[i],img=el.querySelector('.prImg');
  img.removeAttribute('src');
  el.querySelector('.prNom').textContent=c.name?TR(c.name):'CASH CAR';
  try{el.style.setProperty('--rc',rarInfo(carRar(i)).c);}catch(e){}
  el.querySelector('.prSous').textContent=TR('EN BOUTIQUE')+(u&&u.p>0&&!carOwned(i)?' · '+fmtC(u.p):'');
  el.setAttribute('aria-label',TR('PUB'));
  {const pd=el.querySelector('.prPied'),k9=nom==='double-gain'?'TON GAIN ×2 APRÈS LA PUB':'TA COURSE REPREND APRÈS LA PUB';if(pd){pd.setAttribute('data-fr',k9);pd.textContent=TR(k9);}} // (2026-10-19) le pied dit ce que la pub va donner : la reprise, ou le ×2 du gain
  try{carPhoto(i,function(s9){if(s9&&PUBR.on)img.src=s9;});}catch(e){}
  el.style.setProperty('--pr','0');el.hidden=false;void el.offsetWidth;el.classList.add('on');
  PUBR.t=0;let t0=performance.now(),vu=-1;const rond=el.querySelector('.prRond b');
  clearInterval(PUBR.tm);
  PUBR.tm=setInterval(function(){const now=performance.now();if(!document.hidden)PUBR.t+=Math.min(.25,(now-t0)/1000);t0=now; // l'arrière-plan arrête la pub (elle ne se « regarde » pas écran éteint)
    const r=Math.min(1,PUBR.t/PUBR.d),n=Math.max(0,Math.ceil(PUBR.d-PUBR.t));el.style.setProperty('--pr',r.toFixed(3));
    if(n!==vu){vu=n;rond.textContent=String(n);}
    if(r>=1){clearInterval(PUBR.tm);fini(true); // la reprise lance son volet TOUT DE SUITE : la pub ne s'efface qu'une fois l'écran couvert (jamais un éclair de l'écran de fin)
      setTimeout(function(){el.classList.remove('on');el.hidden=true;},ecranWipe._on?160:0);}},50);
}
addEventListener('keydown',function(e){if(PUBR.on&&PUBR.el&&!PUBR.el.hidden){e.stopPropagation();e.preventDefault();}},true); // pendant la pub maison, le clavier ne touche pas l'écran de fin dessous
window.dbgPub=function(k){ // banc : dbgPub() l'état · ('fin') la pub maison finit tout de suite · (n) elle dure n s · ({n,tous,tLong,apresR}) règle la pub entre les courses (outils/banc-pub)
  if(k&&typeof k==='object')Object.assign(ENTRE,k);
  if(k==='fin'&&PUBR.on)PUBR.t=PUBR.d;else if(+k>0)PUBR.d=+k;
  return {on:PUBR.on,d:PUBR.d,t:+PUBR.t.toFixed(2),regie:typeof window.CC_PUB_RECOMPENSE==='function',maison:!!(PUBR.el&&!PUBR.el.hidden),chance:!!CHANCE.pub,
    ads:{on:ADS.on,test:!!(window.CC_ADS&&window.CC_ADS.test),pret:ADS.pret,etat:ADS.etat,n:ADS.n,prete:!!(ADS.b&&ADS.b.show)},
    admob:{on:AMOB.on,test:AMOB.test,init:AMOB.init,consent:AMOB.cOk,permis:AMOB.ok,choix:AMOB.choix,recompense:AMOB.r.pret,entre:AMOB.i.pret,sens:(AMOB.r.o||'-')+(AMOB.i.o||'-'),erreur:AMOB.r.err||AMOB.i.err||'',essais:AMOB.r.essai,etat:AMOB.etat,n:AMOB.n,nEntre:AMOB.nI},
    app:PUBR.app,dispo:pubDispo(),entre:{n:ENTRE.n,on:ENTRE.on,vu:ENTRE.vu,t:+(RUNX.t||0).toFixed(1)},pubs:(SAVE.d.ex&&SAVE.d.ex.pubs)|0};};
/* LA SECONDE CHANCE (2026-10-14, Sacha au quiz de 14 h 35 — « façon Subway Surfers » ; le principe vient du CŒUR À LA MORT de l'édition
   ROBLOX). À la mort, l'écran de fin propose UNE fois par partie de CONTINUER — ⚠ depuis le 15/10 soir contre une PUB (voir LA PUB QUI
   RESSUSCITE, juste au-dessus) ; avant, contre de l'ARGENT DU JEU (jamais d'euros) :
   on repart d'où l'on est tombé (`respawn` : la dernière route sûre) avec le MOTEUR, la zone et le compteur de la partie ; la chaîne d'aura,
   le flow et les pouvoirs sont partis avec l'explosion, une part des gains avec le prix, et le MOTEUR perd un palier (CHANCE.moteurPerte :
   la caisse a explosé) — la mort reste une vraie sanction.
   · LE PRIX — ⚠ (15/10 soir, Sacha) TOUT l'encaissé de la partie (commitExploits._vire), voir chanceOuvre. Le 15/10 midi : autant de $ que de PIÈCES ramassées pendant la partie (RUNX.coins, voir chanceOuvre). Le 14/10 soir : 100 % de l'encaissé de la partie. Avant (barème de GAMEPLAY) : k × ce qu'elle a encaissé (`money − START_CASH`), k = 0,6 jusqu'à 3 min (GAMEPLAY, qui l'a relevé de 0,5 : le joueur moyen
     triplait son revenu par minute), puis +0,05 par minute, plafond 0,8 ; CHANCE.plancher au moins, arrondi à deux chiffres (2 437 → 2 400). Le moteur perdu casse la pente de
     l'argent (≈ T^2,1 : continuer une longue partie vaut bien plus que d'en recommencer une). Il se paie sur le COMPTE — qui contient déjà la partie, commitExploits vient de la verser. Jamais
     proposée si le compte ne couvre pas le prix, ni sur une partie de moins de CHANCE.tMin secondes (on ne vend rien à qui a raté le 1er virage).
   · LA FENÊTRE : CHANCE.fen après endGame, puis l'offre s'éteint seule. Aucun chrono à l'écran (INTERFACE : pas de fausse urgence).
     Quitter l'écran de mort (menu, garage) la ferme aussi. Pas au bac à sable, à l'auto-école, au parc, au Survivant, ni sur une fin de
     RÈGLE (semé, terminé : endGame sans explosion).
   · LA COMPTABILITÉ SUIT. endGame a déjà VERSÉ la première partie (banque, aura, exploits, Top 10) : on ne rembourse rien, on décale les
     BASES — la fin suivante ne verse que ce qui a été gagné depuis la reprise (`chanceBase`, CHANCE.a0, CHANCE.rs), ne compte pas une
     2e partie (ex.runs), et la ligne du Top 10 de la première fin part (le score final, plus haut, la remplace).
   · LA REPRISE : sous le volet, la caisse retombe sur sa ligne ; 3 · 2 · 1 (1,5 s) puis GO ; elle CLIGNOTE, invulnérable CHANCE.invD
     secondes de course : un choc est ignoré, une chute (vide, trop d'air) la replace sans frais. 2 s de nitro offerte, comme au départ.
   Contrat avec l'écran de mort (INTERFACE, plaque #mChance) : `chanceEtat()` → {ok, prix, reste} et `chanceJoue()`. L'événement `cc:chance`
   (sur document) part quand l'offre s'ouvre, s'éteint ou sert : la plaque relit alors chanceEtat(). `?chance=0` éteint tout. Banc : dbgChance(). */
const CHANCE={on:!qDev(/[?&]chance=0\b/),plancher:300,tMin:20,moteurPerte:1,fen:5500,invD:3,
  offre:false,used:false,pub:false,fin:0,prix:0,m0:0,a0:0,v1:0,rs:null,lb:null,inv:0,tm:0,auto:false,autoD:950};
function chanceBase(){return CHANCE.used?CHANCE.m0:START_CASH;} // ce que la prochaine fin de partie NE verse PAS (déjà versé avant la reprise)
function chanceSignal(){try{document.dispatchEvent(new Event('cc:chance'));}catch(e){}}
function chanceRaz(){try{railsPose();}catch(e){} /* (2026-11-05, Opus : D7) chanceRaz = le crochet « partie neuve » (frole-contrats.js) : les rails du départ s'y arment, 1re partie comprise */resuFin(false);RESU.plein=0;clearTimeout(CHANCE.tm);CHANCE.gratuit=false;CHANCE.auto=false;CHANCE.pub=false;const f=CHANCE.offre;CHANCE.offre=false;CHANCE.used=false;CHANCE.inv=0;CHANCE.fin=0;CHANCE.prix=0;CHANCE.m0=0;CHANCE.a0=0;CHANCE.v1=0;CHANCE.rs=null;CHANCE.lb=null;chanceCompteFin();if(f)chanceSignal();}
function chanceCompteFin(){const s9=avE('slam9');if(s9&&s9.classList.contains('compte'))s9.classList.remove('compte','on');} /* (chasse aux bugs) le 3 · 2 · 1 de la reprise interrompu (pause puis RECOMMENCER ou QUITTER : son minuteur CHANCE.tm est tué) ne reste pas figé au centre de l'écran */
function chanceOuvre(boom,sc,q){ // fin de endGame : la partie est versée, l'écran de mort s'ouvre — l'offre aussi, si elle a lieu d'être
  clearTimeout(CHANCE.tm);chanceCompteFin();CHANCE.offre=false;CHANCE.auto=false;
  const bon=(SAVE.d.chanceG|0)>0; // un BON de seconde chance GRATUITE trouvé dans un coffre : pas de prix, pas de durée minimale — il faut toujours une explosion
  CHANCE.gratuit=false;
  CHANCE.lb=q?sc:null;CHANCE.v1=commitExploits._vire||0;CHANCE.a0=commitExploits._aura||0; /* (2026-11-10) posés AVANT la porte : le CŒUR de les coffres (coffreCoeurVa) reprend après coup, même quand l'offre n'a pas eu lieu — sans ça `lb` restait celui de la mort d'avant */
  if(!CHANCE.on||CHANCE.used||!boom||SANDBOX||TUTO.on||TUTO.quitte||PARK.on||SURV.on||BALADE||RUNX.multi||(!bon&&(RUNX.t||0)<CHANCE.tMin))return; /* (13/12, session DEBUG MULTI) RUNX.multi : la « fin » d'une course SURVIVANT arrivée pendant MON explosion rallumait CHANCE.on (MULTI.arreter) avant endGame, et un bon de la machine réanimait une partie solo fantôme sous l'écran de fin */
  CHANCE.prix=0;CHANCE.gratuit=bon; /* (2026-10-15 soir, Sacha : « au lieu de payer il faut regarder une pub pour ressusciter ») plus de PRIX : la reprise se gagne en regardant une pub (chanceJoue → pubRecompense) ; le bon de les coffres s'en passe. Avant : */ /* le prix = bon?0:Math.max(1,Math.round(commitExploits._vire||0)) — (2026-10-15 soir, Sacha : « le bouton continuer quand on meurt doit couter au joueur tout ce qu'il a gagne dans la partie ») le prix = TOUT l'encaissé de la partie (commitExploits._vire, ce que endGame vient de verser), au dollar près ; 1 $ au moins, sinon la reprise s'afficherait GRATUIT. Avant : */ /* (2026-10-15, Sacha : « le prix doit être égal au nombre de pièces que tu as ramassées ») le prix = les PIÈCES ramassées de la partie, une pièce = 1 $ (RUNX.coins, compté au ramassage) ; 1 $ au moins, sinon la reprise s'afficherait GRATUIT. Avant : */ /* (2026-10-14 soir, Sacha : « continuer doit coûter la même somme que ce qu'il a gagné durant la partie ») le prix = 100 % de l'encaissé, au dollar près ; CHANCE.plancher seulement pour une partie qui n'a presque rien rapporté (sinon la reprise serait gratuite) */
  if(bon){CHANCE.auto=true;chanceAuto();return;} /* (2026-11-06, Sacha : « deuxième chance doit réanimer automatiquement ») le BON de la machine ne se propose pas : il SERT, tout seul — pas de plaque, pas d'écran de mort */
  CHANCE.offre=true;CHANCE.fin=performance.now()+CHANCE.fen;
  if(!bon)pubPrepare('seconde-chance'); // (15/10 soir) la régie (AdSense) va chercher sa pub pendant que la plaque monte
  CHANCE.tm=setTimeout(function(){CHANCE.offre=false;chanceSignal();},CHANCE.fen+30);
  chanceSignal();
}
/* ===== LE CŒUR GAGNÉ À LA MACHINE RESSUSCITE DIRECT (2026-11-11, Sacha : « quand tu gagnes un cœur à la machine tu peux ressusciter direct ») =====
   Valable pour TOUTE mort (explosion, chute dans le vide, mer), pas de durée minimale ni de « une seule fois par partie » : seuls les modes sans
   enjeu (tuto, parc, survie, balade, atelier) l'excluent. `chanceCoeur()` sert le bon `chanceG` que la machine vient de verser, par le chemin
   de la plaque (chancePrend). */
function chanceCoeurOk(){return !!(CHANCE.on&&!SANDBOX&&!TUTO.on&&!TUTO.quitte&&!PARK.on&&!SURV.on&&!BALADE&&started&&gameOver&&mode==='boom'&&!garageOn&&!CHANCE.auto);} /* (2026-12-09, passe debug Vercel) QUITTER n'est pas une mort (endGame, chanceOuvre) : la partie quittée ne repart pas, le cœur gagné reste en bon pour la prochaine chute */
function chanceCoeur(){
  if(!chanceCoeurOk()||(SAVE.d.chanceG|0)<=0)return false;
  clearTimeout(CHANCE.tm);CHANCE.offre=false;CHANCE.gratuit=true;chanceSignal();
  try{goImmersive();}catch(e){}
  return chancePrend();}
/* ===== LA RÉANIMATION AUTOMATIQUE (2026-11-06, Sacha : « deuxième chance doit réanimer automatiquement, on avait déjà une animation pour ça ») =====
   Un BON de seconde chance gagné à la machine (`SAVE.d.chanceG`) ne passe plus par la plaque de l'écran de mort : à l'explosion, la caisse
   est réanimée toute seule. L'écran de fin ne s'ouvre PAS (endGame lit `CHANCE.auto`) ; la caisse en miettes reste à l'écran `CHANCE.autoD` ms
   sous l'annonce « SECONDE CHANCE » (le cœur du jeu), puis le volet et la RÉSURRECTION (RESU, juste plus bas) font le reste — c'est `chancePrend`,
   le même chemin qu'avant, qui dépense le bon. Rien n'est payé ni compté en plus : la fin de la 1re partie a déjà tout versé (endGame).
   Le bon n'est dépensé qu'au moment de la reprise : un REJOUER / un retour au menu pendant ce battement ne le perd pas. */
Object.assign(I18N,{'SECONDE CHANCE':'SECOND CHANCE','RÉANIMATION AUTOMATIQUE':'AUTOMATIC REVIVAL'});
function chanceAuto(){
  clearTimeout(CHANCE.tm);
  try{slam('SECONDE CHANCE','RÉANIMATION AUTOMATIQUE','#ff7aa8','#ffd75e',40,9);}catch(e){}
  try{if(SONV2)sfx('ui.ok');}catch(e){}hap([10,30,10]);
  const va=function(){
    if(!CHANCE.auto)return;
    if(!(started&&gameOver)||garageOn||CHANCE.used){CHANCE.auto=false;return;} // REJOUER / menu / garage entre-temps : on laisse tomber, le bon reste dans la sauvegarde
    if(ecranWipe._on||PUBR.on){CHANCE.tm=setTimeout(va,150);return;}
    CHANCE.auto=false;chancePrend();};
  CHANCE.tm=setTimeout(va,CHANCE.autoD);
}
/* ===== LA SECONDE CHANCE NE FILE PAS EN ARRIÈRE-PLAN (24/10, débogage sortie iOS : « pas de minuteur de jeu qui avance en arrière-plan ») =====
   L'offre se comptait à l'horloge murale (CHANCE.fin) et par un setTimeout : l'appli quittée une seconde pendant l'offre (une notification,
   le centre de contrôle, un appel), elle avait disparu au retour. Caché : le minuteur s'arrête ; revenu : la fin recule d'autant. */
addEventListener('visibilitychange',function(){ try{
  if(document.hidden){ if(CHANCE.offre&&!CHANCE.used&&CHANCE.fin&&!CHANCE.chanceCacheT){CHANCE.chanceCacheT=performance.now();clearTimeout(CHANCE.tm);} return; }
  if(!CHANCE.chanceCacheT)return; const dur9=performance.now()-CHANCE.chanceCacheT; CHANCE.chanceCacheT=0;
  if(!(CHANCE.offre&&!CHANCE.used&&CHANCE.fin))return;
  CHANCE.fin+=dur9; clearTimeout(CHANCE.tm);
  CHANCE.tm=setTimeout(function(){CHANCE.offre=false;chanceSignal();},Math.max(0,CHANCE.fin-performance.now())+30); chanceSignal();
}catch(e){} });
function chanceEtat(){
  const ok=!!(CHANCE.on&&CHANCE.offre&&!CHANCE.used&&started&&gameOver&&performance.now()<CHANCE.fin&&overlay.style.display!=='none'&&!garageOn&&!MENUV.retour); /* (15/10 soir) plus de `bank()>=CHANCE.prix` : la pub ne demande rien au compte */
  const gratuit=!!CHANCE.gratuit||(EN_APP&&!PUBR.app); /* (2026-11-23) l'app SANS module AdMob : gratuite, comme avant ; avec : une vraie pub */
  return {ok:ok,prix:CHANCE.prix,gratuit:gratuit,dispo:gratuit||pubDispo(),reste:ok?Math.max(0,Math.round(CHANCE.fin-performance.now())):0};
}
function chanceJoue(){ // le toucher de la plaque : (15/10 soir) la PUB d'abord (pubRecompense) — la reprise, sous le volet, quand elle a été vue
  if(!chanceEtat().ok)return false;
  if(!CHANCE.gratuit&&!pubDispo()){pubPrepare('seconde-chance');return false;} /* (2026-11-23) aucune vidéo chargée : la plaque est grise, le toucher ne fait rien (l'offre reste) */
  if(ecranWipe._on)return false; // (2026-10-14, chasse aux bugs) un volet déjà en route (REJOUER, ⌂ touchés juste avant) n'appellerait jamais la reprise (ecranWipe sort sans `go`) : on paierait pour rester sur l'écran de mort, offre éteinte et ligne du Top 10 retirée — on ne débite rien
  clearTimeout(CHANCE.tm);CHANCE.offre=false; // la fenêtre de 5,5 s s'arrête : la pub prend le temps qu'il lui faut
  try{goImmersive();}catch(e){} // (le plein écran veut le geste : ici, pas au bout de la pub)
  if(CHANCE.gratuit){chancePrend();return true;} // le BON de les coffres : pas de pub
  CHANCE.pub=true;chanceSignal(); // la plaque s'efface ; les coffres attendent la fin de la pub (chanceAttend)
  uiClic('');hap(8);
  const lance=pubRecompense('seconde-chance',function(vue){CHANCE.pub=false;
    if(vue&&started&&gameOver&&!garageOn&&!CHANCE.used&&!ecranWipe._on)chancePrend();else chanceSignal();}); // pub fermée avant la fin : pas de reprise, l'écran de fin reprend la main
  if(!lance){CHANCE.pub=false;chanceSignal();return false;}
  return true;
}
function chancePrend(){ // la reprise est GAGNÉE (pub vue jusqu'au bout, ou bon) : on la sert, on repart sous le volet
  clearTimeout(CHANCE.tm);CHANCE.used=true;CHANCE.offre=false;
  const bon=!!CHANCE.gratuit;
  if(bon)SAVE.d.chanceG=Math.max(0,(SAVE.d.chanceG|0)-1); /* le bon sert */ /* (15/10 soir) plus de débit : avant, `else SAVE.d.bank=Math.max(0,bank()-P)` */
  CHANCE.m0=money;CHANCE.rs={tr:runStats.tricks|0,ga:runStats.gaps|0,bu:runStats.bumps|0,sv:runStats.surv|0};
  if(CHANCE.lb!=null){const i9=leaders.findIndex(function(e){return e.s===CHANCE.lb;});if(i9>=0)leaders.splice(i9,1);} // la ligne de la 1re fin part : la fin suivante posera le score de toute la partie
  saveLeaders(); // (flush : le paiement et le Top 10 partent ensemble sur le disque)
  RUNX.verse=null;
  try{if(SONV2)sfx(bon?'ui.achat':'ui.ok');else uiClic('');}catch(e){}hap([12,40,12,40,30]);
  chanceSignal();
  const go=function(){chanceRepart(bon);};
  if(typeof ecranWipe==='function')ecranWipe(go);else go();
  return true;
}
/* (24/12/2026) APRÈS UN REPLACEMENT (reprise, chute sous le bouclier) : la série SANS FAUTE s'arrête (une chute n'est pas une pose propre), le virage en cours ne paie plus sa FRONDE,
   et le balayage de la LIGNE repart d'ICI (respawn le posait avant de déplacer la caisse : le pad à côté du point de reprise était pris sans contact) */
function chanceNet(){SFA.n=0;virT=0;virC=0;virD=false;virPaye=false;LIGNE.sPk=null;LIGNE.sPd=LIGNE.sPd0=s;}
function chanceRepart(bon){try{if(window.CCSON)window.CCSON.debutCourse();}catch(e){} /* (2026-11-10, refonte du son) la course CONTINUE : ses sons, rendus 4 s après la mort, sont redemandés avant la reprise */ // sous le volet : la course reprend où elle s'est arrêtée — (15/10) Pouce bleu : le même morceau repart (musicStartRun(true,true))
  if(!started||!gameOver)return;
  try{finSonsCoupe();}catch(e){}
  mortCause='';gameOver=false;paused=false;running=true;try{pilMoment('reprise');}catch(e){} /* (2026-11-17, LE PILOTE) la course reprend : PILO.mort à faux, le rendu d'avant la mort */overlay.style.display='none';nitroOn=false;nitroBlue=false;nitroHeldT=0;loop._nOn=false;loop._nBl=false;SENS_NI.on=false; /* (chasse aux bugs) mort nitro tenu : la porte de simulation tournait encore pendant l'explosion, loop._nOn / nitroHeldT / SENS_NI.on y restaient vrais ; sans cette remise à zéro (la même que resetGame), la 1re image de la reprise croyait la nitro VIENT de s'éteindre : PSSHT, langues de feu + pétarade, nez qui plonge */
  try{wakeAsk();}catch(e){} /* (2026-11-13, finition · verrou d'écran) la course CONTINUE après la seconde chance : endGame avait rendu le verrou, goImmersive ne le reprend plus à l'écran de mort */
  clearBoom();RALENTI.t=0;
  chain=0;chainVal=0;chainMult=1;chainSeen={};chainHud.style.opacity=0;caseHud.style.opacity=0;caseHud.className='';caseHot=false;
  airPie.style.display='none';hudColVite(); /* (2026-11-24, passe finale) le bloc AIR part : la colonne se range tout de suite, comme au posé */airFlash=0;nitroX=0;boost=0;nitroR=Math.max(nitroR,nitroCap()*.5); // de quoi voler, pas un plein
  M2R.vie=0;/* (missions v2) on est mort : « tiens 5 min sans mourir » repart de zéro */chanceSafe();respawn();chanceNet();hopY=2.2;hopV=0;graceT=Math.max(graceT,2.2);loop._camDriveT=0; // elle RETOMBE sur sa ligne : on voit qu'on repart
  if(CHANCE.moteurPerte>0&&engTier>0){engTier=Math.max(0,engTier-CHANCE.moteurPerte);coinsGot=ENGINE_TIERS[engTier].coins;MV.coup(.9);} // le MOTEUR encaisse le choc : un palier (ses pièces avec), la vignette et le timbre suivent seuls
  startBoostT=Math.max(startBoostT,2);paintMoney();dnRelance(); /* (2026-10-22, DEBUGGING) les DUNES : la reprise repart lancée, sinon la lèvre suivante la jette dans le sable (voir dnRelance) */
  if(GH.on&&!GH.fini&&!GH.pris)GH.g.visible=true; // campStop a caché la caisse-nuage : elle revient
  if(AC)for(const n9 of [gainN,windG,whG,skidG,jrG,jetG,jetLowG,jetOscG,engLfoG,engWhineG,transG,diffG,ovrG,engTickG,pinkG,RUG.rgG,RUG.thG,RUG.crG,GOM.sG,GOM.gG,GOM.respG])if(n9&&n9.gain)n9.gain._s9=undefined; // endGame les a coupés à la main : le cache de `stt` doit renvoyer les cibles
  musicStartRun(true,true);
  CHANCE.inv=CHANCE.invD;
  const resu=resuLance(bon); /* (2026-10-19) LA RÉSURRECTION : les pièces de la caisse se réassemblent (voir RESU) — (2026-11-11) à l'envers, AVANT le compte */
  if(!resu)try{flashEcran('rgba(255,255,255,.35)');}catch(e){} /* (avec elle, le flash attend la dernière pièce) */
  try{document.dispatchEvent(new Event('cc:jeu'));}catch(e){} // les commandes reviennent À L'INSTANT
  let n=3;const pas=function(){ // 3 · 2 · 1 : le compte du BOUCLIER (la caisse roule déjà ; ce n'est pas un gel)
    const s9=avE('slam9');
    if(!started||gameOver){if(s9)s9.classList.remove('compte','on');return;}
    if(paused){CHANCE.tm=setTimeout(pas,200);return;} // la pause pendant le compte : il attend
    if(RESU.actif){CHANCE.tm=setTimeout(pas,80);return;} /* (2026-11-11) L'EXPLOSION À L'ENVERS se regarde sans chiffre posé dessus : le compte part quand la caisse est entière */
    if(n===0){if(s9)s9.classList.remove('compte','on');try{if(SONV2)sfx('ui.go');}catch(e){}return;} /* (2026-10-19) après une résurrection, le chœur du MIRACULÉ vient de jouer : pas de GO par-dessus */
    slam(String(n),n===3&&bon?(LANG==='en'?'FREE':'GRATUIT'):'','#ffd75e','#ff7ad5',64,9); /* (15/10 soir) plus de « −prix » sous le 3 : la pub a payé */{const s8=avE('slam9');if(s8)s8.classList.add('compte');}
    if(!RESU.actif)try{if(SONV2)sfx('ui.bip');else chimeNote(noteP(n===1?4:2,1),0,.08,.1);}catch(e){}hap(6); /* (2026-10-19) pendant la résurrection, l'arpège des pièces tient lieu de bips */
    n--;CHANCE.tm=setTimeout(pas,500);};
  CHANCE.tm=setTimeout(pas,120);
}
/* ===== LA REPRISE NE RECULE PLUS DE CENTAINES DE MÈTRES (2026-11-05, Opus : jury GP-04) =====
   respawn() repose la caisse à safeS − 8, et safeS n'est écrit que sur une route « à plat » (dessus, normale vers le haut) : sur la route sans
   haut ni bas des NUAGES ou l'ORBITE libre, il restait des centaines de mètres en arrière (parfois au début de la zone). La seconde chance et la
   chute sous bouclier repartent maintenant au plus loin de : safeS, ou l'endroit de la mort moins CH_RECUL m. `?reprise=ancien` : safeS seul. */
const CH_RECUL=40,CH_SAFE_ANCIEN=/[?&]reprise=ancien\b/.test(location.search);
function chanceSafe(){if(CH_SAFE_ANCIEN||!isFinite(s))return;if(s-safeS>CH_RECUL+20)safeS=Math.max(safeS,s-CH_RECUL);}
function chanceTick(dt){ // dans la porte de simulation de loop : la pause fige le bouclier avec le reste
  CHANCE.inv=Math.max(0,CHANCE.inv-dt);
  if(mode==='boom'){RESU.ondeT=0;return;}
  if(RESU.ondeT>0)resuOndeSort(dt);
  if(RESU.actif){resuTick(dt);if(RESU.actif){carGroup.visible=false;return;}} // (2026-10-19) LA RÉSURRECTION : la caisse attend que ses pièces soient revenues
  if(RESU.plein>0){RESU.plein-=dt;carGroup.visible=true;return;} // …puis elle reste PLEINE 0,4 s : le clignotement l'éteignait parfois pile à son retour
  carGroup.visible=CHANCE.inv<=0||((CHANCE.inv*(CHANCE.inv<1?16:9))|0)%2===0; // il clignote, plus vite à la fin
}
let DBG_IMMORTEL=false; /* (2026-11-12, grande vitesse, banc) dbgImmortel(true) : toute mort est ignorée (les chutes replacées), pour rouler longtemps au pilote à 2 700 km/h */
window.dbgImmortel=function(on){DBG_IMMORTEL=!!on;return DBG_IMMORTEL;};
function chanceProtege(cause){ // explode, pendant le bouclier
  if(!(CHANCE.inv>0||DBG_IMMORTEL)||gameOver||mode==='boom'||!started)return false;
  if(mode==='fall'||cause==='vide'||cause==='air'){ // une chute : replacée sans frais (comme le filet du mode facile)
    airPie.style.display='none';hudColVite();airFlash=0; /* (2026-11-24, passe finale) idem : la colonne suit le bloc AIR dans la même image */
    chain=0;chainVal=0;chainMult=1;chainSeen={};chainHud.style.opacity=0;caseHud.style.opacity=0;caseHud.className='';caseHot=false; /* (2026-11-10, debug gameplay EE-02) la chaîne du vol raté ne se paie pas à la figure de route suivante (comme sandRevive et banqRamene) */
    chanceSafe();respawn();chanceNet();hopY=2.2;hopV=0;graceT=Math.max(graceT,2.2);loop._camDriveT=0;dnRelance();CHANCE.inv=Math.max(CHANCE.inv,1);}
  return true; // un choc : ignoré
}
function chanceRefuse(){if(!CHANCE.offre)return false;clearTimeout(CHANCE.tm);CHANCE.offre=false;chanceSignal();return true;} // l'offre se ferme tout de suite (un geste ailleurs, les coffres d'IDEE qui veut sa place)
function chanceAttend(){return !!(CHANCE.pub||PUBR.on||ENTRE.on)/* ENTRE.on (26/12/2026, chasse aux bugs iOS) : la pub plein écran de REJOUER. L'écran de série du jour (ou un coffre, une révélation) s'ouvrait DESSOUS, puis restait par-dessus la course suivante, qui roulait sans qu'on la voie */||!!(CHANCE.offre&&!CHANCE.used&&performance.now()<CHANCE.fin&&chanceEtat().ok);} // vrai tant que l'offre est à l'écran : ce qui vient APRÈS la mort (le FINAL SPIN) attend qu'elle tombe — l'événement cc:chance le dit
/* LA RÉSURRECTION (2026-10-19, Sacha : « seconde chance doit ressusciter la voiture : une animation stylée où les pièces de la voiture se
   réassemblent par magie ») — la reprise ne pose plus la caisse d'un coup. Sous le volet, ses VRAIES pièces (`CAR_PIECES`, celles que
   l'explosion arrache) apparaissent éparpillées autour d'elle et flottent ; puis elles s'aimantent vers leur place EN TOURBILLON, une à une —
   les roues d'abord (elles arrivent en roulant), puis le bas de caisse, puis le haut —, chacune traînant des étincelles d'or et de néon.
   Chaque éclat qui se verrouille claque (`chance.eclat`, une note plus haut à chaque fois : l'arpège monte avec la caisse) et jette une gerbe ;
   le dernier posé, la caisse soudée revient d'un coup sous un anneau de néon, une gerbe d'or et le chœur du MIRACULÉ (`jeu.miracule`).
   ~1,5 s, pendant le 3 · 2 · 1 (qui se tait : l'arpège le remplace) ; le bouclier et le clignotement suivent comme avant.
   · LES ÉCLATS : chaque roue seule, la carrosserie en 12 morceaux (gauche/droite × avant/milieu/arrière × bas/haut), chacun SOUDÉ par matière
     (`fusGeo`, comme `caisseSoude`) : une quinzaine d'éclats, quelques dizaines de dessins pendant 1,5 s, les MÊMES matières (aucun programme
     compilé en course). Les géométries soudées sont libérées à la fin.
   · `RESU.g` vit dans la scène, calé sur la caisse AU RENDU (`scene.onBeforeRender`, chaîné) : les éclats suivent la caisse qui roule déjà
     (rien n'est figé, comme avant). Elle-même reste cachée tant qu'ils volent (chanceTick).
   · `?resu=0` = la reprise d'avant (la caisse posée d'un coup). Banc : `dbgResu()` (l'état), `dbgResu('lance')` (la rejouer en course). */
/* ===== L'EXPLOSION À L'ENVERS (2026-11-11, Sacha : « retravaille l'animation de résurrection après avoir vu une pub ou gagné à la machine » — son choix : « explosion à l'envers ») =====
   La résurrection n'est plus un tourbillon de pièces qui flottent : c'est la MORT REMBOBINÉE. Sous le volet, les éclats de la caisse (les mêmes, resuBatit)
   gisent sur la route là où une explosion les aurait jetés — chacun dans SA direction (roue gauche à gauche, capot devant), les roues couchées. Puis la bande
   repart en arrière : chaque éclat REMONTE sa trajectoire d'explosion (une vraie parabole : vitesse, gravité RESU.G, glissade au sol — resuTraj), en tournant à
   l'envers, et se reverrouille à sa place ; des braises sont ASPIRÉES vers la caisse au lieu d'en jaillir, l'onde au sol se REFERME (boomOnde, pilotée ici).
   · LE TEMPS : le jeu tourne à ×RESU.lent pendant le rembobinage (resuLent, lu par ralentiDt — pas sous « réduire les animations »), puis la vitesse revient
     D'UN COUP à la dernière pièce : flash, onde qui repart, gerbes (ROSE = le cœur de la machine, CYAN = la pub), le chœur du MIRACULÉ.
   · L'ÉCRAN : #resuRw — des lignes de bande, une barre de défilement qui REMONTE, « ◀◀ REMBOBINAGE » dans le couloir des annonces.
   · LE COMPTE 3 · 2 · 1 attend la fin (chanceRepart) : il ne couvre plus l'animation, et il compte ce qui reste du bouclier (2 s au moins).
   · Les éclats partent sur les CÔTÉS et DEVANT, jamais vers la caméra de poursuite (5,4 m derrière, 1,9 m au-dessus : un pan de toit devant l'objectif
     couvrait la moitié de l'écran — mesuré au banc le 19/10). `?resu=0` = la caisse posée d'un coup. Banc : outils/banc-chance/reanime.cjs, dbgResu(). */
Object.assign(I18N,{'REMBOBINAGE':'REWIND'});
const RESU={on:!/[?&]resu=0\b/.test(location.search),actif:false,t:0,T0:.3,Tv:.85,Dmax:.36,fin:1.55,G:17,lent:.68,plein:0,g:null,E:[],geos:[],n:0,tSon:0,dessins:0,bon:false,ondeT:0,rw:null};
const RESU_V=new THREE.Vector3(),RESU_W=new THREE.Vector3(),RESU_Q=new THREE.Quaternion(),RESU_Q2=new THREE.Quaternion(),RESU_X=new THREE.Vector3(1,0,0),RESU_Y=new THREE.Vector3(0,1,0),RESU_Z=new THREE.Vector3(0,0,1);
function resuVa(o,M,out){ // les maillages d'une pièce, chacun avec sa matrice dans le repère de la caisse
  if(!o.visible||o.isSprite||o.isPoints||o.isLine||(o.userData&&(o.userData.fx||o.userData.contour)))return;
  if(o.isMesh&&o.geometry&&o.material&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!(!Array.isArray(o.material)&&o.material.blending===THREE.AdditiveBlending))out.push([o,M]); // (les halos additifs ne volent pas : de la lumière, pas de la tôle)
  for(const c of o.children){if(c.matrixAutoUpdate)c.updateMatrix();resuVa(c,new THREE.Matrix4().multiplyMatrices(M,c.matrix),out);}} /* (une matrice posée à la main, gelée, fait foi telle quelle) */
function resuMaillage(o,M){ // un maillage seul, posé par sa matrice (géométrie et matière PARTAGÉES : rien à libérer)
  const m=new THREE.Mesh(o.geometry,o.material);m.castShadow=o.castShadow;m.receiveShadow=o.receiveShadow;m.frustumCulled=o.frustumCulled;m.renderOrder=o.renderOrder;
  if(o.userData.lp)m.userData.lp=1;M.decompose(m.position,m.quaternion,m.scale);m.updateMatrix();m.matrixAutoUpdate=false;return m;}
function resuBatit(){ // les ÉCLATS de la caisse montée — au repos, carBody est l'identité dans carGroup (buildCar) : une pièce a la même matrice dans les deux repères
  const P=[];let z0=1e9,z1=-1e9,y0=1e9,y1=-1e9;
  for(const pc of CAR_PIECES){const o=pc[0];
    if(o===carBody||!(o.isMesh||o.isGroup)||!o.visible||(o.geometry&&o.geometry.type==='PlaneGeometry'))continue; // (ni l'underglow, comme l'explosion)
    if(o.matrixAutoUpdate)o.updateMatrix();const L=[];resuVa(o,o.matrix.clone(),L);if(!L.length)continue;
    const c=new THREE.Vector3();let n=0;
    for(const e of L){const g=e[0].geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingSphere)continue;c.add(RESU_V.copy(g.boundingSphere.center).applyMatrix4(e[1]));n++;}
    if(!n)continue;c.multiplyScalar(1/n);
    const ro=wheels.indexOf(o);P.push({L:L,c:c,roue:ro});
    if(ro<0){z0=Math.min(z0,c.z);z1=Math.max(z1,c.z);y0=Math.min(y0,c.y);y1=Math.max(y1,c.y);}}
  const grp=new Map(),dz=Math.max(.01,z1-z0),ym=(y0+y1)/2,zm=z1>z0?(z0+z1)/2:0;let sol=1e9;for(const p of P)sol=Math.min(sol,p.c.y);sol-=.22; /* le SOL, dans le repère de la caisse : un peu sous le moyeu le plus bas */
  for(const p of P){const k=p.roue>=0?100+p.roue:(p.c.x<0?0:1)+2*Math.min(2,Math.floor((p.c.z-z0)/dz*3))+6*(p.c.y>ym?1:0);
    let G=grp.get(k);if(!G)grp.set(k,G={P:[],c:new THREE.Vector3(),haut:k<100&&k>=6,roue:p.roue>=0});G.P.push(p);G.c.add(p.c);}
  const E=[];let dessins=0;
  for(const G of grp.values()){G.c.multiplyScalar(1/G.P.length);
    const g=new THREE.Group(),Mi=new THREE.Matrix4().makeTranslation(-G.c.x,-G.c.y,-G.c.z),lots=new Map();
    for(const p of G.P)for(const e of p.L){const o=e[0],Mr=new THREE.Matrix4().multiplyMatrices(Mi,e[1]);
      if(fusSoudable(o)){const k=fusCle(o);let L=lots.get(k);if(!L)lots.set(k,L=[]);L.push([o.geometry,Mr,o]);}
      else{g.add(resuMaillage(o,Mr));dessins++;}}
    for(const L of lots.values()){if(L.length===1)g.add(resuMaillage(L[0][2],L[0][1]));else{const m=fusMaillage(L);g.add(m);RESU.geos.push(m.geometry);}dessins++;}
    if(!g.children.length)continue;
    /* LA TRAJECTOIRE DE L'EXPLOSION (qu'on lira à l'envers) : chaque éclat part dans SA direction, sur les côtés et DEVANT (+z) — vers l'arrière (la caméra de
       poursuite) jamais ; il retombe au sol au bout de `tl` secondes (vy calculée pour ça), puis glisse. Apogée ≈ 1 m au-dessus de sa place : rien ne monte devant l'objectif. */
    const dx=G.c.x||(Math.random()-.5),sx=dx<0?-1:1;
    let hz=Math.max(.45,(G.c.z-zm)/dz*1.6+(Math.random()-.5)*.7); /* TOUJOURS vers l'avant : à la reprise la caméra est encore tout près derrière, un pan parti de côté lui bouchait un quart de l'écran (banc envers.cjs) */
    const hx=sx*(.55+Math.random()*.6),hn=Math.hypot(hx,hz)||1,h=G.roue?4.2+Math.random()*2:3+Math.random()*2.8;
    const tl=RESU.Tv*(.76+Math.random()*.18),vy=.5*RESU.G*tl-Math.max(0,G.c.y-sol)/tl;
    const ax=new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();
    const d=G.roue?Math.random()*.08:G.haut?.22+Math.random()*(RESU.Dmax-.22):.08+Math.random()*.14;
    g.scale.setScalar(.001);
    E.push({g:g,P:G.c.clone(),vx:hx/hn*h,vz:hz/hn*h,vy:vy,tl:tl,ax:ax,w:(Math.random()<.5?-1:1)*(5+Math.random()*4),d:d,roue:G.roue,spin:sx*(9+Math.random()*4),arr:false,tp:0});}
  E.sort(function(a,b){return a.d-b.d;});RESU.dessins=dessins;return E;}
function resuTraj(c,ta,out){ // où est l'éclat `ta` secondes APRÈS l'explosion (par rapport à sa place) : la parabole, puis la glissade au sol
  const v=Math.min(ta,c.tl),gl=v+.4*Math.max(0,ta-c.tl);return out.set(c.vx*gl,c.vy*v-.5*RESU.G*v*v,c.vz*gl);}
function resuLent(){ // le facteur de temps du rembobinage (ralentiDt) : ×RESU.lent, pris en 0,15 s — il lâche d'un coup à la dernière pièce (RESU.actif tombe)
  if(!RESU.actif||REDUCED_MOTION||RESU.t<=RESU.T0)return 1;return 1-(1-RESU.lent)*Math.min(1,(RESU.t-RESU.T0)/.15);}
function resuRw(on){ // l'habillage « bande qu'on rembobine » (#resuRw, style juste dessous) : créé au premier usage
  let e=RESU.rw;
  if(!e){if(!on)return;e=RESU.rw=document.createElement('div');e.id='resuRw';e.setAttribute('aria-hidden','true');e.innerHTML='<span><i></i><i></i></span><b></b>';document.body.appendChild(e);}
  if(on)e.querySelector('b').textContent=sansAcc(TR('REMBOBINAGE'));
  e.classList.toggle('on',!!on);}
try{const st9=document.createElement('style');st9.id='resuRwCss';st9.textContent=[
  '#resuRw{position:fixed;inset:0;z-index:40;pointer-events:none;display:none;overflow:hidden}#resuRw.on{display:block}',
  '#resuRw::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(255,255,255,.07) 0 1px,transparent 1px 4px)}',
  '#resuRw::after{content:"";position:absolute;left:0;right:0;top:0;height:16vh;background:linear-gradient(180deg,transparent,rgba(255,255,255,.14) 45%,rgba(120,220,255,.1) 55%,transparent);animation:resuRwBande .62s linear infinite}',
  '@keyframes resuRwBande{0%{transform:translateY(105vh)}100%{transform:translateY(-20vh)}}',
  '#resuRw span{position:absolute;left:50%;top:var(--laneA,30%);transform:translate(-50%,-50%);display:flex;gap:2px;animation:resuRwClign .36s steps(1) infinite}',
  '#resuRw i{width:0;height:0;border:13px solid transparent;border-left:0;border-right:20px solid #fff;filter:drop-shadow(0 3px 0 #000)}',
  '#resuRw b{position:absolute;left:50%;top:calc(var(--laneA,30%) + 24px);transform:translateX(-50%);font:400 10px var(--pix);letter-spacing:2px;color:#fff;text-shadow:0 2px 0 #000,2px 0 0 #000,-2px 0 0 #000,0 -2px 0 #000;white-space:nowrap}',
  '@keyframes resuRwClign{0%{opacity:1}50%{opacity:.25}}',
  '@media (prefers-reduced-motion:reduce){#resuRw::after{display:none}#resuRw span{animation:none}}'].join('');document.head.appendChild(st9);}catch(e){}
function resuOnde(r,op){ // l'onde au sol de l'explosion (boomOnde), posée à plat sous la caisse — jamais pendant qu'une vraie explosion s'en sert
  if(boomOnde.userData.t>=0)return;
  bOndeU.set(0,1,0).applyQuaternion(carGroup.quaternion);boomOnde.position.copy(carGroup.position).addScaledVector(bOndeU,.25);boomOnde.quaternion.setFromUnitVectors(bOndeZ,bOndeU);
  boomOnde.scale.setScalar(Math.max(.001,r));boomOnde.material.opacity=op;boomOnde.visible=op>.004;}
function resuOndeSort(dt){ // après la dernière pièce : l'onde REPART vers l'extérieur (0,38 s) — elle s'éteint avant de passer sous l'objectif
  RESU.ondeT-=dt;if(boomOnde.userData.t>=0){RESU.ondeT=0;return;}
  const u=1-Math.max(0,RESU.ondeT)/.38;
  if(u>=1){RESU.ondeT=0;resuOnde(.001,0);return;}
  resuOnde(.6+5*(1-Math.pow(1-u,2.4)),Math.pow(1-u,1.4)*.8);}
function resuLance(bon){ // fin de chanceRepart (sous le volet) : les éclats gisent autour de la caisse, là où l'explosion les a jetés
  resuFin(false);if(!RESU.on||!CAR_PIECES.length)return false;
  let E=null;try{E=resuBatit();}catch(e){console.warn('resurrection',e);E=null;}
  if(!E||!E.length){for(const g of RESU.geos)g.dispose();RESU.geos.length=0;return false;}
  const G=RESU.g=new THREE.Group();G.matrixAutoUpdate=false;
  for(const c of E){resuTraj(c,RESU.Tv,RESU_V);c.g.position.copy(c.P).add(RESU_V);G.add(c.g);}
  scene.add(G);
  RESU.E=E;RESU.t=0;RESU.n=0;RESU.tSon=0;RESU.bon=!!bon;RESU.ondeT=0;RESU.actif=true;resuVue();resuRw(true);
  try{if(SONV2)sfx('pwr.a',{vol:-5});}catch(e){} // les carillons et le souffle qui soulève : la bande repart en arrière
  return true;}
function resuTick(dt){ // (chanceTick : la pause fige la résurrection avec le reste)
  const R=RESU,t=(R.t+=dt),mw=carGroup.matrixWorld,vc=PT_U.uVc.value;
  const ap=Math.min(1,t/.18),sa=ap>=1?1:1+2.70158*Math.pow(ap-1,3)+1.70158*Math.pow(ap-1,2); // l'apparition : easeOutBack
  for(const c of R.E){const g=c.g,u=Math.max(0,Math.min(1,(t-R.T0-c.d)/R.Tv)),e=u*u*(2.2-1.2*u); // la bande à l'envers : l'éclat décolle doucement et ARRIVE avec de la vitesse — le clac
    const ta=R.Tv*Math.max(0,1-e); /* le temps de l'explosion, remonté (borné : à u = 1, e vaut 1,0000000000000002) */
    resuTraj(c,ta,RESU_V);g.position.copy(c.P).add(RESU_V);
    if(c.roue)g.quaternion.setFromAxisAngle(RESU_Z,1.45*Math.min(1,ta/c.tl)).multiply(RESU_Q2.setFromAxisAngle(RESU_X,c.spin*ta)); /* la roue gît COUCHÉE, se redresse en roulant à l'envers */
    else g.quaternion.setFromAxisAngle(c.ax,c.w*ta);
    let s=sa;
    if(u>=1){if(!c.arr){c.arr=true;R.n++;resuClac(c,mw,vc);}c.tp+=dt;s=1+.14*Math.max(0,1-c.tp/.16);}
    else if(u>0&&Math.random()<dt*16){RESU_W.copy(g.position).applyMatrix4(mw); // la traînée : des braises et des étincelles lâchées sur place (la caisse les laisse derrière)
      spawnP(Math.random()<.5?sparkGold:boomEmbO,RESU_W.x,RESU_W.y,RESU_W.z,vc.x*.82+(Math.random()-.5)*2,vc.y*.82+Math.random()*1.5,vc.z*.82+(Math.random()-.5)*2,.26+Math.random()*.2);}
    g.scale.setScalar(s);}
  if(t>R.T0-.05&&t<R.fin-.22){ // LES BRAISES ASPIRÉES : elles naissent sur une coquille autour de la caisse et y REVIENNENT (l'inverse de la boule de feu) — sur les côtés, devant, au-dessus
    RESU_W.set(0,.7,.3).applyMatrix4(mw);
    for(let k=(dt*70+Math.random())|0;k>0;k--){const a=Math.random()*6.283,el=Math.random()*1.2,r=2.4+Math.random()*2.6,vie=.32+Math.random()*.2;
      RESU_V.set(Math.cos(a)*Math.cos(el)*r,.7+Math.sin(el)*r*.8,.3+Math.max(-.25,Math.sin(a))*Math.cos(el)*r).applyMatrix4(mw);
      spawnP(Math.random()<.6?boomEmbR:boomEmbO,RESU_V.x,RESU_V.y,RESU_V.z,vc.x+(RESU_W.x-RESU_V.x)/vie,vc.y+(RESU_W.y-RESU_V.y)/vie,vc.z+(RESU_W.z-RESU_V.z)/vie,vie);}}
  if(t>=R.fin&&R.n>=R.E.length)resuFin(true);}
function resuClac(c,mw,vc){ // un éclat se verrouille : la gerbe, le tchonk qui monte d'une note, un tap dans la main
  RESU_W.copy(c.P).applyMatrix4(mw);
  for(let i=0;i<7;i++)spawnP(sparkGold,RESU_W.x,RESU_W.y,RESU_W.z,vc.x+(Math.random()-.5)*7,vc.y+Math.random()*5,vc.z+(Math.random()-.5)*7,.3+Math.random()*.2);
  const n9=performance.now();if(n9-RESU.tSon>55){RESU.tSon=n9;try{if(SONV2)sfx('chance.eclat',{st:sonPd(Math.min(RESU.n-1,9)),vol:c.roue?-7:-9});}catch(e){}hap(5);}}
function resuFin(fete){ // la caisse revient (fete : la dernière pièce posée) — sinon le ménage d'une résurrection interrompue
  if(RESU.ondeT>0&&!fete){RESU.ondeT=0;resuOnde(.001,0);}
  if(!RESU.actif&&!RESU.g)return;RESU.actif=false;resuRw(false);
  if(RESU.g){scene.remove(RESU.g);RESU.g=null;}
  for(const g of RESU.geos)g.dispose();RESU.geos.length=0;RESU.E.length=0;
  if(!fete){if(mode!=='boom')carGroup.visible=true;resuOnde(.001,0);return;} /* (24/12/2026) interrompue (QUITTER pendant le rembobinage) : la caisse restait invisible */
  carGroup.visible=true;RESU.plein=.4;RESU.ondeT=.38;CHANCE.inv=Math.max(CHANCE.inv,2); /* le bouclier couvre le 3 · 2 · 1 qui commence maintenant */
  /* LE CLAQUEMENT : la vitesse revient d'un coup (resuLent), l'onde repart, tout ce qui avait été aspiré rejaillit — ROSE pour le cœur de la machine, CYAN pour la pub */
  const p=carGroup.position,vc=PT_U.uVc.value,q=carGroup.quaternion,bon=RESU.bon,pA=bon?neonPool:sparkBlue,pB=bon?sparkPink:sparkBlue;
  for(let i=0;i<30;i++){const a=i/30*Math.PI*2;RESU_V.set(Math.cos(a),0,Math.sin(a)).applyQuaternion(q); // L'ANNEAU qui part au ras de la route
    spawnP(pA,p.x+RESU_V.x*.8,p.y+.35,p.z+RESU_V.z*.8,vc.x+RESU_V.x*15,vc.y+RESU_V.y*15+.5,vc.z+RESU_V.z*15,.45);}
  for(let i=0;i<34;i++)spawnP(sparkGold,p.x,p.y+.6,p.z,vc.x+(Math.random()-.5)*16,vc.y+3+Math.random()*9,vc.z+(Math.random()-.5)*16,.45+Math.random()*.3);
  for(let i=0;i<22;i++){const a=i/22*Math.PI*2;RESU_V.set(Math.cos(a),0,Math.sin(a)).applyQuaternion(q); // la spirale qui monte
    spawnP(pB,p.x+RESU_V.x*.6,p.y+.5+i*.05,p.z+RESU_V.z*.6,vc.x+RESU_V.x*9+Math.sin(a*3)*2,vc.y+4+i*.25,vc.z+RESU_V.z*9,.7+Math.random()*.3);}
  for(let i=0;i<16;i++)spawnP(pB,p.x,p.y+.8,p.z,vc.x+(Math.random()-.5)*10,vc.y+5+Math.random()*8,vc.z+(Math.random()-.5)*10,.8+Math.random()*.4);
  try{fovPunch=Math.max(fovPunch,9);shake=Math.max(shake,.3);}catch(e){}
  try{flashEcran('rgba(255,255,255,.5)');setTimeout(function(){try{flashEcran(bon?'rgba(255,110,170,.42)':'rgba(255,170,60,.4)');}catch(e){}},110);}catch(e){}
  try{if(SONV2)sfx('jeu.miracule',{vol:-2});}catch(e){}hap([18,40,26,60,40]);}
function resuVue(){ // au rendu : les éclats calés sur la caisse (qui a bougé cette image), l'onde qui se referme — et le ménage si la course s'est arrêtée
  if(!started||gameOver||garageOn||mode==='boom'||!(CHANCE.inv>0)){resuFin(false);return;}
  const g=RESU.g;if(!g)return;g.position.copy(carGroup.position);g.quaternion.copy(carGroup.quaternion);g.scale.copy(carGroup.scale);g.updateMatrix();g.updateMatrixWorld(true);
  const k=Math.max(0,Math.min(1,(RESU.t-RESU.T0)/(RESU.fin-RESU.T0)));resuOnde(4.2-3.6*k*k,.75*Math.min(1,k/.25));}
{const ob9=scene.onBeforeRender;scene.onBeforeRender=function(r9,s9,cam,rt){ob9.call(this,r9,s9,cam,rt);if(RESU.actif)resuVue();};} // CHAÎNÉ (jamais réassigné)
window.dbgResu=function(k){ // banc : dbgResu() l'état · ('lance') la rejouer en course (bouclier compris)
  if(k==='lance'&&started&&!gameOver){CHANCE.inv=Math.max(CHANCE.inv,CHANCE.invD);resuLance();}
  const o={on:RESU.on,actif:RESU.actif,t:+RESU.t.toFixed(2),eclats:RESU.E.length,poses:RESU.n,dessins:RESU.dessins,pieces:CAR_PIECES.length,visible:carGroup.visible};
  if(k==='detail'&&RESU.g){const f=function(v){return [+v.x.toFixed(2),+v.y.toFixed(2),+v.z.toFixed(2)];};o.g=f(RESU.g.position);o.gVis=RESU.g.visible;o.gPar=!!RESU.g.parent;o.car=f(carGroup.position);
    o.E=RESU.E.map(function(c){return {P:f(c.P),p:f(c.g.position),s:+c.g.scale.x.toFixed(3),arr:c.arr,vis:c.g.visible,n:c.g.children.length,mw:f(new THREE.Vector3().setFromMatrixPosition(c.g.matrixWorld))};});}
  return o;};
window.chanceEtat=chanceEtat;window.chanceJoue=chanceJoue;window.chanceRefuse=chanceRefuse;window.chanceAttend=chanceAttend; // (l'écran de mort, IDEE et les bancs les appellent hors de l'IIFE)
window.dbgChance=function(k){ // banc : dbgChance() l'état · ('mort') explose · ('joue') prend l'offre · ('t',s) vieillit la partie · ('$',n) n $ encaissés · ('choc') un choc
  if(k==='mort'&&started&&!gameOver&&mode!=='boom')explode('vide');
  if(k==='joue')return chanceJoue();
  if(k==='t'&&arguments.length>1)RUNX.t=+arguments[1];
  if(k==='$'&&arguments.length>1){money=START_CASH+(+arguments[1]);try{paintMoney();}catch(e){}}
  if(k==='choc'&&started&&!gameOver)explode('tour'); // pendant le bouclier : rien ne doit se passer
  if((k==='bon'||k==='boost')&&arguments.length>1){const c9=k==='bon'?'chanceG':'spinBoost';SAVE.d[c9]=Math.max(0,Math.min(3,+arguments[1]|0));SAVE.mark();} // (2026-11-06) ('bon',n) / ('boost',n) : les bons de les coffres (réanimation automatique, départ boosté)
  const e=chanceEtat();return {ok:e.ok,prix:e.prix,reste:e.reste,offre:CHANCE.offre,auto:CHANCE.auto,bons:{chanceG:SAVE.d.chanceG|0,spinBoost:SAVE.d.spinBoost|0},used:CHANCE.used,inv:+CHANCE.inv.toFixed(2),bank:Math.round(bank()),money:Math.round(money),t:+(RUNX.t||0).toFixed(1),gameOver:gameOver,mode:mode,base:chanceBase()};};
/* LE ×2 DU GAIN (2026-10-19, Sacha au quiz : « ×2 sur le gain » ; « pub maison de 5 s » tant qu'AdMob n'est pas branché) — à l'écran de fin,
   la plaque ×2 · +$ N · ▶ PUB (#mDouble, voir « LE ×2 DU GAIN À L'ÉCRAN DE FIN ») : une pub vue jusqu'au bout, et ce que la partie a VERSÉ
   AU COMPTE (le grand chiffre vert, RUNX.verse) est versé une 2e fois. UNE fois par PARTIE (une seconde chance prise ne la rouvre pas : elle
   n'est proposée qu'à la mort qui finit vraiment la partie), jamais pendant l'offre de seconde chance ni pendant les coffres (chacune
   sa décision : elle attend qu'elles tombent), pas sous DBL.min $ ni au bac à sable, à l'auto-école, au parc, au Survivant, en balade.
   Sans régie (aujourd'hui : l'app v1 et le site), c'est la pub maison de 5 s qui la paie. Fermée avant la fin (vraie régie) : rien n'est
   versé, la plaque revient — on peut réessayer. Ce que les coffres verse après la mort n'est PAS doublé (RUNX.verse est figé à la mort).
   `?double=0` éteint tout. Banc : dbgDouble() l'état · ('joue') la touche. */
const DBL={on:(!EN_APP||PUBR.app)&&!/[?&]double=0\b/.test(location.search),min:50,used:false,pub:false,v:0}; /* (2026-11-23) le ×2 revient dans l'app qui a AdMob */
/* (24/12/2026) une course SURVIVANT finie « en solo » (le serveur perdu en route) reste une course à plusieurs : son argent est plafonné par la classe, le ×2 par pub la doublait. `?avec=doublemulti` = avant */
const DBL_MU=/[?&]avec=[^&]*doublemulti/.test(location.search);
function dblRaz(){DBL.used=false;DBL.pub=false;DBL.v=0;}
/* ===== LE ×2 NE DOUBLE QUE LE GAIN DE LA COURSE (2026-11-05, Opus : jury ECO-08) =====
   RUNX.verse = tout ce que la fin de partie a mis au compte, prime de SÉRIE du jour (jourCommit) et missions comprises : le ×2 les doublait aussi.
   Il double maintenant le virement de la course seul (commitExploits._vire : après une reprise, toute la partie). `?double=ancien` : l'ancien calcul. */
const DBL_ANCIEN=/[?&]double=ancien\b/.test(location.search);
function dblGain(){const b=commitExploits._vire;if(!DBL_ANCIEN&&typeof b==='number'&&isFinite(b))return Math.max(0,Math.floor(b));
  return Math.max(0,Math.floor(RUNX.verse!=null?RUNX.verse:bank()-(RUNX.bank0||0)));}
function dblEtat(){
  const v=dblGain();
  const ok=!!(DBL.on&&!DBL.used&&!DBL.pub&&started&&gameOver&&!SANDBOX&&!TUTO.on&&!TUTO.quitte&&!PARK.on&&!SURV.on&&!BALADE&&!(RUNX.multi&&!DBL_MU)&&v>=DBL.min&&
    overlay.style.display!=='none'&&!garageOn&&!MENUV.retour&&!chanceAttend()&&!COFFRE.ouvert&&!PUBR.on&&!ecranWipe._on&&document.querySelector('#mDead.on'));
  return {ok:ok,v:v,used:DBL.used,pub:DBL.pub,dispo:pubDispo()};
}
function dblJoue(apres){ // le toucher de la plaque : la pub, puis le 2e versement — apres(vue, v) dit à l'écran de fin ce qui s'est passé
  const e=dblEtat();if(!e.ok)return false;
  if(!e.dispo){pubPrepare('double-gain');return false;} /* (2026-11-23) aucune vidéo chargée : plaque grise */
  DBL.pub=true;DBL.v=e.v;
  const lance=pubRecompense('double-gain',function(vue){DBL.pub=false;const v=DBL.v;
    const ok=!!(vue&&started&&gameOver&&!DBL.used&&v>0);
    if(ok){DBL.used=true;SAVE.d.bank=Math.min(1e30,bank()+v);gagneAjoute(v);bankMaxMaj();RUNX.verse=(RUNX.verse!=null?RUNX.verse:dblGain())+v;SAVE.flush();}
    try{if(apres)apres(ok,ok?v:0);}catch(e){console.warn('double',e);}});
  if(!lance){DBL.pub=false;return false;}
  return true;
}
window.dblEtat=dblEtat;
/* (2026-11-23) RÉGLAGES › AIDE › CHOIX DES PUBS (page/ecrans-menus.html) : visible seulement quand Google demande qu'on puisse revoir son choix (Europe) */
Object.assign(I18N,{'CHOIX DES PUBS':'AD CHOICES','MODIFIER':'CHANGE'});
document.addEventListener('cc:pubchoix',function(){try{const r9=document.querySelector('[data-m="pubchoix"]');if(r9)r9.style.display=AMOB.choix?'':'none';}catch(e){}});
window.dbgDouble=function(k){if(k==='joue')return dblJoue(window.__dblApres||null);const e=dblEtat();return {ok:e.ok,v:e.v,used:DBL.used,pub:DBL.pub,min:DBL.min,bank:Math.round(bank()),verse:RUNX.verse};};
function finSonsCoupe(){
  if(!SONV2||!window.CCSON)return;
  try{window.CCSON.annuleFutur(0);for(let i9=0;i9<FIN_SONS.length;i9++)window.CCSON.stop(FIN_SONS[i9]);}catch(e){}
}
function resetGame(){
  try{MULTI.gazRend();}catch(e){} /* (2026-12-13, audit B2) une partie continuée en solo après la perte du serveur rend ici le gaz d'avant le Survivant */
  if(started&&!gameOver&&CHANCE.used&&CHANCE.lb!=null&&lbQualifies(CHANCE.lb)){leaders.push({n:SAVE.d.pseudo||'TOI',s:CHANCE.lb});leaders.sort(function(a,b){return b.s-a.s;});if(leaders.length>10)leaders.length=10;saveLeaders();} /* (2026-12-09, passe debug Vercel) une reprise abandonnée sans endGame (RECOMMENCER, bouton reset) rend au Top 10 la ligne de sa 1re fin, retirée par chancePrend : ce score-là est versé */
  try{pilMoment('raz');}catch(e){} /* (2026-11-17, LE PILOTE, M1) la piste que resetGame refait n'est pas un moment de paiement */
  calgRaz(); /* (2026-11-15) la garde du calme repart à zéro avec la partie (cadence.js) */
  try{photoLibere();}catch(e){} /* (2026-11-13, finition · mémoire) les pellicules du studio photo ne restent pas allouées pendant la course */
  try{if(window.CCSON)window.CCSON.debutCourse();}catch(e){} /* (2026-11-07, Perf 3 P1) les sons de la course d'avant sont redemandés d'avance, sous le volet */
  try{clearTimeout(M2REV.t);if(M2REV.on){M2REV.on=false;M2REV.id=null;const e9=document.getElementById('m2Rev');if(e9){e9.className='';e9.innerHTML='';}}}catch(e){} // (audit p7) REJOUER tapé tôt : `rejoueAttend` garde `started&&gameOver` jusqu'à 12 s, le délai de 1,4 s ouvrait la révélation d'une secrète (z-index 95) PAR-DESSUS la course qui part dessous — elle se ferme (ou ne s'ouvre pas) ici ; la secrète reste dans la file (m2RevFile) pour la prochaine mort
  dmtCoupe(); // (LE DEMI-TOUR) une nouvelle partie repart droite
  try{PREB.echecs=0;}catch(e){}
  sonsChauffe(SONS_COURSE); /* (2026-11-07, chasse SONDE-N01) les sons de la course, décodés avant qu'on en ait besoin */ /* (2026-11-07, chasse MAP-N03) le pré-bâti retrouve sa chance à chaque partie (3 échecs l'éteignaient pour la session) */
  railsPose(); /* (2026-11-05, Opus : D7) les rails du départ (figures-route.js) */
  COFFRE.pose=0; // (24/12) LES COFFRES : le plafond de clés posées est par partie (ceux qu'on a ramassés restent dans la sauvegarde)
  secReset(); // (2026-10-14) LES DÉFIS SECRETS : chaque partie repart de zéro
  evtPartie(); // (2026-10-14, GAMEPLAY) LES ÉVÉNEMENTS RARES : le tirage de la partie, AVANT newTrack (qui pose celui de la 1re zone)
  VEQ.dReq=false;VEQ.dDn=0;GLI.req=null;GLI.id=null;VEQ.sautAtt=0;figGVoit(null);gsolCoupe(); // (2026-10-14) un double-tap de l'écran de mort ne saute pas au départ de la partie suivante
  if(gameOver)finSonsCoupe(); // (2026-10-14, session SON) REJOUER : rien de la mort d'avant ne sonne dans la partie neuve
  SVOL.t=0;SVOL.k=0; // (2026-10-14, session SON) nouvelle partie : pas de tension héritée
  if(SF.neuf)SF.neuf=false;else{SF.tirage=[];if(PREB.on&&SF.prochain&&SF.prochainDer===SF.der&&!SF.force)SF.tirage[0]=SF.prochain;} // (2026-10-13) MODE CLASSIQUE : REJOUER tire une nouvelle suite — sauf celle que le JOUER vient de bâtir sous le voile · (2026-10-19, LE DÉPART D'AVANCE) sa 1re map tirée d'avance à l'écran de fin (prebDepCible), par la même règle
  PORTV.att=0;PORTV.vol=false;if(PORTV.ser){PORTV.ser=false;try{voileSerpent(false);}catch(e){}}if(PORTV.el){clearTimeout(PORTV.tS);PORTV.el.style.transition='none';PORTV.el.style.opacity='0';} // (le passage en deux temps) un passage en attente ne survit pas à la partie
  try{hautVide();}catch(e){} // (2026-10-14, chasse aux bugs) RECOMMENCER depuis la pause ne passe ni par explode ni par endGame : une carte MOTEUR / DÉFI / RECORD en attente dans la file du haut (derrière le verrou d'une bannière de niveau) sortait dans la partie SUIVANTE — la file se vide ici aussi (auto-école : les cartes gardées restent, comme à l'explosion)
  try{engBigCoupe();engBig.vu=null;}catch(e){} /* (2026-09-30) vu : la dernière carte moteur montrée — une partie neuve repart de zéro */ /* (débogage son 2026-09-29) RECOMMENCER pendant la carte MOTEUR : la visseuse et le NOUVEAU SOMMET ne sonnent plus dans la partie suivante */
  try{busPlein();}catch(e){} // (2026-09-28) filet : une partie quittée depuis la pause ne laisse jamais la sortie audio au silence
  MENUV.retour=false; // (2026-09-28) on repart : l'accueil d'après-mort (accueilRetour) n'est plus la racine
  clearBoom();
  mortCause='';loop._nAir=false; // (2026-09-26) rien ne passe d'une partie à l'autre
  nitroOn=false;nitroBlue=false;nitroHeldT=0;loop._nOn=false;loop._nBl=false;SENS_NI.on=false; // (2026-10-14, chasse aux bugs) la NITRO ne passe pas d'une partie à l'autre : la porte de simulation de `loop` se ferme à `gameOver`/`paused`, donc mourir (ou ⏸) en tenant NITRO laissait nitroOn / loop._nOn / nitroHeldT à leur valeur — à la 1re image de la partie neuve le bloc nitro croyait la nitro VIENT de s'éteindre : PSSHT de relâche, langues de feu + pétarade aux pots, nez qui pique + vibration ; et, doigt posé dès le départ, le coup d'allumage était perdu (loop._nOn déjà vrai)
  TUTO.quitte=0;                 // (2026-09-28) la leçon quittée ne concerne que l'écran de fin qui la suit (une carrière relancée ne repasse pas par tutoDebut)
  if(TUTO.on)tutoDebut();        // (2026-09-26) RECOMMENCER à l'auto-école repart de la 1re consigne
  money=START_CASH; // on repart avec la mise de départ, jamais à sec
  enCoursRetire(); // (2026-09-30) RECOMMENCER abandonne la partie (« ses gains ne seront PAS versés ») : un instantané d'arrière-plan resté en mémoire ne la verserait pas en douce
  // LA CAISSE ÉQUIPÉE S'APPLIQUE (2026-08-03) — les règles de déblocage étant tranchées, le bouton
  // ÉQUIPER du garage sert enfin. « On repart en bas de l'échelle » reste vrai : ce qui redémarre à
  // zéro, c'est le MOTEUR et les 1,61 € ; la carrosserie, elle, est un choix cosmétique qui ne donne
  // ni vitesse ni valeur de pièces. `level` est FIXE pour toute la partie (plus de montée en course).
  level=equippedCar();levelCash=0;
  buildCar(CARS[level]);
  nitroR=2;nitroX=0;boost=0;combo=0;edgeT=0;momT=0;FREIN_L=0;MURC.psiK=0;styleM=0;fever=0;streak=0;slowT=0;gameOver=false;paused=false;insUsed=false;feverArmed=false;rollover=0;RALENTI.t=0;idleT=0;driftT=0;driftYaw=0;
  try{wakeAsk();}catch(e){} /* (2026-11-13, finition · verrou d'écran) toute course après la première passe par ici, jamais par start() : goImmersive ne prend plus le verrou hors course roulante, il est donc repris ici (endGame l'avait rendu) */
  engTier=0;coinsGot=0;engSwapT=0; // le moteur se remonte à chaque run (c'est la progression DE LA PARTIE) — depuis LA VITESSE DE DÉPART (2026-10-19) il repart du cran choisi au garage (le cran 1 = zéro, comme avant)
  pwrNitroT=0;pwrAirT=0;pwrSpdT=0;pwrSpdK=0;pwrMagT=0;pwrAurT=0;pwrV2Raz();
  driftC=0;driftLv=0;driftEnCours=false;raseT=0;raseAnn=false;virT=0;virC=0;virD=false;virPaye=false;FRONDE.cd=0;FRONDE.n=0;FRONDE.pMax=0;PADCH.n=0;PADCH.sL=null;PADCH.max=0;yawR=0;slipB=0;slipV=0;glisse9=0;driftYaw=0;FROLE.n=0;FROLE.t=0; // (2026-09-25) une glisse ne survit pas à la partie (sinon MINI-TURBO fantôme au départ)
  nextRainAt=4e3*ECO3.gain;moneyRainT=0;sideCd=0;slipT=0;oilCd=0;
  rampCd=0;deathStop();fxStop(); // la mort précédente se tait : on repart, elle n'a plus rien à dire
  auraRun=0;auraPop=0;auraFlash=0;figCombo=0;figComboT=0;figComboAura=0;chaReset();CHA.v=0;CHA.vAff=-1;recInit(); // l'aura de la partie repart de zéro — la banque et le total à vie, eux, restent
  bounceN=0;airFlash=0;flightId=0;BANQ.fid=-1; /* (2026-11-10, debug gameplay EE-04) flightId repart de 0 : les figures de glacier de la partie d'avant restaient rangées sous le même numéro de vol */
  /* (2026-11-05, jury GP-06/07/10/29) les ressorts de caméra et de caisse, la rafale de fruits, la figure en cours et la fenêtre du portail ne passent pas d'une partie à l'autre */
  shake=0;fovPunch=0;CAMV.zoom=0;CAMV.zp=0;squashT=0;susY=0;susV=0;SCOUP.p=0;SCOUP.pv=0;VEQ.sp=0;VEQ.spV=0;VEQ.camT=-1;rollV=0;fruitRaf=0;fruitRafT=0;FX2.att=null;FLC.ok=false;try{if(FX2.corps)FX2.corps.vide();}catch(e){}
  PCV.fen=false;PCV.copie=false;try{cancelAnimationFrame(PCV.raf);if(PCV.el){PCV.el.style.opacity='0';PCV.el.classList.remove('go');}}catch(e){}
  VEQ.sautF=-1;VEQ.dReq=false;GLI.req=null;VEQ.sautAtt=0;gsolCoupe(); // (2026-10-14, chasse aux bugs) le saut NITRO / la figure d'une partie ne passent pas à la suivante : flightId repart de 0 mais VEQ.sautF gardait le n° du dernier saut → le même n° de vol (normal) rendait 30 % de nitro à la pose ; double-tap et figure en cours périmés effacés
  chain=0;chainVal=0;chainMult=1;chainSeen={};chainHud.style.opacity=0;
  caseHud.style.opacity=0;caseHud.className='';caseHot=false;
  runStats={tricks:0,bumps:0,zones:0,vmax:0,chainMax:0,gaps:0,surv:0};runxReset();
  cloudInS=0;cloudFxEl.style.opacity=0;
  scene.fog.near=FOG_N;scene.fog.far=FOG_F;scene.fog.color.copy(FOG_BASE);
  moneyRainClear(); // (vague 2) la pluie de devises instanciée
  overlay.style.display='none';
  prebDepPrend(newTrack); // (2026-10-19, LE DÉPART D'AVANCE) la piste bâtie au menu ou à l'écran de fin peut servir (voir prebDepCible)
  if(PREB.cam){PREB.cam=false;frameAt(0,F);camera.up.set(0,1,0);camera.position.copy(F.p).addScaledVector(F.t,-9).addScaledVector(F.n,4);camera.lookAt(F.p);} // (sous9 léger) la caméra du lâcher, comme closeGarage l'aurait posée au départ de la piste de sous9
  respawn();safeS=0;s=0;
  AIP.resetRun(); // les compteurs d'observation repartent avec la run
  survStart(); // APRÈS la piste neuve et s=0 : la meute encadre le vrai départ
  // ⚠ PLUS DE LARGAGE (2026-09-05, demande du user) : la caisse ne tombe plus du ciel sur la
  // tirelire — `respawn()` juste au-dessus la pose DÉJÀ au sol, roulante. Ce qui remplace la chute :
  // 3 s de BOOST OFFERT (`startBoostT`) — « pas dur à gérer » pour le joueur puisqu'il n'a RIEN à
  // tenir, la poussée tient la touche à sa place — et le logo qui brille au-dessus de la caisse.
  musicStartRun(true); // nouvelle partie → la playlist repart du début, en fondu, PENDANT le boost offert (LE DÉPART EN MUSIQUE)
  mondeDepart(function(){fireLaunchBoost();showMsg(pickL(GO_LINES),'#7dff9b');}); /* (25/12/2026) l'élan et le cri du départ partent quand la map est prête à être dessinée (moteur/monde-pret.js) — sur l'ordinateur et cache chaud : tout de suite */
  try{pilMoment('depart');}catch(e){} /* (2026-11-17, LE PILOTE DE QUALITÉ, moteur/pilote-qualite.js) le départ : niveau et cran posés avant la première image de course */
  try{document.dispatchEvent(new Event('cc:jeu'));}catch(e){} // la course part ou s'arrête : les commandes le savent À L'INSTANT, pas au prochain tick
  engAvance(); /* (25/12/2026) les moteurs d'après se fabriquent dans la première demi-seconde, un à la fois, plus en pleine course (interface/vignette-moteur.js) */
}
// Fin de run : les exploits de la partie rejoignent les compteurs À VIE. Cumuls pour ce qui se
// collectionne (figures, gaps, bumps), records pour ce qui se bat (zones, chaîne, vitesse).
// ⚠ appelé APRÈS l'écriture de `best` dans endGame : les conditions `cash` lisent ce record.
function commitExploits(){
  delete SAVE.d.enCours; // (2026-09-30) la partie est versée pour de vrai : l'instantané d'arrière-plan part dans le MÊME flush (voir enCoursPose)
  const ex=SAVE.d.ex;if(!ex)return [];
  /* (2026-09-29, audit « 10 premières minutes ») UNE LEÇON QUITTÉE N'EST PAS UNE PARTIE : elle comptait une partie jouée et posait son
     aura (~30) en RECORD — la leçon suivante criait « RECORD BATTU ! » au bout de 5 s. Seule la banque est versée (l'argent gagné reste). */
  const lecon=!!TUTO.quitte;
  if(!lecon){
  ex.eng=Math.max(ex.eng,engTier);
  const rs9=(CHANCE.used&&CHANCE.rs)||{tr:0,ga:0,bu:0,sv:0}; // (2026-10-14) SECONDE CHANCE : la 1re fin a déjà versé ces compteurs-là
  ex.tricks+=Math.max(0,(runStats.tricks|0)-rs9.tr);
  ex.gaps+=Math.max(0,(runStats.gaps|0)-rs9.ga);
  ex.bumps+=Math.max(0,(runStats.bumps|0)-rs9.bu);
  ex.surv+=Math.max(0,(runStats.surv|0)-rs9.sv);
  ex.zones=Math.max(ex.zones,runStats.zones|0);
  ex.chain=Math.max(ex.chain,runStats.chainMax|0);
  ex.kmh=Math.max(ex.kmh,Math.round(runStats.vmax)||0);
  if(!CHANCE.used)ex.runs++; // (une partie reprise reste UNE partie)
  try{const p9=SAVE.d.prof;if(p9)p9.dMax=Math.min(1e6,Math.max(p9.dMax||0,Math.round((RUNX.t||0)*10)/10));}catch(e){} // (2026-10-17) LE PROFIL : la plus longue partie (une reprise compte toute la partie, voir PLQ)
  }
  /* ---- LE VIREMENT ET L'AURA PARTENT EN PERSISTANT ------------------------------------------
     ⚠ ON NE VERSE QUE LES GAINS, PAS LE COMPTEUR. `money` démarre à `START_CASH` (1,61 €) à chaque
     partie : verser `money` tel quel créditerait 1,61 € offerts par run — de l'argent créé à partir
     de rien, qui finirait par acheter une caisse à force de lancer et quitter des parties.
     ⚠ ET ON NE VERSE QUE CE QUI A ÉTÉ ENCAISSÉ : la mallette en cours n'a jamais touché `money`,
     donc mourir en vol la perd, exactement comme avant. La banque ne rachète pas le bank-or-bust,
     elle en est la conséquence logique. */
  const brut=Math.max(0,money-chanceBase())||0,vire=RUNX.multi&&RUNX.plafond>0?Math.min(RUNX.plafond,brut):brut; /* (2026-12-12) SURVIVANT : les pièces d'une course plafonnées à la prime du 2e de la classe (PILOTE.plafond) */ commitExploits._brut=brut; /* (2026-10-14) SECONDE CHANCE : après une reprise, seulement ce qui a été gagné depuis */ // (2026-10-14, chasse aux bugs) un `money` NaN faisait bank=NaN (Math.max/min propagent NaN) : écrit null dans le JSON, relu 0 — TOUTE la banque perdue, pas seulement la partie · `||0` : une partie au montant illisible ne verse rien, la banque reste
  SAVE.d.bank=Math.min(1e30,bank()+vire);gagneAjoute(vire);bankMaxMaj();
  if(!lecon)jourCommit(); /* (2026-10-14, GAMEPLAY — Sacha : « la 1re partie du JOUR ×2, plus un bonus de SÉRIE ») la partie COMPTE : le jour est marqué, la série monte, la prime de série entre en banque (voir JOUR) */
  const rangAvant=auraRank();
  /* (2026-10-25) LE GRAPHE D'AURA de l'écran de mort : la MOYENNE et le RECORD d'AVANT cette partie (une reprise garde ceux de sa 1re fin),
     puis la partie entre dans la moyenne — une seule fois par partie, la reprise n'ajoute que son surplus, comme SAVE.d.aura. */
  if(!lecon){const h9=SAVE.d.auraH||(SAVE.d.auraH={s:0,n:0}),a9=Math.max(0,Math.round(auraRun));
    if(!CHANCE.used){commitExploits._moy=h9.n>0?h9.s/h9.n:0;commitExploits._recAvant=SAVE.d.auraMax||0;if(!RUNX.multi){h9.n++;h9.s+=a9;}}
    else if(!RUNX.multi)h9.s+=Math.max(0,a9-(CHANCE.a0||0));} /* (2026-12-13, audit B3 : « la moyenne d'aura du solo mélange les courses Survivant ») une course SURVIVANT (sans flow ni frénésie) n'entre pas dans la moyenne du graphe d'aura ; le total SAVE.d.aura (les rangs) la compte toujours */
  if(!lecon){SAVE.d.aura=(SAVE.d.aura||0)+Math.max(0,Math.round(auraRun)-(CHANCE.used?CHANCE.a0:0)); // (SECONDE CHANCE : l'aura d'avant la reprise est déjà versée)
  if(!RUNX.multi)SAVE.d.auraMax=Math.max(SAVE.d.auraMax||0,Math.round(auraRun));} /* (2026-12-12) une course SURVIVANT ne bat pas le record d'aura du solo */ // le MAX d'une partie : c'est LUI qu'on affiche comme objectif
  commitExploits._vire=CHANCE.used?Math.max(0,vire+CHANCE.v1-CHANCE.prix):vire; // relus par l'écran de fin (après une reprise : toute la partie, prix déduit)
  commitExploits._aura=Math.round(auraRun);
  commitExploits._rangMonte=auraRank()>rangAvant;  // un rang franchi se crie
  const got=carScan();
  commitExploits._neuves=got.length; // (console de son) l'écran de mort fait sonner la caisse gagnée à cette fin de partie
  SAVE.flush();
  return got;
}
/* (2026-09-30) LA PARTIE INTERROMPUE. iOS tue sans prévenir une appli restée en arrière-plan ; la banque, l'aura et les exploits d'une
   partie ne partaient au disque que par commitExploits (la FIN de partie) — une course en cours à la mise en veille était PERDUE,
   record excepté (`best` s'écrit en direct). Au passage en arrière-plan on pose donc ce qu'un QUITTER verserait À CET INSTANT, aux
   règles de endGame + commitExploits : l'argent ENCAISSÉ seulement (la mallette en vol reste en jeu), la chaîne d'aura ouverte AU SOL
   encaissée (chaineEncaisse), la frénésie qui tient comptée pour son record (frenFin), le score au Top 10. SAVE.load le verse si
   l'appli a été tuée. C'est un INSTANTANÉ, jamais un incrément : le reposer l'écrase — deux arrière-plans de suite ne versent qu'une
   fois. Il part au retour (enCoursRetire) et à tout versement réel (commitExploits) : le disque n'a jamais À LA FOIS la banque
   créditée et l'instantané. Bac à sable, auto-école et parc : rien n'est posé. */
function enCoursPose(){
  try{
    if(!(started&&!gameOver&&!SANDBOX&&!TUTO.on&&!PARK.on))return false;
    const g=(CHA.n&&mode==='drive'&&running)?Math.round(CHA.pts*Math.max(1,CHA.x)):0; // endGame : chaineEncaisse() au sol seulement
    const rs9=(CHANCE.used&&CHANCE.rs)||{tr:0,ga:0,bu:0,sv:0}; // (2026-10-14) SECONDE CHANCE : la 1re fin a déjà versé sa part
    SAVE.d.enCours={v:Math.max(0,money-chanceBase()),a:Math.max(0,Math.round(auraRun)-(CHANCE.used?CHANCE.a0:0))+Math.max(0,g),e:engTier|0,
      tr:Math.max(0,(runStats.tricks|0)-rs9.tr),ga:Math.max(0,(runStats.gaps|0)-rs9.ga),bu:Math.max(0,(runStats.bumps|0)-rs9.bu),sv:Math.max(0,(runStats.surv|0)-rs9.sv),zo:runStats.zones|0,ch:runStats.chainMax|0,
      km:Math.round(runStats.vmax)||0,s:Math.round(money),f:(FLOW.lv===4&&FREN.t>0)?Math.floor(FREN.t*10)/10:0,rprs:CHANCE.used?1:0,aTot:Math.max(0,Math.round(auraRun))+Math.max(0,g),mu:RUNX.multi?1:0}; /* (24/12/2026) `mu` : une course SURVIVANT, tuée en arrière-plan, ne touche ni au Top 10 ni aux records d'aura du solo (SAVE.load), comme à une vraie fin */ /* (2026-12-09, passe debug Vercel) `rprs` : la partie est une REPRISE (seconde chance), déjà comptée à sa 1re fin (commitExploits : ex.runs et auraH.n) · `aTot` : l'aura de TOUTE la partie, pour le record (SAVE.load) */
    /* (13/12, DEBUG MULTI 3) une course du SURVIVANT tuée en arrière-plan ne verse pas plus que son plafond (commitExploits : RUNX.plafond) : avant, l'instantané
       rendait tout l'argent ramassé au relancement */
    try{ if(typeof RUNX!=='undefined'&&RUNX.multi&&RUNX.plafond>0)SAVE.d.enCours.v=Math.min(RUNX.plafond,SAVE.d.enCours.v); }catch(e){}
    jourCommit(); /* (2026-10-14, GAMEPLAY — Sacha : « la 1re partie du JOUR ×2 ») une partie du jour tuée en arrière-plan marque le jour AUSSI : sinon on la tuait d'un balayage puis on rejouait un 2e ×2 le même jour (idempotent : jourCommit ne paie qu'une fois par partie) */
    return true;
  }catch(e){return false;}
}
function enCoursRetire(){try{if(SAVE.d&&SAVE.d.enCours){delete SAVE.d.enCours;if(!EN_APP&&SAVE._ecrit!=null){let dq9=null;try{dq9=localStorage.getItem(SAVE.K);}catch(e){}if(dq9!==SAVE._ecrit)return;}SAVE.flush();}}catch(e){}} /* (2026-12-09, passe debug Vercel) le disque n'est plus ce que CETTE page a écrit (un autre onglet a joué pendant qu'elle dormait dans le bfcache) : on n'écrit pas. Au bouton Retour, Chrome envoie `resume` et visibilitychange AVANT pageshow : en pleine course ce flush écrasait la sauvegarde de l'autre onglet et remettait SAVE._ecrit à jour, le contrôle de pageshow (garage-menu-inventaire) ne voyait plus rien ; il recharge maintenant */ // l'appli est revenue : la partie continue, c'est elle qui versera
/* (2026-11-08, Sacha : « là il y a la musique alors que je suis mort ») L'ÉCRAN DE MORT EST MUET : la musique de la course s'éteint au crash (explode,
   tape-stop) et plus rien ne repart dessous — avant, 1,4 s après la mort, le lobby du menu y jouait le morceau de la PROCHAINE course. La musique
   revient avec REJOUER (sa course), CONTINUER (le même morceau) ou le retour au menu, au garage, aux missions (accueilRetour → musicMenu).
   `?mortmusique=1` = avant. */
const MORT_MUSIQUE=/[?&]mortmusique=1\b/.test(location.search);
function endGame(){
  try{MULTI.gazRend();}catch(e){} /* (2026-12-13, audit B2) idem à la fin de la partie */
  try{dmtCoupe();}catch(e){} /* (2026-11-07, chasse GP-N01) QUITTER pendant un demi-tour : le panneau MAUVAIS SENS restait sur l'écran de fin */
  nitroOn=false;nitroBlue=false; // (2026-10-14, revue des idées de Léo) mort nitro tenue : nitroOn restait vrai au garage et au ciel — le DOGE gardait sa gueule de nitro, grande ouverte, jusqu'à la partie suivante
  try{busPlein();}catch(e){} // (2026-09-28) même filet : QUITTER depuis la pause (sortie en fondu) ne doit pas rendre le menu muet
  if(SANDBOX&&started&&!gameOver){ sandRevive(); return; } // ENTRAÎNEMENT : la mort n'est qu'un replacement — aucun score n'est enregistré
  if(TUTO.on&&started&&!gameOver){ sandRevive(); tutoMort(); return; } /* (2026-11-22) tutoMort (auto-ecole.js) : à VOLE / POSE-TOI la mort compte comme un raté, accordé au 2e */ // AUTO-ÉCOLE : on ne meurt pas en apprenant
  try{if(window.CCSON)window.CCSON.finCourse();}catch(e){} /* (2026-11-07, Perf 3 P1) la course est un paquet de sons : rendus 4 s après la mort (voir sfx.js, LA COURSE EST UN PAQUET) */
  try{mortsVerse();}catch(e){} // (2026-09-30) le temps du dernier niveau rejoint la sauvegarde (flush plus bas)
  if(FLOW.lv===4)flowReset(); /* (24/12/2026) flowReset : frenFin(true) ET le flow à zéro — QUITTER en frénésie laissait FLOW.lv à 4 : la mission de frénésie disparaissait de l'écran de fin, et la lune restait allumée */ // (v3) une frénésie encore en cours (QUITTER, fin de campagne) compte pour l'écran de fin et le record
  try{zapCoupe();}catch(e){}
  if(mode!=='boom')mortCause=''; // (2026-09-26) QUITTER n'est pas une mort : pas la cause de la partie d'avant
  try{campStop();}catch(e){} // (2026-09-27) éclairs, caisse-nuage, plaque : rien ne reste figé derrière l'écran de fin
  try{rainbowCoupe();nfeuCoupe();}catch(e){} // (2026-10-07) l'arc-en-ciel de pixels brûle encore pendant l'explosion : la boucle s'arrête ici, il ne doit pas rester figé
  try{if(CHA.n&&mode==='drive')chaineEncaisse();}catch(e){} // (2026-09-26) la chaîne d'aura ouverte est encaissée, pas oubliée
  try{wakeLache();}catch(e){} /* (2026-11-07) la course est finie : l'écran peut se rendormir */
  gameOver=true;airPie.style.display='none';chainHud.style.opacity=0;caseHud.style.opacity=0;
  try{sessionStorage.ccParties=(+sessionStorage.ccParties||0)+1;}catch(e){}try{ccMemNote('memoire','fin ');}catch(e){} // (2026-11-06, OPTI ULTIME) la mémoire à chaque fin de partie : la pente d'une partie à l'autre (voir ccMemLigne)
  musicStop(true);if(!MORT_MUSIQUE)musicMode='none';else setTimeout(function menuApres(){if(!gameOver)return;if(PUBR.on||ecranWipe._on){setTimeout(menuApres,400);return;}musicMenu();},1400); /* (chasse aux bugs) CONTINUER touché avant 1,4 s : le lobby ne repart pas PAR-DESSUS la pub récompensée (pubSilence l'a fait taire) ni sous le volet d'une reprise — il attend qu'ils rendent la main */ // TAPE-STOP de fin, puis la musique du menu revient, étouffée
  lastAlertEl.style.display='none';vChip('');for(const l9 of gyroLights)l9.intensity=0; // la poursuite s'éteint avec la caisse — (2026-09-30) et la plaque du Survivant au téléphone
  botJetLight.intensity=0;for(const tr9 of botTrails){tr9.init=false;tr9.m.visible=false;}
  if(sirG)sirG.gain.setTargetAtTime(0,AC.currentTime,.3);
  if(SURV.on)survRender(); // classement final figé
  if(gainN)gainN.gain.setTargetAtTime(0,AC.currentTime,.2);
  if(windG)windG.gain.setTargetAtTime(0,AC.currentTime,.2);
  if(engLfoG)engLfoG.gain.setTargetAtTime(0,AC.currentTime,.2);
  if(engWhineG)engWhineG.gain.setTargetAtTime(0,AC.currentTime,.2);
  // ⚠ les couches mécaniques aussi : elles vivent hors du `gainN` principal (boîte, pont et
  // frein moteur y sont branchés en parallèle). Les oublier laissait un sifflement de boîte
  // tourner en boucle sur l'écran de fin, sans rien à l'écran pour l'expliquer.
  for(const n9 of [transG,diffG,ovrG,engTickG,pinkG])if(n9)n9.gain.setTargetAtTime(0,AC.currentTime,.2);
  RUG.q=0;for(const n9 of [whG,pluieG,skidG,GOM.sG,GOM.gG,GOM.respG,jrG,jrDep,jetG,jetLowG,jetOscG,RUG.rgG,RUG.thG,RUG.crG,REG.rG,REG.dG]) /* (2026-11-11) + le roulement et la quinte du drift (LA RÉGIE), et la traîne du nitro */if(n9)n9.gain.setTargetAtTime(0,AC.currentTime,.12); // (2026-09-26) sifflement d'air, crissement et flamme nitro : QUITTER en plein boost les laissait tourner au menu
  nA=0;loop._jetWas=false;try{NPHY.coupe();}catch(e){}
  pwrNitroT=pwrAirT=pwrSpdT=0;pwrSpdK=0;pwrMagT=pwrAurT=0;pwrV2Raz();pwrChip.style.display='none';pwrChip.textContent='';loop._pwEl=null;/* (2026-11-12, chasse aux bugs du HUD) les lignes quittent la page : cachées, elles gardaient body.hPwr jusqu'au pouvoir suivant */loop._pch='';loop._pfx='';{const f9=avE('pwrFx');if(f9)f9.classList.remove('on');} // les pouvoirs meurent avec la caisse
  if(DRS)DRS.g.gain.setTargetAtTime(0,AC.currentTime,.05);if(RSN)RSN.g.gain.setTargetAtTime(0,AC.currentTime,.05); // QUITTER depuis la pause : la charge du drift et la bande rugueuse ne ronflent plus sur l'écran de mort
  charge9=0;ovr9=0;
  if(!TUTO.quitte&&!SANDBOX&&!PARK.on)AIP.commit(); // ta manière de jouer entre dans la mémoire des poursuivantes — (2026-09-30) pas une leçon quittée, le bac à sable ni le parc (⚠ QUITTER baisse SANDBOX le temps de cet appel : c'est AIP.tick qui n'y observe rien)
  SAVE.d.best=best;SAVE.flush(); // fin de run : tout part sur le disque, quoi qu'il arrive
  const sc=Math.round(money);
  const q=!TUTO.quitte&&!RUNX.multi&&lbQualifies(sc); /* (2026-12-12) une course SURVIVANT n'entre pas au Top 10 du solo */ /* (2026-12-09, passe debug Vercel) une leçon quittée n'est pas une partie : ni Top 10 ni 🏆 (comme commitExploits et l'écran de mort) */
  const isTop=q&&(!leaders.length||sc>leaders[0].s);
  ovSub.textContent=TR('GAME OVER');ovSub.style.display='';
  tagline.textContent=TR(pickL(isTop?END_TOP:END_LINES));tagline.style.display=''; // la punchline de fin — même la mort a du style
  const gagnees=commitExploits();try{m2Fin();}catch(e){console.warn('m2Fin',e);} /* (2026-10-16) LES MISSIONS v2 : la partie entière se juge ici */ // les exploits de la run entrent au compteur À VIE → nouvelles caisses
  try{RUNX.verse=Math.max(0,Math.floor(bank())-Math.floor(RUNX.bank0||0));}catch(e){} // (2026-09-29) VERSÉS AU COMPTE figé à la mort : un achat au garage ne le fait plus baisser
  setBestChip();
  runStatsEl.style.display='block';
  /* LE RELEVÉ DE FIN DE PARTIE. L'ordre compte : d'abord ce qu'on a FAIT (les exploits), puis ce que
     ça RAPPORTE (le virement, l'aura). Le joueur doit lire la cause avant l'effet — c'est ce qui
     donne envie de relancer, plus qu'un solde brut. */
  const vire=commitExploits._vire||0, auraG=commitExploits._aura||0;
  runStatsEl.textContent=TR('FIGURES')+' '+runStats.tricks+' · '+TR('CHAÎNE MAX')+' '+(runStats.chainMax||0)+' · '+TR('BUMPS')+' '+runStats.bumps
    +' · '+TR('ZONES')+' '+runStats.zones+' · '+TR('GAPS')+' '+runStats.gaps+' · '+TR('VMAX')+' '+Math.round(runStats.vmax)+' KM/H'
    +'\n'+TR('VIREMENT')+' +'+fmtC(vire)+'  →  '+TR('COMPTE')+' '+fmtC(bank())
    +'   ✦ '+TR('AURA')+' +'+auraG+(auraSansNom()?'':'  →  '+auraRankName())
    +(commitExploits._rangMonte?'   ★ '+TR('NOUVEAU RANG !'):'')
    +(gagnees.length?'\n'+TR('🔑 DÉBLOQUÉ : ')+gagnees.map(i=>TR(CARS[i].name)).join(' · '):'');
  finalScore.style.display='block';
  finalScore.textContent=fmt(money)+(isTop?'  🏆 RECORD':'');
  goTxt.textContent=TR('Prêt à repartir ?');
  /* ⚠ PLUS DE SAISIE DE NOM (2026-09-25). Le Top 10 est LOCAL, sur un téléphone à un seul joueur : tant
     qu'il avait moins de 10 lignes, CHAQUE partie « qualifiait » — une partie à 2 $ affichait « ★ NOUVEAU
     RECORD — TON NOM » sous un record de 24 $ (le jeu mentait) et bloquait REJOUER derrière un clavier.
     Le score s'inscrit donc tout seul, sous le dernier nom signé ; le VRAI record se crie dans le titre
     de l'écran de mort (« NOUVEAU RECORD ! »), et nulle part ailleurs. */
  pendingScore=null;nameEntry.style.display='none';goTxt.style.display='';
  if(q){
    leaders.push({n:SAVE.d.pseudo||'TOI',s:sc});
    leaders.sort(function(a,b){return b.s-a.s;});
    if(leaders.length>10)leaders.length=10;
    saveLeaders();
  }
  renderLeaders(q?leaders.findIndex(function(e){return e.s===sc;}):-1);
  try{chanceOuvre(mode==='boom',sc,q);}catch(e){} // (2026-10-14) LA SECONDE CHANCE (voir CHANCE)
  overlay.style.display=CHANCE.auto?'none':'flex'; // (2026-11-06) réanimation automatique : l'écran de mort ne s'ouvre pas, la caisse revient
  hautVide(); // l'écran de mort récapitule moteur et défis : la file du haut n'a plus rien à dire
  try{document.dispatchEvent(new Event('cc:jeu'));}catch(e){} // la course part ou s'arrête : les commandes le savent À L'INSTANT, pas au prochain tick
}
function start(){
  if(started||document.getElementById('splash'))return;started=true;calgRaz();
  try{wakeAsk();}catch(e){} /* (2026-11-07) le verrou d'écran suit la course, même un REJOUER qui ne repasse pas par goImmersive */
  SF.neuf=false; // (2026-10-13) la 1re partie roule sur la piste bâtie sous le voile du JOUER : son tirage est consommé
  loop._rebuildT=performance.now();loop._rebuildD=5000; // (tour 2) le départ hache (1ers shaders Metal, 1res textures) : pas une lenteur — 5 s de grâce
  runxReset(); // les compteurs de CONTRAT partent de zéro dès la 1re partie de la session
  AIP.resetRun(); // (2026-09-30) …et ceux du Drivatar : seul resetGame() les remettait à zéro
  // la caisse ÉQUIPÉE dès la première partie de la session (le rejeu le faisait déjà)
  {const e9=equippedCar();if(level!==e9){level=e9;buildCar(CARS[e9]);}levelCash=0;}
  // ⚠ BUG CORRIGÉ (2026-09-05) : « ça recommence trop haut » (retour du user). `respawn()` remet
  // `introD`/`hopY` à zéro — INDISPENSABLE ici parce que la scène de fond du MENU tourne
  // `setupIntroPig()` en boucle (le largage décoratif derrière le splash, `introD=true,hopY=13`
  // au lâcher) et `start()` ne l'appelait JAMAIS avant : sur le TOUT PREMIER lancement d'une
  // session, la partie démarrait avec le `hopY` du décor encore en pleine chute (mesuré : 7,08 au
  // moment du clic JOUER) — la caisse apparaissait donc en l'air, au-dessus de la piste, au lieu
  // d'être posée. Les REJOUERS ne l'ont jamais vu : `resetGame()` appelle déjà `respawn()`. `start()`
  // est le seul chemin de la PREMIÈRE partie et ne passait par aucun des deux.
  respawn();
  evtPartie(); // (2026-10-14, GAMEPLAY) LES ÉVÉNEMENTS RARES : le tirage de la 1re partie de la session, avant campDebut
  campDebut(); // (2026-09-27) la 1re partie de la session roule sur la piste du MENU (pas de newTrack) : sa zone s'arme ici aussi
  recInit(); // (2026-09-26) le RECORD À BATTRE dès la 1re partie de la session — seul `resetGame()` le posait, le crochet manquait au premier départ
  // ⚠ BUG AUDIO CORRIGÉ (2026-09-05) : `initAudio()` n'a AUCUN garde interne — elle CRÉE un
  // `AudioContext` à chaque appel, point. Comme le garage se visite maintenant AVANT `start()`
  // (le splash y atterrit directement), `AC` peut déjà exister au moment où `start()` tourne (voir
  // plus bas, `hide()` l'initialise dès le splash pour que les sons du garage — chime, impact — ne
  // soient plus muets). Appeler `initAudio()` sans garde ICI aurait alors fabriqué un SECOND
  // contexte : l'ancien restait connecté et jouait tout seul en arrière-plan, hors de portée des
  // boutons SON/MUSIQUE/VOIX (qui n'agissent que sur le `AC` COURANT) — un son qui ne s'éteint
  // jamais, quoi qu'on coche. `if(!AC)` est le même garde déjà posé sur `playMusic`/`musicStartRun`.
  if(!AC){try{initAudio();}catch(e){}}
  deathPreload();fxPreload(); // les sons de mort et d'argent sont prêts avant le premier trick
  overlay.style.display='none';
  running=true;
  paintMoney(); // la mise de départ et la bonne devise, tout de suite
  survStart(); // le mode armé au menu s'active pour cette première run
  musicStartRun(true); // la bande-son démarre avec la partie, en fondu, pendant le boost offert (LE DÉPART EN MUSIQUE)
  try{pilMoment('depart');}catch(e){} /* (2026-11-17, LE PILOTE DE QUALITÉ, moteur/pilote-qualite.js) le départ : niveau et cran posés avant la première image de course */
  try{document.dispatchEvent(new Event('cc:jeu'));}catch(e){} // la course part ou s'arrête : les commandes le savent À L'INSTANT, pas au prochain tick
  engAvance(); /* (25/12/2026) les moteurs d'après se fabriquent dans la première demi-seconde, un à la fois, plus en pleine course (interface/vignette-moteur.js) */
}
