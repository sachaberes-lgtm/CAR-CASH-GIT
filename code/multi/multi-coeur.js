/* ===== LE MULTIJOUEUR, LE CŒUR (2026-12-10, Sacha : « un vrai mode multijoueur jouable : vrais joueurs connectés ensemble + bots dans la même course ») =====
   LE MODE SURVIVANT : tout le monde roule sur LA MÊME ROUTE, le dernier en vie gagne. Le serveur (serveur-multi/serveur.cjs) tient les salles,
   donne le départ et arbitre ; CHAQUE JOUEUR CALCULE SA PROPRE CAISSE. Ce morceau ne fait que quatre choses :
     · LA MÊME ROUTE POUR TOUS : la graine de la salle donne, zone par zone, la carte (MULTI.tirage, posé dans SF.tirage), la graine de la piste
       (graineDePiste, lue par newTrack0G) et le palier moteur auquel elle se bâtit (palierDePiste : l'échelle d'une piste dépend du palier, qui
       n'est plus le même chez tous après le 1er portail). La seconde chance (CHANCE) est coupée le temps de la course ; le pré-bâti (PREB) ne bâtit que la piste d'en face, à la graine de la salle (PREB.mu) ;
     · DIRE OÙ L'ON EST : 15 fois par seconde, la pose de la caisse dans le monde (position + quaternion), la zone et la distance parcourue ;
     · MONTRER LES AUTRES : une caisse simple par adversaire, rejouée 120 ms en retard entre deux états reçus (interpolation) ;
     · DIRE SA MORT, une fois : `mode==='boom'`, ou une partie finie sans explosion (abandon).
   Tout est derrière MULTI.on : tant qu'il est faux, rien d'ici ne tourne et le solo ne change pas d'un bit.
   LE SEUL CROCHET dans le reste du jeu : rendu/traces-pneus.js (newTrack0G : la graine et le palier de la piste).
   `var` EXPRÈS (pas const) : hissé en tête de la fonction du jeu, il se lit (undefined) depuis un morceau rangé plus haut dans ORDRE.txt.
   Les écrans (multi-ecrans.js) s'abonnent par MULTI.sur.{salle,depart,elimine,fin,erreur,lien}. Hors ligne (l'enregistreur des bots) :
   MULTI.planifier(graine,carte) puis MULTI.partir(). Banc : serveur-multi/tests/clients-reels.cjs. window.dbgMulti() rend l'état. */
var MULTI={
  on:false,                /* une course multijoueur est en cours : les crochets du jeu répondent */
  PROTO:1,                 /* la version du protocole : une salle ne mélange pas deux versions */
  /* (2026-12-12 soir, Sacha : « ce PC + tunnel fixe », « gratuit ») L'ADRESSE FIXE DU SERVEUR DE SALLES : ce PC, par Tailscale Funnel (serveur-multi/tunnel-fixe.cjs,
     LANCER-PUBLIC.cmd). Elle sert à la page publique (*.vercel.app) et à l'app ; une page servie par le serveur lui-même garde son propre hôte. Vide : pas de
     serveur public, le mode n'est pas proposé au public (multi-ecrans.js : E.propose). `?serveur=wss://…` la remplace. */
  ADRESSE:'wss://cashcar-survivant.onrender.com', /* (2026-12-12 nuit, Sacha : « oui, hébergeur gratuit », compte créé) le serveur de salles chez Render (Francfort, offre gratuite : il s'endort après 15 min sans visite, la sonde /sante de multi-ecrans.js le réveille). Mesuré d'ici : 54 ms de médiane, p90 100 ms ; 3 courses jouées depuis la page Vercel. Il n'accepte que la page Vercel et l'app (ORIGINES). Avant : le tunnel gratuit de ce PC (wss://pc.tail9da415.ts.net), pas fiable — serveur-multi/LISEZ-MOI.md */
  PREB_MU:/[?&]prebmulti=1\b/.test(location.search)||(ALLEGE&&!/[?&]prebmulti=0\b/.test(location.search)), /* (2026-12-13) la piste d'en face bâtie d'avance en course (voir MULTI.poserRoute) : au téléphone (ALLEGE, « optimise la version mobile seulement », Sacha) ; `?prebmulti=1` l'essaie ailleurs */
  HZ:15,                   /* les poses envoyées par seconde */
  RETARD:120,              /* les autres sont montrés ce temps en retard (ms) : toujours entre deux états reçus */
  EXTRA:250,               /* sans état neuf, on prolonge la trajectoire au plus ce temps (ms)… */
  PRES:5,                  /* une caisse à moins de cette distance (m) de la caméra n'est pas dessinée */
  PERIME:2000,             /* …et la caisse disparaît après celui-ci */
  PALIER_PAR_ZONE:3,       /* le palier moteur d'une piste = celui de la salle + 3 × sa zone (provisoire : question 10 de la passation DA) */
  palier0:0,               /* (12/12) LE PALIER DE LA SALLE, en rang de ENGINE_TIERS (palier 1 = rang 0) : donné par le départ, le même chez tous */
  palierSalle:1,carteSalle:null, /* ce que l'hôte demande en lançant (1 à 30 ; `?palier=`, `?carte=`) — voir multi-ecrans.js, l'essai en un clic */
  ZONES:24,                /* les zones tirées d'avance */
  HORS:{banquise:1,dunes:1,crypto:1,vitree:1}, /* les cartes hors du tirage commun (absentes ou différentes selon l'appareil) */
  lien:null,etatLien:'ferme',url:'',moi:null,salle:null,course:null,classement:null,graine:0,tirage:[],
  decalage:0,rtt:1e9,autres:{},sur:{},mes:{envoyes:0,etats:0},
  _file:[],_envoiA:0,_mortDite:false,_retenue:false,_zone:0,_base:0,_sMax:0,_prebOn:null,_chanceOn:null,_ping:null,_essais:0,_reprise:false,_tour:false,_qa:null,_qb:null,
  _recuA:0,_veilleA:0,_veilleN:0,_ouvN:0,
  MUET:3500,               /* en course, un lien ouvert qui ne dit plus rien pendant ce temps (ms) est refait ; hors course : MUET_SALLE */
  MUET_SALLE:9500,OUVRE:5000 /* OUVRE : une prise qui ne s'ouvre pas en ce temps (ms) est abandonnée et retentée */
};

/* ----- la route commune ----- */
MULTI.graineDePiste=function(z){
  let h=(MULTI.graine^Math.imul((z|0)+1,0x9E3779B1))>>>0;
  h=Math.imul(h^(h>>>16),0x85EBCA6B)>>>0; h=Math.imul(h^(h>>>13),0xC2B2AE35)>>>0; h=(h^(h>>>16))>>>0;
  return 1+h%999999998;
};
MULTI.palierDePiste=function(z){ return Math.max(0,Math.min(ENGINE_TIERS.length-1,(MULTI.palier0|0)+(z|0)*MULTI.PALIER_PAR_ZONE)); };
/* LE MOTEUR DU PALIER DE LA SALLE : chacun part avec le moteur de ce palier (sans cela un palier 3 ne serait qu'une piste plus grande, parcourue au moteur du palier 1).
   Après resetGame, qui remet le moteur à zéro. Jamais vers le bas. */
MULTI.moteur=function(){ const p=MULTI.palier0|0; if(MULTI.on&&p>0&&engTier<p){ engTier=p; coinsGot=Math.max(coinsGot,ENGINE_TIERS[p].coins|0); } };
MULTI.planifier=function(graine,carte,palier){ /* le plan des zones, le même chez tous : ni le hasard de l'appareil, ni son historique (sfTire) n'y entrent */
  MULTI.graine=graine>>>0; MULTI.palier0=Math.max(0,Math.min(ENGINE_TIERS.length-1,((palier|0)||1)-1));
  const r=mulberry32((MULTI.graine^0x51ED270B)>>>0),T=[];
  const cartes=Object.keys(SF_CARTES).filter(function(k){ return !MULTI.HORS[k]&&SF_CARTES[k]&&SF_CARTES[k].m; }).sort();
  let prec=null;
  for(let z=0;z<MULTI.ZONES;z++){
    let c;
    if(z===0&&carte&&cartes.indexOf(carte)>=0)c=carte;
    else{ const choix=cartes.length>1?cartes.filter(function(k){ return k!==prec; }):cartes; /* une seule carte au tirage : elle se suit elle-même (sans cela, pas de carte du tout) */ c=choix[Math.floor(r()*choix.length)]; }
    const ms=Object.keys(SF_CARTES[c].m).sort(),te=SF_CARTES[c].teintes;
    T.push({carte:c,meteo:ms[Math.floor(r()*ms.length)],teinte:te&&te.length?te[Math.floor(r()*te.length)]:null});
    prec=c;
  }
  MULTI.tirage=T; return T;
};
/* LA ROUTE ET LES RÈGLES D'UNE COURSE À PLUSIEURS, posées avant de bâtir la piste : la graine et le plan des zones de la salle (MULTI.planifier),
   ni départ avancé ni seconde chance. MULTI.arreter() rend le solo. */
MULTI.poserRoute=function(){
  MULTI.on=true; MULTI._mortDite=false; MULTI._mortMsg=null; MULTI._elimineVu=false; MULTI._chanceMu=false; MULTI.aspK=0; MULTI._imgT=0; MULTI._zone=0; MULTI._base=0; MULTI._sMax=0; MULTI._envoiA=0; MULTI.classement=null;
  try{ plqRepeint(); }catch(e){} /* la plaque au pseudo (MULTI.plaque) */
  if(MULTI._prebOn===null){ MULTI._prebOn=PREB.on; MULTI._chanceOn=CHANCE.on; MULTI._survArme=SURV.armed; }
  PREB.on=false; CHANCE.on=false;
  PREB.mu=MULTI.PREB_MU; /* (2026-12-13, Sacha : « le multi au téléphone gèle et chauffe ») LA PISTE D'EN FACE BÂTIE D'AVANCE, comme en solo : sans elle, chaque portail bâtissait toute la map
     suivante sous le voile (MESURÉ sur l'iPhone 13 Pro, boîte noire : 4,9 s pour une map, 7,8 s pour une grotte + 2,2 s de creusement). La graine et le palier de la zone sont ceux
     de la salle (piste-prebati.js, prebPart) : la même route au bit près. PREB.on reste faux (ni départ d'avance du solo, ni le reste). Au téléphone (ALLEGE) ; `?prebmulti=0` = comme avant. */
  SURV.armed=false; /* le « mode Survivant » SOLO du jeu (la meute simulée, interface/menu-logo.js) : désarmé, sinon ses règles (le couperet, « dernier de la meute ») tourneraient en plus de la course à plusieurs */
  SF.force=null; SF.tirage=MULTI.tirage.slice(); SF.der=SF.tirage[0]; SF.prochain=null; SF.neuf=true; SF.pret=true;
  MULTI.routeVierge(); /* (16/12) la mémoire des routes repart de zéro : la même route chez tous, celle des courses enregistrées */
};
/* ===== LA MÊME ROUTE POUR TOUS, POUR DE BON (16/12/2026, Sacha : « les bots se sont tous envolés dans l'espace, ils ne mouraient même pas ») =====
   LA CAUSE, MESURÉE (passation/RESULTATS-BOTS-ROUTE.md) : la route d'une zone ne dépend pas que de la graine de la salle et du palier. Les générateurs de trois
   cartes lisent une MÉMOIRE DES ROUTES D'AVANT (moteur/route-memoire.js) : le sac des ROUTES UNIQUES de l'espace et de Jade (gameplay/route-uniques.js, gardé d'une
   partie à l'autre dans localStorage `cashcarRU`), la pioche et les formes de l'orbite, la personnalité de la grotte d'avant. C'est voulu en solo (« chaque route
   unique »). En SURVIVANT, chaque appareil tirait donc SA route pour la même graine — un appareil qui avait déjà roulé l'espace (ne serait-ce que la piste du
   menu) bâtissait une autre route que celle où les bots ont été enregistrés (outils/multi/enregistrer-bot.cjs part d'une mémoire propre) : les 7 bots partaient
   en ligne droite dans le vide dès le feu (médiane 390 à 670 m du bitume), sans tomber puisque leur course, elle, se passait bien. Deux humains n'avaient pas non
   plus la même route.
   LA RÈGLE : au départ d'une course à plusieurs, la mémoire des routes est mise de côté et remplacée par une mémoire VIERGE (celle du chargement, avant toute
   route) ; elle vit sa vie pendant la course (zone après zone, comme à l'enregistrement) sans rien écrire dans localStorage ; à la sortie, celle du solo est
   remise telle quelle. Une piste bâtie d'avance pour le solo est annulée AVANT la photo (son annulation remettrait sinon la mémoire du solo en pleine course).
   `?sans=routevierge` : comme avant. */
const MUO_RVIERGE=!/[?&]sans=[^&]*routevierge/.test(location.search);
MULTI._memVierge=(function(){ try{ const S=rmPrend(); for(const e of S)if(e[2]==='RU')e[3]={H:{},P:new Map(),V:{},lu:1,F:undefined}; /* le sac : vide, et jamais relu dans localStorage (lu) */ return S; }catch(e){ return null; } })();
MULTI._memSolo=null;
MULTI.routeVierge=function(){
  if(!MUO_RVIERGE||!MULTI._memVierge)return;
  try{ if(PREB.W)prebAnnule('multi'); }catch(e){}
  if(!MULTI._memSolo)MULTI._memSolo=rmPrend(); /* une 2e course sans retour au solo : la photo du solo reste la première */
  rmRemet(MULTI._memVierge); RU.muet=true;
};
MULTI.routeRend=function(){ if(!MULTI._memSolo)return; rmRemet(MULTI._memSolo); MULTI._memSolo=null; RU.muet=false; };
/* LA ROUTE D'UNE SALLE, SANS SALLE (2026-12-10, l'enregistrement des bots : outils/multi/enregistrer-bot.cjs). Pose exactement la piste et les règles
   qu'auront les joueurs d'une salle de cette graine, sans lien ni retenue, et rend la main : c'est l'appelant qui lance la partie (resetGame) et
   qui lit MULTI.pose() image après image. Rien n'est envoyé (MULTI.image ne tourne pas). */
MULTI.horsLigne=function(graine,carte,palier){ MULTI.planifier(graine,carte,palier); MULTI.poserRoute(); MULTI._mortDite=true; return MULTI.tirage; };
/* (12/12, VU à l'essai) LES FENÊTRES DE FIN DE PARTIE RESTÉES OUVERTES : la 1re partie du jour ouvre « SÉRIE DE CONNEXION » sous le classement ; le joueur
   ne peut pas la fermer (le classement est dessus), REJOUER lançait donc la course suivante DERRIÈRE elle. Son gain est déjà versé (jourCommit) : on la
   referme sans rien lui demander, comme son propre bouton. */
