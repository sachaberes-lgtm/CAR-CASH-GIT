/* LA FENÊTRE D'ACHAT (2026-10-01, Sacha : « il faut que la fenêtre de la voiture sorte de la page en mode pop-up pour valider la
   transaction »). Toucher une caisse de la vitrine la fait SORTIR de la grille : sa carte quitte sa place (un trou reste dans la
   grille), grandit et vient se poser au centre sur un voile — même photo, même nom — avec ce qu'il faut pour décider : la rareté, sa
   phrase, le prix, UN lingot d'or (ACHETER) et ANNULER. Fermer (ANNULER, le voile, Échap) la renvoie À SA PLACE, par le même chemin
   à l'envers. Le trajet est un FLIP : la carte est posée au centre, mesurée, puis part de la place de la vignette (--dx, --dy, --s).
   L'ACHAT passe par l'App Store (StoreKit, avec le compte développeur) : `shopPaye(i)` est la SEULE porte à brancher — elle rend une
   promesse tenue quand Apple a encaissé, et alors seulement `shopDonne(i)` pose la caisse. Tant qu'elle n'est pas branchée, ACHETER
   le DIT dans la fenêtre (« BIENTÔT DISPONIBLE ») et ne donne jamais rien. Déjà à toi : ÉQUIPER (l'atelier s'ouvre sur elle). */
Object.assign(I18N,{"ÉQUIPER":"EQUIP",
  "Elle t'attend à l'atelier.":"It's waiting for you in the garage.","Les achats ouvriront à la sortie sur l'App Store.":"Purchases open when the game launches on the App Store.","INDISPONIBLE":"UNAVAILABLE","L'achat est indisponible pour le moment.":"Buying is unavailable right now.","Pas d'achat en vrai argent sur le site.":"No real-money purchases on the website."}); /* (2026-12-10, passe debug Vercel) la phrase du SITE quand ACHETER est refusé dans la fenêtre d'achat d'une caisse en euros : il n'y a pas de pont StoreKit ici, l'achat n'aboutira jamais */
const SPOP={el:null,src:null,i:-1,t:0};
function shopPaye(cle){return achatsPaye(cle);} /* (2026-11-07, achats App Store) `cle` = l'index d'une caisse OU 'peinture:<id>' ; LA porte de StoreKit, branchée dans achats-store.js sur window.ccAchat : la promesse n'est tenue QUE quand Apple a encaissé (sans l'app : rejet 'storekit') — jamais avant */
function shopDonne(i,calme){ // la caisse payée en vrai argent : posée dans `owned`, sans toucher à la banque du jeu ; `calme` (synchro, RESTAURER) : sans la fête
  if(!Array.isArray(SAVE.d.owned))SAVE.d.owned=[];
  if(SAVE.d.owned.indexOf(i)<0){SAVE.d.owned.push(i);carWas[i]=true;if(!calme)try{feteCaisse(i);}catch(e){}} /* (2026-10-23) la fête de sa rareté */
  SAVE.flush();
}
function spDuree(){const v=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--t-slow'));return document.documentElement.getAttribute('data-reduced-motion')==='1'?0:(v>0?v:420);}
function shopPopEl(){
  if(SPOP.el)return SPOP.el;
  const el=SPOP.el=document.createElement('div');el.id='shPop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');
  el.addEventListener('click',function(e){
    e.stopPropagation();
    if(!el.classList.contains('on')||el.classList.contains('sortant'))return;
    const b=e.target.closest('[data-sp]');
    if(!b){if(!e.target.closest('.spCarte')){uiClic('retour');shopPopFerme();}return;} // le VOILE ferme
    const k=b.getAttribute('data-sp'),i=SPOP.i;
    if(k==='non'){uiClic('retour');shopPopFerme();return;}
    if(carOwned(i)){ // ÉQUIPER : la fenêtre rentre, puis l'atelier s'ouvre sur la caisse
      uiClic('nav');hap(8);shopPopFerme();
      /* (2026-11-15, boutique iOS — audit des achats) ÉQUIPER ÉQUIPE : le bouton ouvrait l'atelier sur la caisse sans l'équiper (achetée sur la page ACHAT, ÉQUIPER, retour, JOUER :
         la partie partait avec l'ancienne caisse). Et ouverte depuis la boutique du garage (une caisse en € encaissée pendant que la fenêtre était là), openGarage
         faisait sortir de la boutique : on équipe sur place. */
      const eq9=garEquipeCaisse(i,true);
      if(garageOn&&!gEl.classList.contains('menu')){try{if(i!==garageI)garageSaute(i);else if(eq9)garageShow(i);GBQ.rk='';gShopJour();}catch(_){}return;}
      setTimeout(function(){window.__offGar=false; /* (2026-10-14, chasse aux bugs) on QUITTE OFFRES par ÉQUIPER : le drapeau « venue de la porte du garage » n'était consommé que par RETOUR — il restait armé et le RETOUR d'une visite suivante (mort, accueil) rouvrait le garage-boutique */ ecranWipe(function(){openGarage();shopTab('voiture');garageShow(i);});},spDuree());return;}
    if(b.classList.contains('off'))return;
    if(el.classList.contains('refus')){el.classList.remove('refus');const s0=b.querySelector('span');if(s0)s0.textContent=sansAcc(TR('ACHETER'));const n0=el.querySelector('.spNote');if(n0)n0.textContent='';} /* (2026-11-14, qualité boutique, INT-AUDIT 0) dans l'app un échec se retente : le réessai remet ACHETER et vide la note (ils restaient sur INDISPONIBLE pendant l'achat qui marchait) */
    uiClic('');hap(12);b.classList.add('off');el.classList.add('attend');
    shopPaye(i).then(function(){
      if(!achatsFeteOk()){ /* (2026-11-15, boutique iOS — audit des achats) la feuille d'Apple a répondu après qu'on a fermé la fenêtre et lancé JOUER (ou sur l'écran de mort) : la caisse est posée en calme, sa fête attend le menu (achatsFetes), jamais en pleine course */
        shopDonne(i,true);el.classList.remove('attend');b.classList.remove('off');try{const id9=produitDe(i);if(id9){achatsFetes.push(id9);achatsFetesGuet();}achatsRafraichit();}catch(_){}return;}
      shopDonne(i);el.classList.remove('attend');try{if(SONV2)sfx('ui.achat');else uiClic('');}catch(_){}hap([12,40,12,40,30]);/* (2026-10-14, session SON) 'ok' n'est pas un rôle d'uiClic (il retombait sur ui.tap, un 2e appui) : une caisse ACHETÉE sonne le tiroir-caisse, comme tout achat du garage — et le toast d'après se tait */try{pixBurst(b,18);}catch(_){}
      try{shopRender();}catch(_){}if(garageOn)try{GBQ.rk='';gShopJour();}catch(_){} /* (2026-11-14, qualité boutique, INT-AUDIT 1) achetée depuis la boutique du garage : la bande et ses vignettes se redessinent, comme après une peinture (habPaye) */shopPopFerme();toast(pxi('coche')+' '+insec(TR(CARS[i].name))+' — '+TR('À TOI'),true);
    },function(e){ // annulé / en attente : rien n'est donné, le bouton reste utilisable ; sinon (web, pas branché, échec) on le DIT, dans la fenêtre, et rien n'est donné
      const m=achatsMotif(e);if(m==='occupe'){el.classList.remove('attend');b.classList.remove('off');return;} /* un autre achat est en vol : celui-là finira seul ; le bouton redevient utilisable (ni « attend » ni « off » ne restent posés) */
      el.classList.remove('attend');
      if(m==='annule'||m==='attente'){b.classList.remove('off');if(m==='attente'){uiClic('refus');hap([10,40,10]);toast(pxi('panier')+' '+TR("EN ATTENTE D'ACCORD"));}return;}
      if(window.ccAchat)b.classList.remove('off'); /* dans l'app un échec se retente */
      el.classList.add('refus');uiClic('refus');hap([10,40,10]);
      const s=b.querySelector('span');if(s)s.textContent=sansAcc(TR('INDISPONIBLE'));
      const n=el.querySelector('.spNote');if(n)n.textContent=TR((window.ccAchat||EN_APP)?"L'achat est indisponible pour le moment.":"Pas d'achat en vrai argent sur le site."); /* (2026-12-10, passe debug Vercel) SUR LE SITE (ni window.ccAchat ni l'app), « pour le moment » faisait croire qu'un nouvel essai paierait : le visiteur sait maintenant qu'aucun achat en euros ne se fait ici ; dans l'app, la phrase d'avant reste */
    });
  });
  // Échap : c'est la fenêtre qui se ferme — pas l'écran de la boutique (écouteur en CAPTURE, avant celui de la coque)
  addEventListener('keydown',function(e){if(e.code!=='Escape'||!el.classList.contains('on')||el.classList.contains('sortant'))return;
    e.stopImmediatePropagation();e.preventDefault();uiClic('retour');shopPopFerme();},true);
  document.body.appendChild(el);return el;
}
function shopPop(src){
  const i=+src.getAttribute('data-car'),u=CAR_UNLOCK[i];if(!u||u.k!=='premium'||!CARS[i])return;
  const el=shopPopEl();if(el.classList.contains('on')&&!el.classList.contains('sortant'))return; /* (2026-11-14, qualité boutique, INT-AUDIT 25) la fenêtre qui RENTRE (420 ms, la garde des taps n'en couvre que 320) ne refuse plus une autre vignette : elle se rouvre sur elle */
  clearTimeout(SPOP.t);transUI(600); /* (2026-11-13, transitions-ui) la fenêtre d'achat s'ouvre */
  const a=carOwned(i),une=!!u.une,im=src.querySelector('.shPhoto img'),ph=PHOTO.cache[i]||(im?im.src:'')||(ecrSans('ecrachat')?'':photoLivree(i)); /* (24/12/2026, passe des écrans) la photo LIVRÉE tout de suite : la fenêtre restait vide (une petite voiture grise) jusqu'à la 1re pose de la ronde ; même angle, la ronde la remplace sans saut. `?sans=ecrachat` : comme avant */
  const RAR={leg:'LÉGENDAIRE',epi:'ÉPIQUE',rar:'RARE'},rar=u.rar||'leg';
  const arc=shArcHtml(i,a).replace('class="shArc"','class="shArc spArc"'); // (2026-10-20) le chat : « + TRAÎNÉE ARC-EN-CIEL INCLUSE » sous son nom
  el.innerHTML='<div class="spCarte '+rar+(arc?' avecArc':'')+'" data-car="'+i+'">'
    +'<span class="spRare">'+sansAcc(TR(RAR[rar]))+'</span>'+promoBandeau(i,'spOffre') /* (2026-11-18) l'offre de l'hiver : son bandeau sous la rareté */
    +'<div class="shPhoto big">'+(ph?'<img src="'+ph+'" alt="" onerror="this.remove()">':'<i class="pxi pxi-voiture shAttente"></i>')+'</div>'
    +'<b class="spNom" id="spNom">'+insec(TR(CARS[i].name))+'</b>'+arc
    +'<span class="spDesc">'+colleTypo(LANG==='fr'?CARS[i].desc:TR(CARS[i].desc))+'</span>'
    +(a?'<div class="spPrix aToi">'+pxi('coche')+'<b>'+sansAcc(TR('À TOI'))+'</b></div>'
       :'<div class="spPrix">'+prixBarreHtml(i)+'<em>'+prixTxt(i,u.eur)+'</em></div>')
    +'<div class="spBtns"><div class="pbtn pb-gold spOui" role="button" data-sp="oui">'+pxi(a?'coche':'panier')+'<span>'+sansAcc(TR(a?'ÉQUIPER':'ACHETER'))+'</span></div>'
    +'<div class="pbtn pb-cyan spNon" role="button" data-sp="non">'+pxi('gauche')+'<span>'+TR('ANNULER')+'</span></div></div>'
    +'<small class="spNote">'+(a?TR("Elle t'attend à l'atelier."):'')+'</small></div>'; /* (2026-11-08, Sacha : « enlève la ligne achat unique via compte Apple Store ») rien sous les plaques tant que la caisse n'est pas à toi (la note vide se cache ; le refus de l'achat la remplit) */
  el.setAttribute('aria-labelledby','spNom');
  // LA CARTE SORT DE LA PAGE : mesurée à sa place, puis au centre — le trajet se joue de l'une à l'autre
  const r=src.getBoundingClientRect();
  if(SPOP.src&&SPOP.src!==src)SPOP.src.classList.remove('spParti');
  SPOP.src=src;SPOP.i=i;
  el.classList.remove('sortant','refus','attend');el.classList.add('on');
  shopPopVise(r);
  src.classList.add('spParti');
  try{uiGarde();}catch(e){}try{typeof sfx==='function'&&sfx('ui.modale');}catch(e){}hap(8);
  if(!a&&window.ccAchat&&!Object.keys(ACH_PRIX).length)try{achatsPrix();}catch(e){} /* (2026-11-14, qualité boutique, INT-AUDIT 3) les prix d'Apple ne sont pas encore venus : on les redemande, la fenêtre les prend à l'arrivée (shopPopAJour) */
  setTimeout(function(){if(SPOP.i===i&&el.classList.contains('on')&&!el.classList.contains('sortant'))shopTourne(i,el);},spDuree()+60); /* la vue garage démarre une fois la fenêtre posée */ /* (2026-12-09, passe debug Vercel) pas sur une fenêtre refermée pendant son entrée (elle SORT encore) : la ronde des 32 photos partait pour rien ; rouverte entre-temps, shopPop a armé son propre minuteur */
}
function shopPopVise(r){ // pose --dx/--dy/--s : l'écart entre la vignette `r` et la carte posée au centre
  const c=SPOP.el&&SPOP.el.querySelector('.spCarte');if(!c||!r||!(r.width>0))return;
  const f=c.getBoundingClientRect();if(!(f.width>0))return;
  c.style.setProperty('--dx',Math.round(r.left+r.width/2-(f.left+f.width/2))+'px');
  c.style.setProperty('--dy',Math.round(r.top+r.height/2-(f.top+f.height/2))+'px');
  c.style.setProperty('--s',Math.min(1,r.width/f.width).toFixed(3));
}
/* LA VUE GARAGE (2026-10-25, Sacha : « quand on clique sur une voiture, il faut qu'elle se mette à tourner, qu'on la voie comme dans le garage ») :
   la photo de la fenêtre d'achat devient un plateau tournant — STN poses de la même caisse (carPhoto, 4e argument = l'azimut), prises une par une
   entre deux images, cadrées pour tous les angles ; dès que la première est prête la caisse tourne, et on peut la faire pivoter au doigt / à la
   souris (elle reprend sa ronde au lâcher). Fermer la fenêtre arrête tout (le jeton SPOP.tour).
   LA RONDE FLUIDE (2026-11-08, Sacha : « la rotation des voitures est saccadée, il faut que ce soit fluide ») : douze poses (une tous les 30°) posées
   tour à tour dans une <img> faisaient un SAUT toutes les 0,75 s. Désormais 32 poses (11°), prises en ordre ÉPARPILLÉ (0, 7, 14, 21, 28, 3… : même
   incomplète, la ronde couvre tout le tour) et DESSINÉES dans une toile à chaque image : la pose d'avant et celle d'après se fondent l'une dans
   l'autre selon l'angle exact (un fondu LINÉAIRE en alpha prémultiplié, « lighter » : la caisse ne devient jamais transparente à mi-chemin) ;
   plus d'un cran de poses manquantes entre les deux : la plus proche, sans fondu. */
const STN=32;
function shopTourne(i,el){
  const host=el.querySelector('.shPhoto.big');if(!host)return;
  const P=2*Math.PI,W=PHOTO_W,H=PHOTO_H;
  const T=SPOP.tour={i:i,I:[],n:0,a:0,v:0,drag:null,stop:false,cv:null,cx:null,cle:''};
  const vit=function(){return SPOP.tour===T&&!T.stop&&el.classList.contains('on');};
  const az=function(k){return PHOTO_AZ+k*P/STN;};
  const recoit=function(n,u){const im=new Image();im.onload=function(){if(!T.I[n])T.n++;T.I[n]=im;};im.src=u;}; /* la pose n'entre dans la ronde qu'une fois DÉCODÉE */
  const ro=photoRonde(i);
  let q=0;(function suite(){ /* les poses déjà gardées (2e ouverture) arrivent d'un coup ; une neuve se prend, puis on rend la main */
    while(vit()&&q<STN){const n=(q++*7)%STN;let sync=false;
      let r9=null;try{r9=carPhoto(i,function(u){sync=true;if(u)recoit(n,u);},null,az(n),null,GUI.on?true:undefined);}catch(e){sync=false;}
      if(r9===undefined&&!sync&&GUI.on&&(T.tot=(T.tot|0)+1)<200){q--;setTimeout(suite,150);return;} /* (2026-12-14, lot 8, relecture du diff) au téléphone, les programmes de la pose pas encore prêts (carPhoto en mode « reprise » : rend undefined sans rien programmer) : la MÊME pose est refaite dans 150 ms, dans la ronde. Avant : chacune des 32 poses partait en photoReprend, la ronde se fermait, puis 32 reprises rebâtissaient deux caisses chacune dans la même fenêtre de 150 ms. 30 s au plus */
      if(!sync){setTimeout(suite,40);return;}}
    photoRondeFin(ro); /* toutes prises, ou fenêtre fermée : la caisse d'avant revient */
  })();
  host.style.touchAction='none';host.style.cursor='grab';
  host.addEventListener('pointerdown',function(e){T.drag={x:e.clientX,a:T.a};T.v=0;try{host.setPointerCapture(e.pointerId);}catch(_){}host.style.cursor='grabbing';});
  host.addEventListener('pointermove',function(e){if(!T.drag)return;const na=T.drag.a-(e.clientX-T.drag.x)*.012;T.v=(na-T.a);T.a=na;});
  const lache=function(){T.drag=null;host.style.cursor='grab';};
  host.addEventListener('pointerup',lache);host.addEventListener('pointercancel',lache);
  const calme=document.documentElement.getAttribute('data-reduced-motion')==='1';
  const adopte=function(){ /* la toile prend la place de la photo fixe (et de la voiture d'attente), à la 1re pose prête */
    const cv=T.cv=document.createElement('canvas');cv.width=W;cv.height=H;cv.className='spTour';cv.setAttribute('aria-hidden','true');T.cx=cv.getContext('2d');
    const at=host.querySelector('.shAttente');if(at)at.remove();const im=host.querySelector('img');
    host.insertBefore(cv,host.firstChild);if(im)im.remove();};
  const dessine=function(){
    const p=(((T.a%P)+P)%P)/(P/STN),b=Math.floor(p);let lo=-1,dl=0,hi=-1,dh=0; /* lo : la pose prête à l'instant ou juste avant ; hi : celle d'après */
    for(let d=0;d<STN;d++){const k=((b-d)%STN+STN)%STN;if(T.I[k]){lo=k;dl=p-(b-d);break;}}
    for(let d=0;d<STN;d++){const k=(b+1+d)%STN;if(T.I[k]){hi=k;dh=b+1+d-p;break;}}
    if(lo<0)return;
    const g=dl+dh;let A=lo,B=hi,w=0;
    if(g<=2.01)w=dl/g;else if(dh<dl)A=hi; /* trop de poses manquantes : la plus proche, sans fondu */
    const cle=A+':'+(w>0?B:'-')+':'+Math.round(w*400);if(cle===T.cle)return;T.cle=cle;
    const cx=T.cx;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,W,H);
    cx.globalCompositeOperation='source-over';cx.globalAlpha=1-w;cx.drawImage(T.I[A],0,0,W,H);
    if(w>0){cx.globalCompositeOperation='lighter';cx.globalAlpha=w;cx.drawImage(T.I[B],0,0,W,H);}
    cx.globalAlpha=1;cx.globalCompositeOperation='source-over';};
  let t9=performance.now();
  (function tour(t){if(!vit()){T.I.length=0;T.cv=null;T.cx=null;return;} /* fermée : les poses décodées sont lâchées */
    const dt=Math.min(.05,(t-t9)/1000);t9=t;
    if(!T.drag){if(Math.abs(T.v)>.002){T.a+=T.v*dt*60;T.v*=Math.pow(.94,dt*60);}else if(!calme)T.a+=dt*.7;} /* l'élan du lâcher, puis la ronde (un tour en 9 s) */
    if(!T.cv&&T.n>0)adopte();
    if(T.cv)dessine();
    requestAnimationFrame(tour);})(t9);
}
function shopPopFerme(){
  const el=SPOP.el;if(!el||!el.classList.contains('on')||el.classList.contains('sortant'))return;
  if(SPOP.tour)SPOP.tour.stop=true;
  try{uiGarde();}catch(e){} // (2026-10-14, chasse aux bugs) la fenêtre qui s'efface a pointer-events:none : le 2e tap d'un double-tap sur ANNULER / ÉQUIPER traversait jusqu'à OFFRES (vignette, RETOUR) — comme à l'ouverture, on avale les clics 320 ms
  let src=SPOP.src;
  if(src&&!src.isConnected){src=document.querySelector('#mShop [data-car="'+SPOP.i+'"]');SPOP.src=src;if(src)src.classList.add('spParti');} /* (2026-11-14, qualité boutique, INT-AUDIT 6) la grille a été redessinée pendant que la fenêtre était là (prix d'Apple, synchro, l'achat lui-même) : la carte rentre dans la vignette d'AUJOURD'HUI, pas vers la place de l'ancienne */
  if(src&&src.isConnected)shopPopVise(src.getBoundingClientRect()); // la vignette a pu bouger (défilement) : on vise sa place d'ARRIVÉE (la carte est au repos, sa mesure est juste)
  el.classList.add('sortant');
  try{typeof sfx==='function'&&sfx('ui.feuilleFerme');}catch(e){}
  clearTimeout(SPOP.t);SPOP.t=setTimeout(function(){el.classList.remove('on','sortant','refus','attend');if(src)src.classList.remove('spParti');SPOP.src=null;},spDuree());
}
/* ===== LA FENÊTRE OUVERTE SUIT LES NOUVELLES D'APPLE (2026-11-14, qualité boutique — audit des interfaces : « aucun achat ne doit pouvoir être perdu, ni afficher un prix différent de celui d'Apple ») =====
   Appelée par achatsRafraichit (prix arrivés, synchro, achat accordé) : le prix écrit à l'ouverture prend celui d'Apple ; une caisse devenue à toi
   (un achat encaissé malgré un échec : la synchro l'a posée) passe à À TOI / ÉQUIPER au lieu de rester sur INDISPONIBLE ; la vignette redessinée
   sous la fenêtre reste cachée (spParti). Rien pendant un achat en vol (attend) ni pendant la sortie. */