MULTI.menage=function(){
  try{ const el=document.getElementById('serieW'); if(SERIEW&&SERIEW.on&&el){ try{ if(SERIEW.fini)SERIEW.fini(); }catch(e){} SERIEW.on=false; el.className=''; el.innerHTML=''; } }catch(e){}
};
MULTI.partir=function(){ /* bâtit la piste de la salle et lance la partie, retenue (en pause) jusqu'à l'heure du départ */
  if(TUTO.on||PARK.on)return 'ecole';
  MULTI.menage();
  MULTI.poserRoute();
  /* LE MÊME ENCHAÎNEMENT QUE LA FIN DU LÂCHER DU GARAGE (interface/garage-rendu.js : « GAR.go=null … closeGarage … resetGame / start »), sans son
     animation : la piste se bâtit, LE GARAGE SE FERME, la partie part. MESURÉ (test des vrais clients) : sans closeGarage, la caisse parcourait
     sa route (s avançait) mais son objet restait posé sur le socle de l'atelier, en (0, 1500, 0) — c'est cette pose-là que les autres recevaient. */
  const w9=started;
  GAR.go=null; GAR.sous=null; carGroup.rotation.set(0,0,0);
  if(!w9){ runStats.zones=0; engTier=0; coinsGot=0; prebDepPrend(rebuildMenuScene); }
  if(garageOn)closeGarage(w9);
  if(w9)resetGame(); else{ start(); try{ fireLaunchBoost(); }catch(e){} }
  MULTI.moteur();
  /* (2026-12-12, Sacha : « mêmes chances sur ordinateur et téléphone ») l'ACCÉLÉRATION AUTOMATIQUE pour tous, comme au téléphone ; rendue à l'arrêt */
  if(MULTI._gazAvant==null)MULTI._gazAvant=AUTO_GAS; AUTO_GAS=true;
  MULTI._retenue=true; paused=true;
  if(!MULTI._tour){ MULTI._tour=true; if(MUO_FILET&&!MULTI_RAF_AVANT){ clearInterval(MULTI._filetId); MULTI._filetId=setInterval(MULTI._filet,100); } else try{ requestAnimationFrame(MULTI._rAF); }catch(e){} }
  return null;
};
MULTI.gazRend=function(){ if(MULTI._gazFin!=null){ AUTO_GAS=MULTI._gazFin; MULTI._gazFin=null; } }; /* (2026-12-13, audit B2) le gaz d'avant le Survivant, gardé jusqu'à la fin d'une partie qui a continué en solo (multi-ecrans.js : sur.perdu) */
MULTI.arreter=function(){ /* la course est finie (ou quittée) : le jeu redevient le solo */
  if(MULTI._retenue){ MULTI._retenue=false; paused=false; }
  if(MULTI._gazAvant!=null){ AUTO_GAS=MULTI._gazAvant; MULTI._gazAvant=null; }
  MULTI.spectFin();
  MULTI.on=false; MULTI._aCharger=false;
  try{ plqRepeint(); }catch(e){} /* la plaque du solo revient */
  PREB.mu=false; try{ if(PREB.W&&!PREB.dep)prebAnnule('multi'); }catch(e){} /* la piste d'en face bâtie à la graine de la salle ne sert pas au solo */
  MULTI.routeRend(); /* (16/12) la mémoire des routes du solo revient, intacte (après l'annulation : le pré-bâti du multi remet d'abord la sienne) */
  if(MULTI._prebOn!==null){ PREB.on=MULTI._prebOn; CHANCE.on=MULTI._chanceOn; SURV.armed=!!MULTI._survArme; MULTI._prebOn=null; MULTI._chanceOn=null; }
  MULTI.viderAutres();
};

/* ===== LA VOITURE D'UN BOT (2026-12-12, Sacha : « 6 classes E, D, C, B, A, S… en fonction de chaque classe tu as des voitures différentes… comme si c'était des vrais joueurs ») =====
   Les voitures jouables, de la plus lente à la plus rapide (maxKmh), coupées en 6 tranches : un bot de classe E roule dans la 1re, un S dans la dernière.
   `alea` (donné par le serveur, le même chez tous) choisit dans la tranche : tout le monde voit la même voiture. La session DA lit A.classe, A.alea et
   A.voiture pour le modèle, la couleur et la traînée. */
MULTI.CLASSES=['E','D','C','B','A','S'];
MULTI.voitureDeClasse=function(classe,alea){
  if(!MULTI._parVitesse){ const L=[]; for(let i=0;i<CARS.length;i++){ const c=CARS[i]; if(c&&!c.retire&&c.shape&&c.maxKmh>0)L.push(i); } L.sort(function(a,b){ return CARS[a].maxKmh-CARS[b].maxKmh||a-b; }); MULTI._parVitesse=L; }
  const L=MULTI._parVitesse,n=L.length,k=Math.max(0,MULTI.CLASSES.indexOf(classe)),N=MULTI.CLASSES.length; if(!n)return 0;
  /* (2026-12-13, Sacha : « ils ont trop la même voiture ») un vrai joueur ne roule pas toujours la dernière voiture de sa ligue : à peu près un sur cinq
     garde sa caisse d'avant, celle de la tranche du dessous (jamais en E). Tiré de l'alea : le même pilote garde la même habitude d'une course à l'autre */
  const kk=(k>0&&MULTI.u01('vieille/'+(alea>>>0))<.2)?k-1:k;
  const a=Math.floor(kk*n/N),b=Math.max(a+1,Math.floor((kk+1)*n/N));
  return L[a+(MULTI.hacher('voit/'+(alea>>>0))%(b-a))];
};
/* un hachage (FNV-1a) et un tirage 0..1 qui ne dépendent que du texte : les mêmes chez tous les joueurs */
MULTI.hacher=function(s){ let h=2166136261; s=String(s); for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; };
MULTI.u01=function(s){ return MULTI.hacher(s)/4294967296; };

/* ===== L'HABIT DES BOTS : LEUR PEINTURE ET LEURS AILES (2026-12-13, Sacha : « ils ont trop la même voiture avec la peinture et les ailes de base, c'est pas bien ») =====
   Avant, chaque rival roulait en teinte d'usine et ailes de série : huit caisses de catalogue, ça sentait le bot. Un vrai joueur, lui :
     · plus il monte de ligue, plus il a dépensé : en E, beaucoup roulent encore d'origine ; en S, presque tous ont leur peinture et leurs ailes ;
     · il a un CARACTÈRE : le radin ne touche à rien, le frimeur a tout changé (et cher) — d'où UN trait par pilote (`z`) qui pousse à la fois la peinture et les ailes ;
     · les couleurs simples et les classiques (rouge, noir, blanc, gris Nardo, bleu nuit) se voient plus que les autres, les légendaires restent rares en bas ;
     · il garde son habit d'une course à l'autre (tout vient de son alea).
   Rendu : {peinture:i, aile:i, trainee:0} (des index de COSM), lu par MULTI.avecHabit pendant que la caisse se bâtit. null = pas un bot (un humain : comme avant). */
MULTI.HABIT={
  peinture:{E:.38,D:.48,C:.58,B:.68,A:.78,S:.86},         /* la part de pilotes qui ont changé de peinture (pour un caractère moyen) */
  aile:    {E:.22,D:.36,C:.50,B:.62,A:.72,S:.82},         /* … et d'ailes */
  /* la rareté de ce qu'ils portent, une fois qu'ils ont changé : commun, rare, épique, légendaire */
  rarP:{E:[70,24,6,0],D:[56,30,12,2],C:[42,34,18,6],B:[30,34,25,11],A:[20,30,32,18],S:[12,26,34,28]},
  rarA:{E:[70,28,2,0],D:[50,42,7,1],C:[32,48,16,4],B:[20,45,25,10],A:[12,38,32,18],S:[6,30,36,28]},
  /* les teintes qu'on voit le plus dans la rue (et donc sur la piste) */
  pop:{bolide:3,noir:3,neige:2.5,nardo:2.2,minuit:2,azur:1.6,taxi:1.4,fuchsia:1.3,chrome:1.8,flammes:1.6,carbone:1.8,stickers:1.4,camo:1.3,galaxie:1.5,rgb:1.4}
};
MULTI.habitBot=function(classe,alea){
  if(typeof COSM==='undefined')return null;
  const H=MULTI.HABIT,c=H.peinture[classe]!=null?classe:'C',a=alea>>>0,u=function(k){ return MULTI.u01('habit/'+k+'/'+a); };
  const RAR=['commun','rare','epique','legendaire'];
  /* son caractère : 1 sur 10 ne touche à rien (ou presque), le haut du panier a tout changé. ⚠ z = flambe(alea) du serveur (serveur-multi/pseudos.cjs) :
     le serveur en fait son style (frimeur ou prudent) — la même formule des deux côtés */
  const z=u('z'),m=z<.1?.15:(.55+.95*z);
  const tirer=function(cat,poidsR,cle){
    const L=COSM[cat]||[],par=[[],[],[],[]];
    for(let i=1;i<L.length;i++){ const d=L[i]; if(!d||d.retire)continue; const r=RAR.indexOf(d.r); par[r<0?1:r].push(i); }
    /* la rareté, poussée vers le haut chez un frimeur */
    const P=poidsR.map(function(w,k){ return par[k].length?w*(k>=2?(.5+z):1):0; }),tot=P.reduce(function(x,y){ return x+y; },0); if(!tot)return 0;
    let x=u(cle+'r')*tot,k=0; for(;k<3;k++){ if(x<P[k])break; x-=P[k]; }
    const I=par[k],W=I.map(function(i){ return H.pop[L[i].id]||1; }),tw=W.reduce(function(x,y){ return x+y; },0);
    let y=u(cle+'i')*tw; for(let j=0;j<I.length;j++){ if(y<W[j])return I[j]; y-=W[j]; } return I[I.length-1];
  };
  const h={peinture:0,aile:0,trainee:0};
  if(u('p')<Math.min(.97,H.peinture[c]*m))h.peinture=tirer('peinture',H.rarP[c],'p');
  if(u('a')<Math.min(.95,H.aile[c]*m))h.aile=tirer('aile',H.rarA[c],'a');
  return h;
};
/* l'habit du pilote `id` d'après ce que la salle dit de lui (un bot a une classe et un alea) ; null pour un humain */
MULTI.habitDe=function(id){
  try{
    const A=MULTI.autres&&MULTI.autres[id]; if(A&&A.bot&&A.classe)return MULTI.habitBot(A.classe,A.alea>>>0);
    const J=MULTI.salle&&MULTI.salle.joueurs,j=J&&J.find(function(x){ return x.id===id; }); if(j&&j.bot&&j.classe)return MULTI.habitBot(j.classe,j.alea>>>0);
  }catch(e){}
  return null;
};
/* la clé d'un modèle de caisse : la voiture et son habit (deux bots dans la même voiture mais pas la même peinture = deux modèles) */
MULTI.cleHabit=function(v,h){ return h?v+'/'+h.peinture+'/'+h.aile:String(v); };
/* bâtit (fn) la caisse d'un AUTRE pilote : son habit s'il en a un, sinon la teinte d'origine et les ailes de série — jamais MA peinture, MES ailes ni MA traînée */
MULTI.avecHabit=function(h,fn){
  const aShop=typeof SHOP!=='undefined',pv=aShop?SHOP.prev:null,pu=PHOTO_USINE,ci=COSM_IMPOSE;
  try{ if(aShop)SHOP.prev=null; PHOTO_USINE=true; COSM_IMPOSE=h?{peinture:h.peinture|0,aile:h.aile|0,trainee:h.trainee|0}:{peinture:0,aile:0,trainee:0}; return fn(); }
  finally{ if(aShop)SHOP.prev=pv; PHOTO_USINE=pu; COSM_IMPOSE=ci; }
};
/* la couleur qui le désigne (grille, étiquette, lueur) : celle de sa peinture si elle en a une franche, sinon celle de sa voiture */
MULTI.couleurHabit=function(v,h){
  try{ if(h&&h.peinture>0){ const d=COSM.peinture[h.peinture]; if(d){ const c=d.c!=null?d.c:(d.grad?d.grad[1]:null); if(c!=null)return c; } } }catch(e){}
  const f=CARS[v]||CARS[0]||{}; return f.color!=null?f.color:0xff6fae;
};

/* ----- l'heure commune et le lien ----- */
MULTI.heure=function(){ return Date.now()+MULTI.decalage; };
/* ===== L'HEURE DE L'IMAGE (2026-12-15, Sacha : « les rendus des joueurs sont beaucoup trop saccadés, leur nom, leur voiture, leur petit carré ») =====
   CAUSE 1 des saccades : les autres étaient posés à MULTI.heure(), lue au moment où le code passe dans l'image — tantôt tôt, tantôt tard selon la charge
   (2 à 10 ms d'écart d'une image à l'autre au téléphone), alors que MA caisse et la caméra avancent d'un pas d'image régulier. À 200 km/h, 5 ms = 28 cm :
   chaque rival tremblait d'avant en arrière par rapport à la caméra. Et chaque « pong » recalait l'horloge d'un coup (quelques ms : un sursaut de tous).
   MAINTENANT : l'heure de l'image = l'horodatage de l'image d'écran (celui de requestAnimationFrame, régulier) + l'écart entre les deux horloges, qui glisse
   en douceur (1,5 /s) vers sa valeur au lieu de sauter ; jamais en arrière. Elle date aussi les poses que J'envoie : chez les autres, l'écart entre deux
   poses colle à la distance parcourue (vitesse estimée juste). `?sans=heureimage` = comme avant. */
const MUO_HIMG=!/[?&]sans=[^&]*heureimage/.test(location.search);
const MUO_GIGUE=Math.min(1000,+((/[?&]gigue=(\d+)/.exec(location.search)||[])[1]||0)); /* (bancs) voir w.onmessage */
MULTI._hOff=null; MULTI._hOffA=0; MULTI._hDer=0;
MULTI.heureImage=function(nr){
  if(!MUO_HIMG)return MULTI.heure();
  const p=performance.now(), cible=Date.now()+MULTI.decalage-p;
  if(!(nr>0)||nr>p+40||nr<p-250)nr=p; /* hors d'une image de la boucle (le filet, un banc) : maintenant */
  const dt=MULTI._hOffA?Math.min(.25,Math.max(0,(p-MULTI._hOffA)/1000)):0; MULTI._hOffA=p;
  if(MULTI._hOff==null||Math.abs(cible-MULTI._hOff)>250)MULTI._hOff=cible; /* une vraie remise à l'heure (reprise, 1er pong) : d'un coup */
  else MULTI._hOff+=(cible-MULTI._hOff)*Math.min(1,dt*1.5);
  let t=nr+MULTI._hOff; if(t<MULTI._hDer&&MULTI._hDer-t<250)t=MULTI._hDer; MULTI._hDer=t;
  return t;
};
/* la page vient-elle d'ailleurs que du serveur de salles ? (la page publique de Vercel, l'app) : c'est elle qui a besoin de l'adresse fixe */
MULTI.pagePublique=function(){ let app=false; try{ app=!!EN_APP; }catch(e){} return app||/\.vercel\.app$/.test(location.hostname)||/[?&]pagepublique=1\b/.test(location.search); }; /* ?pagepublique=1 (banc) : cette page se comporte comme la page publique (adresse fixe, sonde du serveur) */
MULTI.adresse=function(){
  const q=/[?&]serveur=([^&]+)/.exec(location.search);
  if(q)return decodeURIComponent(q[1]);
  /* sans adresse réglée : le serveur qui a servi la page (serveur-multi/serveur.cjs sert aussi le jeu : une seule adresse, y compris par le tunnel) */
  /* (12/12, LA VERSION VERCEL) la page vient de Vercel, qui ne tient pas de salles : tant qu'aucune adresse fixe n'est réglée (MULTI.ADRESSE), le serveur est
     celui de CE PC (LANCER-SERVEUR.cmd). Un navigateur accepte ws://localhost depuis une page https. Pour jouer d'ailleurs : `?serveur=wss://…` (le tunnel). */
  if(MULTI.pagePublique())return MULTI.ADRESSE||'ws://localhost:8787';
  return (location.protocol==='https:'?'wss://':'ws://')+((/^https?:$/.test(location.protocol)&&location.host)?location.host:'localhost:8787');
};
MULTI.etat=function(e){ MULTI.etatLien=e; MULTI.appel('lien',e); };
MULTI.appel=function(n,a){ const f=MULTI.sur[n]; if(typeof f==='function')try{ f(a); }catch(e){ console.warn('MULTI.sur.'+n,e); } };
MULTI.dire=function(o){
  const w=MULTI.lien;
  if(w&&w.readyState===1)w.send(JSON.stringify(o));
  else if(o.t!=='etat'&&o.t!=='ping'&&MULTI._file.length<20)MULTI._file.push(o);
};
MULTI.pinger=function(){ MULTI.dire({t:'ping',c:Date.now()}); };
MULTI.connecter=function(url){
  if(url)MULTI.url=url; else if(!MULTI.url)MULTI.url=MULTI.adresse();
  if(MULTI.lien&&MULTI.lien.readyState<2)return;
  let w; try{ w=new WebSocket(MULTI.url); }catch(e){ MULTI.etat('coupe'); return; }
  MULTI.lien=w; MULTI.etat('ouvre');
  /* une prise qui ne s'ouvre pas (le tunnel en train de se refaire, un réseau qui avale la demande) n'attend pas la patience du navigateur (jusqu'à une minute) */
  /* (25/12/2026, réseau lent au banc) 5 s NE SUFFISENT PAS À UNE 4G À BOUT DE SOUFFLE : ouvrir une prise chiffrée demande trois ou quatre allers-retours ; à 1,5 s l'aller-retour ou plus, chaque prise était jetée
     juste avant de s'ouvrir, et le joueur n'entrait jamais (« Le serveur ne répond pas »), ou perdait sa course à la première coupure. La patience suit l'aller-retour mesuré quand j'ai une place, et
     grandit à chaque essai manqué quand j'en cherche une : 5, 10, 15 s. Banc : serveur-multi/tests/imprevus.cjs (lent). `?sans=patience` = 5 s toujours. */
  const patience=/[?&]sans=[^&]*patience/.test(location.search)?MULTI.OUVRE:Math.min(15000,Math.max(MULTI.OUVRE*(MULTI.moi?1:1+(MULTI._ouvLent|0)),MULTI.rtt<1e9?MULTI.rtt*5:0));
  setTimeout(function(){ if(MULTI.lien===w&&w.readyState===0){ MULTI._ouvLent=(MULTI._ouvLent|0)+1; try{ w.close(); }catch(e){} MULTI.perteLien(w,50); } },patience);
  w.onopen=function(){
    MULTI.etat('ouvert'); MULTI.rtt=1e9; MULTI._ouvN=0; MULTI._ouvLent=0; MULTI._ouvertA=Date.now();
    for(let i=0;i<5;i++)setTimeout(MULTI.pinger,i*150);
    MULTI._recuA=MULTI._veilleA=Date.now(); MULTI._veilleN=0;
    clearInterval(MULTI._ping); MULTI._ping=setInterval(MULTI.veille,1000);
    if(MULTI._reprise&&MULTI.moi)w.send(JSON.stringify({t:'reprendre',code:MULTI.moi.code,jeton:MULTI.moi.jeton,av:MULTI.av|0}));
    const f=MULTI._file; MULTI._file=[]; for(const o of f)w.send(JSON.stringify(o));
  };
  w.onmessage=function(ev){ MULTI._recuA=Date.now(); let m; try{ m=JSON.parse(ev.data); }catch(e){ return; } if(!(m&&typeof m.t==='string'))return;
    /* (2026-12-15, banc des saccades) `?gigue=120` : chaque paquet de poses arrive avec 0 à 120 ms de retard tiré au hasard (le réseau d'un téléphone en 4G) ; l'ordre peut changer, comme en vrai */
    if(MUO_GIGUE>0&&m.t==='etats'){ setTimeout(function(){ MULTI.recu(m); },Math.random()*MUO_GIGUE); return; }
    MULTI.recu(m); };
  w.onerror=function(){};
  w.onclose=function(){ MULTI.perteLien(w,1500); };
};
/* LE LIEN w EST PERDU (fermé, muet, ou jamais ouvert) : on le lâche et on retente après `delai` ms, en reprenant sa place (« reprendre », 15 s côté serveur). */
MULTI.perteLien=function(w,delai){
  if(MULTI.lien!==w)return;
  clearInterval(MULTI._ping); MULTI.lien=null; MULTI.etat('coupe');
  if(MULTI.moi&&MULTI._essais<8){ MULTI._essais++; MULTI._reprise=true; setTimeout(function(){ if(MULTI.moi&&!MULTI.lien)MULTI.connecter(); },delai); }
  /* 8 essais (12 s) sans retrouver le serveur : la place est perdue, on le DIT (sans ça la salle restait figée à l'écran, sans un mot) */
  else if(MULTI.moi){ MULTI.moi=null; MULTI._reprise=false; MULTI._essais=0; MULTI._file=[]; if(MULTI.on)MULTI.arreter(); if(!MULTI._annule)MULTI.appel('perdu','injoignable'); /* (26/12/2026, bugs iOS) recherche déjà ANNULÉE : rien n'est perdu, « CONNEXION PERDUE » surgissait 20 s après */ } /* (13/12) la file vidée : un « mort » ou « charge » périmé partait en tête de la recherche suivante (hors_salle) */
  /* pas encore de place (JOUER, CRÉER ou REJOINDRE attend dans la file) : on retente avant que l'écran ne dise « injoignable » (E.delai, 7 s) ; (24/12/2026) 4 fois au lieu d'une : un trou de 4 s pile à la connexion renvoyait à l'écran d'entrée */
  else if(MULTI._file.length&&MULTI._ouvN<4){ MULTI._ouvN++; setTimeout(function(){ if(!MULTI.lien&&MULTI._file.length)MULTI.connecter(); },delai); }
};
/* ===== LE LIEN MUET (jalon 6, 2026-12-11) =====
   VU PAR LE TUNNEL (11/12, 22h18) : le tunnel a perdu sa connexion une seconde (« no recent network activity ») ; il s'est refait tout seul, mais les prises des
   joueurs, elles, sont restées « ouvertes » sans plus rien recevoir. Le jeu attendait une fermeture qui ne venait pas : caisses figées à l'écran, puis éliminé
   « déconnecté » au bout des 15 s du serveur, sans avoir rien tenté. Un téléphone qui change d'antenne ou sort de veille fait la même chose.
   LA VEILLE, chaque seconde tant que le lien est ouvert : un ping (toutes les secondes en course, toutes les 4 s en salle ; le serveur répond à chacun), et si
   RIEN n'est arrivé depuis MUET ms en course (MUET_SALLE en salle), la prise est lâchée et refaite tout de suite, avec la reprise de sa place.
   Une veille elle-même en retard (le fil était gelé : une piste qui se bâtit, l'écran verrouillé) ne juge pas : les messages en attente passent d'abord. */
MULTI.veille=function(){
  const w=MULTI.lien,n=Date.now(); if(!w||w.readyState!==1)return;
  const tard=n-MULTI._veilleA>2500; MULTI._veilleA=n; MULTI._veilleN++;
  if(MULTI.on||MULTI._veilleN%4===0)MULTI.pinger();
  if(tard||!MULTI.moi)return;
  if(n-MULTI._recuA>(MULTI.on?MULTI.MUET:MULTI.MUET_SALLE)){ MULTI.mes.muets=(MULTI.mes.muets|0)+1; try{ w.close(); }catch(e){} MULTI.perteLien(w,50); }
};
/* (13/12/2026, pistes SURVIVANT B11 : « un joueur peut se ranger où il veut ») `?classe=` n'est lu qu'en DEV, comme E.classe (multi-ecrans.js) */
MULTI.classeUrl=function(){ let dv=false; try{ dv=!!DEV; }catch(e){} return dv?/[?&]classe=([EDCBAS])\b/.exec(location.search):null; };
MULTI.creer=function(pseudo,classe){ /* classe : E à S (2026-12-12, le couperet par classe ; la session RÉCOMPENSES la donnera) — `?classe=S` pour essayer */
  const q9=MULTI.classeUrl(); MULTI._annule=false; MULTI.connecter(); MULTI.dire({t:'creer',pseudo:pseudo,voiture:equippedCar(),v:MULTI.PROTO,av:MULTI.av|0,classe:q9?q9[1]:classe}); };
/* ===== LA PARTIE PUBLIQUE (2026-12-12, serveur : « chercher » / « annuler », voir serveur-multi/LISEZ-MOI.md) =====
   MULTI.chercher(pseudo,classe) : le serveur range le joueur dans une salle publique de sa classe (bienvenue puis salle{publique:true,departDans}) ; elle part seule
   à 8 humains ou 20 s après le premier arrivé, complétée par des bots. Ni bot+ ni lancer dans une salle publique. MULTI.annuler() rend la place (réponse « annule »). */
MULTI.chercher=function(pseudo,classe){ const q9=MULTI.classeUrl(); MULTI._annule=false; MULTI.connecter(); /* (12/12) montee : je suis dans mes 25 derniers points (PILOTE.zone, multi-recompenses.js) et je joue MA classe (pas un essai d'une autre) : le serveur me met dans la classe du dessus, contre ses plus faibles */
  const cl9=q9?q9[1]:(classe||'E'); let mt9=false; try{ mt9=!q9&&PILOTE.zone()&&PILOTE.nom(PILOTE.etat().c)===cl9; }catch(e){}
  MULTI.dire({t:'chercher',pseudo:pseudo,voiture:equippedCar(),v:MULTI.PROTO,av:MULTI.av|0,classe:cl9,montee:mt9}); };
MULTI.annuler=function(){ MULTI._annule=true; MULTI.dire({t:'annuler'}); };
/* (13/12, session DEBUG MULTI) ANNULER QUI CROISE LE DÉPART : le serveur a pu lancer la salle juste avant de lire « annuler ». Le « depart » (et le « feu ») qui
   arrivent alors sont ignorés jusqu'à la réponse « annule » ; avant, la course se bâtissait derrière l'écran du SURVIVANT et MULTI.on restait vrai.
   Toute nouvelle demande (creer, rejoindre, chercher) remet le drapeau à zéro. */
MULTI._annule=false;
/* ===== LE CHOIX PROVISOIRE DE LA CLASSE (2026-12-12, Sacha : « rajoute un bouton provisoire au début pour pouvoir choisir le niveau de classe des bots E, D, C… ») =====
   (2026-12-12 nuit, Sacha : « ça marche pas pour moi ») LA BARRE #muClasseEssai N'EXISTE PLUS : elle passait sur le titre et l'écran ne suivait pas le clic.
   Le choix se fait sur l'écran d'entrée du SURVIVANT, en touchant un des 6 BLASONS de la progression (multi-ecrans.js : E.choisirClasse, qui écrit
   MULTI.classeEssai et `localStorage.cashcarMultiClasseEssai` puis redessine tout). La classe choisie part avec JOUER (MULTI.chercher) et CRÉER UNE SALLE
   (MULTI.creer), et reste d'une fois sur l'autre. PROVISOIRE : `?classechoix=0` rend la classe du pilote et fige les blasons. */
/* (12/12 nuit, Sacha : « on doit pas pouvoir choisir sa classe, ça doit être un rang qu'on gagne ») LE CHOIX PROVISOIRE EST RETIRÉ : la classe est celle du pilote ;
   toucher un blason n'en montre que la fiche. L'ancien choix gardé en mémoire est effacé. */
try{ localStorage.removeItem('cashcarMultiClasseEssai'); }catch(e){}
MULTI.rejoindre=function(code,pseudo){ MULTI._annule=false; MULTI.connecter(); MULTI.dire({t:'rejoindre',code:code,pseudo:pseudo,voiture:equippedCar(),v:MULTI.PROTO,av:MULTI.av|0}); };
MULTI.pret=function(v){ MULTI.dire({t:'pret',v:!!v}); };
MULTI.bot=function(n){ MULTI.dire({t:'bot',n:n}); };
MULTI.lancer=function(){ const o={t:'lancer',palier:MULTI.palierSalle|0}; if(MULTI.carteSalle)o.carte=MULTI.carteSalle; MULTI.dire(o); };
MULTI.retour=function(){ MULTI.dire({t:'retour'}); };
/* SOLDER MA PARTIE en cours, comme le QUITTER de la pause (gains versés, écran de fin du jeu). Le joueur gagne ou se fait sortir parfois en pleine
   pause, voire devant « QUITTER LA PARTIE ? » : on referme d'abord la fenêtre (son dernier bouton, CONTINUER, comme Échap) et la feuille de pause. */
MULTI.solder=function(){
  if(!(MULTI.on&&started&&!gameOver&&mode!=='boom'))return;
  try{ const md9=document.getElementById('modale'); if(md9&&md9.classList.contains('on')){ const b9=md9.querySelectorAll('.modB .pbtn'); if(b9.length)b9[b9.length-1].click(); } }catch(e){}
  try{ feuilleFerme(document.getElementById('tPanel'),'open'); }catch(e){}
  try{ MULTI._mortDite=true; MULTI._retenue=false; paused=false; endGame(); }catch(e){ console.warn('MULTI solder',e); }
};
MULTI.quitter=function(){ /* quitte la salle et ferme le lien */
  MULTI.dire({t:'quitter'}); MULTI.moi=null; MULTI.salle=null; MULTI.course=null; MULTI._reprise=false; MULTI._file=[]; MULTI._ouvN=0;
  if(MULTI.on)MULTI.arreter();
  const w=MULTI.lien; MULTI.lien=null; clearInterval(MULTI._ping); if(w)try{ w.close(); }catch(e){}
  MULTI.etatLien='ferme';
};

/* ===== LA REPRISE APRÈS UNE COUPURE (13/12, session DEBUG MULTI 2 — « le jeu ne relit pas l'état du serveur au retour ») =====
   Le lien revient (« reprendre », 15 s côté serveur) : tout ce que le serveur a dit pendant la coupure est perdu. Il renvoie l'état de la salle dans
   « bienvenue » (salle, course, et la dernière « fin ») ; on rattrape ici ce qui a été manqué, dans l'ordre :
     · LA FIN : la course s'est finie pendant la coupure → la « fin » est rejouée (avant : on restait en course, MULTI.on vrai, sans écran de fin) ;
     · LE DÉPART : coupé pile au lancement, la piste ne se bâtissait jamais → le « depart » est rejoué (avec son heure s'il l'a déjà) ;
     · LE FEU : l'heure du départ donnée pendant la coupure → les écrans lancent leur décompte ;
     · MA MORT : le serveur m'a éliminé (déconnecté, inactif, couperet) → mon « elimine » est rejoué (avant : on conduisait une voiture morte).
   Les autres éliminés pendant la coupure sont relus dans la salle (relireSalle). Banc : serveur-multi/tests/reprise.cjs. */
MULTI.rattraper=function(m){
  const S=m.salle,C=m.course,moi=MULTI.moi&&MULTI.moi.id;
  const vivAvant={}; for(const id in MULTI.autres)vivAvant[id]=MULTI.autres[id].vivant!==false; /* (13/12, DEBUG MULTI 3) qui je croyais vivant avant la coupure */
  MULTI.relireSalle(S);
  /* (24/12/2026) ANNULER est parti dans une prise déjà morte (la 4G perdue, le lien pas encore dit coupé) : le serveur ne l'a jamais lu et me garde ma place. On le redit et on ne montre rien :
     sinon un pilote fantôme restait dans la recherche des autres, retenait leur grille 15 s (il ne disait jamais « chargé ») et courait sans personne. `?sans=redireannule` = avant */
  if(MULTI._annule&&!/[?&]sans=[^&]*redireannule/.test(location.search)){ MULTI.dire({t:'annuler'}); return; }
  /* (25/12/2026, « une partie ne casse jamais ») REVENU TROP TARD : l'app est passée derrière juste à « PARTIE TROUVÉE » ; au retour ma course est déjà finie, ou elle roule et le serveur m'en a
     sorti, sans que je l'aie jamais courue. Le jeu restait sur « TOUT LE MONDE EST LÀ » sans bouton pour en sortir, ou bâtissait la piste et me laissait conduire une caisse que personne ne voyait.
     On rend la place et on le dit : l'écran relance une recherche. Banc : serveur-multi/tests/imprevus.cjs (trouvee, trouveeAmis). `?sans=troptard` = avant. */
  if(!MULTI._annule&&!MULTI.on&&!/[?&]sans=[^&]*troptard/.test(location.search)){
    const J=(S.joueurs||[]).find(function(x){ return x.id===moi; });
    if((S.phase==='fin'&&m.fin&&MULTI._finVue!==S.code+m.fin.n)||(S.phase==='course'&&J&&!J.vivant)){ MULTI.quitter(); MULTI.appel('perdu','hors_salle'); return; }
  }
  if(!MULTI._annule){
    const meme=function(c){ return !!(c&&MULTI.course&&(c.n!=null&&MULTI.course.n!=null?c.n===MULTI.course.n:c.graine===MULTI.course.graine)); };
    if(m.fin&&MULTI.on&&meme(m.fin))MULTI.recu(m.fin);
    else if(C&&!meme(C))MULTI.recu(Object.assign({t:'depart'},C));
    else if(C){
      if(C.t0>0&&!(MULTI.course.t0>0)){ MULTI.course.t0=C.t0; MULTI.appel('feu',{t:'feu',t0:C.t0}); } else if(C.t0>0)MULTI.course.t0=C.t0;
      /* (13/12, DEBUG MULTI 3) l'heure du prochain couperet (un répit a pu la repousser pendant la coupure) ; les AUTRES éliminés pendant la coupure sont rejoués
         (avant : le HUD disait encore « 6/8 EN VIE » et la colonne d'attente les oubliait, seul A.vivant était relu) */
      if(C.prochain!=null&&isFinite(+C.prochain))MULTI.course._prochain=+C.prochain;
      if(S.phase==='course'&&MULTI.on){ let v0=0; (S.joueurs||[]).forEach(function(x){ if(x.vivant)v0++; });
        (S.joueurs||[]).filter(function(x){ return x.id!==moi&&!x.vivant&&vivAvant[x.id]; }).sort(function(a,b){ return (b.rang|0)-(a.rang|0); })
          .forEach(function(x){ MULTI.recu({t:'elimine',id:x.id,rang:x.rang|0,cause:x.cause||'deconnexion',vivants:v0}); }); }
      const J=(S.joueurs||[]).find(function(x){ return x.id===moi; });
      /* (13/12, DEBUG MULTI 3) ma « mort » envoyée dans une prise ouverte mais déjà morte (le lien muet) s'est perdue : le serveur me croit vivant. On la redit. */
      if(J&&J.vivant&&S.phase==='course'&&MULTI.on&&MULTI._mortDite&&MULTI._mortMsg)MULTI.dire(MULTI._mortMsg);
      if(J&&!J.vivant&&S.phase==='course'&&MULTI.on&&!MULTI._elimineVu){ let v=0; S.joueurs.forEach(function(x){ if(x.vivant)v++; }); MULTI.recu({t:'elimine',id:moi,rang:J.rang|0,cause:J.cause||'deconnexion',vivants:v}); }
    }
    else if(MULTI.on&&(S.phase==='attente'||S.phase==='fin')){ /* plus de course et pas de « fin » à rejouer : on rend le solo, classé d'après la salle */
      const cl=(S.joueurs||[]).filter(function(x){ return x.rang>0; }).sort(function(a,b){ return a.rang-b.rang; }).map(function(x){ return {id:x.id,pseudo:x.pseudo,bot:x.bot,rang:x.rang,dist:0,cause:x.cause||null}; });
      MULTI.recu({t:'fin',raison:'reprise',classement:cl});
    }
  }
  MULTI.appel('salle',S);
};
/* ----- ce que dit le serveur ----- */
MULTI.autre=function(id){
  let A=MULTI.autres[id];
  if(!A)A=MULTI.autres[id]={id:id,tampon:[],vivant:true,maille:null,pseudo:'',voiture:0,bot:false,aff:null,affT:0,vu:false};
  return A;
};
MULTI.viderAutres=function(){
  /* (2026-12-13, optimisation multi mobile) ce qui appartient au modèle gardé d'une vraie voiture (userData.multiGarde, multi-depart.js : D.vraie) est partagé
     par ses copies et resservira : on ne le libère plus (chaque départ renvoyait au GPU toutes les caisses, et pouvait recompiler leurs programmes) */
  const garde=function(r){ return !!(r&&r.userData&&r.userData.multiGarde); };
  for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(A.maille){ try{ scene.remove(A.maille); A.maille.traverse(function(o){ if(o.geometry&&!garde(o.geometry))o.geometry.dispose(); if(o.material){ if(Array.isArray(o.material))o.material.forEach(function(m){ if(!garde(m))m.dispose(); }); else if(!garde(o.material))o.material.dispose(); } }); }catch(e){} } }
  try{ if(typeof MOBA_oublie==='function')MOBA_oublie(null); }catch(e){}
  MULTI.autres={};
};
/* ===== QUI EST UN BOT (13/12/2026, pistes SURVIVANT 19 : « plus de bot:true dans salle ni fin ») =====
   Le serveur ne dit plus `bot:true`. Tout le jeu (la grille, la voiture d'un bot, l'écart des bots, les chocs, le podium) lisait `j.bot` : on le repose ici, une fois,
   sur chaque pilote reçu, d'après ce qui distingue encore un bot : son `alea` (seul un bot en a un), l'id « b… » du serveur, ou ce qu'on savait déjà de lui. */