function shopPopAJour(){const el=SPOP.el;if(!el||!el.classList.contains('on')||el.classList.contains('sortant'))return;const i=SPOP.i,u=CAR_UNLOCK[i];if(!(i>=0)||!u)return;
  if(SPOP.src&&!SPOP.src.isConnected){const n=document.querySelector('#mShop [data-car="'+i+'"]');if(n){n.classList.add('spParti');SPOP.src=n;}}
  if(el.classList.contains('attend'))return;
  const p=el.querySelector('.spPrix');if(!p||p.classList.contains('aToi'))return;
  if(carOwned(i)){el.classList.remove('refus');p.className='spPrix aToi';p.innerHTML=pxi('coche')+'<b>'+sansAcc(TR('À TOI'))+'</b>';
    const b=el.querySelector('.spOui');if(b){b.classList.remove('off');b.innerHTML=pxi('coche')+'<span>'+sansAcc(TR('ÉQUIPER'))+'</span>';}
    const n=el.querySelector('.spNote');if(n)n.textContent=TR("Elle t'attend à l'atelier.");return;}
  const em=p.querySelector('em'),t=prixTxt(i,u.eur);if(em&&em.textContent!==t)em.textContent=t;
  {const sb=p.querySelector('s'),bh=prixBarreHtml(i);if(sb&&!bh)sb.remove();else if(!sb&&bh)p.insertAdjacentHTML('afterbegin',bh);}} /* (2026-11-18) l'offre de l'hiver : le prix d'Apple arrivé dans une autre monnaie, le prix barré en € s'en va */
/* LES PHOTOS DE LA BOUTIQUE ARRIVENT UNE PAR UNE (2026-09-30, revue de GAMEPLAY) : la vitrine s'ouvre tout de suite, chaque vignette
   attend en pulsant (une voiture pixel), et les photos se prennent une par une ENTRE deux images, après la transition d'écran — puis
   restent en cache pour la session. */
const SHQ={q:[],on:false}; // (essayé : remonter la caisse d'avant UNE fois à la fin de la file au lieu d'après chaque photo — MESURÉ pire, 0,8 s contre 0,3 : gardé tel quel)
/* (2026-11-07, LA PAGE ACHAT EN BOÎTES, voir shopRender) la file prend d'abord l'IMAGE DE LA BOÎTE de chaque caisse (vitrinePhoto, rangée sous
   shBoiteCle), puis, une fois sa boîte posée, sa photo de catalogue (carPhoto) : la fenêtre d'achat (shopPop) la montre dès son ouverture, comme
   avant. Une entrée de la file : `i` = la boîte de la caisse i, `'u'+i` = sa GRANDE boîte (l'offre à la une, SHB_GRAND), `'p'+i` = sa photo de catalogue. */
function shopPhotoVeut(i){if(SHQ.q.indexOf(i)<0)SHQ.q.push(i);if(!SHQ.on){SHQ.on=true;setTimeout(shopPhotoTour,380);}}
/* ===== LA BOUTIQUE SANS À-COUPS (2026-11-19, lot « boutiquegel », Sacha : « Il y a un petit freeze quand on charge la boutique pour la première fois. C'est pas très grave, mais à régler quand même. ») =====
   MESURÉ (banc, iPhone 13 Pro émulé, processeur ×4, profil neuf) : la 1re ouverture de la BOUTIQUE (la page des caisses en boîtes, #mShop) enchaîne ~16 images de 70 à 350 ms
   pendant 4 s — ce sont les PHOTOS des caisses (la boîte de vitrine, puis la photo de catalogue de chaque caisse), une par tâche. Chacune bâtissait DEUX caisses : la caisse
   photographiée, puis la caisse du menu remise aussitôt (buildCar, le plus gros morceau).
   Désormais, tant que la page couvre toute la scène (couvLit() === 'shop' : la scène ne se voit pas), les photos s'enchaînent SANS remettre la caisse du menu entre deux
   (PHOTO.chaine, comme la rafale de l'atelier) : une photo par image, la caisse photographiée bâtie dans la même tâche que sa photo (la photo est celle d'une caisse neuve,
   comme avant — ESSAYÉ puis retiré : bâtir à une image et photographier à la suivante ; la boucle du menu anime la caisse cachée entre-temps, opacités, halos, ombres
   posées après coup : des photos différentes), cachée entre deux (carGroup.visible = false). La caisse du menu n'est remise qu'UNE fois, quand la file est vide — ou
   tout de suite si la page part (mGo), si une autre photo est demandée hors de la chaîne (photoHorsChaine) ; si quelqu'un d'autre bâtit une caisse (buildCar), c'est sa
   caisse qui reste. Mêmes photos, même ordre de boîtes. `?menu=max` : comme avant. `?sans=boutiquegel` = l'avant. */
const BQGEL=!/[?&]sans=[^&]*boutiquegel/.test(location.search);
var SHCH={on:false,av:null,vis:true,dedans:false,n:0,fins:0};
function shopChaineFin(){if(!SHCH.on)return;SHCH.on=false;SHCH.fins++;const av=SHCH.av;
  SHCH.dedans=true;try{buildCar(CARS[(av!=null&&av>=0&&av<CARS.length)?av:equippedCar()]);}catch(e){console.warn('shopChaineFin',e);}finally{SHCH.dedans=false;}carGroup.visible=SHCH.vis;dblFin(true);}
function photoHorsChaine(){if(SHCH&&SHCH.on&&!SHCH.dedans)shopChaineFin();} /* une photo demandée hors de la chaîne (fenêtre d'achat, garage…) : la caisse du menu d'abord, elle lit carGroup.userData.lvl */
function shopChainePrend(f){ /* une photo dans la chaîne : la caisse du menu n'est pas remise derrière, la caisse photographiée reste, cachée sous la page */
  if(!SHCH.on){SHCH.on=true;SHCH.av=carGroup.userData.lvl;SHCH.vis=carGroup.visible;}
  SHCH.dedans=true;PHOTO.chaine=true;try{f();}finally{PHOTO.chaine=false;SHCH.dedans=false;}
  if(SHCH.on&&!DOUBL.on)carGroup.visible=false;SHCH.n++;}
/* ===== LA DOUBLURE (2026-12-12, optimisation finale — Sacha : « quand tu ouvres les ailes et les figures, il y a toujours des freezes ») =====
   MESURÉ (390 × 844, au Mac) : un rayon ouvert, la file des photos (photoTour) prend les vignettes une par une — la caisse du joueur dans chaque peinture, sous chaque aile,
   dans chaque figure. Chacune bâtissait DEUX caisses (celle de la photo, puis celle du plateau remise aussitôt : 8 à 25 ms) et l'image suivante du rayon repayait la caisse
   remise (géométries renvoyées à la puce, matières neuves : 15 à 34 ms au lieu de 3) : ~55 ms d'à-coup par vignette, la caisse qui tourne sur le plateau s'arrête à chacune.
   Désormais, pour toutes les vignettes de cette file (la caisse du joueur habillée autrement, ou une autre caisse : vitrine, catalogue), le plateau montre une DOUBLURE le temps de la série :
   les pièces visibles de la caisse du plateau, à l'identique (mêmes géométries, mêmes matières, déjà sur la puce), posées dans un groupe qui recopie à chaque image la place
   de carGroup et de carBody (le plateau qui tourne, une figure, les bras). La vraie caisse attend, cachée (DOUBL.cache), et sert aux photos, enchaînées comme sous la page de la
   boutique (shopChainePrend) : une caisse bâtie par vignette au lieu de deux, rien à renvoyer à la puce. La caisse du plateau n'est rebâtie qu'UNE fois, à la fin de la série
   (file vide, 0,4 s sans photo, garage quitté) ou dès que quelqu'un bâtit une caisse (un essai, un achat : buildCar rompt la chaîne). Tant que la doublure tient, la boîte et
   le dessous, le gabarit et le vernis de la caisse (figBoite, bqDessous, garGabarit, FSTU) gardent ceux de la caisse du plateau. `?sans=doublure` = comme avant. Banc : dbgDoublure(). */
const DOUBL_OK=!/[?&]sans=[^&]*doublure/.test(location.search),DOUBL_TENUE=400;
var DOUBL={on:false,g:null,b:null,cache:null,par:null,geos:null,mats:null,jG:[],jM:[],der:0,n:0,fins:0,pieces:0};
function geoJette(x){if(DOUBL&&DOUBL.on&&DOUBL.geos&&DOUBL.geos.has(x))DOUBL.jG.push(x);else x.dispose();} /* (buildCar) une géométrie que la doublure porte encore part avec elle */
function dblDebut(){if(DOUBL.on)return true;if(SHCH.on||!carGroup.parent||carGroup.parent!==scene||carBody.parent!==carGroup)return false;
  try{carGroup.updateMatrixWorld(true);
    const g=new THREE.Group(),b=new THREE.Group(),iG=new THREE.Matrix4().copy(carGroup.matrixWorld).invert(),iB=new THREE.Matrix4().copy(carBody.matrixWorld).invert(),geos=new Set(),mats=new Set();let n=0;g.add(b);
    carGroup.traverse(function(o){if(!(o.isMesh||o.isSprite||o.isPoints||o.isLine))return;if(o.material&&o.material.colorWrite===false)return; /* les mandataires d'ombre (moba-ombre.js) : défaits à la prochaine caisse bâtie, la doublure porte son ombre par ses pièces */let corps=false;for(let q=o;q&&q!==carGroup;q=q.parent){if(!q.visible)return;if(q===carBody)corps=true;}
      let p;if(o.isInstancedMesh){p=new THREE.InstancedMesh(o.geometry,o.material,o.count);p.instanceMatrix=o.instanceMatrix;if(o.instanceColor)p.instanceColor=o.instanceColor;}
      else if(o.isSprite){p=new THREE.Sprite(o.material);p.center.copy(o.center);}
      else p=new o.constructor(o.geometry,o.material);
      p.matrixAutoUpdate=false;p.matrix.multiplyMatrices(corps?iB:iG,o.matrixWorld);p.castShadow=o.castShadow;p.receiveShadow=o.receiveShadow;p.renderOrder=o.renderOrder;p.frustumCulled=o.frustumCulled;p.layers.mask=o.layers.mask;p.userData=o.userData;
      if(Object.prototype.hasOwnProperty.call(o,'onBeforeRender'))p.onBeforeRender=o.onBeforeRender;if(Object.prototype.hasOwnProperty.call(o,'onAfterRender'))p.onAfterRender=o.onAfterRender;
      if(o.customDepthMaterial)p.customDepthMaterial=o.customDepthMaterial;if(o.customDistanceMaterial)p.customDistanceMaterial=o.customDistanceMaterial;
      (corps?b:g).add(p);n++;if(o.geometry&&!o.isSprite)geos.add(o.geometry);const mm=Array.isArray(o.material)?o.material:[o.material];for(const m of mm)if(m)mats.add(m);});
    g.updateMatrixWorld=function(f){this.position.copy(carGroup.position);this.quaternion.copy(carGroup.quaternion);this.scale.copy(carGroup.scale);this.visible=carGroup.visible;
      b.position.copy(carBody.position);b.quaternion.copy(carBody.quaternion);b.scale.copy(carBody.scale);THREE.Object3D.prototype.updateMatrixWorld.call(this,f);};
    if(!DOUBL.cache){DOUBL.cache=new THREE.Group();DOUBL.cache.visible=false;scene.add(DOUBL.cache);SCENE_TOUJOURS.add(DOUBL.cache);} /* la matrice de carGroup reste LUE, même cachée (voir scene.updateMatrixWorld) */
    DOUBL.par=carGroup.parent;DOUBL.g=g;DOUBL.b=b;DOUBL.geos=geos;DOUBL.mats=mats;DOUBL.jG.length=0;DOUBL.jM.length=0;DOUBL.pieces=n;
    DOUBL.wT=wingT;DOUBL.forme=carGroup.userData.shape;DOUBL.cache.add(carGroup);DOUBL.par.add(g);SCENE_TOUJOURS.add(g);DOUBL.on=true;DOUBL.n++;DOUBL.der=performance.now();return true;
  }catch(e){console.warn('doublure',e);return false;}}
function dblFin(rebatie){if(!DOUBL||!DOUBL.on)return;DOUBL.on=false;DOUBL.banc=false;DOUBL.fins++;
  if(rebatie&&typeof DOUBL.wT==='number')wingT=DOUBL.wT; /* la caisse du plateau vient d'être rebâtie (shopChaineFin) : ses ailes reprennent où la doublure les montrait (buildCar les replie, wingT = 0), la boucle les pose avant le rendu */
  try{(DOUBL.par||scene).add(carGroup);}catch(e){console.warn('doublure',e);}
  const g=DOUBL.g;DOUBL.g=DOUBL.b=null;if(g){SCENE_TOUJOURS.delete(g);if(g.parent)g.parent.remove(g);g.traverse(function(p){if(p.isInstancedMesh)try{p.dispose();}catch(e){}});}
  for(const x of DOUBL.jG)try{x.dispose();}catch(e){}DOUBL.jG.length=0;
  for(const m of DOUBL.jM)if(CAR_VIEUX.indexOf(m)<0)CAR_VIEUX.push(m);DOUBL.jM.length=0; /* les matières de la caisse d'avant : libérées à la prochaine caisse bâtie, comme toujours (leurs programmes restent chauds) */
  DOUBL.geos=DOUBL.mats=null;}
function dblRend(){if(DOUBL&&DOUBL.on&&!DOUBL.banc)shopChaineFin();} /* la série est finie : la caisse du plateau revient, la doublure part */
function dblAttend(a9){return DOUBL_OK&&!DOUBL.on&&!!carWingL&&wingT>.03&&wingT<.97;} /* les ailes du plateau se déplient ou se replient (0,6 s après un rayon ouvert, une aile posée) : la doublure les figerait à mi-course — la photo attend qu'elles soient posées */
function dblPeut(a9){return DOUBL_OK&&garageOn&&!(started&&!gameOver)&&(DOUBL.on||(!SHCH.on&&dblDebut()));} /* toute vignette prise par la file de l'atelier : la caisse du joueur habillée autrement (aile, peinture, figure) comme une autre caisse (vitrine, catalogue) */
window.dbgDoublure=function(c){ /* (banc) 'tiens' : la doublure posée sans photo, tenue jusqu'à 'rends' (comparer les deux à l'œil) */
  if(c==='tiens'&&!DOUBL.on&&dblDebut()){SHCH.on=true;SHCH.av=carGroup.userData.lvl;SHCH.vis=carGroup.visible;DOUBL.banc=true;}
  if(c==='rends'){DOUBL.banc=false;dblRend();}
  return {ok:DOUBL_OK,on:DOUBL.on,series:DOUBL.n,fins:DOUBL.fins,pieces:DOUBL.pieces,chaine:SHCH.on,parent:carGroup.parent===scene?'scene':carGroup.parent===DOUBL.cache?'cache':carGroup.parent?'autre':'aucun'};}; /* (banc) */