MULTI.estBot=function(j){
  if(!j)return false; if(j.bot===true)return true; if(j.bot===false)return false;
  if(j.alea!=null&&(j.alea>>>0)!==0)return true;
  if(typeof j.id==='string'&&/^b\d/.test(j.id))return true;
  const A=MULTI.autres[j.id]; return !!(A&&A.bot);
};
MULTI.marquerBots=function(l){ if(Array.isArray(l))for(const j of l){ if(j&&typeof j==='object'&&!(MULTI.moi&&j.id===MULTI.moi.id))j.bot=MULTI.estBot(j); } };
/* ce que la salle dit de chacun (pseudo, bot, classe, alea, voiture) — (13/12, session DEBUG MULTI) relu aussi juste après le vidage du « depart » : sans ça la grille
   du chargement (D.charge, appelé tout de suite) ne savait plus la classe des bots et montrait une autre voiture que celle de la course */
MULTI.relireSalle=function(m){
  if(!m||!Array.isArray(m.joueurs))return;
  for(const j of m.joueurs){ if(MULTI.moi&&j.id===MULTI.moi.id)continue; const A=MULTI.autre(j.id); A.pseudo=j.pseudo; A.bot=j.bot; A.connecte=j.connecte!==false; A.ping=j.ping; A.classe=j.classe||null; A.alea=j.alea>>>0; A.voiture=(j.bot&&j.classe)?MULTI.voitureDeClasse(j.classe,A.alea):j.voiture; if(m.phase!=='course'||!j.vivant)A.vivant=j.vivant;
    if(j.bot&&j.classe){ const VA=MULTI._voitAlea||(MULTI._voitAlea={}); if(!(A.alea in VA)&&Object.keys(VA).length>240)MULTI._voitAlea={}; MULTI._voitAlea[A.alea]=A.voiture; } } /* (13/12, DEBUG MULTI 3) la caisse d'un bot par son alea : l'écran de fin la retrouve après arreter() */
};
MULTI.recu=function(m){
  try{ if(m.t==='salle')MULTI.marquerBots(m.joueurs); else if(m.t==='bienvenue'&&m.salle){ if(!(m.reprise&&MULTI.moi&&MULTI.moi.code===m.salle.code))for(const k9 in MULTI.autres)MULTI.autres[k9].bot=false; /* (26/12/2026, bugs iOS) une NOUVELLE salle : les ids repartent de j1, le « j5 » robot de la partie d'avant ne dit rien du « j5 » d'ici (un vrai joueur passait pour un robot, avec la voiture d'un autre) */ MULTI.marquerBots(m.salle.joueurs); } else if(m.t==='fin')MULTI.marquerBots(m.classement); }catch(e){}
  switch(m.t){
    case 'pong': { const n=Date.now(),r=n-m.c; if(r>=0&&r<=MULTI.rtt*1.25){ MULTI.decalage=m.s+r/2-n; if(r<MULTI.rtt)MULTI.rtt=r; } return; }
    case 'bienvenue': {
      const rep9=!!(m.reprise&&MULTI.moi&&m.salle&&MULTI.moi.code===m.salle.code);
      MULTI.moi={id:m.id,jeton:m.jeton,code:m.salle.code}; MULTI.salle=m.salle; MULTI._reprise=false; MULTI._essais=0;
      if(rep9){ MULTI.rattraper(m); return; }
      if(m.course&&MULTI.course&&m.course.t0)MULTI.course.t0=m.course.t0;
      MULTI.appel('salle',m.salle); return;
    }
    case 'salle':
      MULTI.salle=m; MULTI.relireSalle(m);
      MULTI.appel('salle',m); return;
    case 'depart': {
      if(MULTI._annule)return; /* (13/12) ANNULER est parti avant ce départ : on attend « annule », sans rien bâtir */
      MULTI.course=m; MULTI.viderAutres(); MULTI.relireSalle(MULTI.salle);
      /* bâtir la piste gèle l'image 1 à 10 s : s'il y a des écrans (sur.chargement), on leur laisse le temps de dessiner leur voile d'abord */
      /* (24/12/2026) un autre départ est arrivé, ou MA PLACE EST PERDUE pendant qu'on bâtit (jeton refusé, 8 essais) : la course partait quand même derrière « CONNEXION PERDUE »,
         en pause sur une grille que personne ne lâcherait plus. `?sans=placeperdue` = avant. */
      const perdu9=function(){ return MULTI.course!==m||(!MULTI.moi&&!/[?&]sans=[^&]*placeperdue/.test(location.search)); };
      const bati9=function(){
      if(perdu9())return;
      MULTI.planifier(m.graine,m.carte,m.palier);
      const refus=MULTI.partir();
      if(refus){ MULTI.appel('erreur',refus); return; }
      /* « charge » (ma piste est bâtie) ne part PAS ici : les 1res images après une construction sont lourdes (MESURÉ sans écran : 1,2 s sur nuages,
         7 s sur canyon). image() le dira quand 8 images de suite seront passées en moins de 100 ms (ou après 10 s) ; le serveur ne donne
         l'heure du départ (« feu ») que quand tout le monde l'a dit. */
      MULTI._aCharger=true; MULTI._fluide=0; MULTI._imgA=0; MULTI._chargeA=Date.now();
      MULTI.appel('depart',m);
      if(m.t0>0)MULTI.appel('feu',{t:'feu',t0:m.t0}); /* (13/12, DEBUG MULTI 2) un départ rattrapé à la reprise porte déjà son heure : le « feu » ne viendra plus */
      };
      if(typeof MULTI.sur.chargement==='function'){ MULTI.appel('chargement',m);
        /* (24/12/2026) d'abord les rivales, une par image (D.avantPiste, multi-depart.js), puis la piste ; un départ annulé entre deux rend ma caisse et s'arrête là */
        setTimeout(function(){ let T=[]; if(!perdu9())try{ T=(MULTI.D&&MULTI.D.avantPiste)?MULTI.D.avantPiste():[]; }catch(e){ T=[]; }
          const rendre=function(){ if(T.rendre)try{ T.rendre(); }catch(e){} };
          const pas=function(){ if(perdu9()){ rendre(); return; } const f=T.shift(); if(!f){ rendre(); setTimeout(bati9,T.rendre?16:0); return; } try{ f(); }catch(e){} setTimeout(pas,16); };
          pas(); },80); } else bati9();
      return;
    }
    /* (13/12/2026, pistes SURVIVANT 22/34, 23) les emotes et le lien d'un pilote : multi-emotes.js et multi-ecrans.js s'y abonnent */
    case 'emote': if(MULTI.EM&&MULTI.EM.on)MULTI.appel('emote',m); return; /* (13/12 au soir, Sacha : « enlève le truc des emote ») le serveur en diffuse encore (bots) : ignorées, ni bulle, ni ligne au fil, ni bip */
    case 'lien': { const A=MULTI.autres[m.id]; if(A)A.connecte=!!m.ok; MULTI.appel('lienPilote',m); return; }
    case 'annule': { const seul9=MULTI._annule; MULTI._annule=false; MULTI.moi=null; MULTI.salle=null;
      /* (13/12, DEBUG MULTI 3) la recherche rendue et rien de neuf demandé depuis : la prise se ferme (avant : la veille pinguait toutes les 4 s jusqu'à la fin de
         la session et tenait éveillé le serveur gratuit). Une nouvelle demande partie entre-temps (_annule remis à faux) garde la prise. */
      if(seul9){ const w9=MULTI.lien; MULTI.lien=null; clearInterval(MULTI._ping); if(w9)try{ w9.close(); }catch(e){} MULTI.etatLien='ferme'; MULTI._file=[]; }
      MULTI.appel('annule',m); return; } /* (12/12) la recherche d'une partie publique est rendue : MULTI.sur.annule */
    case 'feu': if(MULTI._annule)return; if(MULTI.course)MULTI.course.t0=m.t0; MULTI.appel('feu',m); return;
    case 'etats':
      for(const x of m.l){
        if(MULTI.moi&&x[0]===MULTI.moi.id)continue;
        const A=MULTI.autre(x[0]),B=A.tampon;
        if(!B.length||x[1]>B[B.length-1].ts){ const ts9=x[1]; let e9; if(MUO_ALLOC){ x.copyWithin(0,2); x.length-=2; e9=x; } else e9=x.slice(2); B.push({ts:ts9,e:e9}); /* (13/12, petites pistes multi : allocmulti) la pose reçue est raccourcie sur place, sans copie */ if(B.length>40)B.shift(); MULTI.mes.etats++; }
      }
      return;
    case 'elimine': { const A=MULTI.autres[m.id]; if(A){ A.vivant=false; A.sortie=m.cause; /* (16/12) la cause de sa sortie, pour la mesure (dbgBotsRoute) */ }
      if(MULTI.moi&&m.id===MULTI.moi.id){ if(MULTI._elimineVu)return; MULTI._elimineVu=true; } /* (13/12, DEBUG MULTI 2) le mien une seule fois (la reprise peut le redire) */
      if(MULTI.course&&m.prochain!=null&&isFinite(+m.prochain))MULTI.course._prochain=+m.prochain; /* (13/12/2026, piste 40) l'heure du prochain couperet, répit compris */
      if(A&&MULTI.spect&&A.vu&&A.aff)MULTI.spect.foc={p:A.aff.slice(),fin:performance.now()+1500}; /* 47 : le spectateur regarde l'explosion */
      /* éliminé par le SERVEUR (inactif, coupé) alors que ma voiture roule encore ici : ma partie se solde tout de suite */
      /* (13/12/2026, pistes SURVIVANT 5 / B2 : « on n'explose même pas quand c'est le couperet qui nous tue ») le couperet fait EXPLOSER ma caisse (la vraie mort du jeu,
         l'écran de fin vient après l'explosion) ; les autres causes du serveur (inactif, coupé) soldent la partie comme avant */
      if(MULTI.moi&&m.id===MULTI.moi.id&&!MULTI._mortDite){
        if(m.cause==='couperet'&&started&&!gameOver&&mode!=='boom'){ MULTI._mortDite=true; try{ CHANCE.inv=0; paused=false; MULTI._retenue=false; explode('couperet'); }catch(e){ MULTI.solder(); } }
        else MULTI.solder();
      }
      MULTI.appel('elimine',m); return; }
    case 'fin':
      MULTI.classement=m.classement; MULTI._finVue=(MULTI.moi?MULTI.moi.code:'')+m.n; /* cette fin-là est jugée : voir REVENU TROP TARD (rattraper) */
      /* le survivant roule encore : sa partie se termine ici, AVANT arreter() pour que la seconde chance soit encore coupée.
         Tout le monde arrive ainsi à l'écran de fin dans le même état (started && gameOver). */
      MULTI.solder();
      MULTI.arreter(); MULTI.appel('fin',m); return;
    case 'erreur':
      /* ma place n'existe plus (revenu trop tard, salle fermée) : on arrête d'envoyer, le jeu redevient le solo, l'écran le dira */
      if(MULTI.moi&&(m.code==='jeton_refuse'||m.code==='hors_salle'||(MULTI._reprise&&m.code==='salle_inconnue'))){ MULTI.moi=null; MULTI._reprise=false; MULTI._file=[]; if(MULTI.on)MULTI.arreter();
        /* (13/12, session DEBUG MULTI) la prise se ferme aussi : sans place, la veille pinguait toutes les 4 s jusqu'à la fin de la session (et tenait éveillé le serveur gratuit) */
        { const w9=MULTI.lien; MULTI.lien=null; clearInterval(MULTI._ping); if(w9)try{ w9.close(); }catch(e){} MULTI.etatLien='ferme'; }
        if(!MULTI._annule)MULTI.appel('perdu',m.code); return; } /* (26/12/2026) ANNULÉE avant : pas de panneau */
      MULTI.appel('erreur',m.code); return;
  }
};

/* ----- à chaque image d'une course : la retenue du départ, sa mort, sa pose, les autres ----- */
MULTI.pose=function(dans){ /* (13/12, petites pistes multi : allocmulti) `dans` : un tableau réutilisé (l'envoi de MULTI.image) ; sans lui, un tableau neuf (bancs, enregistrement des bots) */
  const z=runStats.zones|0,k=function(v,n){ return Math.round(v*n)/n; };
  /* (12/12, VU EN COURSE : trois bots et le joueur éliminés « inactif » au même mètre) Au passage d'un portail, le compteur de zones tourne parfois AVANT que `s`
     reparte de zéro : l'ancien s (toute la piste d'avant) était repris comme avance dans la nouvelle zone. La distance bondissait d'une piste entière, puis
     restait figée tant que la nouvelle piste n'avait pas été roulée d'autant : fausse avance au classement, et « inactif » au bout de 20 s. On attend donc
     que s soit vraiment reparti (MULTI._sVieux) avant de le compter. */
  const sI=(mode==='fall'&&curNear)?lastNearS:s;
  if(z!==MULTI._zone){ MULTI._base+=MULTI._sMax; MULTI._sMax=0; MULTI._zone=z; MULTI._sVieux=sI>150?sI:null; }
  if(MULTI._sVieux!=null&&(sI<MULTI._sVieux-100||sI<150||sI>MULTI._sVieux+400))MULTI._sVieux=null; /* reparti de zéro (ou, par sûreté, vraiment en train d'avancer au-delà) */
  if(MULTI._sVieux==null&&sI>MULTI._sMax)MULTI._sMax=sI;
  const p=carGroup.position,q=carGroup.quaternion;
  if(dans){ dans[0]=z; dans[1]=k(MULTI._base+MULTI._sMax,10); dans[2]=k(p.x,100); dans[3]=k(p.y,100); dans[4]=k(p.z,100); dans[5]=k(q.x,1000); dans[6]=k(q.y,1000); dans[7]=k(q.z,1000); dans[8]=k(q.w,1000);
    dans[9]=k(vKmh()/3.6,10); dans[10]=mode==='fall'?1:0; dans[11]=k(nitroOn?nitroHeldT:0,10); return dans; }
  return [z,k(MULTI._base+MULTI._sMax,10),k(p.x,100),k(p.y,100),k(p.z,100),k(q.x,1000),k(q.y,1000),k(q.z,1000),k(q.w,1000),k(vKmh()/3.6,10),mode==='fall'?1:0,
    k(nitroOn?nitroHeldT:0,10)]; /* (2026-12-12, chocs) e[11] : la nitro tenue sans interruption (s), pour juger un coup de bélier chez l'autre aussi */
};
MULTI.maille=function(A){ /* la caisse d'un adversaire : une forme simple à ses cotes et à sa couleur (les vrais modèles : session DA) */
  const f=CARS[A.voiture]||CARS[0]||{},w=f.w||1.9,h=f.h||.8,l=f.l||4.2;
  const g=new THREE.Group(),mat=new THREE.MeshBasicMaterial({color:f.color!=null?f.color:0xff6fae}); /* (12/12) un bot a la couleur de SA voiture, comme un joueur : plus de gris */
  const corps=new THREE.Mesh(new THREE.BoxGeometry(w,h*.55,l),mat); corps.position.y=h*.45; g.add(corps);
  const toit=new THREE.Mesh(new THREE.BoxGeometry(w*.8,h*.4,l*.45),mat); toit.position.set(0,h*.9,-l*.05); g.add(toit);
  g.visible=false; scene.add(g); return g;
};
/* ===== LES AUTRES AU PRÉSENT (2026-12-12, session des chocs — passation DA, M22 : « les afficher à leur place du moment avant de livrer les chocs ») =====
   AVANT : chaque adversaire était montré 120 ms en retard, entre deux états reçus (MULTI.montrerPasse, plus bas). Fluide et exact… pour le passé : à 200 km/h
   il était dessiné 7 m derrière sa vraie place, et dans un coup d'épaule il semblait en arrière du contact.
   MAINTENANT : on prolonge sa trajectoire depuis son DERNIER état reçu jusqu'à l'heure commune de l'image (sa vitesse = l'écart entre ses deux derniers
   états), et quand un état neuf arrive, l'écart entre l'ancienne trajectoire et la nouvelle n'est pas sauté : il fond en LISSE ms (on ne voit pas de
   téléportation). Un écart de plus de SAUT m (portail, chute, réapparition) n'est pas lissé. Sans état neuf, on prolonge PROLONGE ms au plus, puis la caisse
   s'arrête au bout de sa trajectoire. `?present=0` rend l'affichage d'avant (pour comparer). Mesuré par tests/clients-reels.cjs (« M22 »). */
MULTI.PRESENT=!/[?&]present=0/.test(location.search);
MULTI.PROLONGE=450;        /* ms : au plus ce temps de trajectoire prolongée au-delà du dernier état reçu — (2026-12-15, saccades) 300 → 450 : une pose en retard (4G, le faux lag des bots : 0,2 à 0,45 s) ne fige plus la caisse puis ne la fait plus bondir */
MULTI.LISSE=120;           /* ms : l'écart entre deux trajectoires successives fond à ce rythme (exponentielle). Rejoué hors ligne le 12/12 (60, 110, 200) : 60 perdait le moins de justesse — (2026-12-15, Sacha : « beaucoup trop saccadés ») 60 → 120 : à 60 la correction de chaque pose (15 par seconde) tenait en 1 ou 2 images, un à-coup à chaque fois */
MULTI.ECART_MAX=/[?&]ecartbots=0\b/.test(location.search)?0:2.3; /* m : de combien un bot s'écarte au plus de sa ligne enregistrée pour ne pas rouler dans un autre (0 : coupé, ?ecartbots=0) */
MULTI.LISSE_ROT=90;        /* ms : l'orientation montrée rejoint celle visée à ce rythme — (2026-12-15) 60 → 90, même raison */
MULTI.SAUT=6;              /* m : un écart plus grand saute d'un coup au lieu de fondre — (2026-12-15) au moins, ou 0,2 s de sa vitesse (à 200 km/h, 11 m : un retard de pose n'est plus un saut) */
MULTI.VMAX=250;            /* m/s : une « vitesse » plus grande entre deux états est un saut (portail, réapparition), pas un mouvement — au moins ; le seuil monte avec la vitesse annoncée (B14) */
MULTI.VMAX_HAUT=1500;      /* m/s : jamais au-delà (une réapparition fait des milliers de m/s) */
/* ===== LE PRÉSENT SANS SAUT (13/12/2026, opti-present-sauts : « des écarts de pointe de 8 à 75 m entre le rival affiché et sa vraie trace ») =====
   Deux cas prolongeaient une trajectoire fausse : (1) un saut de position plus petit que le seuil ci-dessus (qui monte à 1,7 × la vitesse annoncée + 40 m/s,
   plus de 900 m/s en nitro) était pris pour une vitesse, puis prolongé jusqu'à 300 ms : des dizaines de mètres devant la vraie caisse ; (2) une caisse en chute
   (e[10]) était prolongée en ligne droite 300 ms après sa dernière pose : la chute qui finit en mort s'arrête net, la gravité courbe la trajectoire.
   MAINTENANT, au sol (aucune des deux poses en chute), une vitesse calculée plus grande que 1,25 × la vitesse ANNONCÉE (e[9], celle du monde à 1 % près) + 20 m/s
   est un saut : la caisse est recalée net à sa nouvelle place, sans prolongation jusqu'à la pose suivante ; en chute, la prolongation s'arrête à PROLONGE_CHUTE.
   `?sans=presentsur` : comme avant. */