window.dbgShopChaine=function(){return {ok:BQGEL,on:SHCH.on,baties:SHCH.n,fins:SHCH.fins,file:SHQ.q.slice()};}; /* (banc) */
function shopPhotoTour(){
  const sc=document.getElementById('mShop');
  if(SHCH.on&&(!SHQ.q.length||!sc||!sc.classList.contains('on')||(started&&!gameOver)||couvLit()!=='shop'))shopChaineFin(); /* la file vide ou la page partie : la caisse du menu revient */
  if(!SHQ.q.length||!sc||!sc.classList.contains('on')||(started&&!gameOver)){SHQ.on=false;return;} /* hors de la page (ou en course) : la file attend la prochaine ouverture */
  if(!MENU_MAX){const t9=performance.now(); /* (2026-11-07, Perf 3 — P5) une photo par 150 ms au moins, une par image (rAF), jamais pendant un défilement, un geste ou le voile : la boutique ne gèle plus à l'ouverture */
    if(document.hidden||t9-PHQ.defile<260||t9<(SHQ.pret||0)||ecranWipe._on||transBloque()|| /* (2026-11-13, transitions-ui) pas pendant l'entrée de la page : la 1re photo (130 ms au Mac, ×3-5 au téléphone) gelait l'écran qui arrivait */GFIG.D>0&&t9-GFIG.vu<700){setTimeout(shopPhotoTour,100);return;}
    SHQ.pret=t9+150;}
  if(BQGEL&&!MENU_MAX&&couvLit()==='shop'){ /* LA BOUTIQUE SANS À-COUPS : une tranche par passage */
    const j=0,e=SHQ.q[j],t=typeof e==='string'?e[0]:'',i=t?+e.slice(1):e,big=t==='u',vt=shBoiteVt(),k=shBoiteCle(i,big);
    SHQ.q.splice(j,1);
    if(t==='p'){if(!PHOTO.cache[i])try{if(photoLivree(i))carPhoto(i,function(){});else shopChainePrend(function(){carPhoto(i,function(){});});}catch(_){}requestAnimationFrame(function(){setTimeout(shopPhotoTour,0);});return;}
    const pose=function(u){if(!u)return;
      sc.querySelectorAll((big?'#shUne':'#shGrille ')+'[data-car="'+i+'"] .shBx').forEach(function(b){let im=b.querySelector('img.shBxI');if(im&&im.getAttribute('src')===u)return;
        if(!im){im=document.createElement('img');im.className='shBxI';im.alt='';im.draggable=false;b.appendChild(im);}
        im.onload=function(){b.classList.add('vt');};im.src=u;if(im.complete&&im.naturalWidth)b.classList.add('vt');});
      if(vt&&!PHOTO.cache[i])shopPhotoVeut('p'+i);};
    if(PHOTO.cache[k])pose(PHOTO.cache[k]);else try{if(vt&&vitLivree(i,false,big?SHB_GRAND:vitLarg()))vitrinePhoto({i:i,own:carOwned(i),w:big?SHB_GRAND:0},pose); /* (24/12/2026) la boîte livrée : pas de caisse à bâtir, donc pas de chaîne */
      else if(vt){shopChainePrend(function(){vitrinePhoto({i:i,own:carOwned(i),w:big?SHB_GRAND:0},pose);});if(!PHOTO.cache[i]&&SHQ.q.indexOf('p'+i)<0)SHQ.q.unshift('p'+i);}else shopChainePrend(function(){carPhoto(i,pose);});}catch(_){} /* (2) la boîte ; sa photo de catalogue tout de suite derrière, sur la même caisse */
    requestAnimationFrame(function(){setTimeout(shopPhotoTour,0);});return;}
  const e=SHQ.q.shift(),t=typeof e==='string'?e[0]:'',i=t?+e.slice(1):e;
  if(t==='p'){if(!PHOTO.cache[i])try{carPhoto(i,function(){});}catch(_){}setTimeout(shopPhotoTour,40);return;}
  const big=t==='u',vt=shBoiteVt(),k=shBoiteCle(i,big);
  const pose=function(u){if(!u)return;
    sc.querySelectorAll((big?'#shUne':'#shGrille ')+'[data-car="'+i+'"] .shBx').forEach(function(b){let im=b.querySelector('img.shBxI');if(im&&im.getAttribute('src')===u)return;
      if(!im){im=document.createElement('img');im.className='shBxI';im.alt='';im.draggable=false;b.appendChild(im);}
      im.onload=function(){b.classList.add('vt');};im.src=u;if(im.complete&&im.naturalWidth)b.classList.add('vt');}); /* la boîte n'apparaît qu'une fois l'image décodée (fondu, voir achat-boites.css) */
    if(vt&&!PHOTO.cache[i])shopPhotoVeut('p'+i);};
  if(PHOTO.cache[k])pose(PHOTO.cache[k]);else try{if(vt)vitrinePhoto({i:i,own:carOwned(i),w:big?SHB_GRAND:0},pose);else carPhoto(i,pose);}catch(_){} /* (OPTIMISATION) l'image s'encode hors du fil (toBlob) : elle se pose à son arrivée */
  if(MENU_MAX)setTimeout(shopPhotoTour,40);else requestAnimationFrame(function(){setTimeout(shopPhotoTour,0);}); // une photo, puis on rend la main : l'écran respire entre deux — (2026-11-07, P5) l'espacement de 150 ms est tenu plus haut (SHQ.pret)
}
/* LES PHOTOS DE LA BOUTIQUE PRISES D'AVANCE, AU MENU AU REPOS (2026-11-08, Perf 3 — P5, OPTI ULTIME : « boutique pire image 1 728 ms à l'ouverture ») profil x4 de l'ouverture : 3,3 s sur 4 sont des photos de caisses (`shopPhotoTour` → `carPhoto` : buildCar, liaison des
   programmes, toBlob, createObjectURL), la 1re image de la boutique dure 0,9 s. Sur un vrai téléphone, au menu (garage ouvert, pas de course), chauffe finie, rien d'autre en file, aucun geste depuis 4 s et pas de défilement : UNE photo de caisse à vendre toutes les 1,5 s
   (celles qui n'ont pas encore la leur), pour que la boutique s'ouvre avec ses vignettes déjà là. Même image (la même carPhoto). `PAL.B.shopPre` (1 = actif), `?shoppre=0` ou `?menu=max` = comme avant. */
PAL.B.shopPre=[1,1,0]; /* (2026-11-09, mesuré sur le 13 Pro : une image de 170 ms au menu, 3 runs sur 3) PAS au palier 2 (RÉCENT) : carPhoto d'un bloc fait > 100 ms même là ; seulement au GARAGE proprement dit (pas à l'accueil), 10 s sans geste, jamais pendant une transition */
const SHPRE_OFF=/[?&]shoppre=0\b/.test(location.search);
setInterval(function(){
  try{if(!TEL_NATIF||MENU_MAX||SHPRE_OFF||!PAL.b('shopPre',0)||document.hidden||(started&&!gameOver)||!garageOn||!gEl||gEl.classList.contains('menu')||ecranWipe._on||GAR.go||GAR.sw||!CHAUFFE_R.fait||PHQ.q.length)return;
    const t=performance.now();if(t-HC.gT<10000||!photoCalme()||(PHOTO.att&&Object.keys(PHOTO.att).length))return;
    for(let i=0;i<CARS.length;i++){const u=CAR_UNLOCK[i];if(!u||u.k!=='premium'||!carEnVente(i)||PHOTO.cache[i])continue;carPhoto(i,function(){});return;}
  }catch(e){}},1500);
function shopAPortee(){let n=0;for(const cat in COSM)for(const d of COSM[cat])if(d.p&&!shopOwned(cat,d.id)&&d.p<=bank())n++;return n;}
/* ---------------- LA BOUTIQUE ---------------- */
const COSM={
  peinture:[ /* (2026-11-05) LE NUANCIER v3 : D'ORIGINE seule ici ; toutes les autres viennent de PEINT_CAT (plus bas) */
    {id:'usine',   n:"D'ORIGINE",        p:0,     d:'La teinte du constructeur. Elle a fait ses preuves.'}],
  aile:[ /* (2026-10-18, Sacha : « rajoute un zéro pour tous les prix des ailes ») les prix ×10 ; HÉLICES, PLUMES et CHAUVE-SOURIS gardent leur rareté d'avant, écrite en `r` (cosmRar la déduisait du prix) */
    {id:'panneaux',n:'PANNEAUX',          p:0,     d:'Deux planches de planeur, un aileron qui suit tes virages, des feux de position. Au boost, elles tirent deux traînées blanches.'},
    {id:'helices', n:'HÉLICES',           p:300000, r:'commun',    d:'Quatre rotors qui s\'emballent au boost et piquent du nez pour foncer. Ça ne vole pas mieux, mais ça brasse de l\'air.'},
    {id:'plumes',  n:'PLUMES D\'ANGE',    p:1200000,r:'rare',      d:'De vraies plumes blanches et dorées qui battent lentement et s\'ouvrent en éventail. Au boost, elles sèment de la poussière d\'or.'},
    {id:'chauve',  n:'CHAUVE-SOURIS',     p:2500000,r:'rare',      d:'Membranes veinées de violet, doigts d\'os. Elles battent vite, de travers, et se replient en flèche au boost. Pour les vols de nuit.'},
    // (2026-10-14) LES AILES POP (voir AILES_POP) — `ico`/`col` : le pictogramme de la vignette et sa couleur
    {id:'pigeon',   n:'PIGEON',            p:600000, r:'rare',      ico:'ai_pigeon', col:'#b4bac4',d:'Gris, deux barres noires, un cou vert-violet. Il claque des ailes au décollage, bat trop vite et plane sans savoir pourquoi.'},
    {id:'origami',  n:'AVION EN PAPIER',   p:900000, r:'rare',      ico:'ai_origami',col:'#f4f1ea',d:'Une feuille à grands carreaux pleine de gribouillis, un volet plié. Le pan claque au vent quand tu boostes : c\'est toi qui pilotes.'},
    {id:'monarque', n:'MONARQUE',          p:1200000,r:'rare',      ico:'ai_monarque',col:'#ff8a1a',d:'Orange et noir, nervures et points blancs, comme les vrais. Elles battent, planent, battent encore. Jusqu\'à 900 à l\'heure.'},
    {id:'pixel',    n:'8-BIT',             p:2500000,r:'rare',      ico:'ai_pixel',  col:'#ffd75e',d:'Des ailes d\'ange en gros pixels, animées image par image. Au boost, elles clignotent de toutes les couleurs, comme avec l\'étoile.'},
    {id:'baron',    n:'BARON ROUGE',       p:3800000,r:'rare',      ico:'ai_baron',  col:'#ff4a4e',d:'Toile rouge, haubans, ailerons, et l\'écharpe du pilote qui claque au vent. Un chien sur sa niche en rêve encore.'},
    {id:'rouages',  n:'ENGRENAGES',        p:4000000, /* (2026-11-05, Opus : jury ECO-23) les ailes du haut ramenées sous 5 M, l'ordre gardé ; avant 10 M */r:'epique',    ico:'ai_rouages',col:'#e0a84a',d:'Les rouages font battre l\'aile, la chaudière crache sa vapeur au boost. Léonard l\'avait dessinée, toi tu la pilotes.'},
    {id:'xwing',    n:'AILES EN X',        p:4200000, /* (ECO-23) avant 12 M */r:'epique',    ico:'ai_xwing',  col:'#e8e4da',d:'Repliées en croisière, elles s\'écartent en X dès que tu boostes, réacteurs à fond. Verrouillez les ailes en position d\'attaque.'},
    {id:'fee',      n:'FÉE',               p:4500000, /* (ECO-23) avant 16 M */r:'epique',    ico:'ai_fee',    col:'#d9b8ff',d:'Quatre voiles irisés qui bourdonnent et sèment de la poussière de fée. Il suffit d\'y croire. Et d\'un plein de nitro.'},
    {id:'dragon',   n:'DRAGON',            p:4800000, /* (ECO-23) avant 45 M */r:'legendaire',ico:'ai_dragon', col:'#ff5a2a',d:'Membranes veinées de lave, griffes, grands coups d\'aile. Au boost, la lave flambe et crache des braises.'},
    {id:'air',      n:'SANS AILES',        p:5000000, /* (ECO-23) avant 50 M */r:'legendaire',ico:'ai_air',    col:'#dff1ff',d:'Les ailes, c\'est pour les pigeons. Dix buses à air comprimé planquées dans la carrosserie : elle crache des bouffées blanches, pivote sur elle-même et s\'envole. Bon. Ça a marché.'}, // (2026-10-18, Léo) LA BLAGUE : l'aile la plus chère de la boutique… n'a pas d'aile (voir AILES_POP.air)
    {id:'phenix',   n:'PHÉNIX',            mis:10,pk:400000,r:'legendaire',ico:'flamme',col:'#ffb02a',d:'Des plumes de feu qui battent en semant des étincelles. Tu exploses ? Tu renais de tes cendres. Au prochain run.'}],
  trainee:[ /* (2026-11-21, Sacha : « dans la boutique on supprime les traînées pour l'instant ») il ne reste que la NITRO d'origine (le rendu de base de chaque caisse) ; les douze autres et comment les remettre : passation/SANS-TRAINEES.md */
    {id:'nitro',   n:'NITRO',             p:0,     d:'Orange brûlé. Le classique des tuyères.'}]
};
/* (2026-10-18 soir, Sacha : « enlève la traînée menthe ») LES HABILLAGES RETIRÉS : leur ligne SORT de COSM (la sauvegarde les désigne par leur id,
   aucun index ne bouge) ; qui l'avait acheté est remboursé au prix payé au chargement et l'id sort de shop.own (voir LES CAISSES RETIRÉES dans SAVE) ;
   qui la portait repart avec celle d'origine. `n` = le nom que dit le message de remboursement. (2026-10-18 soir, Sacha : « supprime block rain »)
   PLUIE DE BLOCS aussi. Leurs émetteurs TRX_EMET (bulles, blocs) restent, sans traînée qui les appelle. (2026-10-18 soir, Sacha : « 88 mph enlève »)
   88 MILES À L'HEURE aussi (140 000 $, épique) : sa ligne et son pictogramme tr_88 sortent ; son émetteur TRX_EMET.retour reste. */
const HAB_RETIRES={'peinture:or':{p:0},/* (2026-11-01, Léo : « enlève or massif ») la mission des 2 M$ paie de l'argent à la place (missions/table.js) */ 'peinture:menthe':{p:0},/* (2026-11-01, Léo : « enlever menthe glacée, garder aurore boréale, la renommer menthe glacée ») la menthe d'origine sort ; AURORE BORÉALE (srAurore) prend son nom */ 'peinture:citron':{p:0},'peinture:argent':{p:0},'peinture:bordeaux':{p:0},'peinture:olive':{p:0},'peinture:abysse':{p:0},'peinture:aubergine':{p:0},'peinture:damier':{p:0},'peinture:ecailles':{p:0},/* (2026-10-22, Sacha : « tableau des peintures » : huit peintures en moins — citron, argent, bordeaux, olive, abysse, aubergine, damier, peau de dragon) */ 'peinture:herisson':{p:7000,n:'LA PEINTURE BLEU HÉRISSON'},'peinture:graphite':{p:0},'peinture:petrole':{p:0},'peinture:anglais':{p:0},'peinture:framboise':{p:0},'peinture:bronze':{p:0},'peinture:ecume':{p:0},'peinture:barbapapa':{p:0},'trainee:menthe':{p:2000,n:'LA TRAÎNÉE MENTHE'},'trainee:blocs':{p:30000,n:'LA TRAÎNÉE PLUIE DE BLOCS'},'trainee:retour':{p:140000,n:'LA TRAÎNÉE 88 MILES À L\'HEURE'}};
Object.assign(I18N,{"LA TRAÎNÉE 88 MILES À L'HEURE":"THE 88 MPH TRAIL","LA PEINTURE BLEU HÉRISSON":"THE HEDGEHOG BLUE PAINT","LA TRAÎNÉE MENTHE":"THE MINT TRAIL","LA TRAÎNÉE PLUIE DE BLOCS":"THE BLOCK RAIN TRAIL"}); /* le message de remboursement, en anglais — (2026-12-09, passe debug Vercel) les deux autres traînées remboursées (MENTHE, PLUIE DE BLOCS) restaient en français dans le message anglais */
/* (2026-10-18 soir, Sacha : « la trainé rainbow doit etre incluse avec le pack nian cat ») LE PACK DU CHAT : l'ARC-EN-CIEL (`pack:'chat'`, voir LES
   MISSIONS v2 — LES HABILLAGES QUI SE GAGNENT) est à toi avec le CHAT POP-TART (shopOwned → m2Chat). La boutique le DIT enfin : sa carte affichait
   « MISSION » (et l'inventaire le prix de la PALETTE) ; elle affiche « PACK CHAT », son bouton AVEC LE CHAT mène à l'offre du chat (rayon ACHAT),
   et la carte du chat porte « + ARC-EN-CIEL » tant qu'on ne l'a pas. chatPackI = la place du chat dans CARS (-1 s'il n'y est plus). */
function chatPackI(){for(let i=0;i<CARS.length;i++)if(CARS[i]&&CARS[i].shape==='poptart'&&!CARS[i].retire)return i;return -1;}
/* ===== LE NUANCIER v3 (2026-11-05, Sacha : « mets-toi dans la peau d'un game designer et refais correctement le système de peinture […] les communes,
   c'est les couleurs unies ; les rares, les dégradés ; les épiques, des motifs avec des stickers ; les légendaires, comme les épiques mais ils BOUGENT —
   des animations, des écrans, comme dans Apex ; GALAXIE en légendaire, comme si on voyait à travers ; communes 1 €, rares 1 €, épiques 2 €,
   légendaires 3 € ; certaines se débloquent avec des missions ») =====
   UNE TABLE, UNE RÈGLE, UN PRIX — `PEINT_CAT`, écrite dans l'ORDRE DE LA VITRINE (boutique, inventaire, bande du garage la lisent telle quelle) :
   · COMMUNE    = une couleur UNIE (laque, mat) ..... 1 € — treize vives qui font le tour du cercle chromatique, puis quatre pastels ;
   · RARE       = un DÉGRADÉ (les métaux et les nacres y sont : ils changent de teinte avec la lumière) ..... 1 € — rangés par famille :
                  le feu, le froid, le néon, le métal, l'ombre, la pop ;
   · ÉPIQUE     = un MOTIF, une toile peinte (MOTIFS) ..... 2 € — les livrées « stickers » d'abord (sticker bomb, flammes, carbone, graffiti,
                  pop art, vague, dollars), puis les pelages ;
   · LÉGENDAIRE = un motif ANIMÉ, calculé par la carte graphique à chaque image (MOT_ANIM) ..... 3 €.
   « OU GAGNE-LA » : plus d'une peinture sur deux (36 sur 64) a aussi un DÉFI (`def`) : elle se GAGNE en jouant (peintDefisVerifie, secDonne) et ne s'achète PLUS (2026-11-07, Sacha : une peinture de mission n'a pas de prix).
   Plus de secrètes masquées « ? ? ? » : on voit ce qu'on veut et comment l'avoir — la jauge du défi est sur la carte et sous le nom.
   `def.k` = ce qu'on mesure : 'sc:<compteur>' (les compteurs à vie de missions/defis-moteur.js : m2Cpt) · gagne · jours · kmh · frenT · tours · fig ·
   parf · eng · aura · prof · 'b' un exploit d'un coup, sans jauge (donné par secGagne) · 'serie' le 7e jour de la série (missions/aujourdhui.js) ;
   `def.v` le seuil ; `def.u` l'unité affichée ; `def.t` la phrase.
   LES FUSIONS (`PEINT_FUSION`) : quatre teintes qui doublonnaient leur voisine sortent ; qui les avait reçoit la voisine (SAVE.load, avant HAB_RETIRES).
   ⚠ Un id = 2 à 12 LETTRES (la sauvegarde filtre /^[a-zA-Z]{2,12}$/) et ne se renomme jamais. `?peintures=avant` n'existe plus. */