const MUO_PSUR=!/[?&]sans=[^&]*presentsur/.test(location.search);
const MUO_V2=!/[?&]sans=[^&]*vitesse2/.test(location.search); /* (2026-12-15) la vitesse sur deux intervalles et le saut à la vitesse ; `?sans=vitesse2` = comme avant */
MULTI.PROLONGE_CHUTE=120;  /* ms : au plus ce temps de prolongation pour une caisse en chute (la pose suivante arrive en 67 ms) */
MULTI.montrer=function(t){
  if(!MULTI.PRESENT)return MULTI.montrerPasse(t);
  const z=runStats.zones|0;
  if(!MULTI._qa){ MULTI._qa=new THREE.Quaternion(); MULTI._qb=new THREE.Quaternion(); }
  for(const id in MULTI.autres){
    const A=MULTI.autres[id],B=A.tampon;
    while(B.length>3)B.shift();
    const n=B.length,L=n?B[n-1]:null;
    let vis=A.vivant&&n>0&&t-L.ts<MULTI.PERIME&&L.e[0]===z;
    if(vis){
      const e=L.e;
      /* LA TRAJECTOIRE : refaite à chaque état reçu (sa position, sa vitesse entre ses deux derniers états, sa rotation entre ces deux états) */
      if(A.trajTs!==L.ts){
        const P=n>1?B[n-2]:null,d=P?(L.ts-P.ts)/1000:0;
        let vx=0,vy=0,vz=0,k=0;
        if(P&&P.e[0]===e[0]&&d>.02&&d<.4){
          vx=(e[2]-P.e[2])/d; vy=(e[3]-P.e[3])/d; vz=(e[4]-P.e[4])/d;
          /* (13/12/2026, pistes SURVIVANT B14, MESURÉ dans les traces : la vitesse d'une pose, e[9], est celle du monde à 1 % près et monte à 516 m/s en nitro) le seuil
             d'un saut suit la vitesse annoncée : 250 m/s fixes coupaient la prolongation au-delà de 900 km/h, les rivaux en nitro avançaient par bonds */
          const vl9=Math.min(MULTI.VMAX_HAUT,Math.max(MULTI.VMAX,1.7*Math.max(+e[9]||0,+P.e[9]||0)+40));
          let saut9=vx*vx+vy*vy+vz*vz>vl9*vl9;
          if(!saut9&&MUO_PSUR&&!e[10]&&!P.e[10]){ const va9=1.25*Math.max(+e[9]||0,+P.e[9]||0)+20; saut9=vx*vx+vy*vy+vz*vz>va9*va9; } /* (presentsur) au sol, plus vite que la vitesse annoncée : un saut */
          if(saut9){ vx=vy=vz=0; } else k=1/d;
          /* (2026-12-15, saccades) LA VITESSE SUR DEUX INTERVALLES : la pose d'avant-avant, si elle est de la même piste et sans saut, entre pour moitié
             (une pose datée un peu tôt ou un peu tard donnait une vitesse fausse de 5 à 10 %, prolongée jusqu'à la pose suivante : un à-coup à chaque pose) */
          const P2=MUO_V2&&!saut9&&n>2?B[n-3]:null,d2=P2?(L.ts-P2.ts)/1000:0;
          if(P2&&P2.e[0]===e[0]&&!e[10]&&!P2.e[10]&&d2>d+.02&&d2<.45){
            const wx=(e[2]-P2.e[2])/d2,wy=(e[3]-P2.e[3])/d2,wz=(e[4]-P2.e[4])/d2,va9=1.25*Math.max(+e[9]||0,+P2.e[9]||0)+20;
            if(wx*wx+wy*wy+wz*wz<=va9*va9){ vx=(vx+wx)*.5; vy=(vy+wy)*.5; vz=(vz+wz)*.5; } }
        }
        let nv;
        if(MUO_ALLOC){ /* (13/12, petites pistes multi : allocmulti) deux trajectoires par rivale, en alternance : l'ancienne reste lisible pour la continuité */
          if(!A._tj)A._tj=[{qa0:[0,0,0,0],qb:[0,0,0,0]},{qa0:[0,0,0,0],qb:[0,0,0,0]}];
          nv=A._tj[0]===A.traj?A._tj[1]:A._tj[0];
          nv.ts=L.ts; nv.x=e[2]; nv.y=e[3]; nv.z=e[4]; nv.vx=vx; nv.vy=vy; nv.vz=vz; nv.k=k; nv.cap=MUO_PSUR&&e[10]?MULTI.PROLONGE_CHUTE:0;
          if(P){ nv.qa=nv.qa0; nv.qa[0]=P.e[5]; nv.qa[1]=P.e[6]; nv.qa[2]=P.e[7]; nv.qa[3]=P.e[8]; } else nv.qa=null;
          nv.qb[0]=e[5]; nv.qb[1]=e[6]; nv.qb[2]=e[7]; nv.qb[3]=e[8];
        }else nv={ts:L.ts,x:e[2],y:e[3],z:e[4],vx:vx,vy:vy,vz:vz,qa:P?[P.e[5],P.e[6],P.e[7],P.e[8]]:null,qb:[e[5],e[6],e[7],e[8]],k:k,cap:MUO_PSUR&&e[10]?MULTI.PROLONGE_CHUTE:0};
        /* (14/12, bots-saccades : botslisses) L'ACCÉLÉRATION DES TROIS DERNIÈRES POSES : prolongée en ligne droite, la trajectoire ratait la pose suivante de
           1,1 m en médiane (p95 6,6 m : virages, bosses, mesuré au banc) ; avec la vitesse AU MOMENT de la pose (et non au milieu des deux dernières) et la
           courbure, elle la rate beaucoup moins. Accélération bornée à ACC_MAX, appliquée sur 0,2 s au plus (MULTI.trajP). */
        /* (botslisses) LA CHUTE BORNÉE APRÈS L'ARRIVÉE : PROLONGE_CHUTE se comptait depuis l'heure de la pose, or une pose arrive déjà vieille de ~85 ms
           (p95 150 : le retard simulé des bots, le réseau) ; en vol (e[10] : le « fall » du jeu, pas seulement la chute mortelle) la caisse s'arrêtait net
           puis bondissait de 10 m à chaque pose (mesuré au banc : pas de 0,00 m une image sur quatre). La borne court maintenant depuis l'arrivée, plus une période de pose. */
        if(MUO_LISSES&&nv.cap)nv.cap=Math.min(MULTI.PROLONGE,Math.max(0,t-L.ts)+MULTI.PROLONGE_CHUTE+1000/MULTI.HZ); /* une pose perdue (2 %) ne la fige pas non plus */
        nv.a=null;
        if(MUO_BACC&&nv.k&&n>2){ const Q=B[n-3],d1=(P.ts-Q.ts)/1000;
          if(Q.e[0]===e[0]&&d1>.02&&d1<.4&&(!MUO_ATTER||(!Q.e[10]===!e[10]&&!P.e[10]===!e[10]))){ /* (botsatterrit) pas d'accélération à cheval sur un décollage ou un atterrissage */ const g=2/(d1+d),a9=[(vx-(P.e[2]-Q.e[2])/d1)*g,(vy-(P.e[3]-Q.e[3])/d1)*g,(vz-(P.e[4]-Q.e[4])/d1)*g],m9=Math.hypot(a9[0],a9[1],a9[2]);
            if(m9<MULTI.ACC_MAX*4){ const r9=m9>MULTI.ACC_MAX?MULTI.ACC_MAX/m9:1; a9[0]*=r9; a9[1]*=r9; a9[2]*=r9; nv.a=a9; nv.vx=vx+a9[0]*d/2; nv.vy=vy+a9[1]*d/2; nv.vz=vz+a9[2]*d/2; } } }
        /* la continuité : là où l'ancienne trajectoire (et son écart pas encore fondu) mettait la caisse À CETTE IMAGE, la nouvelle la met aussi */
        if(A.traj&&A.disp){
          const h0=MULTI.prolonge(A.traj,t),h1=MULTI.prolonge(nv,t);
          const ex=MULTI.trajP(A.traj,h0,0)+A.err[0]-MULTI.trajP(nv,h1,0),ey=MULTI.trajP(A.traj,h0,1)+A.err[1]-MULTI.trajP(nv,h1,1),ez=MULTI.trajP(A.traj,h0,2)+A.err[2]-MULTI.trajP(nv,h1,2); /* trajP : tout droit sans accélération (R.a nul), comme avant */
          if(MULTI._rel&&MULTI._rel.e.length<4000)MULTI._rel.e.push([id,Math.round(t),nv.ts,ex,ey,ez,nv.vx,nv.vy,nv.vz,A.traj.vx,A.traj.vy,A.traj.vz,P?L.ts-P.ts:0,nv.k?1:0,+e[9]||0]); /* (bots-saccades) l'écart à chaque pose neuve */
          const sj9=MUO_V2?Math.max(MULTI.SAUT,.2*Math.sqrt(nv.vx*nv.vx+nv.vy*nv.vy+nv.vz*nv.vz)):MULTI.SAUT; if(ex*ex+ey*ey+ez*ez<sj9*sj9){ A.err[0]=ex; A.err[1]=ey; A.err[2]=ez; } else{ A.err[0]=A.err[1]=A.err[2]=0; A.qOk=false; }
        }else{ if(MUO_ALLOC&&A.err){ A.err[0]=A.err[1]=A.err[2]=0; } else A.err=[0,0,0]; A.qOk=false; }
        A.traj=nv; A.trajTs=L.ts;
      }
      /* l'écart fond */
      const dtI=A.dispT?Math.max(0,Math.min(.25,(t-A.dispT)/1000)):0,f=Math.exp(-dtI*1000/MULTI.LISSE);
      const R=A.traj,h=MULTI.prolonge(R,t);
      A.err[0]*=f; A.err[1]*=f; A.err[2]*=f;
      let x=MULTI.trajP(R,h,0)+A.err[0],y=MULTI.trajP(R,h,1)+A.err[1],w=MULTI.trajP(R,h,2)+A.err[2]; /* trajP : tout droit quand R.a est nul (sans botslisses), comme avant */
      /* (14/12/2026, bots-saccades vague 3 : botsatterrit) PAS SOUS LA ROUTE À L'ATTERRISSAGE. Un rival qui plonge (jusqu'à −120 m/s, mesuré au banc) était prolongé
         8 à 13 m SOUS la dalle avant que la pose de l'atterrissage arrive (elle a ~85 ms de retard) ; l'écart dépassait SAUT : place et orientation recalées
         d'un coup (+8 m, 20 à 36°). Maintenant, en vol et en descente, si sa DERNIÈRE pose était sur ou au-dessus de la dalle la plus proche (dalleProche, celle de
         l'atterrissage du joueur) et que la place prolongée passe dessous, à l'aplomb du bitume, elle est remontée à la hauteur de cette pose (au plus sur la dalle) ; aussi juste après l'atterrissage.
         Et l'accélération ne se calcule plus à cheval sur un décollage ou un atterrissage. `?sans=botsatterrit` : comme avant. */
      if(MUO_ATTER&&R.vy<-3){ /* en vol, ET juste après l'atterrissage : la 1re pose posée garde la vitesse du piqué (calculée à cheval), elle replongeait sous la route */
        const i9=dalleProche(x,y,w,1,2500,A._bi9!=null?A._bi9:-1); A._bi9=i9>=0?i9:null;
        if(i9>=0){ const p9=pts[i9],n9=Nn[i9],t9=T[i9],dx=x-p9.x,dy=y-p9.y,dz=w-p9.z,h9=dx*n9.x+dy*n9.y+dz*n9.z,g9=dx*t9.x+dy*t9.y+dz*t9.z; /* B (les binormales) est caché ici par le tampon : l'écart de côté se tire de T et Nn */
          const hL9=(R.x-p9.x)*n9.x+(R.y-p9.y)*n9.y+(R.z-p9.z)*n9.z,b9=Math.min(0,hL9); /* b9 : le plancher = la hauteur de sa dernière pose sur la dalle, au plus 0 */
          if(hL9>-.5&&h9<b9-.3&&h9>-THICK-30&&dx*dx+dy*dy+dz*dz-h9*h9-g9*g9<(ROAD_HALF+1.5)*(ROAD_HALF+1.5)){ const k9=b9-h9; x+=n9.x*k9; y+=n9.y*k9; w+=n9.z*k9; MULTI.mes.poses9=(MULTI.mes.poses9|0)+1; } }
      }
      /* (12/12 soir, Sacha : « toujours des problèmes de collision ») LES BOTS NE SE ROULENT PLUS DESSUS. Un bot rejoue une course enregistrée SEUL : deux bots
         sur la même ligne passaient l'un à travers l'autre. À l'affichage, un bot au sol qui chevauche une voiture déjà posée à cette image s'écarte de côté
         (au plus ECART_MAX, en douceur), puis revient sur sa ligne. Les chocs se jugent sur cette place montrée (A.aff) : ce qu'on voit reste ce qui touche. */
      if(A.bot&&MULTI.ECART_MAX>0){
        let but=0;
        if(!e[10]){
          if(!MULTI._ev){ MULTI._ev={r:new THREE.Vector3(),f:new THREE.Vector3(),q:new THREE.Quaternion()}; }
          const V9=MULTI._ev; V9.q.set(R.qb[0],R.qb[1],R.qb[2],R.qb[3]); V9.r.set(1,0,0).applyQuaternion(V9.q); V9.f.set(0,0,1).applyQuaternion(V9.q);
          for(const id2 in MULTI.autres){ const X=MULTI.autres[id2]; if(X===A||X.poseT!==t||!X.aff)continue;
            const dx=x-X.aff[0],dy=y-X.aff[1],dz=w-X.aff[2],lg=dx*V9.f.x+dy*V9.f.y+dz*V9.f.z,tr=dx*V9.r.x+dy*V9.r.y+dz*V9.r.z;
            if(Math.abs(lg)<4.4&&Math.abs(tr)<2.1&&dx*dx+dy*dy+dz*dz<36){ const sg=Math.abs(tr)>.1?Math.sign(tr):((A.alea>>>0)&1?1:-1); but+=sg*(2.1-Math.abs(tr)); } }
          but=Math.max(-MULTI.ECART_MAX,Math.min(MULTI.ECART_MAX,but));
          A.ec=(A.ec||0)+(but-(A.ec||0))*Math.min(1,dtI*(but?5:1.6));
          if(Math.abs(A.ec)>.01){ x+=V9.r.x*A.ec; y+=V9.r.y*A.ec; w+=V9.r.z*A.ec; }
        }else A.ec=(A.ec||0)*Math.exp(-dtI*3);
      }
      A.poseT=t;
      if(MUO_ALLOC&&A.aff){ A.aff[0]=x; A.aff[1]=y; A.aff[2]=w; } else A.aff=[x,y,w]; /* (allocmulti) en place : ses lecteurs copient (.slice) ou lisent dans l'image */
      A.affT=t; A.disp=true; A.dispT=t;
      if(!A.maille)try{ A.maille=MULTI.maille(A); }catch(e){ A.maille=null; }
      if(A.maille){
        A.maille.position.set(x,y,w);
        /* l'orientation visée : la dernière reçue, tournée encore du même pas (au plus 150 ms de plus), puis rejointe en douceur */
        MULTI._qb.set(R.qb[0],R.qb[1],R.qb[2],R.qb[3]);
        if(R.qa&&R.k){ MULTI._qa.set(R.qa[0],R.qa[1],R.qa[2],R.qa[3]); MULTI._qa.slerp(MULTI._qb,1+Math.min(.15,h)*R.k); MULTI._qb.copy(MULTI._qa).normalize(); }
        if(!A.qOk){ A.maille.quaternion.copy(MULTI._qb); A.qOk=true; }
        else A.maille.quaternion.slerp(MULTI._qb,1-Math.exp(-dtI*1000/MULTI.LISSE_ROT)).normalize();
      }
    }else{ A.disp=false; A.dispT=0; A.traj=null; A.trajTs=null; }
    A.vu=vis; if(A.maille)A.maille.visible=vis;
    /* (2026-12-13, optimisation multi mobile) L'ÉLIMINÉ SORT DE LA SCÈNE : caché, sa caisse restait dans `scene` jusqu'au départ suivant, et three r128 recalcule
       quand même chaque image les matrices de toute sa hiérarchie (pièces, roues, mandataires, flammes) — en Survivant, la plupart des autres sont éliminés tôt.
       Mort pour de bon (vivant faux), plus de chute ni de tonneau en cours (MULTI.C, MULTI.P), 1,5 s après : retirée (pas libérée : viderAutres s'en charge). */
    /* (13/12, petites pistes multi : horspiste) LA RIVALE VIVANTE HORS DE MA PISTE SORT AUSSI (une zone devant ou derrière, plus d'état depuis PERIME) :
       cachée 1,5 s de suite, retirée de la même façon ; elle revient dès qu'elle est revue (plus bas). `?sans=horspiste` : seul l'éliminé sort, comme avant. */
    if(A.maille&&!vis&&(A.vivant===false||(MUO_HORS&&A.tampon.length>0))&&A.maille.parent){ /* (13/12, relecture de l'optimisation ultime) une rivale VIVANTE ne sort de la scène que si elle a déjà reçu des états dans CETTE course : pendant le décompte le serveur n'en envoie aucun, et la grille se vidait au bout de 1,5 s */
      if(!A.horsT)A.horsT=t;
      else if(t-A.horsT>1500&&!(MULTI.C&&MULTI.C.chutes&&MULTI.C.chutes[id])&&!(MULTI.P&&MULTI.P.tombes&&MULTI.P.tombes[id]))A.maille.parent.remove(A.maille);
    }else if(vis){ A.horsT=0; if(A.maille&&!A.maille.parent)scene.add(A.maille); } /* revenu (reprise après coupure) : remis en scène */
  }
};
/* (botslisses) la place de la trajectoire R à h s : avec son accélération (sur 0,2 s au plus, puis tout droit) */
MULTI.ACC_MAX=150;    /* m/s² : l'accélération estimée au plus (une vraie caisse : virage serré à 100 m/s ≈ 50 ; plus = bruit, choc, réception) */
MULTI.trajP=function(R,h,i){ const p=i===0?R.x:i===1?R.y:R.z,v=i===0?R.vx:i===1?R.vy:R.vz; if(!R.a)return p+v*h; const hA=Math.max(0,Math.min(h,.2)); return p+v*h+R.a[i]*hA*(h-hA/2); };
/* le temps (s) de trajectoire prolongée à l'heure t : depuis l'état R, borné à PROLONGE (une heure un peu plus vieille que l'état, à cause du calage des horloges, recule un peu) */
MULTI.prolonge=function(R,t){ return Math.max(-.066,Math.min(R.cap||MULTI.PROLONGE,t-R.ts)/1000); }; /* R.cap : la borne d'une caisse en chute (presentsur) */
/* L'AFFICHAGE D'AVANT (jusqu'au 12/12) : 120 ms en retard, entre deux états reçus. Gardé pour `?present=0` (comparer) */
MULTI.montrerPasse=function(t){
  const T=t-MULTI.RETARD,z=runStats.zones|0;
  if(!MULTI._qa){ MULTI._qa=new THREE.Quaternion(); MULTI._qb=new THREE.Quaternion(); }
  for(const id in MULTI.autres){
    const A=MULTI.autres[id],B=A.tampon;
    while(B.length>2&&B[1].ts<=T)B.shift();
    const n=B.length; let vis=A.vivant&&n>0&&T-B[n-1].ts<MULTI.PERIME;
    if(vis){
      const a=B[0].e,b=n>1?B[1].e:a; let u=0;
      if(n>1&&T>B[0].ts){ const d=B[1].ts-B[0].ts; u=d>0?(T-B[0].ts)/d:1; if(u>1)u=1+Math.min(MULTI.EXTRA,T-B[1].ts)/Math.max(1,d); }
      vis=(u<=1?a[0]:b[0])===z;
      if(vis){
        if(!A.maille)try{ A.maille=MULTI.maille(A); }catch(e){ A.maille=null; }
        const x=a[2]+(b[2]-a[2])*u,y=a[3]+(b[3]-a[3])*u,w=a[4]+(b[4]-a[4])*u;
        A.aff=[x,y,w]; A.affT=T;
        if(A.maille){
          A.maille.position.set(x,y,w);
          MULTI._qa.set(a[5],a[6],a[7],a[8]); MULTI._qb.set(b[5],b[6],b[7],b[8]);
          A.maille.quaternion.copy(MULTI._qa).slerp(MULTI._qb,Math.min(1,u)).normalize();
        }
      }
    }
    A.vu=vis;
    /* (12/12, VU à l'essai) une caisse posée SUR LA CAMÉRA n'est pas dessinée : au départ, les bots qui attendent leur tour sont au point de départ, juste
       derrière la voiture du joueur, donc sur la caméra — leur boîte bouchait la moitié de l'écran. Provisoire, jusqu'à la grille de départ (session DA). */
    /* (13/12, SURVIVANT FINITIONS TÉL) en spectateur, la voiture regardée reste dessinée (la caméra est maintenant à ~6 m, comme en course) ; une autre caisse plus
       près de la caméra qu'elle (celle qui la suit de près passait ENTRE la caméra et elle, VU au banc : « TU REGARDES LEA_974 », l'image montrait POUPOUU94) ne l'est pas */
    if(A.maille){ const sp9=gameOver&&MULTI.spect?MULTI.spect.id:null,rP=sp9&&MULTI.spect.dist?Math.max(MULTI.PRES,MULTI.spect.dist-1):MULTI.PRES;
      A.maille.visible=vis&&(id===sp9||A.maille.position.distanceToSquared(camera.position)>rP*rP); }
  }
};
/* ===== LES BOTS LISSES (14/12/2026, bots-saccades, Sacha : « les bots et les rivaux saccadent, c'est chiant ») =====
   Les rivaux étaient placés à l'heure commune lue AU MOMENT où le code tourne (Date.now() + décalage), pas à l'heure de l'IMAGE : le travail fait avant
   dans la boucle varie de quelques ms d'une image à l'autre (et Date.now() n'a que la ms), et chaque « pong » recale le décalage d'un coup. À 100-500 m/s,
   chaque ms d'écart = 0,1 à 0,5 m de trop ou de moins sur ce pas-là, alors que l'image, elle, s'affiche à l'heure régulière de l'écran (rAF).
   MAINTENANT : l'heure des rivaux = l'heure rAF de l'image (`last`, la même que le dt du jeu) + un écart vers l'heure commune LISSÉ (il suit en douceur,
   au plus 1 ms par image ; un recalage de plus de 250 ms est pris d'un coup). Seulement quand la boucle du jeu appelle (le filet garde l'heure brute).
   L'heure des poses ENVOYÉES ne change pas. Deux autres morceaux, dans MULTI.montrer : la trajectoire prolongée avec l'accélération des trois dernières
   poses (`?sans=botsacc` la retire seule), et la borne de prolongation en vol comptée depuis l'arrivée de la pose. Mesures : passation/BOTS-SACCADES.md.
   `?sans=botslisses` : tout comme avant.
   ⚠ (FUSION avec main, 16/12) main a fait de son côté « L'HEURE DE L'IMAGE » (MULTI.heureImage(nr), plus haut, 15/12, en ligne) : la même idée (l'heure rAF
   de l'image + un écart lissé), qui date AUSSI les poses envoyées. C'est elle qui est gardée ; l'heure lissée de botslisses (1 ms par image au plus) est retirée
   (deux fonctions du même nom, l'une écrasait l'autre). `?sans=heureimage` coupe celle de main. Et main estime la vitesse sur deux intervalles (MUO_V2) :
   l'accélération de botslisses se calcule sur la vitesse du DERNIER intervalle — les deux ensemble se contredisent (la moyenne de main recule la vitesse
   d'un demi-intervalle, l'accélération la prolongeait jusqu'à la pose). Par défaut, MUO_V2 pilote la vitesse et l'accélération est éteinte ;
   `?sans=vitesse2` rend la vitesse d'un intervalle ET l'accélération (botsacc). La borne de vol depuis l'arrivée (botslisses) et « pas sous la route »
   (botsatterrit) restent allumées : elles ne touchent pas à la vitesse. */
const MUO_ATTER=!/[?&]sans=[^&]*botsatterrit/.test(location.search),MUO_LISSES=!/[?&]sans=[^&]*botslisses/.test(location.search),MUO_BACC=MUO_LISSES&&!MUO_V2&&!/[?&]sans=[^&]*botsacc/.test(location.search); /* sous-interrupteur : `?sans=botsacc` = sans l'accélération (le reste de botslisses gardé) — (fusion 16/12) seulement avec `?sans=vitesse2` : voir plus haut */
const MU_CHARGE_PRET=GUI.on&&!/[?&]sans=[^&]*chargepret/.test(location.search);
MULTI.image=function(nr){
  if(!MULTI.on)return;
  const t=MULTI.heure(), tI=MULTI.heureImage(nr); /* (2026-12-15) tI : l'heure de l'image (voir L'HEURE DE L'IMAGE) — les poses envoyées et les autres montrés */
  if(MULTI._aCharger){ const n9=Date.now(); MULTI._fluide=(MULTI._imgA&&n9-MULTI._imgA<100)?MULTI._fluide+1:0; MULTI._imgA=n9;
    /* (2026-12-14, demarrage-iphone-fable, lot 6 — audit P10 : « 9 à 20 s figées après le lancement ; la partie est déjà commencée pour les autres ») au téléphone, « chargé » attend AUSSI que
       plus aucun programme demandé par les images de la course ne soit en attente au guichet (lierPretRang(0)) : le décompte ne part pas sur une course dont la moitié des objets n'est pas
       encore à l'écran. Plafond : 13 s au lieu de 10 (le serveur, lui, part sans les retardataires à 15 s — chargeMaxMs : rien ne change dans le protocole). `?sans=chargepret` : comme avant. */
    const pr9=!MU_CHARGE_PRET||lierPretRang(0);
    if((MULTI._fluide>=8&&pr9)||n9-MULTI._chargeA>(MU_CHARGE_PRET?13000:10000)){ MULTI._aCharger=false; MULTI.dire({t:'charge'}); try{ if(MU_CHARGE_PRET&&window.__ccNote)window.__ccNote('multi','chargé en '+(n9-MULTI._chargeA)+' ms'+(pr9?'':' (plafond : des programmes attendent encore)')); }catch(e){} } }
  if(MULTI._retenue){ if(!MULTI.course||(MULTI.course.t0>0&&t>=MULTI.course.t0)){ MULTI._retenue=false; paused=false; } else paused=true; }
  if(!MULTI._mortDite&&!MULTI._retenue&&started&&(mode==='boom'||gameOver)){
    MULTI._mortDite=true;
    /* (13/12/2026, pistes SURVIVANT 31 : « SORTI PAR X ») celui qui m'a choqué il y a moins de 3 s est dit au serveur, qui le répète à tous dans `elimine` */
    const o9={t:'mort',cause:mode==='boom'?(mortCause||'chute'):'abandon'},C9=MULTI.C&&MULTI.C.dernier; if(C9&&C9.avec&&t-(C9.a||0)<3000&&o9.cause!=='abandon')o9.par=C9.avec;
    MULTI._mortMsg=o9; MULTI.dire(o9); MULTI.appel('mort',mortCause||'');
  }
  /* −8 ms : à 30 images/s (téléphone au frais), deux images font 66,7 ms tout juste ; sans cette marge une image sur deux ratait le seuil
     et la pose ne partait que 10 fois par seconde au lieu de 15 */
  if(!MULTI._mortDite&&!MULTI._retenue&&tI-MULTI._envoiA>=1000/MULTI.HZ-8){
    MULTI._envoiA=tI; if(MUO_ALLOC){ const o9=MULTI._etatO||(MULTI._etatO={t:'etat',ts:0,e:new Array(12)}); o9.ts=Math.round(tI); MULTI.pose(o9.e); MULTI.dire(o9); } else MULTI.dire({t:'etat',ts:Math.round(tI),e:MULTI.pose()}); /* l'état envoyé est réutilisé (dire l'écrit tout de suite, ne garde jamais un 'etat') */ MULTI.mes.envoyes++;
  }
  MULTI._tA=tI; MULTI.montrer(tI); /* (fusion 16/12) MULTI._tA : l'heure de l'image, relue par les chocs (multi-chocs.js) et le relevé */
  if(MULTI._rel&&MULTI._rel.l.length<MULTI._rel.n){ const r9=[Math.round(last*10)/10,t,camera.position.x,camera.position.y,camera.position.z]; for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(A.vu&&A.maille){ r9.push(id,A.maille.position.x,A.maille.position.y,A.maille.position.z); const R9=A.traj,L9=A.tampon[A.tampon.length-1]; if(R9&&MULTI._rel.x.length<40000)MULTI._rel.x.push([MULTI._rel.l.length,id,Math.round(MULTI._tA-R9.ts),R9.cap|0,R9.k?1:0,L9?L9.ts:0,L9&&L9.e[10]?1:0,A.tampon.length,A.maille.quaternion.x,A.maille.quaternion.y,A.maille.quaternion.z,A.maille.quaternion.w]); } } /* x[8..11] : l'orientation montrée (vague 3) */ MULTI._rel.l.push(r9); } /* (14/12, bots-saccades) le relevé image par image : window.dbgBotsTrace */
  { const dt9=MULTI._imgT?Math.max(0,Math.min(.1,(tI-MULTI._imgT)/1000)):0; MULTI._imgT=tI; try{ MULTI.aspirer(dt9); }catch(e){} }
};
/* ===== PAS DE PAUSE, ET LE SPECTATEUR (2026-12-12, Sacha : « oui » aux règles proposées) =====
   · En course à plusieurs, rien ne s'arrête pour un joueur : le ⏸, Échap et P ouvrent « ABANDONNER ? » (multi-ecrans.js) au lieu de la feuille PAUSE.
     La pause automatique (application cachée, son interrompu) reste : l'image est de toute façon figée, le serveur juge l'absence.
   · ÉLIMINÉ, ON REGARDE LA COURSE : la caméra se pose derrière le premier (le vivant le plus loin) ; ◀ ▶ passent aux autres. On ne voit une voiture
     que sur la piste qu'on a bâtie (A.vu) : quand la suivie la quitte, la caméra passe au plus avancé de ceux qu'on voit encore ; s'il n'y en a plus,
     l'écran garde l'image et le classement en direct. */
MULTI.pauseRefusee=function(){
  /* (13/12, DEBUG MULTI 3) pendant la grille et les feux (la retenue) : l'appui est avalé. Avant, il ouvrait la feuille PAUSE du solo et, au GO, la caisse
     partait (gaz auto) sous la feuille ; REPRENDRE pendant les feux relançait même un « GO ! » qui re-pausait la course. */
  if(MULTI.on&&MULTI._retenue&&started&&!gameOver)return true;
  if(!MULTI.on||!started||gameOver||mode==='boom'||MULTI._retenue||!MULTI.sur.abandon)return false;
  MULTI.appel('abandon'); return true;
};
/* (24/12/2026, le suivi) la pose d'une rivale À L'HEURE DE L'IMAGE : la dernière reçue peut être en avance (un serveur récent envoie les bots 0,25 s devant) ; A.pose est posée par MULTI.montrer */
MULTI.eDe=function(A){ const B=A.tampon,n=B.length; return n?(A.pose||B[n-1].e):null; };
MULTI.distDe=function(A){ const e=MULTI.eDe(A); return e?e[1]:0; };
MULTI.suivables=function(){ /* les vivants, du plus loin au moins loin */
  const l=[]; for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(A.vivant&&A.tampon.length)l.push(A); }
  return l.sort(function(a,b){ return MULTI.distDe(b)-MULTI.distDe(a); });
};
MULTI.spectDebut=function(){ MULTI.spect={id:null,snap:true}; MULTI.spectSuivre(0); };
MULTI.spectSuivre=function(sens){ /* 0 : le premier ; ±1 : le suivant ou le précédent au classement */
  if(!MULTI.spect)return null;
  if(sens)MULTI.spect.manuel=true; /* le joueur a choisi qui regarder : la caméra ne change plus seule pour le duel (47) */
  const l=MULTI.suivables(); if(!l.length){ MULTI.spect.id=null; return null; }
  let i=l.findIndex(function(A){ return A.id===MULTI.spect.id; });
  if(sens===0||i<0)i=0;
  else{
    /* (13/12, test du spectateur) LES FLÈCHES SAUTENT CEUX QU'ON NE VOIT PAS : une voiture plus loin que la piste bâtie (A.vu faux) était choisie, puis
       MULTI.camSpect revenait aussitôt au plus avancé qu'on voit — ◀ ne menait nulle part (le nom clignotait, la vue restait). Si personne n'est en vue,
       on passe de nom en nom comme avant (l'écran TROP LOIN DEVANT montre le classement). */
    const n=l.length,vu9=function(A){ return !!(A&&A.vu&&A.maille); };
    let j=(i+sens+n)%n;
    if(l.some(vu9))for(let k=0;k<n&&j!==i&&!vu9(l[j]);k++)j=(j+sens+n)%n;
    i=j;
  }
  if(l[i].id!==MULTI.spect.id){ MULTI.spect.id=l[i].id; MULTI.spect.snap=true; }
  return l[i];
};
MULTI.spectFin=function(){ const S=MULTI.spect; if(S&&S.fov0&&Math.abs(camera.fov-S.fov0)>.01){ camera.fov=S.fov0; camera.updateProjectionMatrix(); } MULTI.spect=null; };
MULTI.camSpect=function(dt){ /* appelée par la boucle juste avant le rendu, une fois la partie finie : vrai = on dessine */
  const S=MULTI.spect; if(!S||!gameOver)return false;
  if(!MULTI._sv){ MULTI._sv={d:new THREE.Vector3(),c:new THREE.Vector3(),v:new THREE.Vector3()}; }
  /* (13/12/2026, pistes SURVIVANT 47 : « la caméra passe toute seule sur une explosion ou sur le duel final ») une explosion vue : la caméra la regarde 1,5 s */
  if(S.foc&&performance.now()<S.foc.fin){
    const V0=MULTI._sv,f=S.foc.p,d0=dt||.016; V0.v.set(f[0],f[1],f[2]); V0.c.copy(camera.position).sub(V0.v); const L0=V0.c.length()||1;
    V0.c.multiplyScalar(Math.max(14,Math.min(L0,24))/L0).add(V0.v); V0.c.y=Math.max(V0.c.y,f[1]+5);
    camera.position.lerp(V0.c,Math.min(1,d0*4)); camera.up.set(0,1,0); camera.lookAt(V0.v); S.snap=true; return true;
  }
  if(S.foc)S.foc=null;
  /* le duel : à deux en vie, la caméra suit celui de derrière (on voit la chasse, l'autre devant), tant que le joueur n'a pas choisi */
  if(!S.manuel){ const l9=MULTI.suivables(); if(l9.length===2&&l9[1].vu&&l9[1].maille&&S.id!==l9[1].id){ S.id=l9[1].id; S.snap=true; } }
  let A=S.id?MULTI.autres[S.id]:null;
  if(!A||!A.vivant)A=MULTI.spectSuivre(0);
  if(!A||!A.maille||!A.vu){ /* la suivie est hors de notre piste (le premier file plus loin que ce qu'on a bâti) : le plus avancé de ceux qu'on voit encore */
    const V9=MULTI.suivables().find(function(X){ return X.vu&&X.maille; });
    if(!V9)return true; /* personne en vue : on garde l'image */
    S.id=V9.id; S.snap=true; A=V9;
  }
  const V=MULTI._sv,p=A.maille.position;
  /* (12/12, Sacha : « pourquoi le mode spectateur ne boost pas et ne fait pas de figure ? ») La caméra se plaçait derrière le NEZ de la voiture : quand elle
     tournait sur elle-même (une figure), la caméra tournait avec elle et la figure ne se voyait pas. Elle se place maintenant derrière sa ROUTE (le sens où
     elle avance, lissé) : la caisse tourne devant nous. Et sa nitro se sent : la vue s'élargit, la caméra recule et tremble un peu (S.nk). */
  const R9=A.traj,v9=R9?Math.sqrt(R9.vx*R9.vx+R9.vz*R9.vz):0,d9t=dt||.016;
  if(v9>8)V.d.set(-R9.vx/v9,0,-R9.vz/v9);
  else{ V.d.set(0,0,1).applyQuaternion(A.maille.quaternion); V.d.y=0; if(V.d.lengthSq()<1e-4)V.d.set(0,0,1); V.d.normalize(); } /* presque à l'arrêt : l'arrière de la voiture, à plat */
  if(!S.dir||S.snap)S.dir=V.d.clone(); else{ S.dir.lerp(V.d,Math.min(1,d9t*5)); if(S.dir.lengthSq()<1e-4)S.dir.copy(V.d); S.dir.normalize(); }
  V.d.copy(S.dir);
  const e9=MULTI.eDe(A),nit9=!!(e9&&e9[11]>0);
  S.nk=(S.nk||0)+((nit9?1:0)-(S.nk||0))*Math.min(1,d9t*(nit9?7:3));
  if(!S.fov0)S.fov0=camera.fov;
  { const f9=S.fov0+9*S.nk+3*Math.min(1,v9/140); if(Math.abs(camera.fov-f9)>.02){ camera.fov=f9; camera.updateProjectionMatrix(); } }
  /* ===== LA VOITURE SUIVIE À LA TAILLE DE LA MIENNE (2026-12-13, SURVIVANT FINITIONS TÉL, Sacha : « pourquoi les robots sont tout petits par rapport aux joueurs ? Change ça ») =====
     MESURÉ (dbgTailles, banc téléphone) : les caisses des autres ont EXACTEMENT les cotes de leur fiche, comme la mienne (aucune échelle dans le multi). Ce qui les
     rapetissait : la caméra. En course, la caméra est à ~6,5 m de ma caisse (mesuré ; boucle-3-physique.js : recul 3,6 + 0,42 × longueur, resserré en portrait) et elle prend la moitié de la largeur ; en
     spectateur, la voiture regardée était filmée de 11 m derrière et 4,2 m au-dessus (jamais moins de 9 m) : deux à trois fois plus petite à l'écran.
     Le spectateur prend maintenant le même cadrage que la course, calculé sur la longueur et la hauteur de la voiture suivie. */
  const f9c=CARS[A.bot&&MULTI.D?MULTI.D.voitureBot(A.id):A.voiture]||CARS[0]||{},hC9s=Math.max(0,(f9c.h||1.3)-1.5);
  let por9=0,pr9=1; try{ por9=POR; pr9=camProche('sol'); }catch(e){}
  const rec9=(3.6+(f9c.l||4.2)*.42+hC9s*1.6)*(1-por9*.28)*pr9,hau9=(rec9*.4+hC9s*.9)*(1+por9*.7)*pr9;
  S.dMin=Math.hypot(rec9,hau9)*.8;
  V.c.copy(p).addScaledVector(V.d,rec9+1.6*S.nk).y+=hau9;
  if(S.nk>.05){ const t9=performance.now()*.001; V.c.x+=Math.sin(t9*47)*.05*S.nk; V.c.y+=Math.sin(t9*61+1.3)*.04*S.nk; }
  if(S.snap||camera.position.distanceTo(V.c)>80){ camera.position.copy(V.c); S.snap=false; }
  else{ /* (12/12) la caméra AVANCE d'abord avec la voiture, puis rattrape le reste : avant, elle traînait de (vitesse / 6) mètres — 70 m derrière un bolide à 1500 km/h, qui n'était plus qu'un point, et encore plus loin dès qu'il prenait la nitro */
    if(S.pp){ V.v.copy(p).sub(S.pp); if(V.v.lengthSq()<60*60)camera.position.add(V.v); } /* du même pas que la voiture À L'ÉCRAN (pas de sa vitesse annoncée : entre deux nouvelles, elle peut ne pas avancer) */
    camera.position.lerp(V.c,Math.min(1,d9t*6)); }
  if(!S.pp)S.pp=new THREE.Vector3(); S.pp.copy(p); S.dist=camera.position.distanceTo(p);
  { const d9=camera.position.distanceTo(p),m9=S.dMin||4; if(d9<m9){ camera.position.sub(p).multiplyScalar(m9/Math.max(.01,d9)).add(p); } } /* jamais plus près que le cadrage de course (−20 %) ; la suivie n'est jamais cachée par MULTI.PRES (plus bas) */
  /* (13/12, SURVIVANT FINITIONS TÉL) le point visé suit le nouveau cadrage : la voiture à ~60 % de la hauteur de l'écran, au-dessus des boutons du spectateur (avant :
     8 m devant elle et 1,2 m au-dessus, réglé pour une caméra à 11 m ; à 6 m la caisse tombait sous « TU REGARDES ») */
  V.v.copy(p).addScaledVector(V.d,-rec9*.4).y+=hau9*.25;
  camera.up.set(0,1,0); camera.lookAt(V.v);
  return true;
};
MULTI._rAF=function(){ /* sa propre cadence : elle ne tourne que pendant une course */
  if(!MULTI.on){ MULTI._tour=false; return; }
  MULTI._nRaf=(MULTI._nRaf|0)+1;
  try{ requestAnimationFrame(MULTI._rAF); }catch(e){ MULTI._tour=false; }
  /* (2026-12-13, optimisation multi mobile : « tout optimiser aussi bien que le reste du jeu ») LE FILET SEULEMENT. MULTI.image tournait ici à CHAQUE
     rafraîchissement d'écran, alors que la boucle du jeu, calée à 30 i/s sur le téléphone qui chauffe (CAD, HC), saute une image sur deux (une sur quatre
     à 120 Hz) : poses, flammes, traînées, chocs et sons des 7 autres calculés deux fois par image montrée, et la puce réveillée tous les 16 ms. Et comme
     loop passe avant ce rappel, le rendu prenait les poses de l'image d'écran d'avant. Désormais loop l'appelle juste avant la ligne de départ et le
     rendu (moteur/boucle-6-hud.js) ; ici, il ne part que si loop ne l'a pas fait depuis 120 ms (chargement, voile, portail : la mesure « charge »,
     la retenue du départ, la mort et la pose envoyée continuent). `?multiraf=1` = comme avant (à chaque rafraîchissement). */
  if(!MULTI_RAF_AVANT&&performance.now()-(MULTI._imgLoop||0)<120)return;
  MULTI._nFilet=(MULTI._nFilet|0)+1;
  try{ MULTI.image(); }catch(e){ console.warn('MULTI.image',e); }
};
/* ===== LE FILET SANS RÉVEIL À CHAQUE RAFRAÎCHISSEMENT (13/12/2026, petites pistes multi : « filetraf », audit perf multi, piste 11) =====
   Le rappel rAF du filet réveillait la page à chaque rafraîchissement (120×/s en ProMotion) pour, presque toujours, revenir tout de suite : loop fait déjà
   MULTI.image. Une minuterie de 100 ms suffit : elle ne prend le relais que si loop n'est pas passée depuis 120 ms (chargement, voile, portail), comme avant.
   Page cachée : rien (le rAF d'avant ne tournait pas non plus). `?sans=filetraf` (ou `?multiraf=1`) : le rAF d'avant. */
MULTI._filet=function(){
  if(!MULTI.on){ MULTI._tour=false; clearInterval(MULTI._filetId); MULTI._filetId=0; return; }
  MULTI._nRaf=(MULTI._nRaf|0)+1;
  if(document.hidden||performance.now()-(MULTI._imgLoop||0)<120)return;
  MULTI._nFilet=(MULTI._nFilet|0)+1;
  try{ MULTI.image(); }catch(e){ console.warn('MULTI.image',e); }
};
/* ===== LA SECONDE CHANCE DE LA 1re MINUTE (13/12/2026, pistes SURVIVANT 45 : « chute à 0:30 = 8e place sèche, 30 s d'attente pour 30 s de jeu ») =====
   Avant la 1re explosion du couperet, UNE chute par course est rattrapée par le bouclier de la seconde chance du solo (chanceProtege, seconde-chance.js) :
   la caisse repart sur la route, en arrière (CH_RECUL), et clignote 1 s. La distance du classement garde son maximum : c'est le terrain perdu qui coûte.
   Une seule fois, seulement une chute (vide, trop d'air), jamais un mur. `?chancemu=0` la coupe. */