const PALETTE_ON=true;
const PEINT_FUSION={ogre:'billet',vanille:'taxi',abricot:'emeute',amande:'pistache'};
const PEINT_SERIE={k:'serie',t:"Au hasard, le 6e jour d'une série de 7 jours."};
const PEINT_CAT=[ /* [id, nom, rareté, aspect, description, défi] */
  /* — COMMUNES : les unies, le tour du cercle chromatique — */
  ['bolide','ROUGE BOLIDE','commun',{c:0xe3242b},"Le rouge des grandes marques. Sans le cheval, avec l'arrogance.",{k:'sc:cerise',v:50,t:'Croque 50 cerises.'}],
  ['emeute','ORANGE ÉMEUTE','commun',{c:0xff6b14},"Visible depuis l'espace. C'est le but.",{k:'sc:orange',v:50,t:'Croque 50 oranges.'}],
  ['taxi','JAUNE TAXI','commun',{c:0xffc61a},"Tout le monde te fait signe. Tu ne t'arrêtes pas.",{k:'sc:citron',v:50,t:'Ramasse 50 citrons.'}],
  ['billet','VERT BILLET','commun',{c:0x1c9a4c},'La couleur préférée de ton banquier.',{k:'gagne',v:100000,t:'Gagne 100 000 € au total.'}],
  ['lagon','LAGON','commun',{c:0x109a94},"L'eau des îles où tu dépenses tes primes."],
  ['azur','AZUR','commun',{c:0x2b8cff},'Le ciel sans un nuage. Le tien.',{k:'sc:myrtille',v:50,t:'Croque 50 myrtilles.'}],
  ['minuit','BLEU MINUIT','commun',{c:0x2b43c4},'Le bleu des néons de la ville, à trois heures du matin.',{k:'sc:nuit',v:10,t:'Joue 10 niveaux de nuit.'}],
  ['royal','VIOLET ROYAL','commun',{c:0x7a3cf0},'La couleur des rois. Et de ceux qui roulent comme eux.',{k:'sc:raisin',v:50,t:'Ramasse 50 raisins.'}],
  ['fuchsia','FUCHSIA','commun',{c:0xe61e78},'Trop voyant ? Juste assez.',{k:'sc:dragon',v:50,t:'Ramasse 50 fruits du dragon.'}],
  ['poupee','ROSE POUPÉE','commun',{c:0xff5fb0},"Rose bonbon, laque parfaite. Tu n'es pas en plastique, tu es en carbone."],
  ['neige','BLANC NEIGE','commun',{c:0xf3f5f7},'Propre comme un compte en Suisse.',{k:'sc:glacier',v:10,t:'Joue 10 niveaux sur le glacier.'}],
  ['nardo','GRIS NARDO','commun',{c:0x74777b},'Le gris des supercars allemandes : presque du béton. Il ne dit rien, il se fait respecter.'],
  ['noir','NOIR MAT','commun',{c:0x202128,g:'s'},'Pas un reflet. Même la police hésite.'],
  ['dragee','ROSE DRAGÉE','commun',{c:0xffb6bd},'Le rose des baptêmes. Tu roules quand même à 300.',{k:'sc:matin',v:10,t:'Joue 10 niveaux le matin.'}],
  ['lilas','LILAS','commun',{c:0xd3c2ff},'Une fleur de printemps qui double par la droite.'],
  ['piscine','BLEU PISCINE','commun',{c:0xa9d6ff},"Le bleu d'une piscine de palace. Plongeoir compris.",{k:'sc:midi',v:10,t:'Joue 10 niveaux en plein jour.'}],
  ['pistache','PISTACHE','commun',{c:0xd6f2a0},'Le vert des glaciers italiens. Les pneus, eux, sont chauds.'],
  /* — RARES : les dégradés. Le feu… — */
  ['lave','LAVE','rare',{grad:[0x1a0500,0xd8340a,0xffb21a]},"Du volcan au toit, la coulée ne refroidit jamais. N'y jette pas d'anneau."],
  ['srBraise','BRAISE FIDÈLE','rare',{grad:[0xb3141c,0xff5a1c,0xffc23a],g:'o'},"Sept jours d'affilée sur l'asphalte : la laque en garde la chaleur.",PEINT_SERIE],
  ['couchant','COUCHER DE SOLEIL','rare',{grad:[0xffc23a,0xff4f8b,0x6b3cff]},'Du miel en bas, du violet en haut : le ciel de 19 h, en laque.'],
  ['envers',"MONDE À L'ENVERS",'rare',{grad:[0x150709,0x6e0f16,0xe0262f]},"Noir en bas, rouge sang en haut : cette caisse vient de l'autre côté.",{k:'sc:envers',v:100,u:'km',t:'Roule 100 km sous la route.'}],
  /* … le froid… */
  ['srLagon','LAGON INTERDIT','rare',{grad:[0x01404f,0x00b3c7,0x9ff7ff],g:'g'},"Une eau que personne n'a le droit de voir. Toi si.",PEINT_SERIE],
  ['eclair','ÉCLAIR','rare',{grad:[0x1a2a8a,0x3a7bff,0xe8f4ff],g:'c'},'Du bleu nuit au blanc électrique : la foudre qui monte.',{k:'kmh',v:1500,u:'kmh',t:'Dépasse 1 500 km/h.'}],
  ['srAurore','AURORE BORÉALE','rare',{grad:[0x3cffc0,0x6fb8ff,0xc77dff],g:'c'},'Le ciel du Grand Nord, pour ceux qui reviennent chaque jour.',PEINT_SERIE],
  ['jadeimperial','JADE IMPÉRIAL','rare',{grad:[0x08382a,0x1a9c6c,0xa6f0cc],g:'n'},'La pierre des empereurs, taillée sur le plus long chemin.',{k:'b',t:'Roule 8 km sur les pics de jade en une partie.'}],
  /* … le néon… */
  ['vaporwave','VAPORWAVE','rare',{grad:[0x2bd9e8,0xff5ec8,0x7a2bff]},'Cyan, rose, violet : un coucher de soleil de 1986 sur une cassette usée.'],
  ['srEtoile','NUIT ÉTOILÉE','rare',{grad:[0x2a1f8f,0x8f5bff,0xff7ad9],g:'c'},'La nuit entière sur ta carrosserie, une semaine de plus.',PEINT_SERIE],
  ['prisme','PRISME','rare',{grad:[0xff4a3a,0xffd23a,0x3a8cff],g:'c'},'La lumière se casse en trois sur ta carrosserie.',{k:'fig',v:6,t:'Enchaîne 6 figures dans un seul saut.'}],
  ['cameleon','CAMÉLÉON','rare',{grad:[0x0e6a48,0x1d5ed0,0x8a2bd0],g:'c'},'Vert, bleu, violet : elle change de peau à chaque monde.',{k:'b',t:'Traverse 4 maps dans la même partie.'}],
  /* … le métal et la nacre… */
  ['chrome','CHROME MIROIR','rare',{grad:[0x4e5866,0xc4ccd8,0x7d8a9c],g:'c'},'Tu te vois dedans. Les autres aussi.',{k:'sc:nuages',v:5,t:'Joue 5 niveaux dans les nuages.'}],
  ['orrose','OR ROSE','rare',{grad:[0xc9786a,0xf0a890,0xffe0d2],g:'o'},"L'or des montres dont personne ne regarde l'heure.",{k:'b',t:'Pose-toi en PARFAIT à plus de 900 km/h.'}],
  ['guerrier','SUPER GUERRIER','rare',{grad:[0xff8a00,0xffd23a,0xfff4a8],g:'o'},'Doré du toit aux pneus. Les cheveux se dressent, le niveau dépasse les 9 000.',{k:'eng',v:24,t:'Atteins le palier 24 du moteur.'}],
  ['cuivre','CUIVRE','rare',{grad:[0x2e1205,0x6a2e10,0xc0682e],g:'k'},'Le métal des vieux tuyaux. Passé au polish.'],
  ['holo','HOLOGRAMME','rare',{grad:[0x9ff2ff,0xf3b4ff,0xfff3ae],g:'c'},'Chrome irisé qui change de couleur à chaque angle. Une carte rare… en voiture.'],
  ['nacre','NACRE','rare',{grad:[0xe6dcef,0xfbf8f2,0xdcefff],g:'n'},"L'intérieur d'un coquillage, poli par cinq vagues parfaites.",{k:'parf',v:5,t:"Fais 5 poses parfaites d'affilée."}],
  ['fantome','FANTÔME','rare',{grad:[0xc9d3e4,0xf2f6fc,0xffffff],g:'n'},"Blanc nacré, presque transparent. Personne ne t'a vu passer.",{k:'b',t:'Roule 2 minutes sans toucher un bord.'}],
  /* … l'ombre… */
  ['gotham','NUIT DE GOTHAM','rare',{grad:[0x05060a,0x161b2b,0x3c4a72],g:'g'},'Noir laqué, la ville qui brille dedans. Les toits sont à toi.',{k:'sc:ville',v:10,t:'Joue 10 niveaux dans Crypto City.'}],
  ['orage',"CIEL D'ORAGE",'rare',{grad:[0x11151e,0x2e3646,0xaab1c4],g:'k'},'Ardoise en bas, éclair en haut. Le ciel quand il se fâche.',{k:'sc:pluie',v:10,t:'Joue 10 niveaux sous la pluie.'}],
  ['lunaire','LUNAIRE','rare',{grad:[0x2a2c34,0x9a9da6,0xf2f2f6],g:'s'},"Poussière de cratère, sans un grain d'atmosphère.",{k:'sc:espace',v:10,t:'Joue 10 niveaux en orbite.'}],
  ['lampadaire','LAMPADAIRE','rare',{grad:[0x101422,0x2a3a6a,0xffc85a],g:'g'},"La nuit en bas, le réverbère sur le toit. La ville t'éclaire.",{k:'b',t:'Fais 25 figures dans Crypto City en une partie.'}],
  /* … la pop */
  ['banana','BANANA','rare',{grad:[0x2a5cb8,0xffd21f,0xffe45c]},'Salopette en bas, jaune en haut. Elle dit « banana » à chaque virage.'],
  ['sorbet','SORBET','rare',{grad:[0xffb38a,0xff8fc0,0xb9a6ff]},"Pêche, framboise, violette : trois boules qui ne fondent pas à 900 à l'heure."],
  ['toxique','TOXIQUE','rare',{grad:[0x0b1405,0x2fbf14,0xeaff3a]},'Du noir au vert fluo. Ne touche pas : ça brille dans le noir.'],
  /* — ÉPIQUES : les motifs. Les livrées « stickers »… — */
  ['stickers','STICKER BOMB','epique',{mot:'stickers'},'Des dizaines d\'autocollants, pas un centimètre de libre. La caisse des vrais collectionneurs.'],
  ['flammes','FLAMMES','epique',{mot:'flammes'},"Des flammes de hot rod au liseré bleu. Elle va vite même à l'arrêt.",{k:'frenT',v:20,u:'s',t:'Tiens la frénésie 20 secondes.'}],
  ['carbone','CARBONE','epique',{mot:'carbone'},'Fibre tressée sous un vernis épais. Plus léger, plus rapide, plus cher.',{k:'aura',v:20000,t:"Atteins 20 000 d'aura en une partie."}],
  ['graffiti','GRAFFITI','epique',{mot:'graffiti'},'Le mur du parking, bombé sur ta carrosserie. Signé, daté, illégal.',{k:'tours',v:5,t:'Frôle 5 tours dans un seul saut.'}],
  ['popart','POP ART','epique',{mot:'popart'},"Trames, bulles et BOOM ! Ta caisse sort tout droit d'une BD."],
  ['vagues','GRANDE VAGUE','epique',{mot:'vagues'},'Les vagues des estampes japonaises, en écailles. Le calme avant ta nitro.',{k:'prof',v:'prof',t:'Descends 400 m dans les pics de Jade.'}], /* (2026-11-21) la mer de Jade est retirée depuis le 12/11 : la phrase dit la descente que mesure l'abysse (M2K.prof) */
  ['cash','PLEIN AUX AS','epique',{mot:'cash'},"Des euros d'or sur fond vert billet. Discret ? Non.",{k:'gagne',v:1000000,t:'Gagne 1 000 000 € au total.'}],
  /* … les pelages et la nature */
  ['tigre','TIGRE','epique',{mot:'tigre'},'Orange brûlé, rayures noires. Le roi de la jungle a troqué ses griffes contre des pneus.'],
  ['leopard','LÉOPARD','epique',{mot:'leopard'},'Des rosettes noires sur fond doré. Tu ne chasses pas : tu doubles.'],
  ['zebre','ZÈBRE','epique',{mot:'zebre'},'Noir sur blanc ou blanc sur noir ? Personne ne sait. Toi, tu fonces.'],
  ['vache','VACHE','epique',{mot:'vache'},'Des taches noires sur fond blanc. Meuh, à 300 à l\'heure.'],
  ['coccinelle','COCCINELLE','epique',{mot:'coccinelle'},'Rouge vif, pois noirs. Porte-bonheur, et en plus elle va vite.'],
  ['fleurs','FLOWER POWER','epique',{mot:'fleurs'},'Des marguerites sur fond rose. Peace, love et nitro.'],
  ['camo','CAMOUFLAGE','epique',{mot:'camo'},'Kaki, brun, vert sapin. Invisible en forêt. À 900 à l\'heure, un peu moins.',{k:'sc:foret',v:10,t:'Joue 10 niveaux dans la forêt.'}],
  ['mousse','MOUSSE','epique',{mot:'mousse'},'Un coussin de vraie mousse sur toute la carrosserie. Douce, vivante, avec ses petits champignons.'],
  /* — LÉGENDAIRES : les animées (MOT_ANIM) — */
  ['galaxie','GALAXIE','legendaire',{mot:'galaxie'},"Ce n'est pas une peinture, c'est une fenêtre : derrière la tôle, une galaxie entière. Tourne autour, elle a de la profondeur.",{k:'jours',v:30,t:'Joue 30 jours différents.'}],
  ['neon','NÉON TOKYO','legendaire',{mot:'neon'},'Des tubes de néon qui courent du capot au becquet. Shibuya, trois heures du matin.'],
  ['sakura','SAKURA.EXE','legendaire',{mot:'sakura'},"Des fleurs de cerisier en pixels tombent sur un écran noir. Parfois l'écran bugue. C'est voulu."],
  ['magma','MAGMA','legendaire',{mot:'magma'},'La roche se fend, la lave coule dans les fissures et respire. Elle ne refroidit jamais.'],
  ['ocean','ABYSSES','legendaire',{mot:'ocean'},"La lumière qui danse au fond d'un lagon, sur toute la carrosserie."],
  ['rgb','RGB','legendaire',{mot:'rgb'},'Toutes les couleurs, en boucle, comme un clavier de gamer. Elle ne choisit pas : elle prend tout.']];