MULTI.CHANCE_MU=!/[?&]chancemu=0\b/.test(location.search);
MULTI.tCourse=function(){ const c=MULTI.course; return (c&&c.t0>0)?MULTI.heure()-c.t0:null; };
(function(){
  const ex0=explode;
  explode=function(cause){
    try{
      if(MULTI.on&&MULTI.CHANCE_MU&&!MULTI._chanceMu&&!MULTI._mortDite&&!MULTI._retenue&&started&&!gameOver&&mode!=='boom'&&(mode==='fall'||cause==='vide'||cause==='air')&&!(CHANCE.inv>0)){
        const tc=MULTI.tCourse(),c=MULTI.course&&MULTI.course.couperet,lim=(c&&c.premier)||60000;
        if(tc!=null&&tc>=0&&tc<lim){ MULTI._chanceMu=true; CHANCE.inv=1.2; MULTI.appel('chanceMu',{t:tc}); }
      }
    }catch(e){}
    return ex0.apply(this,arguments);
  };
})();
/* ===== L'ASPIRATION (13/12/2026, pistes SURVIVANT 42 : « le rattrapage naturel qui manque, et ça crée des duels ») =====
   Dans le sillage d'une voiture (devant moi de 3 à 30 m, dans ma ligne), l'aspiration monte en 1,2 s ; pleine, elle donne +7 % de vitesse (vitMult, par
   MULTI.P.lentK dans multi-pouvoirs.js). Elle retombe vite hors du sillage. `?aspi=0` la coupe. */
MULTI.ASPI={on:!/[?&]aspi=0\b/.test(location.search),GAIN:.07,PORTEE:30,LARG:3.2,MONTE:1.2,DESCEND:2.5};
MULTI.aspK=0;
MULTI.aspirer=function(dt){
  const A9=MULTI.ASPI; let vu=null;
  if(A9.on&&mode==='drive'&&started&&!gameOver&&!paused&&!MULTI._retenue&&!MULTI._mortDite){
    const p=carGroup.position,dm=(MULTI._base||0)+(MULTI._sMax||0);
    for(const id in MULTI.autres){ const A=MULTI.autres[id]; if(!A.vivant||!A.vu||!A.aff)continue;
      const g=MULTI.distDe(A)-dm; if(g<3||g>A9.PORTEE)continue;
      const dx=A.aff[0]-p.x,dy=A.aff[1]-p.y,dz=A.aff[2]-p.z,d2=dx*dx+dy*dy+dz*dz;
      if(d2<(A9.PORTEE+6)*(A9.PORTEE+6)&&d2-g*g<A9.LARG*A9.LARG){ vu=A; break; } }
  }
  const k0=MULTI.aspK; MULTI.aspK=vu?Math.min(1,k0+dt/A9.MONTE):Math.max(0,k0-dt*A9.DESCEND);
  if(vu&&k0<1&&MULTI.aspK>=1)MULTI.appel('aspiration',vu.id);
};
/* ===== LA NITRO DE SURVIE (13/12/2026, pistes SURVIVANT 43 : « petit bonus de nitro au porteur de la bombe ») =====
   Une fois par explosion du couperet, quand je porte la bombe à 15 s ou moins (multi-ecrans.js le voit), ma réserve bleue reçoit 35 % de son plein. */
MULTI.nitroSurvie=function(){
  if(!(MULTI.on&&started&&!gameOver&&mode!=='boom'&&!MULTI._mortDite&&!MULTI._retenue))return false;
  try{ const mx=(ENGINE_TIERS[engTier]||ENGINE_TIERS[0]).res||2; nitroX=Math.min(2,nitroX+.35*mx); try{ nbPrend('x'); }catch(e){} try{ hap([15,30,15]); }catch(e){} return true; }catch(e){ return false; }
};
const MULTI_RAF_AVANT=/[?&]multiraf=1\b/.test(location.search);
/* (13/12/2026, petites pistes multi) les interrupteurs : `?sans=horspiste` (rivales vivantes hors piste gardées en scène, pièces non figées), `?sans=allocmulti`
   (tableaux neufs à chaque image et à chaque état), `?sans=filetraf` (le filet en rAF) */
const MUO_HORS=!/[?&]sans=[^&]*horspiste/.test(location.search), MUO_ALLOC=!/[?&]sans=[^&]*allocmulti/.test(location.search), MUO_FILET=!/[?&]sans=[^&]*filetraf/.test(location.search);
/* (13/12 soir) dbgBotsHabits() : chaque bot de la salle, son pseudo affiché, sa classe, sa voiture, sa peinture et ses ailes (MULTI.habitBot) ;
   dbgBotsHabits('S', 40) : 40 habits tirés au hasard dans la classe S (la répartition, sans salle) */
window.dbgBotsHabits=function(classe,n){
  const dit=function(v,h){ return {voiture:(CARS[v]||{}).name,peinture:h?(COSM.peinture[h.peinture]||{}).id:'(humain)',aile:h?(COSM.aile[h.aile]||{}).id:'(humain)'}; };
  if(classe){ const L=[]; for(let i=0;i<(n|0||40);i++){ const a=(Math.random()*4294967296)>>>0; L.push(dit(MULTI.voitureDeClasse(classe,a),MULTI.habitBot(classe,a))); } return L; }
  const J=(MULTI.salle&&MULTI.salle.joueurs)||[];
  return J.filter(function(j){ return j.bot; }).map(function(j){ const v=MULTI.voitureDeClasse(j.classe,j.alea>>>0);
    return Object.assign({nom:MULTI.D&&MULTI.D.nom?MULTI.D.nom(j.id,j.pseudo):j.pseudo,classe:j.classe},dit(v,MULTI.habitDe(j.id))); });
};
/* (14/12/2026, bots-saccades) LE RELEVÉ DES RIVAUX IMAGE PAR IMAGE (banc : outils/multi/banc-bots-saccades.cjs) : dbgBotsTrace(n) arme n images ;
   dbgBotsTrace() rend [[heure rAF de l'image, heure commune, caméra x y z, puis id x y z de chaque rival montré]…] */
window.dbgBotsTrace=function(n){ if(n>0){ MULTI._rel={n:n,l:[],e:[],x:[]}; return true; } if(n==='e'||n==='x')return MULTI._rel?MULTI._rel[n]:null; return MULTI._rel?MULTI._rel.l:null; };
/* (16/12/2026, Sacha : « les bots s'envolent, ils n'ont pas la même physique que le joueur ») LES RIVAUX PAR RAPPORT À LA ROUTE : dbgBotsRoute() rend, pour chaque
   autre caisse, sa place MONTRÉE mesurée sur la dalle la plus proche de MA piste — haut (m au-dessus du bitume, négatif : dessous), cote (m du milieu de la route),
   loin (m jusqu'à cette dalle) — avec sa dernière pose reçue (zone, distance, vitesse, en vol) et son âge. Une caisse sur la route : haut ≈ 0, cote < la demi-route. */
window.dbgBotsRoute=function(){
  const r1=function(x){ return Math.round(x*10)/10; },t=MULTI.heure(),LA=[];
  const sur=function(p){ const i9=p?dalleProche(p[0],p[1],p[2],1,4e6,-1):-1; if(i9<0)return null;
    const q=pts[i9],n9=Nn[i9],t9=T[i9],dx=p[0]-q.x,dy=p[1]-q.y,dz=p[2]-q.z,h9=dx*n9.x+dy*n9.y+dz*n9.z,g9=dx*t9.x+dy*t9.y+dz*t9.z;
    return {i:i9,haut:r1(h9),cote:r1(Math.sqrt(Math.max(0,dx*dx+dy*dy+dz*dz-h9*h9-g9*g9))),loin:r1(Math.sqrt(dx*dx+dy*dy+dz*dz))}; };
  for(const id in MULTI.autres){ const A=MULTI.autres[id],B=A.tampon,n=B.length,e=A.pose||(n?B[n-1].e:null); /* (24/12/2026) A.pose : la pose montrée ; la dernière reçue est 250 ms devant (bots en avance) et disait « au sol » une caisse encore en l'air */
    LA.push(Object.assign({id:id,pseudo:A.pseudo,bot:!!A.bot,vivant:A.vivant,vu:!!A.vu,zone:e?e[0]:null,dist:e?r1(e[1]):null,v:e?r1(e[9]):null,vol:e?e[10]:null,age:n?Math.round(t-B[n-1].ts):null,
      sortie:A.sortie||null,classe:A.classe||null,aff:A.aff?[r1(A.aff[0]),r1(A.aff[1]),r1(A.aff[2])]:null,pose:e?[r1(e[2]),r1(e[3]),r1(e[4])]:null},A.vu?sur(A.aff):null,{posee:e?sur([e[2],e[3],e[4]]):null})); }
  const p=carGroup.position;
  const e9=[]; for(let q=0;q<=8;q++){ const c=pts[Math.min(NP-1,Math.floor(q*(NP-1)/8))]; if(c)e9.push(Math.round(c.x),Math.round(c.y),Math.round(c.z)); } /* neuf points de la piste, du départ au portail : son empreinte à l'œil */
  return {t:Math.round(t),t0:MULTI.course?MULTI.course.t0:null,zone:runStats.zones|0,demiRoute:ROAD_HALF,NP:NP,L:Math.round(L),piste:e9,moi:Object.assign({mode:mode,s:r1(s),kmh:Math.round(vKmh()),p:[r1(p.x),r1(p.y),r1(p.z)]},sur([p.x,p.y,p.z])),autres:LA};
};
/* (2026-12-15, saccades) window.dbgFluide(ms) : pendant ms (6000), à chaque image d'écran, chaque autre caisse (à moins de 250 m) dans l'espace de la caméra et à l'écran, son nom et son point ;
   rend le « tremblé » = la 2e différence d'une image à l'autre (cm dans l'espace de la caméra, px à l'écran pour les caisses, les noms et les points), médiane et 95e centile, sur
   ramenée à des images de 16,7 ms (les intervalles d'images varient). Une caisse qui glisse : ~0 ; une qui avance par à-coups : beaucoup.
   window.dbgLisse({LISSE:60,…}) change les constantes du lissage (bancs) et les rend. */
window.dbgLisse=function(o){ if(o)for(const k in o)if(/^(LISSE|LISSE_ROT|PROLONGE|SAUT)$/.test(k))MULTI[k]=+o[k]; return {LISSE:MULTI.LISSE,LISSE_ROT:MULTI.LISSE_ROT,PROLONGE:MULTI.PROLONGE,SAUT:MULTI.SAUT}; };
window.dbgFluide=function(ms){ return new Promise(function(ok){
  const T=new THREE.Matrix4(),v=new THREE.Vector3(),H={},CH=[],t0=performance.now(); let n=0;
  let jeu9=-1;
  const f=function(){ if((window.__imagesJeu|0)===jeu9){ if(performance.now()-t0<(ms||6000))requestAnimationFrame(f); else fin(); return; } jeu9=window.__imagesJeu|0; /* seulement les images que le jeu a vraiment dessinées (au téléphone, une image d'écran sur deux) */
    camera.updateMatrixWorld(); T.copy(camera.matrixWorldInverse);
    for(const id in MULTI.autres){ const A=MULTI.autres[id],M=A.maille; if(!M||!M.visible||!M.parent)continue; v.copy(M.position).applyMatrix4(T);
      const e=MULTI.D&&MULTI.D.etiq&&MULTI.D.etiq[id], lb=e&&e.style.display!=='none'&&e._tx!=null?[e._tx,e._ty]:null, pt=e&&e._p&&e._p.style.display!=='none'&&e._p._tx!=null?[e._p._tx,e._p._ty]:null;
      const sx=v.clone().applyMatrix4(camera.projectionMatrix), ec=v.z<0?[(sx.x+1)/2*VP.w,(1-sx.y)/2*VP.h]:null; /* la caisse à l'écran (px) */
      (H[id]=H[id]||[]).push([performance.now(),v.x,v.y,v.z,lb,pt,ec,[M.position.x,M.position.y,M.position.z]]); }
    CH.push([performance.now(),0,0,0,0,0,0,[camera.position.x,camera.position.y,camera.position.z]]);
    n++; if(performance.now()-t0<(ms||6000))requestAnimationFrame(f); else fin(); };
  const fin=function(){ const c=[],l=[],p=[],e9=[],w9=[],cam=[],nb={};
    /* la 2e différence ramenée à une image de 16,7 ms : (v2 − v1) / Δt × 16,7² — juste même quand les intervalles d'images varient */
    const acc=function(a,b,d,k,j,dim){ const t1=(b[0]-a[0])/16.7,t2=(d[0]-b[0])/16.7; if(t1<.5||t2<.5||t1>4.5||t2>4.5)return null; let s2=0;
      for(let q=0;q<dim;q++){ const x0=j==null?a[k+q]:a[j][q],x1=j==null?b[k+q]:b[j][q],x2=j==null?d[k+q]:d[j][q]; const g=((x2-x1)/t2-(x1-x0)/t1)/((t1+t2)/2); s2+=g*g; } return Math.sqrt(s2); };
    for(const id in H){ const L=H[id]; nb[id]=L.length; if(L.length<20)continue;
      for(let i=2;i<L.length;i++){ const a=L[i-2],b=L[i-1],d=L[i]; if(Math.hypot(b[1],b[2],b[3])>250)continue;
        let r=acc(a,b,d,1,null,3); if(r!=null)c.push(100*r);
        r=acc(a,b,d,0,7,3); if(r!=null)w9.push(100*r);
        if(a[6]&&b[6]&&d[6]){ r=acc(a,b,d,0,6,2); if(r!=null)e9.push(r); }
        if(a[4]&&b[4]&&d[4]){ r=acc(a,b,d,0,4,2); if(r!=null)l.push(r); }
        if(a[5]&&b[5]&&d[5]){ r=acc(a,b,d,0,5,2); if(r!=null)p.push(r); } } }
    for(let i=2;i<CH.length;i++){ const r=acc(CH[i-2],CH[i-1],CH[i],0,7,3); if(r!=null)cam.push(100*r); }
    const st=function(a){ if(!a.length)return null; const s=a.slice().sort(function(x,y){ return x-y; }); return {n:a.length,med:+s[s.length>>1].toFixed(2),p95:+s[Math.floor(s.length*.95)].toFixed(2)}; };
    ok({images:n,suivies:nb,monde_cm:st(w9),camera_cm:st(cam),caisses_cm:st(c),caisses_px:st(e9),noms_px:st(l),points_px:st(p)}); };
  requestAnimationFrame(f); }); };
window.dbgMulti=function(){
  if(arguments[0]==='images')return {loop:MULTI._nLoop|0,filet:MULTI._nFilet|0,rappels:MULTI._nRaf|0};
  const a={}; for(const id in MULTI.autres){ const A=MULTI.autres[id]; a[id]={pseudo:A.pseudo,vivant:A.vivant,vu:A.vu,etats:A.tampon.length,aff:A.aff&&A.aff.slice()}; }
  return {on:MULTI.on,spect:MULTI.spect?{id:MULTI.spect.id,nitro:+(MULTI.spect.nk||0).toFixed(2),fov:+camera.fov.toFixed(1),dist:Math.round(MULTI.spect.dist||0)}:null,lien:MULTI.etatLien,url:MULTI.url,moi:MULTI.moi,phase:MULTI.salle&&MULTI.salle.phase,graine:MULTI.graine,zone:runStats.zones|0,palier:(MULTI.palier0|0)+1,moteur:engTier+1,essai:(MULTI.E&&MULTI.E.essai)||null,
          carte:MULTI.tirage[0]&&MULTI.tirage[0].carte,decalage:Math.round(MULTI.decalage),rtt:MULTI.rtt,retenue:MULTI._retenue,envoyes:MULTI.mes.envoyes,etats:MULTI.mes.etats,muets:MULTI.mes.muets|0,autres:a,
          jeu:{parti:started,fini:gameOver,pause:paused,mode:mode,kmh:Math.round(vKmh()),pose:(started?MULTI.pose().slice(0,5).map(function(x){ return Math.round(x*10)/10; }):null)}};
};