const PALETTE_PACK={id:'palette',produit:'cashcar.palette40',eur:'0,99 €',n:'LA PALETTE',ids:PEINT_CAT.filter(function(e){return e[2]==="commun"||e[2]==="rare";}).map(function(e){return e[0];})}; /* l'ancien pack (plus vendu) : palDonne le rend encore à qui restaure ses achats */
Object.assign(I18N,{"LA PALETTE":"THE PALETTE","COULEUR":"COLOR","PEINTURE":"PAINT","PEINTURE GAGNÉE":"PAINT EARNED","OU GAGNE-LA":"OR EARN IT","DÉFI":"CHALLENGE",
  "UNIES":"SOLID","DÉGRADÉS":"GRADIENTS","MOTIFS":"PATTERNS","ANIMÉES":"ANIMATED","L'achat est indisponible pour le moment.":"Buying is unavailable right now.",
  "ROUGE BOLIDE":"RACING RED","Le rouge des grandes marques. Sans le cheval, avec l'arrogance.":"The red of the big brands. Without the horse, with the arrogance.","Croque 50 cerises.":"Eat 50 cherries.",
  "ORANGE ÉMEUTE":"RIOT ORANGE","Visible depuis l'espace. C'est le but.":"Visible from space. That's the point.","Croque 50 oranges.":"Eat 50 oranges.",
  "JAUNE TAXI":"TAXI YELLOW","Tout le monde te fait signe. Tu ne t'arrêtes pas.":"Everyone waves at you. You don't stop.","Ramasse 50 citrons.":"Pick up 50 lemons.",
  "VERT BILLET":"CASH GREEN","La couleur préférée de ton banquier.":"Your banker's favorite color.","Gagne 100 000 € au total.":"Earn €100,000 in total.",
  "LAGON":"LAGOON","L'eau des îles où tu dépenses tes primes.":"The water of the islands where you spend your bonuses.",
  "AZUR":"AZURE","Le ciel sans un nuage. Le tien.":"A sky without a single cloud. Yours.","Croque 50 myrtilles.":"Eat 50 blueberries.",
  "BLEU MINUIT":"MIDNIGHT BLUE","Le bleu des néons de la ville, à trois heures du matin.":"The blue of city neons at three in the morning.","Joue 10 niveaux de nuit.":"Play 10 levels at night.",
  "VIOLET ROYAL":"ROYAL PURPLE","La couleur des rois. Et de ceux qui roulent comme eux.":"The color of kings. And of those who drive like them.","Ramasse 50 raisins.":"Pick up 50 grapes.",
  "FUCHSIA":"FUCHSIA","Trop voyant ? Juste assez.":"Too loud? Exactly loud enough.","Ramasse 50 fruits du dragon.":"Pick up 50 dragon fruits.",
  "ROSE POUPÉE":"DOLL PINK","Rose bonbon, laque parfaite. Tu n'es pas en plastique, tu es en carbone.":"Candy pink, perfect gloss. You're not plastic, you're carbon.",
  "BLANC NEIGE":"SNOW WHITE","Propre comme un compte en Suisse.":"Clean as a Swiss bank account.","Joue 10 niveaux sur le glacier.":"Play 10 levels on the glacier.",
  "GRIS NARDO":"NARDO GRAY","Le gris des supercars allemandes : presque du béton. Il ne dit rien, il se fait respecter.":"The gray of German supercars: almost concrete. It says nothing and commands respect.",
  "NOIR MAT":"MATTE BLACK","Pas un reflet. Même la police hésite.":"Not a single reflection. Even the police hesitate.",
  "ROSE DRAGÉE":"SUGAR PINK","Le rose des baptêmes. Tu roules quand même à 300.":"Christening pink. You're still doing 300.","Joue 10 niveaux le matin.":"Play 10 levels in the morning.",
  "LILAS":"LILAC","Une fleur de printemps qui double par la droite.":"A spring flower that overtakes on the right.",
  "BLEU PISCINE":"POOL BLUE","Le bleu d'une piscine de palace. Plongeoir compris.":"Five-star hotel pool blue. Diving board included.","Joue 10 niveaux en plein jour.":"Play 10 levels in broad daylight.",
  "PISTACHE":"PISTACHIO","Le vert des glaciers italiens. Les pneus, eux, sont chauds.":"Italian gelato green. The tires, though, are hot.",
  "LAVE":"LAVA","Du volcan au toit, la coulée ne refroidit jamais. N'y jette pas d'anneau.":"From the volcano to the roof, the flow never cools. Don't throw a ring in.",
  "BRAISE FIDÈLE":"LOYAL EMBER","Sept jours d'affilée sur l'asphalte : la laque en garde la chaleur.":"Seven days in a row on the asphalt: the paint keeps the heat.","Au hasard, le 6e jour d'une série de 7 jours.":"Random draw, day 6 of a 7-day streak.",
  "COUCHER DE SOLEIL":"SUNSET","Du miel en bas, du violet en haut : le ciel de 19 h, en laque.":"Honey below, violet above: the 7 pm sky, in gloss.",
  "MONDE À L'ENVERS":"UPSIDE DOWN","Noir en bas, rouge sang en haut : cette caisse vient de l'autre côté.":"Black below, blood red above: this car came from the other side.","Roule 100 km sous la route.":"Drive 100 km on the underside of the road.",
  "LAGON INTERDIT":"FORBIDDEN LAGOON","Une eau que personne n'a le droit de voir. Toi si.":"Water nobody is allowed to see. Except you.",
  "ÉCLAIR":"LIGHTNING","Du bleu nuit au blanc électrique : la foudre qui monte.":"From night blue to electric white: lightning on the rise.","Dépasse 1 500 km/h.":"Go past 1,500 km/h.",
  "AURORE BORÉALE":"NORTHERN LIGHTS","Le ciel du Grand Nord, pour ceux qui reviennent chaque jour.":"The far-north sky, for those who come back every day.",
  "JADE IMPÉRIAL":"IMPERIAL JADE","La pierre des empereurs, taillée sur le plus long chemin.":"The emperors' stone, cut on the longest road.","Roule 8 km sur les pics de jade en une partie.":"Drive 8 km on the jade peaks in one run.",
  "VAPORWAVE":"VAPORWAVE","Cyan, rose, violet : un coucher de soleil de 1986 sur une cassette usée.":"Cyan, pink, violet: a 1986 sunset on a worn-out tape.",
  "NUIT ÉTOILÉE":"STARRY NIGHT","La nuit entière sur ta carrosserie, une semaine de plus.":"The whole night on your bodywork, one more week.",
  "PRISME":"PRISM","La lumière se casse en trois sur ta carrosserie.":"Light splits in three on your bodywork.","Enchaîne 6 figures dans un seul saut.":"Chain 6 tricks in a single jump.",
  "CAMÉLÉON":"CHAMELEON","Vert, bleu, violet : elle change de peau à chaque monde.":"Green, blue, purple: it changes skin in every world.","Traverse 4 maps dans la même partie.":"Cross 4 maps in the same run.",
  "CHROME MIROIR":"MIRROR CHROME","Tu te vois dedans. Les autres aussi.":"You can see yourself in it. So can everyone else.","Joue 5 niveaux dans les nuages.":"Play 5 levels in the clouds.",
  "OR ROSE":"ROSE GOLD","L'or des montres dont personne ne regarde l'heure.":"The gold of watches nobody checks the time on.","Pose-toi en PARFAIT à plus de 900 km/h.":"Land a PERFECT at over 900 km/h.",
  "SUPER GUERRIER":"SUPER WARRIOR","Doré du toit aux pneus. Les cheveux se dressent, le niveau dépasse les 9 000.":"Gold from roof to tires. Hair stands up, the power level is over 9,000.","Atteins le palier 24 du moteur.":"Reach engine tier 24.",
  "CUIVRE":"COPPER","Le métal des vieux tuyaux. Passé au polish.":"Old-pipe metal. Freshly polished.",
  "HOLOGRAMME":"HOLOGRAM","Chrome irisé qui change de couleur à chaque angle. Une carte rare… en voiture.":"Iridescent chrome that changes color at every angle. A rare card… on wheels.",
  "NACRE":"PEARL","L'intérieur d'un coquillage, poli par cinq vagues parfaites.":"The inside of a shell, polished by five perfect waves.","Fais 5 poses parfaites d'affilée.":"Land 5 perfects in a row.",
  "FANTÔME":"GHOST","Blanc nacré, presque transparent. Personne ne t'a vu passer.":"Pearl white, almost see-through. Nobody saw you pass.","Roule 2 minutes sans toucher un bord.":"Drive 2 minutes without touching an edge.",
  "NUIT DE GOTHAM":"GOTHAM NIGHT","Noir laqué, la ville qui brille dedans. Les toits sont à toi.":"Gloss black, the city shining in it. The rooftops are yours.","Joue 10 niveaux dans Crypto City.":"Play 10 levels in Crypto City.",
  "CIEL D'ORAGE":"STORM SKY","Ardoise en bas, éclair en haut. Le ciel quand il se fâche.":"Slate below, lightning above. The sky when it's angry.","Joue 10 niveaux sous la pluie.":"Play 10 levels in the rain.",
  "LUNAIRE":"LUNAR","Poussière de cratère, sans un grain d'atmosphère.":"Crater dust, without a grain of atmosphere.","Joue 10 niveaux en orbite.":"Play 10 levels in orbit.",
  "LAMPADAIRE":"STREETLIGHT","La nuit en bas, le réverbère sur le toit. La ville t'éclaire.":"Night below, the lamp on the roof. The city lights you up.","Fais 25 figures dans Crypto City en une partie.":"Land 25 tricks in Crypto City in one run.",
  "BANANA":"BANANA","Salopette en bas, jaune en haut. Elle dit « banana » à chaque virage.":"Overalls below, yellow above. It says \"banana\" at every turn.",
  "SORBET":"SORBET","Pêche, framboise, violette : trois boules qui ne fondent pas à 900 à l'heure.":"Peach, raspberry, violet: three scoops that won't melt at 900 km/h.",
  "TOXIQUE":"TOXIC","Du noir au vert fluo. Ne touche pas : ça brille dans le noir.":"Black to neon green. Don't touch: it glows in the dark.",
  "STICKER BOMB":"STICKER BOMB","Des dizaines d'autocollants, pas un centimètre de libre. La caisse des vrais collectionneurs.":"Dozens of stickers, not an inch to spare. The collector's car.",
  "FLAMMES":"FLAMES","Des flammes de hot rod au liseré bleu. Elle va vite même à l'arrêt.":"Hot-rod flames with a blue pinstripe. It looks fast even standing still.","Tiens la frénésie 20 secondes.":"Hold frenzy for 20 seconds.",
  "CARBONE":"CARBON","Fibre tressée sous un vernis épais. Plus léger, plus rapide, plus cher.":"Woven fibre under thick clear coat. Lighter, faster, pricier.","Atteins 20 000 d'aura en une partie.":"Reach 20,000 aura in one run.",
  "GRAFFITI":"GRAFFITI","Le mur du parking, bombé sur ta carrosserie. Signé, daté, illégal.":"The car-park wall, sprayed on your bodywork. Signed, dated, illegal.","Frôle 5 tours dans un seul saut.":"Skim 5 towers in a single jump.",
  "POP ART":"POP ART","Trames, bulles et BOOM ! Ta caisse sort tout droit d'une BD.":"Halftones, bubbles and BOOM! Your car jumped straight out of a comic.",
  "GRANDE VAGUE":"GREAT WAVE","Les vagues des estampes japonaises, en écailles. Le calme avant ta nitro.":"The waves of Japanese prints, in scales. The calm before your nitro.","Descends 400 m dans les pics de Jade.":"Drop 400 m in the Jade Peaks.",
  "PLEIN AUX AS":"LOADED","Des euros d'or sur fond vert billet. Discret ? Non.":"Gold euros on cash green. Subtle? No.","Gagne 1 000 000 € au total.":"Earn €1,000,000 in total.",
  "TIGRE":"TIGER","Orange brûlé, rayures noires. Le roi de la jungle a troqué ses griffes contre des pneus.":"Burnt orange, black stripes. The king of the jungle traded his claws for tires.",
  "LÉOPARD":"LEOPARD","Des rosettes noires sur fond doré. Tu ne chasses pas : tu doubles.":"Black rosettes on gold. You don't hunt: you overtake.",
  "ZÈBRE":"ZEBRA","Noir sur blanc ou blanc sur noir ? Personne ne sait. Toi, tu fonces.":"Black on white or white on black? Nobody knows. You just floor it.",
  "VACHE":"COW","Des taches noires sur fond blanc. Meuh, à 300 à l'heure.":"Black patches on white. Moo, at 300 km/h.",
  "COCCINELLE":"LADYBUG","Rouge vif, pois noirs. Porte-bonheur, et en plus elle va vite.":"Bright red, black dots. A lucky charm, and fast too.",
  "FLOWER POWER":"FLOWER POWER","Des marguerites sur fond rose. Peace, love et nitro.":"Daisies on pink. Peace, love and nitro.",
  "CAMOUFLAGE":"CAMO","Kaki, brun, vert sapin. Invisible en forêt. À 900 à l'heure, un peu moins.":"Khaki, brown, pine green. Invisible in the woods. At 900 km/h, a bit less.","Joue 10 niveaux dans la forêt.":"Play 10 levels in the forest.",
  "MOUSSE":"MOSS","Un coussin de vraie mousse sur toute la carrosserie. Douce, vivante, avec ses petits champignons.":"A cushion of real moss all over the body. Soft, alive, with its tiny mushrooms.",
  "GALAXIE":"GALAXY","Ce n'est pas une peinture, c'est une fenêtre : derrière la tôle, une galaxie entière. Tourne autour, elle a de la profondeur.":"It's not paint, it's a window: behind the panels, an entire galaxy. Walk around it, it has depth.","Joue 30 jours différents.":"Play on 30 different days.",
  "NÉON TOKYO":"NEON TOKYO","Des tubes de néon qui courent du capot au becquet. Shibuya, trois heures du matin.":"Neon tubes racing from bonnet to spoiler. Shibuya, three in the morning.",
  "SAKURA.EXE":"SAKURA.EXE","Des fleurs de cerisier en pixels tombent sur un écran noir. Parfois l'écran bugue. C'est voulu.":"Pixel cherry blossoms fall across a black screen. Sometimes the screen glitches. On purpose.",
  "MAGMA":"MAGMA","La roche se fend, la lave coule dans les fissures et respire. Elle ne refroidit jamais.":"The rock cracks, lava flows through the fissures and breathes. It never cools.",
  "ABYSSES":"ABYSS","La lumière qui danse au fond d'un lagon, sur toute la carrosserie.":"The light dancing at the bottom of a lagoon, all over your bodywork.",
  "RGB":"RGB","Toutes les couleurs, en boucle, comme un clavier de gamer. Elle ne choisit pas : elle prend tout.":"Every color, on loop, like a gaming keyboard. It doesn't choose: it takes them all."});
/* LES PRIX EN EUROS ET LES MOTIFS (2026-11-05, le nuancier v3 — voir PEINT_CAT) : le prix suit la RARETÉ, une seule grille (`PEINT_EUR`), par la même
   porte que les caisses en € : `shopPaye('peinture:'+id)` (produit App Store : `cashcar.peinture.<id>`), puis `habDonne`. Tant que StoreKit n'est pas
   branché, ACHETER le DIT (« L'achat est indisponible pour le moment. ») et ne donne rien (`habPaye`). Les peintures déjà à toi le restent.
   LES MOTIFS (`MOTIFS`) : chaque épique est une toile de 512 px qui se raccorde sur ses quatre bords (`motTore`), dessinée une fois (`motTex`),
   posée sur la tôle en PROJECTION TRIPLANAIRE dans le repère de la caisse (`motGreffe`/`MOT_GLSL` : côtés, toit, nez, poupe, chacun à l'endroit).
   Le kit coule la tôle peinte dans son propre tampon (`pm:<id>`, voir peintPal) : les accents gardent leur couleur ; un gabarit hors kit greffe sa
   matière de carrosserie (bodyM). `s` = répétitions par mètre ; `c` = la teinte de fond (les outils de l'atelier, les replis). Une légendaire (`anim`)
   n'a pas de toile sur la tôle : son programme (MOT_ANIM) la calcule à chaque image ; sa toile ne sert qu'aux pastilles des listes (`motFond`),
   qu'une animation CSS fait vivre (`.pL`, voir css/peintures.css). Essayer : `dbgHab('peinture','galaxie')`. */
const PEINT_V2=true;
const PEINT_EUR={commun:'0,99 €',rare:'0,99 €',epique:'1,99 €',legendaire:'2,99 €'}; /* (2026-11-24, Sacha via Projets) les paliers d'Apple (avant : 1 / 1 / 2 / 3 €) ; prix de secours, Apple affiche le sien dès qu'il répond */
const MOT_W=512;
function motAlea(s){return function(){s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function motTore(x,f){for(const ox of [-MOT_W,0,MOT_W])for(const oy of [-MOT_W,0,MOT_W]){x.save();x.translate(ox,oy);f();x.restore();}} // chaque forme est posée avec ses huit voisines : la toile se raccorde sur ses quatre bords
function motForme(R,k){const h=[];for(let i=0;i<3;i++)h.push([2+i+((R()*2)|0),R()*6.283,(k==null?.22:k)*(.4+.6*R())/(1+i*.5)]);return h;} // une tache : trois harmoniques sur le rayon
function motTache(x,cx,cy,r,h,sy){x.beginPath();for(let i=0;i<=40;i++){const t=i/40*6.2832;let q=1;for(const e of h)q+=e[2]*Math.sin(e[0]*t+e[1]);
  const X=cx+Math.cos(t)*r*q,Y=cy+Math.sin(t)*r*q*(sy||1);if(i)x.lineTo(X,Y);else x.moveTo(X,Y);}x.closePath();}
function motPose(x,cx,cy,r,h,col,sy){motTore(x,function(){motTache(x,cx,cy,r,h,sy);x.fillStyle=col;x.fill();});}
function motGrille(n,R,j){const L=[],c=MOT_W/n;for(let a=0;a<n;a++)for(let b=0;b<n;b++)L.push([(a+.5)*c+(R()-.5)*c*j,(b+.5)*c+(R()-.5)*c*j]);return L;} // des points sans paquets : une grille secouée
function motLueur(x,cx,cy,r,c0,c1){motTore(x,function(){const g=x.createRadialGradient(cx,cy,0,cx,cy,r);g.addColorStop(0,c0);g.addColorStop(1,c1);x.fillStyle=g;x.fillRect(cx-r,cy-r,2*r,2*r);});}
function motBande(x,P,col){motTore(x,function(){x.beginPath();x.moveTo(P[0][0]-P[0][2],P[0][1]);for(const q of P)x.lineTo(q[0]-q[2],q[1]);for(let k=P.length-1;k>=0;k--)x.lineTo(P[k][0]+P[k][2],P[k][1]);x.closePath();x.fillStyle=col;x.fill();});} // une rayure : [x du milieu, y, demi-largeur]
const MOTIFS={
  leopard:{s:.42,c:0xd29a45,f:function(x,R){x.fillStyle='#d29a45';x.fillRect(0,0,MOT_W,MOT_W);
    for(let i=0;i<9;i++)motLueur(x,R()*MOT_W,R()*MOT_W,60+R()*90,R()<.5?'rgba(238,192,112,.4)':'rgba(170,110,40,.32)','rgba(200,150,70,0)'); // le pelage ondule
    for(const p of motGrille(6,R,.6)){const r=19+R()*12;motPose(x,p[0],p[1],r*.62,motForme(R,.25),'#a65d1b');      // la rosette : un cœur fauve…
      const n=3+((R()*3)|0),a0=R()*6.28;for(let k=0;k<n;k++){const a=a0+k/n*6.2832+(R()-.5)*.5,d=r*(.85+R()*.15);
        motPose(x,p[0]+Math.cos(a)*d,p[1]+Math.sin(a)*d,r*(.3+R()*.14),motForme(R,.35),'#1a110a');}}            // …dans un anneau noir en morceaux
    for(let i=0;i<30;i++)motPose(x,R()*MOT_W,R()*MOT_W,4+R()*6,motForme(R,.3),'#1a110a');}},
  tigre:{s:.45,c:0xee8320,f:function(x,R){x.fillStyle='#ee8320';x.fillRect(0,0,MOT_W,MOT_W);
    for(let i=0;i<8;i++)motLueur(x,R()*MOT_W,R()*MOT_W,70+R()*100,'rgba(255,186,90,.5)','rgba(255,186,90,0)');
    const n=9;for(let i=0;i<n;i++){const x0=(i+.2+R()*.6)*MOT_W/n,y0=R()*MOT_W,L=MOT_W*(.45+R()*.5),w=9+R()*9,A=6+R()*12,fr=.6+R()*1.2,ph=R()*6.28,pen=(R()-.5)*.35,P=[];
      for(let k=0;k<=24;k++){const t=k/24,y=y0+t*L;P.push([x0+A*Math.sin(t*6.283*fr+ph)+pen*(y-y0),y,w*Math.pow(Math.sin(Math.PI*t),.6)+.5]);}motBande(x,P,'#140c06'); // la rayure s'effile aux deux bouts
      if(R()<.6){const t0=.2+R()*.5,yb=y0+t0*L,xb=x0+A*Math.sin(t0*6.283*fr+ph)+pen*(yb-y0),sg=R()<.5?-1:1,Lb=40+R()*50,wb=w*.55; // une fourche
        motTore(x,function(){x.beginPath();x.moveTo(xb,yb-wb);x.quadraticCurveTo(xb+sg*Lb*.6,yb-wb*.2,xb+sg*Lb,yb+Lb*.35);x.quadraticCurveTo(xb+sg*Lb*.5,yb+wb*.9,xb,yb+wb);x.closePath();x.fillStyle='#140c06';x.fill();});}}}},
  zebre:{s:.45,c:0xf1ede4,f:function(x,R){x.fillStyle='#f1ede4';x.fillRect(0,0,MOT_W,MOT_W);
    const n=11;for(let i=0;i<n;i++){const x0=(i+R()*.3)*MOT_W/n,w=8+R()*8,a1=10+R()*14,a2=4+R()*8,p1=R()*6.28,p2=R()*6.28,p3=R()*6.28,k1=1+((R()*2)|0),P=[];
      for(let k=0;k<=48;k++){const t=k/48;P.push([x0+a1*Math.sin(t*6.2832*k1+p1)+a2*Math.sin(t*6.2832*3+p2),t*MOT_W,w*(1+.45*Math.sin(t*6.2832*2+p3))]);}motBande(x,P,'#121212');}}}, // des fréquences entières : la rayure se raccorde en haut et en bas
  vache:{s:.38,c:0xf4f2ec,f:function(x,R){x.fillStyle='#f4f2ec';x.fillRect(0,0,MOT_W,MOT_W);
    for(const p of motGrille(3,R,.7))motPose(x,p[0],p[1],38+R()*32,motForme(R,.3),'#151515');
    for(let i=0;i<4;i++)motPose(x,R()*MOT_W,R()*MOT_W,10+R()*14,motForme(R,.3),'#151515');}},
  fleurs:{s:.45,c:0xff5aa5,f:function(x,R){x.fillStyle='#ff5aa5';x.fillRect(0,0,MOT_W,MOT_W);
    const T=[['#fffaf2','#ffc928',8],['#ff9b21','#fff4d6',6],['#c8f04a','#ff8a1f',5],['#7fe3ff','#fffaf2',6]]; // [pétales, cœur, nombre de pétales]
    const fl=function(cx,cy,r,ty,a0){const q=T[ty];motTore(x,function(){x.save();x.translate(cx,cy);x.rotate(a0);
      for(let k=0;k<q[2];k++){x.save();x.rotate(k/q[2]*6.2832);x.beginPath();x.ellipse(r*.55,0,r*.5,r*.24,0,0,6.2832);x.fillStyle=q[0];x.fill();x.lineWidth=2;x.strokeStyle='rgba(120,20,60,.25)';x.stroke();x.restore();}
      x.beginPath();x.arc(0,0,r*.3,0,6.2832);x.fillStyle=q[1];x.fill();x.restore();});};
    for(const p of motGrille(4,R,.55))fl(p[0],p[1],34+R()*20,R()<.5?0:1+((R()*3)|0),R()*6.28);
    for(const p of motGrille(4,R,.9))if(R()<.6)fl(p[0]+64,p[1]+64,14+R()*8,(R()*4)|0,R()*6.28);}},
  camo:{s:.4,c:0x6f7b44,f:function(x,R){x.fillStyle='#6f7b44';x.fillRect(0,0,MOT_W,MOT_W);
    for(const L of [['#45522a',5,46,40],['#86683f',4,38,34],['#24241a',5,22,22]])for(const p of motGrille(L[1],R,1))motPose(x,p[0],p[1],L[2]+R()*L[3],motForme(R,.4),L[0],.75+R()*.5);}},
  mousse:{s:.4,c:0x3f6a28,mel:1,touffes:1,f:function(x,R){x.fillStyle='#ffffff';x.fillRect(0,0,MOT_W,MOT_W); /* (2026-11-01, Léo : « de la vraie mousse, plus 3D, un truc qui s'ajoute sur la voiture, qui se mélange avec une couleur ») des PLAQUES de mousse sur fond BLANC pur : le blanc laisse voir la couleur de la caisse (`mel`, voir motGreffe) ; les touffes en relief se posent sur les mêmes plaques (`touffes`, voir motTouffes) */
    const C=[['hsl(104,38%,17%)',1],['hsl(100,40%,26%)',.8],['hsl(94,43%,36%)',.55],['hsl(86,48%,47%)',.3]]; /* du creux sombre à la pointe claire */
    const plaque=function(cx,cy,r){for(let k=0;k<C.length;k++){const q=C[k],rr=r*q[1],dx=-k*r*.07,dy=-k*r*.09;motPose(x,cx+dx,cy+dy,rr,motForme(R,.3),q[0],.8+R()*.4);}};
    const G=motGrille(4,R,.9),pl=[];for(const p of G)if(R()<.72){const r=34+R()*34;plaque(p[0],p[1],r);pl.push([p[0],p[1],r]);}
    for(const q of pl)for(let i=0;i<3;i++){const a=R()*6.28,d=q[2]*(.55+R()*.5);plaque(q[0]+Math.cos(a)*d,q[1]+Math.sin(a)*d,10+R()*13);} /* des rejets autour des plaques */
    for(const q of pl)for(let i=0;i<90;i++){const a=R()*6.28,d=q[2]*Math.sqrt(R())*.85,cx=q[0]+Math.cos(a)*d,cy=q[1]+Math.sin(a)*d,r=.8+R()*1.2;motTore(x,function(){x.beginPath();x.arc(cx,cy,r,0,6.2832);x.fillStyle='hsla('+(78+((R()*26)|0))+',46%,'+(40+((R()*22)|0))+'%,'+(.35+R()*.4).toFixed(2)+')';x.fill();});} /* le velours */
    for(const q of pl){if(R()<.5)continue;const a=R()*6.28,cx=q[0]+Math.cos(a)*q[2]*.7,cy=q[1]+Math.sin(a)*q[2]*.7,r=5+R()*3;motTore(x,function(){x.beginPath();x.arc(cx,cy+1.5,r,0,6.2832);x.fillStyle='rgba(10,30,10,.4)';x.fill();x.beginPath();x.arc(cx,cy,r,Math.PI,0);x.closePath();x.fillStyle='#d8322b';x.fill();x.fillStyle='#f6ecd8';x.fillRect(cx-r*.28,cy,r*.56,r*.7);for(const w of [[-.5,-.4],[.1,-.65],[.5,-.25]]){x.beginPath();x.arc(cx+w[0]*r,cy+w[1]*r,r*.16,0,6.2832);x.fillStyle='#fffcf4';x.fill();}});} /* un champignon sur une plaque sur deux */
    for(const q of pl)for(let i=0;i<4;i++){const a=R()*6.28,d=q[2]*Math.sqrt(R())*.7,cx=q[0]+Math.cos(a)*d,cy=q[1]+Math.sin(a)*d,r=1.4+R()*1.2;motTore(x,function(){x.beginPath();x.arc(cx,cy,r,0,6.2832);x.fillStyle='rgba(225,245,255,.9)';x.fill();});}}}, /* la rosée */
  damier:{s:.42,c:0xf2f2f2,f:function(x){const n=8,c=MOT_W/n;for(let a=0;a<n;a++)for(let b=0;b<n;b++){x.fillStyle=(a+b)&1?'#141414':'#f2f2f2';x.fillRect(a*c,b*c,c,c);}}},
  ecailles:{s:.5,c:0x1a8a55,f:function(x,R){x.fillStyle='#0b3524';x.fillRect(0,0,MOT_W,MOT_W);
    const nc=8,nr=10,cw=MOT_W/nc,rh=MOT_W/nr,r=cw*.62,V=[];for(let j=0;j<nr;j++){V.push([]);for(let i=0;i<nc;i++)V[j].push(R());}
    for(let j=-2;j<=nr+2;j++){const jj=((j%nr)+nr)%nr,y=MOT_W-j*rh,ox=(jj&1)*cw/2; // du bas vers le haut : chaque rangée recouvre le haut de celle du dessous — on voit le bord ARRONDI des écailles, tourné vers le sol
      for(let i=-1;i<=nc;i++){const v=V[jj][((i%nc)+nc)%nc],cx=i*cw+ox,cy=y-r*.35,g=x.createRadialGradient(cx,cy-r*.2,r*.1,cx,cy+r*.15,r*1.05);
        g.addColorStop(0,'hsl('+(140+v*22).toFixed(0)+',70%,'+(46+v*10).toFixed(0)+'%)');g.addColorStop(.7,'hsl('+(150+v*15).toFixed(0)+',75%,24%)');g.addColorStop(1,'#06261a');
        x.beginPath();x.arc(cx,cy,r,0,6.2832);x.fillStyle=g;x.fill();x.beginPath();x.arc(cx,cy,r-2,.12*Math.PI,.88*Math.PI);x.lineWidth=4;x.strokeStyle='#e6bf57';x.stroke();}}}},
  coccinelle:{s:.5,c:0xd8141c,f:function(x,R){x.fillStyle='#d8141c';x.fillRect(0,0,MOT_W,MOT_W);
    for(let i=0;i<6;i++)motLueur(x,R()*MOT_W,R()*MOT_W,80+R()*80,'rgba(255,90,80,.35)','rgba(255,90,80,0)');
    for(const p of motGrille(4,R,.5))motPose(x,p[0],p[1],22+R()*12,motForme(R,.06),'#120808');
    for(const p of motGrille(4,R,.4))if(R()<.45)motPose(x,p[0]+64,p[1]+64,9+R()*6,motForme(R,.05),'#120808');}},
  galaxie:{s:.32,c:0x2a1a6a,f:function(x,R){x.fillStyle='#0a0720';x.fillRect(0,0,MOT_W,MOT_W);
    const N=['255,70,200','70,150,255','150,80,255','60,230,220'];
    for(let i=0;i<12;i++){const c=N[(R()*4)|0],a=.18+R()*.25;motLueur(x,R()*MOT_W,R()*MOT_W,70+R()*130,'rgba('+c+','+a.toFixed(2)+')','rgba('+c+',0)');} // les nébuleuses
    for(let i=0;i<260;i++){const cx=R()*MOT_W,cy=R()*MOT_W,r=.7+R()*R()*2.2,a=.45+R()*.55;motTore(x,function(){x.beginPath();x.arc(cx,cy,r,0,6.2832);x.fillStyle='rgba(255,255,255,'+a.toFixed(2)+')';x.fill();});}
    for(let i=0;i<9;i++){const cx=R()*MOT_W,cy=R()*MOT_W,r=10+R()*10;motLueur(x,cx,cy,r,'rgba(255,255,255,1)','rgba(160,190,255,0)'); // les étoiles qui brillent, en croix
      motTore(x,function(){x.fillStyle='rgba(255,255,255,.85)';x.fillRect(cx-r*1.4,cy-.8,r*2.8,1.6);x.fillRect(cx-.8,cy-r*1.4,1.6,r*2.8);});}}},
  cash:{s:.45,c:0x1d7f45,f:function(x,R){x.fillStyle='#1d7f45';x.fillRect(0,0,MOT_W,MOT_W);
    x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=10;for(let k=-5;k<5;k++){x.beginPath();x.moveTo(k*128,0);x.lineTo(k*128+MOT_W,MOT_W);x.stroke();} // le guillochage du billet
    x.font='900 92px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
    for(let b=0;b<4;b++)for(let a=0;a<4;a++){const cx=(a+.5+(b&1)*.5)*128,cy=(b+.5)*128,ro=(R()-.5)*.5;
      motTore(x,function(){x.save();x.translate(cx,cy);x.rotate(ro);x.lineWidth=10;x.strokeStyle='#0c4425';x.strokeText('€',0,4);x.fillStyle='#ffd23a';x.fillText('€',0,4);x.restore();});}}}};
/* ===== LES LIVRÉES « STICKERS » ET LES LÉGENDAIRES (2026-11-05, le nuancier v3) =====
   Six toiles épiques de plus (mêmes règles que les pelages : 512 px raccordées, un tirage fixe par id) et les six légendaires. Une légendaire a
   `anim` (la clé de son programme dans MOT_ANIM, posé par motGreffe) ; sa toile `f` ne sert qu'à la pastille des listes. */
function motRond(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath();}
function motEtoile(x,n,R1,R2,a0){x.beginPath();for(let k=0;k<2*n;k++){const a=(a0||0)-Math.PI/2+k*Math.PI/n,r=k&1?R2:R1;if(k)x.lineTo(Math.cos(a)*r,Math.sin(a)*r);else x.moveTo(Math.cos(a)*r,Math.sin(a)*r);}x.closePath();}
Object.assign(MOTIFS,{
  /* STICKER BOMB : une quarantaine d'autocollants qui se chevauchent — étiquettes, étoiles, éclairs, pastilles 1.61, cœurs, damiers, sourires —
     chacun détouré de blanc et posé de travers, avec son ombre. Aucune vraie marque. */
  stickers:{s:.48,c:0x2a2d36,f:function(x,R){x.fillStyle='#262931';x.fillRect(0,0,MOT_W,MOT_W);
    const C=['#ff3b5c','#ffd23a','#2bd9ff','#7a5cff','#3ddc78','#ff8a1a','#ff5fd2','#14161c'],CL=['#ffd23a','#2bd9ff','#3ddc78','#ff8a1a'],T=['NITRO','1.61','CASH','TURBO','VROOM','GG','MAX','BOOST','WOW','€€€'];
    const pick=function(L){return L[(R()*L.length)|0];};
    const fond=function(path,c){x.save();x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=7;x.shadowOffsetY=4;path();x.lineJoin='round';x.lineWidth=12;x.strokeStyle='#fbfbf7';x.stroke();x.restore();path();x.fillStyle=c;x.fill();};
    const S=[
      function(){const t=pick(T),c=pick(C);x.font='900 30px "Arial Black",Arial,sans-serif';const w=x.measureText(t).width+28;fond(function(){motRond(x,-w/2,-22,w,44,12);},c);
        x.textAlign='center';x.textBaseline='middle';x.fillStyle=CL.indexOf(c)>=0?'#14161c':'#fff';x.fillText(t,0,2);},
      function(){fond(function(){motEtoile(x,5,40,17);},pick(CL));x.fillStyle='rgba(255,255,255,.35)';motEtoile(x,5,18,8);x.fill();},
      function(){fond(function(){x.beginPath();x.moveTo(8,-44);x.lineTo(-22,6);x.lineTo(-2,6);x.lineTo(-12,44);x.lineTo(24,-10);x.lineTo(3,-10);x.lineTo(14,-44);x.closePath();},'#ffd23a');},
      function(){const c=pick(C);fond(function(){x.beginPath();x.arc(0,0,38,0,6.2832);},c);x.beginPath();x.arc(0,0,27,0,6.2832);x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.8)';x.stroke();
        x.font='900 22px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText('1.61',0,1);},
      function(){fond(function(){x.beginPath();x.moveTo(0,30);x.bezierCurveTo(-46,0,-30,-38,0,-16);x.bezierCurveTo(30,-38,46,0,0,30);x.closePath();},'#ff3b5c');},
      function(){fond(function(){motRond(x,-40,-26,80,52,6);},'#fbfbf7');for(let a=0;a<6;a++)for(let b=0;b<4;b++)if((a+b)&1){x.fillStyle='#14161c';x.fillRect(-36+a*12,-22+b*11,12,11);}},
      function(){fond(function(){x.beginPath();x.arc(0,0,34,0,6.2832);},'#ffd23a');x.fillStyle='#14161c';x.beginPath();x.ellipse(-11,-8,4,7,0,0,6.2832);x.ellipse(11,-8,4,7,0,0,6.2832);x.fill();
        x.beginPath();x.arc(0,2,20,.25*Math.PI,.75*Math.PI);x.lineWidth=5;x.lineCap='round';x.strokeStyle='#14161c';x.stroke();},
      function(){const c=pick(C);fond(function(){motRond(x,-46,-16,92,32,16);},c);x.font='900 18px "Arial Black",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle=CL.indexOf(c)>=0?'#14161c':'#fff';x.fillText('NO LIMIT',0,1);}];
    for(const p of motGrille(6,R,.9)){const k=(R()*S.length)|0,ro=(R()-.5)*1.1,sc=.75+R()*.55;motTore(x,function(){x.save();x.translate(p[0],p[1]);x.rotate(ro);x.scale(sc,sc);S[k]();x.restore();});}
    for(const p of motGrille(4,R,1)){const k=(R()*S.length)|0,ro=(R()-.5)*1.1,sc=.6+R()*.4;motTore(x,function(){x.save();x.translate(p[0]+40,p[1]+40);x.rotate(ro);x.scale(sc,sc);S[k]();x.restore();});}}},
  /* FLAMMES : les flammes de hot rod — langues jaune → orange → rouge, liseré bleu ciel — sur un noir pailleté ; elles lèchent vers l'arrière */
  flammes:{s:.4,c:0x121216,f:function(x,R){x.fillStyle='#0f0f13';x.fillRect(0,0,MOT_W,MOT_W);
    for(let i=0;i<500;i++){x.fillStyle='rgba(255,255,255,'+(.03+R()*.05).toFixed(3)+')';x.fillRect(R()*MOT_W,R()*MOT_W,1.5,1.5);}
    const langue=function(x0,y,L,w,cu){motTore(x,function(){x.beginPath();x.moveTo(x0,y-w/2);x.bezierCurveTo(x0+L*.35,y-w*.75+cu*14,x0+L*.62,y-w*.05+cu*26,x0+L,y+cu*24);
      x.bezierCurveTo(x0+L*.55,y+w*.3+cu*8,x0+L*.28,y+w*.7,x0,y+w/2);x.closePath();
      const g=x.createLinearGradient(x0,0,x0+L,0);g.addColorStop(0,'#fff7b0');g.addColorStop(.3,'#ffc81e');g.addColorStop(.68,'#ff5a14');g.addColorStop(1,'#c40f22');
      x.lineJoin='round';x.lineWidth=6;x.strokeStyle='#36c8ff';x.stroke();x.fillStyle=g;x.fill();});};
    for(const y0 of [128,384])for(let i=0;i<3;i++){const x0=i*171+(y0>200?85:0)+(R()-.5)*20,y=y0+(R()-.5)*30;
      for(let k=0;k<3;k++)langue(x0,y+(k-1)*16,130+R()*70-Math.abs(k-1)*35,30-Math.abs(k-1)*8,(R()-.5)*1.6);}}},
  /* CARBONE : le sergé 2/2 de la fibre de carbone, chaque brin éclairé en long, sous un vernis épais */
  carbone:{s:1.6,c:0x1b1d22,f:function(x){x.fillStyle='#0b0c0f';x.fillRect(0,0,MOT_W,MOT_W);const n=16,c=MOT_W/n;
    for(let a=0;a<n;a++)for(let b=0;b<n;b++){const h=((a+b)&3)<2;x.save();x.translate(a*c,b*c);
      const g=h?x.createLinearGradient(0,0,0,c):x.createLinearGradient(0,0,c,0);g.addColorStop(0,'#121317');g.addColorStop(.42,'#3b3f48');g.addColorStop(.58,'#2a2d34');g.addColorStop(1,'#0e0f12');
      x.fillStyle=g;x.fillRect(1,1,c-2,c-2);x.strokeStyle='rgba(255,255,255,.06)';x.lineWidth=1;for(let k=1;k<4;k++){x.beginPath();if(h){x.moveTo(2,k*c/4);x.lineTo(c-2,k*c/4);}else{x.moveTo(k*c/4,2);x.lineTo(k*c/4,c-2);}x.stroke();}x.restore();}}},
  /* GRAFFITI : un mur de béton clair, des nuages de bombe, des coulures, des tags en lettres grasses penchées, des éclaboussures */
  graffiti:{s:.4,c:0xd9d4cb,f:function(x,R){x.fillStyle='#dcd7ce';x.fillRect(0,0,MOT_W,MOT_W);
    for(let i=0;i<900;i++){x.fillStyle='rgba(60,50,40,'+(.04+R()*.08).toFixed(3)+')';x.fillRect(R()*MOT_W,R()*MOT_W,1+R()*2,1+R()*2);}
    const C=['255,59,92','255,200,40','43,200,255','122,92,255','40,200,110','255,128,26','255,80,200'],pk=function(){return C[(R()*C.length)|0];};
    for(let i=0;i<10;i++){const c=pk();motLueur(x,R()*MOT_W,R()*MOT_W,60+R()*90,'rgba('+c+',.9)','rgba('+c+',0)');}
    for(let i=0;i<16;i++){const cx=R()*MOT_W,cy=R()*MOT_W,L=30+R()*90,w=3+R()*4,c=pk();motTore(x,function(){x.fillStyle='rgba('+c+',.9)';x.fillRect(cx-w/2,cy,w,L);x.beginPath();x.arc(cx,cy+L,w*.85,0,6.2832);x.fill();});}
    const W=['CASH','1.61','NITRO','ZOOM','WOW','FAST'];
    for(let i=0;i<6;i++){const cx=((i&1)+.5)*256+(R()-.5)*60,cy=((i>>1)+.5)*170+(R()-.5)*30,ro=(R()-.5)*.45,t=W[i],c=pk(),c2=pk();
      motTore(x,function(){x.save();x.translate(cx,cy);x.rotate(ro);x.transform(1,0,-.28,1,0,0);x.font='900 70px Impact,"Arial Black",sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';
        x.lineWidth=20;x.strokeStyle='#121212';x.strokeText(t,0,0);x.lineWidth=8;x.strokeStyle='#fff';x.strokeText(t,0,0);
        const g=x.createLinearGradient(0,-30,0,30);g.addColorStop(0,'rgb('+c+')');g.addColorStop(1,'rgb('+c2+')');x.fillStyle=g;x.fillText(t,0,0);x.restore();});}
    for(let i=0;i<160;i++){const cx=R()*MOT_W,cy=R()*MOT_W,r=.8+R()*R()*5,c=pk();motTore(x,function(){x.beginPath();x.arc(cx,cy,r,0,6.2832);x.fillStyle='rgba('+c+',.85)';x.fill();});}}},
  /* POP ART : la trame d'imprimerie (des points qui grossissent et maigrissent) sur fond jaune, et des bulles BOOM ! POW ! ZAP ! WOW ! */
  popart:{s:.42,c:0xffd23a,f:function(x,R){x.fillStyle='#ffd23a';x.fillRect(0,0,MOT_W,MOT_W);const n=32,c=MOT_W/n;x.fillStyle='#ff3d7f';
    for(let a=0;a<n;a++)for(let b=0;b<n;b++){const u=a/n,v=b/n,f=.55+.28*Math.sin(u*6.2832*2)+.22*Math.cos((v+u)*6.2832);x.beginPath();x.arc((a+.5)*c,(b+.5)*c,c*.48*Math.max(.12,Math.min(1,f)),0,6.2832);x.fill();}
    const M=[['BOOM!','#ff2b2b'],['POW!','#2b7bff'],['ZAP!','#14161c'],['WOW!','#ff2b2b']];
    M.forEach(function(m,i){const cx=((i&1)+.5)*256+(R()-.5)*40,cy=((i>>1)+.5)*256+(R()-.5)*40,ro=(R()-.5)*.5;
      motTore(x,function(){x.save();x.translate(cx,cy);x.rotate(ro);motEtoile(x,13,92,62,R());x.fillStyle='#fff';x.fill();x.lineWidth=7;x.lineJoin='round';x.strokeStyle='#14161c';x.stroke();
        x.font='900 46px "Arial Black",Impact,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=10;x.strokeStyle='#14161c';x.strokeText(m[0],0,3);x.fillStyle=m[1];x.fillText(m[0],0,3);x.restore();});});}},
  /* GRANDE VAGUE : le seigaiha des estampes — des éventails d'anneaux, rangée sur rangée, chaque rangée recouvre celle du dessus */
  vagues:{s:.55,c:0x1d4f9a,f:function(x){x.fillStyle='#0f2a5e';x.fillRect(0,0,MOT_W,MOT_W);const r=64;
    for(let j=-2;j<=18;j++){const y=j*32,ox=(j&1)?r:0;for(let i=-1;i<=4;i++){const cx=i*2*r+ox;
      x.beginPath();x.arc(cx,y,r,0,6.2832);x.fillStyle=(j%3===0)?'#1b4f9e':'#163f86';x.fill();
      for(const k of [.93,.74,.55,.36]){x.beginPath();x.arc(cx,y,r*k,0,6.2832);x.lineWidth=k>.9?3:5;x.strokeStyle=k>.9?'#e9c46a':'#f4f1e8';x.stroke();}
      x.beginPath();x.arc(cx,y,r*.16,0,6.2832);x.fillStyle='#f4f1e8';x.fill();}}}},
  /* — LES LÉGENDAIRES : la toile des pastilles ; le programme est dans MOT_ANIM — */
  neon:{s:1,anim:'neon',c:0x14102a,f:function(x,R){x.fillStyle='#0b0916';x.fillRect(0,0,MOT_W,MOT_W);
    for(let j=0;j<8;j++){const y=(j+.5)*64,c=j&1?'#ff2fb8':'#22e6ff';x.save();x.shadowColor=c;x.shadowBlur=14;x.fillStyle=c;x.fillRect(0,y-3,MOT_W,6);x.restore();
      for(let k=0;k<3;k++){const xx=R()*MOT_W;x.fillStyle='rgba(255,255,255,.85)';x.fillRect(xx,y-2,40,4);}}}},
  sakura:{s:1,anim:'sakura',c:0x1a0f2a,f:function(x,R){x.fillStyle='#0d0718';x.fillRect(0,0,MOT_W,MOT_W);const p=8;
    x.fillStyle='rgba(180,60,200,.10)';for(let k=0;k<MOT_W;k+=p*4){x.fillRect(k,0,1,MOT_W);x.fillRect(0,k,MOT_W,1);}
    for(let i=0;i<16;i++){const cx=R()*MOT_W,cy=R()*MOT_W,r=3+((R()*2)|0),a0=R()*6.28,c=R()<.5?'#ff5fa8':'#ffb6d5';
      motTore(x,function(){for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){const d=Math.hypot(a,b)/r,an=Math.atan2(b,a)+a0;if(d<=.35+.65*(.5+.5*Math.cos(5*an))){x.fillStyle=d<.3?'#fff2a8':c;x.fillRect(Math.round(cx/p+a)*p,Math.round(cy/p+b)*p,p,p);}}});}}},
  magma:{s:1,anim:'magma',c:0x2a0d05,f:function(x,R){x.fillStyle='#170a07';x.fillRect(0,0,MOT_W,MOT_W);
    for(let i=0;i<12;i++){let px=R()*MOT_W,py=R()*MOT_W;const P=[[px,py]];for(let k=0;k<8;k++){px+=(R()-.5)*90;py+=(R()-.5)*90;P.push([px,py]);}
      motTore(x,function(){x.save();x.shadowColor='#ff5a10';x.shadowBlur=16;x.strokeStyle='#ff7a1a';x.lineWidth=4;x.lineJoin='round';x.beginPath();P.forEach(function(q,k){if(k)x.lineTo(q[0],q[1]);else x.moveTo(q[0],q[1]);});x.stroke();
        x.shadowBlur=0;x.strokeStyle='#ffe08a';x.lineWidth=1.5;x.stroke();x.restore();});}}},
  ocean:{s:1,anim:'ocean',c:0x0a3a5a,f:function(x,R){x.fillStyle='#04304f';x.fillRect(0,0,MOT_W,MOT_W);for(let i=0;i<7;i++)motLueur(x,R()*MOT_W,R()*MOT_W,120+R()*90,'rgba(10,110,140,.55)','rgba(10,110,140,0)');
    for(let i=0;i<26;i++){const cx=R()*MOT_W,cy=R()*MOT_W,r=30+R()*60;motTore(x,function(){x.save();x.shadowColor='#7ff0ff';x.shadowBlur=10;x.strokeStyle='rgba(150,240,255,.75)';x.lineWidth=2.5;x.beginPath();
      for(let k=0;k<=7;k++){const a=k/7*6.2832,rr=r*(.7+.3*Math.sin(k*2.3+i));if(k)x.lineTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.7);else x.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.7);}x.stroke();x.restore();});}}},
  rgb:{s:1,anim:'rgb',c:0xff3a6a,f:function(x){for(let i=0;i<MOT_W;i+=4){x.fillStyle='hsl('+(i/MOT_W*360).toFixed(1)+',95%,55%)';x.fillRect(i,0,4,MOT_W);}
    const g=x.createLinearGradient(0,0,0,MOT_W);g.addColorStop(0,'rgba(255,255,255,.18)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.18)');x.fillStyle=g;x.fillRect(0,0,MOT_W,MOT_W);}}});
MOTIFS.galaxie.anim='galaxie';MOTIFS.galaxie.s=1; /* (2026-11-05) GALAXIE passe LÉGENDAIRE : sa toile reste la pastille, le programme fait la fenêtre */
/* LES PROGRAMMES DES LÉGENDAIRES (MOT_ANIM) — du GLSL posé dans la laque par motGreffe, juste après la couleur des sommets : chacun écrit `motC`
   (la couleur de la tôle, éclairée comme une laque : reflets, vernis et liseré restent) et `motE` (la lumière propre, ajoutée à la fin : c'est elle que
   le bloom attrape). Repères : vMotP la position dans la caisse (m), vMotN sa normale, vMotD le rayon caméra → tôle dans le repère de la caisse (ce qui
   donne de la PROFONDEUR à la galaxie : on voit à travers, et elle bouge quand on tourne autour), uMotT l'horloge (s). moUV : le plan qui fait face. */
const MOT_ANIM_FN='float moH1(float n){return fract(sin(n*12.9898)*43758.5453);}\n'+
  'float moH2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}\n'+
  'float moH3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}\n'+
  'float moN3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(moH3(i),moH3(i+vec3(1.,0.,0.)),f.x),mix(moH3(i+vec3(0.,1.,0.)),moH3(i+vec3(1.,1.,0.)),f.x),f.y),'+
    'mix(mix(moH3(i+vec3(0.,0.,1.)),moH3(i+vec3(1.,0.,1.)),f.x),mix(moH3(i+vec3(0.,1.,1.)),moH3(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}\n'+
  'vec2 moUV(vec3 p,vec3 n){vec3 a=abs(n);if(a.x>a.y&&a.x>a.z)return vec2(n.x<0.?p.z:-p.z,p.y);if(a.y>a.z)return vec2(n.y<0.?p.x:-p.x,p.z);return vec2(n.z<0.?-p.x:p.x,p.y);}\n'+
  'vec3 moHue(float h){return clamp(abs(mod(h*6.+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);}\n';
const MOT_ANIM={
  /* GALAXIE : une nébuleuse (bruit 3D le long du rayon) et trois couches d'étoiles à des profondeurs différentes — la parallaxe fait la fenêtre ;
     les étoiles scintillent, la nébuleuse dérive ; un liseré violet en rasant, comme une vitre */
  galaxie:'vec3 gD=normalize(vMotD),gP=vMotP;float gT=uMotT;vec3 gQ=gD*1.7+gP*.22+vec3(gT*.025,gT*.01,gT*.017);\n'+
    'float gA=moN3(gQ*1.5),gB=moN3(gQ*3.4+5.3),gC=moN3(gQ*7.7+1.7);float gNb=smoothstep(.44,1.02,gA*.62+gB*.30+gC*.14);\n'+
    'motE=vec3(.006,.004,.022)+mix(vec3(.42,.03,.62),vec3(.02,.28,.85),gB)*gNb*1.25+vec3(1.,.35,.75)*pow(gNb,3.)*1.1;\n'+
    'for(int k=0;k<3;k++){float fk=float(k);vec3 sp=(gP+gD*(.45+fk*.75))*(4.5+fk*3.5);vec3 sc=floor(sp),sf=fract(sp)-.5;float sh=moH3(sc+fk*13.1);'+
      'vec3 so=vec3(moH3(sc+1.7),moH3(sc+3.1),moH3(sc+5.9))-.5;float sr=length(sf-so*.6);'+
      'motE+=mix(vec3(.7,.8,1.),vec3(1.,.9,.75),sh)*step(.66,sh)*smoothstep(.16-.03*fk,0.,sr)*(.55+.45*sin(gT*(1.+sh*5.)+sh*50.))*3.4;}\n'+
    'vec3 gS=floor((gP+gD*.3)*38.);motE+=vec3(.85,.9,1.)*step(.985,moH3(gS))*(.5+.5*sin(gT*3.+moH3(gS+2.)*40.))*1.2;\n'+
    'float gF=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));motE+=vec3(.5,.35,1.)*pow(gF,3.)*.55;motC=vec3(.03,.025,.05);motK=.82;\n',
  /* NÉON TOKYO : des tubes horizontaux cyan et magenta (en long sur le toit), une impulsion de lumière qui court sur chacun, des barrettes qui clignotent */
  neon:'vec3 nP=vMotP,nN=normalize(vMotN);float nT=uMotT;float nS=mix(nP.y,nP.x,step(.6,abs(nN.y)))*5.5;float nI=floor(nS),nL=abs(fract(nS)-.5);\n'+
    'float nH=moH1(nI+3.);vec3 nC=mix(vec3(0.,.85,1.),vec3(1.,.12,.72),step(.5,nH));float nLn=smoothstep(.06,.0,nL)+.4*smoothstep(.22,.0,nL);\n'+
    'float nPu=pow(fract(nP.z*.5*(nH>.5?1.:-1.)-nT*(.45+nH*.5)+nH*7.),6.);float nZ=nP.z*2.5;\n'+
    'float nB=smoothstep(.05,0.,abs(fract(nZ)-.5))*step(.75,moH1(floor(nZ)*1.7+nI*5.3+floor(nT*3.)))*smoothstep(.45,.3,nL);\n'+
    'motE=nC*nLn*(.3+2.6*nPu)+vec3(.55,.3,1.)*nB*.7;motC=vec3(.045,.04,.07)+nC*nLn*.25;\n',
  /* SAKURA.EXE : un écran noir en gros pixels, la grille qui luit à peine, trois couches de fleurs de cerisier en pixels qui tombent en tournant,
     des lignes de balayage, et de temps en temps une rangée qui saute (le bug) */
  sakura:'vec3 kN=normalize(vMotN);vec2 kU=moUV(vMotP,kN);float kT=uMotT;vec2 kQ=(floor(kU*24.)+.5)/24.;\n'+
    'float kRw=floor(kQ.y*16.);float kGl=step(.93,moH1(kRw*3.7+floor(kT*6.)));kQ.x+=kGl*.07*(moH1(kRw+floor(kT*6.)*1.3)-.5);\n'+
    'vec2 kF=fract(kU*24.);float kGd=step(.86,max(kF.x,kF.y));vec3 kE=vec3(.30,.05,.40)*kGd*.45+vec3(.05,.01,.09);vec3 kA=vec3(.035,.02,.07);\n'+
    'for(int k=0;k<3;k++){float fk=float(k),kS=.42+fk*.16;vec2 kV=vec2(kQ.x+sin(kT*.5+fk*2.)*.06,kQ.y+kT*(.09+fk*.045));\n'+
      'vec2 kC=floor(kV/kS),kL=fract(kV/kS);float kH=moH2(kC+fk*7.1);vec2 kO=vec2(.28)+.44*vec2(moH2(kC+2.3),moH2(kC+5.7));\n'+
      'vec2 kD=(kL-kO)*kS;float kR=length(kD)/(.12-.02*fk);float kAn=atan(kD.y,kD.x+1e-5)+kT*(.4+kH)+kH*6.28;\n'+
      'float kPe=step(kR,.38+.62*(.5+.5*cos(5.*kAn)))*step(.32,kH);float kCe=step(kR,.22)*step(.32,kH);vec3 kP=mix(vec3(1.,.36,.66),vec3(1.,.72,.86),moH2(kC+9.1));\n'+
      'kE+=kP*kPe*(1.5-fk*.3)+vec3(1.,.95,.6)*kCe;kA+=kP*kPe*.35;}\n'+
    'kE*=.8+.2*step(.5,fract(kU.y*12.));kE+=vec3(0.,.5,.6)*kGl*.3;motE=kE;motC=kA;motK=.6;\n',
  /* MAGMA : des plaques de basalte (Voronoï dont les germes dérivent), la lave dans les joints qui respire, des braises sous la croûte */
  magma:'vec3 mN=normalize(vMotN);vec2 mU=moUV(vMotP,mN)*2.4;float mT=uMotT;vec2 mI=floor(mU),mF=fract(mU);float d1=8.,d2=8.;\n'+
    'for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j));vec2 o=vec2(moH2(mI+g),moH2(mI+g+3.7));o=.5+.38*sin(mT*.35+6.2831*o);float d=length(g+o-mF);if(d<d1){d2=d1;d1=d;}else if(d<d2)d2=d;}\n'+
    'float mCr=smoothstep(.11,.0,d2-d1);float mHe=.5+.5*sin(mT*1.6+moN3(vec3(mU*1.2,mT*.25))*7.);float mRk=moN3(vec3(mU*4.,1.7));\n'+
    'motC=vec3(.075,.045,.04)*(.55+.9*mRk)+vec3(.35,.07,0.)*mCr;\n'+
    'motE=vec3(1.,.27,.02)*mCr*(.7+1.7*mHe)+vec3(1.,.78,.3)*pow(mCr,4.)*mHe*1.4+vec3(.6,.1,0.)*smoothstep(.72,1.,moN3(vec3(mU*.8,mT*.2)))*.4;\n',
  /* ABYSSES : les caustiques — la lumière qui danse au fond de l'eau — sur un bleu profond qui ondule */
  ocean:'vec3 oN=normalize(vMotN);vec2 oU=moUV(vMotP,oN)*.9;float oT=uMotT*.45+23.;vec2 oQ=mod(oU*6.2831,6.2831)-250.;vec2 oI=oQ;float oC=1.;\n'+
    'for(int n=0;n<4;n++){float t=oT*(1.-(3.5/float(n+1)));oI=oQ+vec2(cos(t-oI.x)+sin(t+oI.y),sin(t-oI.y)+cos(t+oI.x));oC+=1./max(1e-4,length(vec2(oQ.x/(sin(oI.x+t)/.005),oQ.y/(cos(oI.y+t)/.005))));}\n'+
    'oC/=4.;oC=1.17-pow(max(oC,0.),1.4);float oL=clamp(pow(abs(oC),8.),0.,2.);float oD=moN3(vec3(oU*1.4,uMotT*.12));\n'+
    'motC=mix(vec3(0.,.09,.2),vec3(0.,.33,.48),oD)+oL*.2;motE=vec3(.4,.92,1.)*oL*.75+vec3(0.,.04,.07);\n',
  /* RGB : l'arc-en-ciel qui défile en diagonale sur la caisse, et un reflet blanc qui balaie */
  rgb:'vec3 rP=vMotP;float rT=uMotT;vec3 rC=moHue(fract(rP.z*.16+rP.y*.11+rP.x*.05-rT*.16));float rS=pow(1.-abs(fract(rP.z*.3+rP.y*.15-rT*.4)-.5)*2.,18.);\n'+
    'motC=mix(rC,vec3(1.),.07)*.9+rS*.25;motE=rC*.32+vec3(rS)*.55;\n'};
/* L'HORLOGE DES LÉGENDAIRES : un seul uniform partagé, avancé à chaque image dès qu'une légendaire est greffée (rien avant) */
/* (2026-11-14, qualité boutique, INT-AUDIT 2) L'HORLOGE SANS BOUCLE : une boucle requestAnimationFrame perpétuelle écrivait l'heure à chaque image dès la 1re
   légendaire greffée (pause, menus à cadence basse, écran de mort compris : 60 à 120 réveils par seconde pour un nombre). La valeur se lit désormais
   à la demande : three.js la lit au moment de dessiner, donc seulement quand une image est vraiment rendue. `?sans=horloge` = l'ancienne boucle. */
let MOT_T0=-1,MOT_HORL=false;
const MOT_TU=/[?&]sans=[^&]*horloge/.test(location.search)?{value:0}:{get value(){return MOT_T0<0?0:(performance.now()-MOT_T0)/1000;}};
function motHorloge(){if(MOT_HORL)return;MOT_HORL=true;MOT_T0=performance.now();if(Object.getOwnPropertyDescriptor(MOT_TU,'value').get)return;(function f(){MOT_TU.value=(performance.now()-MOT_T0)/1000;requestAnimationFrame(f);})();}
const MOT_TX={},MOT_URL={};
function motToile(id,w){const M=MOTIFS[id];if(!M)return null;const cv=document.createElement('canvas');cv.width=cv.height=w;const x=cv.getContext('2d',{willReadFrequently:true}); /* (2026-11-07, finition) relue par motMasque */
  let h=7;for(let i=0;i<id.length;i++)h=Math.imul(h^id.charCodeAt(i),16777619);x.scale(w/MOT_W,w/MOT_W);M.f(x,motAlea(h));return cv;} // le même tirage à chaque fois : la peinture ne change pas d'une caisse à l'autre
function motTex(id){if(MOT_TX[id])return MOT_TX[id];const cv=motToile(id,MOT_W);if(!cv)return null;const t=texLibere(new THREE.CanvasTexture(cv));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return MOT_TX[id]=t;} /* (2026-11-13, finition · mémoire) texLibere : la toile 512² du cache n'est jamais relue, rendue après l'envoi sur téléphone */
function motUrl(id){if(MOT_URL[id]!=null)return MOT_URL[id];let u='';try{const cv=motToile(id,192);u=cv?cv.toDataURL('image/jpeg',.86):'';}catch(e){}return MOT_URL[id]=u;} /* (2026-11-05) 192 px : la grande pastille des cartes de la boutique reste nette */
function motFond(d){const c='#'+((d.c||0)>>>0).toString(16).padStart(6,'0'),u=motUrl(d.mot);return u?'url('+u+') center/'+(MOTIFS[d.mot]&&MOTIFS[d.mot].liv?'cover':'200% auto')+','+c:c;} // la PASTILLE d'un motif (le fond CSS des listes)
/* ===== LES MOTIFS PRÉPARÉS EN DOUCE (2026-11-21, lot « boutiquefluide », Sacha : « refait un truc d'optimisation de la boutique qui galère toujour un peu ») =====
   MESURÉ (banc ×4, iPhone 13 Pro émulé) : la 1re visite du rayon PEINTURES de chaque lancement figeait UNE image 0,8 à 1,5 s — la palette dessinait d'un bloc les
   39 pastilles à motif (motToile 192 px puis toDataURL JPEG : la toile ~20 ms, l'encodage ~12 ms chacune), rien n'étant gardé d'un lancement à l'autre. Désormais :
   · au garage (menu ou boutique hors rayon PEINTURES), au calme (photoCalme : ni geste, ni défilement, ni volet ; rien en course ; la chauffe finie ;
     l'encodage d'avant fini), UNE pastille toutes les 200 ms au plus (MESURÉ ×4 : 2 à 15 ms chacune), dans l'ordre de la palette : la même toile (motToile, même tirage, même taille), encodée par toBlob (le même
     encodeur JPEG, même qualité .86 : les mêmes octets ; Chrome encode hors du fil) et rangée sous une adresse blob: au lieu d'une data: — la même image ;
   · motUrl reste le chemin d'avant pour tout ce qui n'est pas prêt (rien ne change à l'écran) ;
   · le rayon PEINTURES pose tout de suite les pastilles EN VUE, les autres par tranches de ~8 ms aux images suivantes (bqPeintPhotos, boutique-peinture.js).
   `dbgMotPre()` : l'état (banc). `?sans=boutiquefluide` = l'avant (tout dessiné d'un bloc à l'ouverture du rayon, en data:). */
const BQFLUIDE=!/[?&]sans=[^&]*boutiquefluide/.test(location.search);
if(BQFLUIDE)try{document.documentElement.classList.add('bqFluide');}catch(e){} /* html.bqFluide : les règles CSS du lot (LA TEINTE QUI GLISSE SEULE, boutique-a-iphone.css) */
const MOT_PRE={L:null,i:0,n:0,ms:[],pq:'',enCours:0};
function motPrepare(){if(!MOT_PRE.L){const V={};MOT_PRE.L=[];try{peintOrdre().forEach(function(j){const d=COSM.peinture[j];if(d&&d.mot&&MOTIFS[d.mot]&&!V[d.mot]){V[d.mot]=1;MOT_PRE.L.push(d.mot);}});}catch(e){}}
  while(MOT_PRE.i<MOT_PRE.L.length&&MOT_URL[MOT_PRE.L[MOT_PRE.i]]!=null)MOT_PRE.i++;if(MOT_PRE.i>=MOT_PRE.L.length)return false;
  const id=MOT_PRE.L[MOT_PRE.i++],t0=performance.now();let cv=null;try{cv=motToile(id,192);}catch(e){}if(!cv){MOT_URL[id]='';return true;}
  if(!cv.toBlob||!window.URL||!URL.createObjectURL){try{MOT_URL[id]=cv.toDataURL('image/jpeg',.86);}catch(e){MOT_URL[id]='';}MOT_PRE.n++;MOT_PRE.ms.push(Math.round(performance.now()-t0));return true;}
  MOT_PRE.enCours++;try{cv.toBlob(function(b){MOT_PRE.enCours--;if(!b||MOT_URL[id]!=null)return;try{MOT_URL[id]=URL.createObjectURL(b);MOT_PRE.n++;}catch(e){}},'image/jpeg',.86);}catch(e){MOT_PRE.enCours--;}
  MOT_PRE.ms.push(Math.round(performance.now()-t0));return true;}
setInterval(function(){try{if(!BQFLUIDE||MOT_PRE.fini)return;const t=performance.now();
  const pq=document.hidden?'cache':CHARGE_ORDI&&DENSE.ok&&!CHAUFFE_R.tMenu&&document.getElementById('splash')?'lancement': /* (2026-12-14) ni juste avant le film (ses 24 images calmes repartaient de zéro) ni pendant */
    (started&&!gameOver)?'course':!garageOn?'garage':!CHAUFFE_R.fait?'chauffe':ecranWipe._on?'volet':(typeof GAR!=='undefined'&&(GAR.go||GAR.sw))?'garage':
    (typeof GBQ!=='undefined'&&GBQ.on&&SHOP.tab==='peinture')?'rayon':MOT_PRE.enCours?'encode':!photoCalme()?'calme':'';
  MOT_PRE.pq=pq;if(pq)return;if(!motPrepare())MOT_PRE.fini=true;}catch(e){MOT_PRE.pq=String(e);}},200);
window.dbgMotEgal=function(){ /* (banc) chaque motif : la data: d'avant (toDataURL) et le blob: d'après (toBlob) ont-ils les mêmes octets ? */
  const L=[];try{peintOrdre().forEach(function(j){const d=COSM.peinture[j];if(d&&d.mot&&MOTIFS[d.mot]&&L.indexOf(d.mot)<0)L.push(d.mot);});}catch(e){}
  return Promise.all(L.map(function(id){return new Promise(function(ok){const cv=motToile(id,192),a=cv.toDataURL('image/jpeg',.86);cv.toBlob(function(b){const r=new FileReader();r.onload=function(){ok({id:id,egal:r.result===a,o:b.size});};r.readAsDataURL(b);},'image/jpeg',.86);});})).then(function(R){return {motifs:R.length,egaux:R.filter(function(x){return x.egal;}).length,differents:R.filter(function(x){return !x.egal;}).map(function(x){return x.id;})};});};
window.dbgMotPre=function(){return {prets:MOT_PRE.L?MOT_PRE.L.filter(function(id){return MOT_URL[id]!=null;}).length:0,total:MOT_PRE.L?MOT_PRE.L.length:null,doux:MOT_PRE.n,ms:MOT_PRE.ms.slice(),attend:MOT_PRE.pq,fini:!!MOT_PRE.fini};};
/* la projection : chaque face prend la toile du plan qui lui fait face (pondérée par sa normale ^12 : un pan en biais prend surtout le plan le plus proche — à ^6 le damier virait au gris en fondant deux plans),
   retournée là où il faut pour se lire À L'ENDROIT de l'extérieur — dans le repère de la caisse : le motif colle à la tôle quand elle roule */
const MOT_GLSL='vec3 mN9=normalize(vMotN),mA9=pow(abs(mN9),vec3(12.));mA9/=max(1e-4,mA9.x+mA9.y+mA9.z);vec3 mP9=vMotP*uMotS;\n'+
  'vec3 motC=texture2D(uMot,vec2(mN9.x<0.?mP9.z:-mP9.z,mP9.y)).rgb*mA9.x+texture2D(uMot,vec2(mN9.y<0.?mP9.x:-mP9.x,mP9.z)).rgb*mA9.y+texture2D(uMot,vec2(mN9.z<0.?-mP9.x:mP9.x,mP9.y)).rgb*mA9.z;\n'+
  'diffuseColor.rgb*=motC;\n';
const MOT_GLSL_MEL='vec3 mN9=normalize(vMotN),mA9=pow(abs(mN9),vec3(12.));mA9/=max(1e-4,mA9.x+mA9.y+mA9.z);vec3 mP9=vMotP*uMotS;\n'+
  'vec3 motC=texture2D(uMot,vec2(mN9.x<0.?mP9.z:-mP9.z,mP9.y)).rgb*mA9.x+texture2D(uMot,vec2(mN9.y<0.?mP9.x:-mP9.x,mP9.z)).rgb*mA9.y+texture2D(uMot,vec2(mN9.z<0.?-mP9.x:mP9.x,mP9.y)).rgb*mA9.z;\n'+
  'float motK=1.-smoothstep(.93,.985,min(motC.r,min(motC.g,motC.b)));vec3 motM=mix(vec3(1.),motC,motK);diffuseColor.rgb=mix(diffuseColor.rgb,motC*.72,motK);\n'; /* (2026-11-01) le MÉLANGE : le blanc pur de la toile laisse la couleur de la caisse, le reste (la mousse) la recouvre */
const MOT_FAIT=new WeakSet(); // les matières déjà greffées (un clone de matière perd la greffe : la fin de buildCar le rattrape)
function motGreffe(m,id){const M=MOTIFS[id];if(!M||MOT_FAIT.has(m))return m;const A=M.anim&&MOT_ANIM[M.anim],L=M.liv?livTex(id):null,T=A||L?null:motTex(id);if(!A&&!T&&!L)return m;MOT_FAIT.add(m);
  const prev=m.onBeforeCompile,pk=String(prev),uT={value:T},uS={value:M.s},sp=MOT_SPEC||{},uD={value:new THREE.Vector4(sp.w||2,sp.h||1.2,sp.l||4.3,.35)},uN={value:LIV_NEZ};if(A)motHorloge();
  m.onBeforeCompile=function(sh,r){if(prev)prev.call(this,sh,r);sh.uniforms.uMotS=uS;
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vMotP;varying vec3 vMotN;'+(A?'varying vec3 vMotD;':''))
      .replace('#include <begin_vertex>','#include <begin_vertex>\nvMotP=transformed;vMotN=objectNormal;'+(A?'vMotD=(vec4((modelMatrix*vec4(transformed,1.)).xyz-cameraPosition,0.)*modelMatrix).xyz;':''));
    if(L){sh.uniforms.uLvS={value:L.S};sh.uniforms.uLvT={value:L.T};sh.uniforms.uLvF={value:L.F};sh.uniforms.uLvD=uD;sh.uniforms.uLvN=uN; /* (2026-11-05) UNE LIVRÉE : trois toiles non répétées, lues à la position réelle dans la caisse (voir livrees.js) */
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uLvS;uniform sampler2D uLvT;uniform sampler2D uLvF;uniform vec4 uLvD;uniform float uLvN;varying vec3 vMotP;varying vec3 vMotN;')
        .replace('#include <color_fragment>','#include <color_fragment>\n'+LIV_GLSL).replace('vColor*uGlow','vColor*motC*uGlow');return;}
    if(A){sh.uniforms.uMotT=MOT_TU; /* (2026-11-05) UNE LÉGENDAIRE : son programme (MOT_ANIM) remplace la toile ; sa lumière propre s'ajoute à la toute fin (le bloom la prend) */
      sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float uMotS;uniform float uMotT;varying vec3 vMotP;varying vec3 vMotN;varying vec3 vMotD;\n'+MOT_ANIM_FN)
        .replace('#include <color_fragment>','#include <color_fragment>\nvec3 motC=vec3(1.),motE=vec3(0.);float motK=0.;{\n'+A+'}\ndiffuseColor.rgb*=motC;\n').replace('vColor*uGlow','vColor*motC*uGlow')
        .replace('#include <dithering_fragment>','gl_FragColor.rgb=mix(gl_FragColor.rgb+motE,motE+gl_FragColor.rgb*.25,motK);\n#include <dithering_fragment>');return;}
    sh.uniforms.uMot=uT;
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D uMot;uniform float uMotS;varying vec3 vMotP;varying vec3 vMotN;')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+(M.mel?MOT_GLSL_MEL:MOT_GLSL)).replace('vColor*uGlow',M.mel?'vColor*motM*uGlow':'vColor*motC*uGlow');}; // le plancher lumineux du kit prend le motif aussi
  m.customProgramCacheKey=function(){return 'motif|'+(A?'anim:'+M.anim+'|':L?'liv|':M.mel?'mel|':'')+pk;}; // ⚠ r128 réutilise un programme d'une matière à l'autre par cette clé : une par greffe d'origine (la laque du kit, le vernis rimify) ; le motif, lui, vit dans un uniform — une légendaire a SON programme
  m.userData.mot=id;return m;}
/* LES TOUFFES EN RELIEF (2026-11-01, Léo : « plus 3D, un truc qui s'ajoute sur la voiture ») : un motif à `touffes` (la MOUSSE) pose, sur les faces du dessus de la tôle,
   de petits dômes à facettes — UNE SEULE pièce (les dômes fondus en une géométrie, couleur par sommet : un seul dessin, ~230 × 20 triangles) — et SEULEMENT là où la toile a de la
   mousse (même projection que le shader : plan du dessus, (−x, z) × l'échelle du motif) ; le tirage a une graine fixe : la caisse est la même à chaque fois. Posée APRÈS la soudure
   de la caisse (elle fond les pièces) et dans le repère de la caisse (`carBody`). */
const MOT_MASQ={};
function motMasque(id){if(MOT_MASQ[id])return MOT_MASQ[id];const N=64,cv=motToile(id,N),d=cv.getContext('2d').getImageData(0,0,N,N).data,m=new Uint8Array(N*N);for(let i=0;i<N*N;i++)m[i]=Math.min(d[i*4],d[i*4+1],d[i*4+2])<238?1:0;return MOT_MASQ[id]={N:N,m:m};}
let MOT_TGEO=null,MOT_TMAT=null;
function motTouffes(grp,id){const M=MOTIFS[id];if(!M||!M.touffes)return;grp.updateWorldMatrix(true,false);const INV=new THREE.Matrix4().copy(grp.matrixWorld).invert(),REL=new THREE.Matrix4();
  if(!MOT_TGEO){MOT_TGEO=new THREE.IcosahedronGeometry(1,0);MOT_TMAT=new THREE.MeshLambertMaterial({vertexColors:true});}
  const MQ=motMasque(id),R=motAlea(20261101),IP=MOT_TGEO.attributes.position,NV=IP.count;
  grp.traverse(function(o){const m9=o.material;if(!o.isMesh||!m9||Array.isArray(m9)||!m9.userData||m9.userData.mot!==id||o.userData.touffes)return;
    const g=o.geometry,P=g&&g.attributes.position;if(!P)return;o.updateWorldMatrix(true,false);REL.multiplyMatrices(INV,o.matrixWorld);
    const ix=g.index,nt=ix?ix.count/3:P.count/3,A=[],cum=[];let tot=0;
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),n=new THREE.Vector3(),e=new THREE.Vector3();
    for(let t=0;t<nt;t++){const i0=ix?ix.getX(t*3):t*3,i1=ix?ix.getX(t*3+1):t*3+1,i2=ix?ix.getX(t*3+2):t*3+2;a.fromBufferAttribute(P,i0);b.fromBufferAttribute(P,i1);c.fromBufferAttribute(P,i2);
      n.subVectors(b,a).cross(e.subVectors(c,a));const ar=n.length()*.5;if(ar<1e-7)continue;n.divideScalar(ar*2);if(n.y<.6)continue; // les faces tournées vers le haut seulement
      tot+=ar;cum.push(tot);A.push([i0,i1,i2,n.x,n.y,n.z]);}
    if(!A.length||tot<.8)return;const K=Math.min(ALLEGE?120:230,Math.round(tot*80)),pos3=new Float32Array(K*NV*3),col3=new Float32Array(K*NV*3),Mx=new THREE.Matrix4(),q=new THREE.Quaternion(),q2=new THREE.Quaternion(),pos=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color(),UP=new THREE.Vector3(0,1,0),nn=new THREE.Vector3(),vv3=new THREE.Vector3();
    let k=0;for(let it=0;it<2600&&k<K;it++){const w=R()*tot;let lo=0,hi=cum.length-1;while(lo<hi){const mid=(lo+hi)>>1;if(cum[mid]<w)lo=mid+1;else hi=mid;}const T=A[lo];
      a.fromBufferAttribute(P,T[0]);b.fromBufferAttribute(P,T[1]);c.fromBufferAttribute(P,T[2]);let u=R(),v=R();if(u+v>1){u=1-u;v=1-v;}
      pos.copy(a).addScaledVector(e.subVectors(b,a),u).addScaledVector(e.subVectors(c,a),v);
      const uu=-pos.x*M.s,vv=pos.z*M.s,cx=Math.floor((uu-Math.floor(uu))*MQ.N),cy=Math.floor((1-(vv-Math.floor(vv)))*MQ.N);if(!MQ.m[Math.min(MQ.N-1,cy)*MQ.N+Math.min(MQ.N-1,cx)])continue; // pas de mousse sur la toile ici : pas de touffe
      nn.set(T[3],T[4],T[5]);pos.addScaledVector(nn,.012);q.setFromUnitVectors(UP,nn);q2.setFromAxisAngle(UP,R()*6.28);q.multiply(q2);
      const s0=.05+R()*.06;sc.set(s0,s0*(.5+R()*.35),s0*(.8+R()*.4));Mx.compose(pos,q,sc);Mx.premultiply(REL);
      col.setHSL((88+R()*24)/360,.40+R()*.12,.11+R()*.13);
      for(let vi=0;vi<NV;vi++){vv3.fromBufferAttribute(IP,vi).applyMatrix4(Mx);const o3=(k*NV+vi)*3;pos3[o3]=vv3.x;pos3[o3+1]=vv3.y;pos3[o3+2]=vv3.z;col3[o3]=col.r;col3[o3+1]=col.g;col3[o3+2]=col.b;}k++;}
    if(!k)return;const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(pos3.subarray(0,k*NV*3),3));G.setAttribute('color',new THREE.BufferAttribute(col3.subarray(0,k*NV*3),3));G.computeVertexNormals();
    const T2=new THREE.Mesh(G,MOT_TMAT);T2.userData.touffes=1;T2.userData.noShadow=true;grp.add(T2);});}
