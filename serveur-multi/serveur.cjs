/* ===== LE SERVEUR MULTIJOUEUR DE CASH CAR (2026-12-10, Sacha : « un vrai mode multijoueur jouable : vrais joueurs + bots dans la même course ») =====
   LE MODE SURVIVANT : tout le monde roule sur la même route (une graine commune), le dernier en vie gagne.
   CE QUE FAIT LE SERVEUR : il tient les SALLES (code à 4 lettres), donne le DÉPART (graine, carte, heure commune), RELAIE l'état des
   voitures (un paquet groupé toutes les 66 ms) et ARBITRE (qui est en vie, le rang, la fin, les coupures de réseau).
   CE QU'IL NE FAIT PAS : la physique. Chaque joueur calcule sa propre voiture dans son jeu ; le serveur ne juge que ce qu'on lui déclare.
   LE PROTOCOLE (JSON, un objet par message, le type dans `t`) :
     joueur → serveur : creer{pseudo,voiture} · rejoindre{code,pseudo,voiture} · reprendre{code,jeton} · pret{v} · bot{n:+1|-1} · lancer · charge (ma piste est bâtie)
                        etat{ts,e:[piste,dist,x,y,z,qx,qy,qz,qw,v,vol,nitro]} · mort{cause} · retour · quitter · ping{c}
     serveur → joueur : bienvenue{id,jeton,salle,reprise,course} · salle{code,hote,phase,max,joueurs[]} · depart{graine,carte,ordre[],bots{id:{d,f,r}}} (bâtissez la piste ; bots : le tempérament de chaque bot au départ, temperament.cjs) · feu{t0} (l'heure du départ, quand tous ont chargé)
                        etats{ts,l:[[id,ts,...e]]} · elimine{id,rang,cause,vivants,ejecte?{par}} · fin{raison,classement[]} · pong{c,s} · erreur{code}
     `choc` est réservé aux collisions arbitrées (jalon 5) : joueur → serveur choc{avec,cote,long,belier} · serveur → les deux choc{a,b,cote,long,belier?}.
   Les phases d'une salle : attente → decompte → course → fin → (retour) attente.
   Lancer : `node serveur.cjs` (PORT=8787 par défaut ; ORIGINES=liste d'origines permises, vide = toutes). Santé : GET /sante.
   LES FRUITS-POUVOIRS (2026-12-12, session POUVOIRS) : joueur → serveur fruit{id,k,(z,s,lat,face : la flaque de la pastèque)} (j'ai touché ce fruit) · pare{k} (mon ananas a encaissé k)
                        · glisse{id,f} (j'ai vu le bot `id` entrer dans la flaque `f`)
                        serveur → salle pouvoir{k,de,id,cibles?,z?,s?,lat?,face?} (le 1er qui touche le prend ; les cibles sont choisies ici) · pare{de,k} · chute{id,k,de}
   LES PARTIES PUBLIQUES, « PARTIE RAPIDE » (2026-12-12, session PUBLIQUES) : joueur → serveur chercher{pseudo,voiture,classe,v} (trouve-moi une partie de cette classe)
                        · annuler (je ne cherche plus ; `quitter` fait pareil, sans réponse)
                        serveur → joueur : bienvenue, comme pour une salle privée, puis salle{…,publique:true,hote:null,departDans:ms} à chaque arrivée · annule (réponse à annuler)
     Le serveur range le joueur dans une salle PUBLIQUE de sa classe qui attend (ou en ouvre une). Elle n'a PAS d'hôte : elle part seule quand 8 humains y sont, ou
     `publiqueAttenteMs` (11 s ± 45 %, donc 6 à 16 s) après le premier arrivé ; les places vides sont prises par des bots de la classe, qui arrivent un par un pendant l'attente (un humain
     qui arrive dans une salle pleine prend la place d'un bot). `bot`, `lancer` et `retour` y sont refusés (erreur « refuse »). Sans humain avant le départ, elle disparaît ;
     après la fin, chacun la quitte et relance `chercher`. (13/12, MATCHMAKING) Sans salle de sa classe, le joueur entre dans celle d'une classe voisine
     (publiqueEcart) ; la salle prend alors la classe de son humain le plus haut. `publique:true|false` est dit dans salle, dans depart et dans bienvenue.course : le jeu ne verse la prime et
     les points de pilote que si la salle est publique (code/multi/multi-recompenses.js, PILOTE.publique). LES BOTS ONT LA CLASSE DE LEUR SALLE, privée comme publique.
   LES AJOUTS DES PISTES SURVIVANT (13/12/2026, passation/CHANTIER-PISTES-SURVIVANT.md ; proto reste 1, un vieux jeu ignore ce qu'il ne connaît pas) :
     joueur → serveur : chercher{…,graine,court} (graine : le joueur, pour ses rivaux récurrents ; court : il a déjà couru dans la session) · mort{cause,par} ·
                        emote{k : salut|grr|mdr|gg} (une toutes les 2 s)
     serveur → joueur : salle.joueurs[i]{…,ping,classe,connecte} (plus de « bot » : un bot a un `alea`) · salle.enLigne · depart{…,decompteMs} · feu{t0,decompteMs} ·
                        elimine{…,par,prochain} (prochain : l'heure du prochain couperet, en ms de course, répit compris) · emote{id,k} · lien{id,ok} ·
                        fin{raison : survivant (un seul en vie) | bots_seuls (5 s après la mort du dernier humain) | tous | temps, classement[{…,alea si bot}]}
   LE JOURNAL DE RÉPÉTITION (jalon 6) : à la fin de chaque course, ce que le serveur a MESURÉ de chaque joueur (cadence de ses poses, trous, retard,
   aller-retour, coupures, temps de construction de sa piste) est dit dans la console et écrit dans journal/AAAA-MM-JJ.jsonl ; `node bilan.cjs` le relit. */
'use strict';
const http=require('http'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const zlib=require('zlib');
const {WebSocketServer}=require('ws');
const BOTS=require('./bots.cjs');
const TEMP=require('./temperament.cjs'); /* (2026-12-13) le tempérament des bots sur la ligne de départ : figures, faux départ ou départ parfait, l'heure de leur lâcher */
const IDENT=require('./pseudos.cjs');
const MODO=require('./moderation.cjs'); /* (2026-12-15) LA MODÉRATION : le filtre des pseudos, les signalements, les exclusions (moderation.cjs) */
const BILAN=require('./bilan.cjs');

const REGLAGES={
  port:process.env.PORT!=null?+process.env.PORT:8787,
  maxVoitures:8,          /* joueurs + bots dans une salle */
  minVoitures:2,          /* en dessous, LANCER est refusé */
  tickMs:66,              /* le relais groupé : 15 paquets par seconde */
  chargeMaxMs:15000,      /* après LANCER : le temps laissé à chacun pour bâtir sa piste ; passé ce délai, on part sans les retardataires */
  decompteMs:12000,       /* le décompte, une fois que tout le monde a bâti sa piste — (2026-12-12, session ESTHÉTIQUE) 12 s : la présentation de la grille (plans façon Asphalt) puis les CINQ FEUX (code/multi/multi-depart.js) ; était 3000 */
  repriseMs:15000,        /* une coupure de réseau a ce temps pour revenir avant l'élimination */
  coeurMs:5000,           /* battement de cœur : une prise muette deux battements de suite est fermée */
  inactifMs:30000,        /* en course, sans avancer pendant ce temps : éliminé (12/12 : 20 s → 30 s, des courses enregistrées restent 19 s sans avancer : chute rattrapée, demi-tour) */
  dureeMaxMs:300000,      /* une course qui ne finit pas est tranchée à la distance (filet de sécurité : le couperet de la classe finit la course avant) */
  /* ===== LE COUPERET ET LES CLASSES (2026-12-12, Sacha : « plus tu montes de grade, plus les courses durent longtemps et les éliminations sont espacées »)
     Le dernier en vie (le moins loin) explose à `premier` ms de course, puis toutes les `pas` ms. Table validée par Sacha le 12/12 (note de passation 21,
     « Fin de course et classes ») : à 8 voitures, 7 explosions au plus = premier + 6 × pas = E 4 min, D 4:30, C 5, B 6, A 10, S 20. */
  /* (13/12/2026, pistes SURVIVANT 11/B7 : « Fais tout ce que tu as trouvé ») A et S RACCOURCIES : les traces de bots ne couvrent la route que jusqu'à ~6:40
     (les plus longues courses enregistrées, sur nuages) ; avec la table du 12/12 (A 10 min, S 20 min) tous les bots mouraient seuls avant le couperet et la
     fiche promettait « 20 MIN ». Nouvelle table : E 4:00 · D 4:30 · C 5:00 · B 6:00 (inchangées) · A 6:12 · S 6:40 (tests/relais.cjs dit jusqu'où les bots
     tiennent). Pour allonger A et S : enregistrer des courses plus longues (outils/multi/enregistrer-bot.cjs, --tmax). */
  classes:{E:{premier:60000,pas:30000},D:{premier:60000,pas:35000},C:{premier:60000,pas:40000},B:{premier:90000,pas:45000},A:{premier:90000,pas:47000},S:{premier:100000,pas:50000}},
  classeDefaut:'E',
  salleVideMs:60000,      /* une salle sans personne de connecté disparaît */
  /* ===== LES PARTIES PUBLIQUES (2026-12-12, session PUBLIQUES : « partie rapide » par classe, sans hôte — voir le protocole en tête) ===== */
  publiqueAttenteMs:11000,   /* (12/12, Sacha : « un truc réaliste qui donne l'illusion d'un vrai mode multi ») 20 s → 11 s, et jamais la même attente : */
  publiqueAttenteAlea:.45,   /* …l'attente d'une salle est tirée à ± cette part (6 à 16 s) ; 0 : attente fixe (les tests) */
  publiquePleineMs:1600,     /* une salle pleine (humains + bots) part ce temps après sa dernière arrivée : « PARTIE TROUVÉE » */
  publiqueZoneHaute:true,    /* (12/12, Sacha) un pilote dans ses 25 derniers points (chercher{montee:true}) joue dans la classe du dessus, contre ses plus faibles */
  publiqueBotsUnParUn:true,  /* les bots arrivent un par un pendant l'attente (l'écran de recherche les montre arriver) ; false : tous au moment du départ */
  publiquePalier:1,          /* le palier de départ d'une partie publique */
  /* ===== LE MATCHMAKING ENTRE HUMAINS (2026-12-13, session MATCHMAKING : « regrouper les joueurs humains qui cherchent une partie classée ») =====
     Peu de joueurs en ligne, six classes : en ne mélangeant jamais deux classes, deux humains ne se croisent presque jamais. Un joueur qui cherche
     entre donc, par ordre de préférence, dans la salle publique qui attend : 1) de SA classe, 2) sinon d'une classe voisine (écart ≤ publiqueEcart
     entre la plus basse et la plus haute classe des humains de la salle, lui compris) ; à égalité, celle qui a le plus d'humains, puis la plus ancienne.
     LA CLASSE D'UNE SALLE MÉLANGÉE EST CELLE DE SON HUMAIN LE PLUS HAUT (personne ne joue sous sa classe : un E dans une salle D y joue « en montée »,
     ses points et sa prime restent ceux de sa propre classe côté jeu) ; ses bots prennent cette classe ; elle redescend si cet humain s'en va.
     Les salles « faibles » (match de montée) restent à part, comme avant. 0 : chaque classe seule (l'ancien comportement). */
  publiqueEcart:1,
  maxMsgParSec:80,maxOctets:2048,maxSalles:200,maxPrises:1000,
  /* le dossier du jeu, servi par le même port (vide : non servi). (2026-12-12 soir) SANS_JEU=1 : chez l'hébergeur (render.yaml) le serveur ne tient que les salles,
     le jeu vient de Vercel */
  jeu:process.env.SANS_JEU==='1'?'':(process.env.JEU||path.join(__dirname,'..','VERSION PRINCIPALE')),
  avecSW:false,
  chocs:process.env.CHOCS!=='0', /* (jalon 5) les chocs entre voitures. (2026-12-12, session des chocs) ALLUMÉS par défaut ; CHOCS=0 les coupe (les caisses se traversent) */
  pouvoirs:process.env.POUVOIRS==='1', /* (2026-12-12 nuit, Sacha : « enlève les pouvoirs en mode multi, on laisse que des fruits qui donnent du nitro ») ÉTEINTS par défaut : le serveur le dit au départ (depart{pouvoirs}), le jeu sème alors des fruits ordinaires, et un « fruit » réclamé par un vieux jeu est refusé. POUVOIRS=1 les rallume */
  chocReposMs:900,        /* un seul choc par paire pendant ce temps (les deux joueurs signalent le même contact) */
  chocDepartMs:3000,      /* (2026-12-12) aucun choc pendant ce temps après le départ (MULTI.C.PROTEGE_DEPART côté jeu) */
  belierNitro:.8,         /* (2026-12-12) s : la nitro tenue (e[11]) que doit avoir dite celle qui frappe pour un coup de bélier (1 s au jeu, la marge d'un état en retard) */
  chocProtegeMs:1000,     /* (2026-12-12) une voiture qui vient d'être choquée ne l'est plus pendant ce temps, par personne (MULTI.C.PROTEGE) */
  chocPortee:20,          /* m : au-delà de cet écart entre les deux dernières poses connues, le choc est refusé */
  finSansHumain:true,     /* tous les humains éliminés : la course s'arrête (les bots restants classés devant, à la distance) */
  /* (14/12/2026, bots-saccades, Sacha : « Non, enlève-les ») LES GELS SIMULÉS DES BOTS (0,18 à 0,45 s, 0,2 % des envois, piste 14) sont RETIRÉS : ils se
     voyaient comme une saccade (la caisse figée puis qui bondit). Le faux ping (pose datée ~ping/2 plus tôt) et les envois perdus (2 %) restent.
     GELS_BOTS=1 (ou REGLAGES.gelsBots=true) : comme avant. */
  gelsBots:process.env.GELS_BOTS==='1',
  /* ===== LES BOTS ENVOYÉS EN AVANCE (24/12/2026, grande optimisation, Sacha : « les bots ils marchent pas très bien, des fois ils clignotent, des fois ils freezent ») =====
     La course d'un bot est connue d'avance : au lieu d'envoyer sa place d'il y a ~ping/2 (le jeu DEVINAIT ensuite 0,1 à 0,2 s de route : 4 à 5 m d'écart et un à-coup à chaque
     pose), le serveur envoie celle qu'il AURA. Le jeu qui l'annonce (av:1 dans creer / rejoindre / chercher / reprendre) la reçoit avanceBots ms devant et passe entre deux poses, sans
     rien deviner ; un jeu d'avant (v1781 et plus vieux, déjà dans les stores) la reçoit avanceVieux ms devant, ce que son calcul sait déjà rattraper (il recule de 66 ms au plus).
     Mesuré hors ligne (outils/multi/banc-lissage.cjs, 95e centile au sol) : 5,4 m → 0,2 m (jeu neuf), 0,4 à 0,7 m (jeu d'avant). L'arbitrage (distance, chocs, couperet) reste à l'heure juste.
     Avec l'avance, plus de faux lag ni d'envoi perdu exprès : LAG_BOTS=1 (ou REGLAGES.lagBots=true) remet le comportement d'avant (poses datées ~ping/2 plus tôt, 2 % perdues). */
  avanceBots:250,avanceVieux:80,
  lagBots:process.env.LAG_BOTS==='1',
  /* (24/12/2026) LA DÉCONNEXION SIMULÉE d'un bot (piste 23 : une course sur 8, sa caisse se figeait 2 à 7 s chez tous) est RETIRÉE : à l'écran, c'est « un bot qui freeze ». DECO_BOTS=1 : comme avant. */
  decoBots:process.env.DECO_BOTS==='1',
  bots:process.env.BOTS||null,  /* le dossier des traces de bots (vide : serveur-multi/bots) — voir bots.cjs */
  journal:null,           /* (jalon 6) le dossier du journal de répétition (null : rien n'est écrit). Lancé à la main, le serveur écrit dans serveur-multi/journal (JOURNAL=0 l'en empêche) */
  mesureMs:1000,          /* (jalon 6) un aller-retour mesuré par joueur à ce rythme (un « ping » de la prise, auquel le navigateur répond tout seul) */
  proto:1,                /* la version du protocole (MULTI.PROTO côté jeu) : un jeu resté sur une vieille version en cache est refusé (« version ») au lieu de casser une course */
  origines:(process.env.ORIGINES||'').split(',').map(function(s){return s.trim();}).filter(Boolean),
  cartes:null,            /* la liste des cartes tirables (jalon 2) ; null = le jeu choisit d'après la graine */
  /* LES FRUITS-POUVOIRS CONTRE LES AUTRES (2026-12-12, Sacha : grenade, ananas, pastèque, mûre, durian — note de passation 21, « Pouvoirs contre les autres ») */
  rangReposMs:4000,       /* un joueur ne prend dans une NOUVELLE rangée qu'après cet écart (les rangées sont à 860 m au moins, > 7 s à fond) ; dans la même rangée (en vol, on en accroche plusieurs), sans attendre */
  fruitEcartM:150,        /* m : une rangée réclamée est à moins de cette distance de la dernière place connue du joueur, sur sa piste */
  fruitsBanc:false,       /* (tests) true : aucun fruit n'est vérifié contre la graine ; 'dbg' : seuls ceux de dbgPouvoir (« dbg.… ») passent sans l'être — JAMAIS en ligne */
  fruitsMax:600,          /* fruits retenus par course, au plus (la mémoire d'une salle reste bornée) */
  grenadePortee:14,       /* m : la grenade repousse les joueurs à moins de cette distance (dernières poses connues, même piste) */
  bouclierMs:16000,       /* l'ananas encaisse un coup pendant ce temps (15 s au jeu, plus la marge du réseau) ; un « pare » hors de là est refusé */
  flaqueMs:11000,         /* une flaque de pastèque vit 10 s au jeu (plus la marge) : un « glisse » sur une flaque plus vieille est refusé */
  botChuteMs:900,         /* (2026-12-12, choix de la session des règles, note 21) un bot touché par la grenade ou entré dans une flaque TOMBE : on le voit partir, puis il est éliminé (« chute ») */
  /* ===== LES PISTES SURVIVANT (13/12/2026, Sacha : « Fais tout ce que tu as trouvé là, c'est très bien » — passation/PISTES-SURVIVANT.md) ===== */
  decompteCourtMs:6500,   /* (piste 12) le décompte quand tous les humains de la salle ont déjà couru dans cette session (chercher{court:true}) */
  finApresHumainMs:5000,  /* (piste 1) le dernier humain est éliminé : la course roule encore ce temps (il regarde en spectateur) avant le classement */
  couperetRepitMs:5000,   /* (piste 40) après une mort qui n'est pas le couperet, le prochain couperet attend au moins ce temps */
  mortEcartMs:6000,       /* (relais de traces) deux morts « naturelles » de bots jamais à moins de ce temps l'une de l'autre, ni d'un couperet */
  publiqueSeptAlea:.125,  /* (piste 9) une partie publique sur 8 part à 7 */
  publiqueQuitteAlea:.25, /* (pistes 9 et 24) dans une salle publique sur 4, un pilote s'en va pendant la recherche (un autre arrive) */
  emoteReposMs:2000,      /* (piste 22) une emote toutes les 2 s au plus, par joueur */
  botsCaches:true,        /* (piste 19) plus de « bot:true » dans salle ni fin, ni d'id « b… » : le jeu reconnaît un bot à son `alea` */
  histoBots:false,        /* (tests) garde chaque pose de bot calculée ([tc, e]) dans j.histo : tests/bots-traces.cjs compare l'affiché à la vérité */
  botsVivants:true,       /* (pistes 10, 13, 14, 16, 22, 23) les bots réagissent, laguent, partent, saluent, se déconnectent ; false : comme avant (les tests d'arbitrage) */
  distMax:6000,           /* (13/12, session DEBUG MULTI 2) m/s : le crédit de distance d'un joueur se remplit à ce rythme (voir « etat ») */
  distRafale:30000,       /* m : …et n'en garde pas plus que ça */
  maxPrisesParIp:16,      /* (13/12) prises ouvertes au plus par adresse (chez l'hébergeur : X-Forwarded-For). 16 : une famille ou une classe derrière une seule box passent */
  silence:false
};
const EMOTES={salut:1,grr:1,mdr:1,gg:1};
const ECH_CL='EDCBAS';
const LETTRES='ABCDEFGHJKLMNPQRSTUVWXYZ'; /* sans I ni O : pas de confusion avec 1 et 0 */
const FRUITS={grenade:1,ananas:1,pasteque:1,mure:1,durian:1};
/* (2026-12-12, relecture) LES FRUITS D'UNE RANGÉE, recalculés ici comme le jeu les sème (multi/multi-pouvoirs.js : P.h, P.tire, P.semer) : un joueur ne
   peut réclamer que le fruit qui est vraiment là. Le canyon change la VITESSE ×2 en nitro, ce que le serveur ne sait pas : les deux suites sont admises.
   ⚠ À garder identique au jeu (TIRAGE, hachage) — test : tests/pouvoirs-reels.cjs, la prise d'un vrai fruit. */
const FRUIT_TIRAGE=[['grenade',18],['ananas',15],['pasteque',15],['mure',9],['durian',9],['n',10],['v',8],['a',8],['m',8]];
function fruitH(g,a,b,c){ let x=((g>>>0)^Math.imul((a|0)+1,0x9E3779B1)^Math.imul((b|0)+7,0x85EBCA6B)^Math.imul((c|0)+13,0xC2B2AE35))>>>0;
  x=Math.imul(x^(x>>>16),0x7FEB352D)>>>0; x=Math.imul(x^(x>>>15),0x846CA68B)>>>0; x=(x^(x>>>16))>>>0; return x/4294967296; }
function fruitTire(r){ let acc=0; for(const e of FRUIT_TIRAGE){ acc+=e[1]/100; if(r<acc)return e[0]; } return 'grenade'; }
function rangee(g,z,sq){ /* → [[k0,k1,k2] sans canyon, [k0,k1,k2] au canyon] */
  return [false,true].map(function(canyon){ let prec=null; const L=[];
    for(let i=0;i<3;i++){ let k=fruitTire(fruitH(g,z,sq,i)); if(k===prec)k=FRUIT_TIRAGE[(FRUIT_TIRAGE.findIndex(function(e){ return e[0]===k; })+1)%FRUIT_TIRAGE.length][0];
      if(canyon&&k==='v')k='n'; prec=k; L.push(k); }
    return L; });
}               /* (2026-12-12) les fruits-pouvoirs contre les autres */
const FRUIT_PARE={choc:1,grenade:1,pasteque:1,mure:1,durian:1};            /* ce qu'un ananas peut encaisser */

/* (26/12/2026, bugs iOS) seuls un texte et un nombre se lisent ; 12 signes au plus sans couper un émoji en deux, et sans les signes invisibles qui retournent le texte (comme E.pseudo dans le jeu) */
function texteDe(x){ return typeof x==='string'?x:typeof x==='number'?String(x):''; }
function propre(p){ let o=''; for(const c of texteDe(p).replace(/[\u0000-\u001f\u007f<>&"'`\\\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim()){ if(o.length+c.length>12)break; o+=c; } return o.trim()||'JOUEUR'; }
function entier(v,a,b){ v=Math.floor(+texteDe(v)); return v>=a&&v<=b?v:a; }

function demarrer(options){
  const R=Object.assign({},REGLAGES,options||{});
  const MOD=MODO.moderateur({fichier:R.signalements,bannis:R.bannis,webhook:R.webhook,dire:function(t){ dire(t); }}); /* (2026-12-15) options : signalements (null = pas de fichier), bannis, webhook */
  if(R.bots)BOTS.dossier(R.bots);
  if(R.jeu){ R.jeu=path.resolve(String(R.jeu)); if(!fs.existsSync(path.join(R.jeu,'index.html')))R.jeu=''; }
  const salles=new Map();
  const stats={recus:0,envoyes:0,refuses:0,distBornees:0,ipRefusees:0,chocs:0,chocsRefuses:0,pouvoirs:0,fruitsRefuses:0,pares:0,botsTombes:0,depuis:Date.now()};
  const dire=R.silence?function(){}:function(){ console.log.apply(console,[new Date().toTimeString().slice(0,8)].concat([].slice.call(arguments))); };

  /* ----- LE JOURNAL DE RÉPÉTITION (jalon 6, 2026-12-11, Sacha : « une répétition avec un téléphone et un PC dans la même course, avec une checklist de test ») -----
     Tout est mesuré ICI, côté serveur : rien n'est demandé au jeu, donc à aucun téléphone. Par joueur et par course : ses poses reçues (cadence, plus long trou),
     leur retard à l'arrivée (l'heure de la pose, que le jeu cale sur l'horloge du serveur, contre l'heure de réception), l'aller-retour de sa prise, ses coupures,
     le temps mis à bâtir sa piste. Ni adresse IP ni rien de personnel : l'appareil se résume à « téléphone iPhone Safari ». bilan.cjs relit et juge. */
  const JOURNAL=R.journal?path.resolve(String(R.journal)):null;
  function noter(o){
    if(!JOURNAL)return;
    try{
      const d=new Date(),p2=function(x){ return String(x).padStart(2,'0'); };
      fs.mkdirSync(JOURNAL,{recursive:true});
      fs.appendFileSync(path.join(JOURNAL,d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())+'.jsonl'),JSON.stringify(Object.assign({a:d.toISOString()},o))+'\n');
    }catch(e){ /* un disque plein ou un dossier interdit n'arrête pas une course */ }
  }
  function mesuresNeuves(ws){ return {appareil:BILAN.appareil(ws&&ws.ua),voie:(ws&&ws.voie)||'?',rtt:[],c:null}; }
  function mesuresCourse(){ return {poses:0,premA:0,derA:0,trouMax:0,trous:0,ret:[],chargeMs:null,coupures:0,reprises:0}; }
  function bilanJoueur(S,j){
    const M=j.mes,c=M&&M.c; if(!c)return null;
    const roule=c.derA-c.premA;
    return {quoi:'joueur',salle:S.code,course:S.nCourse,pseudo:j.pseudo,id:j.id,appareil:M.appareil,voie:M.voie,rang:j.rang,cause:j.cause,dist:Math.max(0,Math.round(j.prog)),
      rouleS:Math.round(roule/100)/10,poses:c.poses,posesParS:roule>0?Math.round((c.poses-1)/(roule/1000)*10)/10:0,trouMaxMs:c.trouMax,trous:c.trous,
      retard:BILAN.centiles(c.ret),allerRetour:BILAN.centiles(M.rtt),chargeMs:c.chargeMs,coupures:c.coupures,reprises:c.reprises};
  }

  /* ----- envoyer ----- */
  function envoyer(ws,o){ if(ws&&ws.readyState===1){ ws.send(JSON.stringify(o)); stats.envoyes++; } }
  function diffuser(S,o){ const txt=JSON.stringify(o); S.joueurs.forEach(function(j){ if(j.ws&&j.ws.readyState===1){ j.ws.send(txt); stats.envoyes++; } }); }
  function vue(S){
    const v={t:'salle',code:S.code,hote:S.hote,classe:S.classe,publique:!!S.publique,phase:S.phase,max:R.maxVoitures,palier:S.palier||1,joueurs:Array.from(S.joueurs.values()).map(function(j){
      const o={id:j.id,pseudo:j.pseudo,voiture:j.voiture,pret:j.pret,vivant:j.vivant,connecte:j.connecte,rang:j.rang,ping:pingDe(j)};
      if(!R.botsCaches)o.bot=j.bot;
      if(j.bot){ o.classe=j.classe||'C'; o.alea=j.alea>>>0; } /* le jeu en tire la voiture du bot ; la session DA sa couleur et sa traînée */
      else if(j.classe)o.classe=j.classe; /* la classe annoncée d'un humain : (MATCHMAKING) dans une salle mélangée, l'écran montre son vrai blason (E.classeDe) */
      if(!j.vivant&&j.cause)o.cause=j.cause; /* (13/12, session DEBUG MULTI 2) la cause d'une élimination : un joueur revenu d'une coupure apprend ainsi la sienne */
      return o; })};
    if(S.publique&&S.phase==='attente')v.departDans=Math.max(0,S.departA-Date.now()); /* ms avant le départ automatique */
    if(S.publique)v.enLigne=enLigne();
    return v;
  }
  function maj(S){ diffuser(S,vue(S)); }
  /* (piste 50) le ping d'un pilote : mesuré pour un humain (médiane de ses derniers allers-retours), celui de son profil pour un bot (± 12 %) */
  function pingDe(j){
    if(j.bot)return j.lag?Math.round(j.lag.ping*(.88+.24*Math.random())):null;
    const L=j.mes&&j.mes.rtt; if(!L||!L.length)return null;
    const D=L.slice(-15).sort(function(a,b){ return a-b; }); return Math.round(D[D.length>>1]);
  }
  /* (piste 51 ; 24/12/2026, passe de sortie) LES PILOTES EN LIGNE : les VRAIS humains connectés, rien d'autre. Le nombre inventé d'avant (une courbe selon l'heure de Paris)
     trompait le joueur, et Apple refuse ce qui trompe (règle 2.3.1). Le jeu ne l'affiche qu'à partir de 20 (E.enLignePose, multi-ecrans.js). */
  function enLigne(){
    let vrais=0; salles.forEach(function(S){ S.joueurs.forEach(function(j){ if(!j.bot&&j.connecte)vrais++; }); });
    return vrais;
  }
  /* LES ÉVÉNEMENTS PLANIFIÉS D'UNE SALLE (emotes et réactions de bots, déconnexions simulées) : rejoués par tick(), oubliés si la course a changé */
  function planifier(S,dans,fn){ (S.planifs=S.planifs||[]).push({a:Date.now()+dans,n:S.nCourse|0,fn:fn}); }
  function emoteBot(S,b,k,dans){
    if(!R.botsVivants||!b||!b.bot)return;
    /* (13/12 soir) le frimeur (tout customisé : pseudos.cjs, flambe) parle plus, le prudent presque pas */
    if((b.emotes|0)>=(b.style==='frimeur'?5:b.style==='prudent'?2:3))return; b.emotes=(b.emotes|0)+1;
    planifier(S,dans,function(){ if(S.joueurs.get(b.id)===b)diffuser(S,{t:'emote',id:b.id,k:k}); });
  }
  function botsVivantsDe(S){ return Array.from(S.joueurs.values()).filter(function(x){ return x.bot&&x.vivant; }); }
  const auHasard=function(L){ return L.length?L[Math.floor(Math.random()*L.length)]:null; };
  /* (13/12 soir) le bot qui réagit : un frimeur trois fois plus souvent qu'un autre, un prudent deux fois moins */
  const bavard=function(L){ const P=L.map(function(b){ return b.style==='frimeur'?3:b.style==='prudent'?.5:1; }),t=P.reduce(function(x,y){ return x+y; },0); let x=Math.random()*t;
    for(let i=0;i<L.length;i++){ if(x<P[i])return L[i]; x-=P[i]; } return L.length?L[L.length-1]:null; };
  function vivants(S){ let n=0; S.joueurs.forEach(function(j){ if(j.vivant)n++; }); return n; }
  function humainsVivants(S){ let n=0; S.joueurs.forEach(function(j){ if(!j.bot&&j.vivant)n++; }); return n; }
  function humainsConnectes(S){ let n=0; S.joueurs.forEach(function(j){ if(!j.bot&&j.connecte)n++; }); return n; }

  /* ----- les salles ----- */
  function codeNeuf(){
    for(let essai=0;essai<50;essai++){
      let c=''; for(let i=0;i<4;i++)c+=LETTRES[crypto.randomInt(LETTRES.length)];
      if(!salles.has(c))return c;
    }
    return null;
  }
  function nouveauJoueur(S,ws,m,bot){
    const id=(bot&&!R.botsCaches?'b':'j')+(++S.seq);
    const j={id:id,pseudo:bot?'BOT':MOD.pseudo(propre(m.pseudo)),voiture:bot?0:entier(m.voiture,0,999),pret:!!bot&&!R.botsVivants,bot:!!bot,vivant:true,connecte:true,
             pretA:bot?Date.now()+800+3200*Math.random():0,classe:bot?null:(classeConnue(m.classe)?m.classe:null),graine:bot?0:(entier(m.graine,0,4294967295)>>>0),court:!bot&&m.court===true,av:!bot&&m.av===1, /* (24/12) av : son jeu sait lire les bots envoyés en avance */
             ws:bot?null:ws,jeton:bot?null:crypto.randomBytes(12).toString('hex'),e:null,ts:0,neuf:false,prog:0,progA:0,rang:0,cause:null,coupeA:0,pilote:null,
             mes:bot?null:mesuresNeuves(ws)};
    S.joueurs.set(id,j);
    if(!bot){ ws.j=j; ws.S=S; }
    return j;
  }
  /* (12/12, Sacha : « il faut que ça ait l'air d'être des vrais joueurs ») un bot garde l'identité tirée à son entrée : pseudo, alea, niveau (pseudos.cjs).
     (12/12, session PUBLIQUES) SA CLASSE EST CELLE DE LA SALLE, privée comme publique : on roule entre pilotes de la même classe. */
  function nommerBots(S){
    /* (13/12 soir) un humain qui n'a rien tapé s'appelle JOUEUR (le pseudo par défaut du jeu) : un bot peut s'appeler JOUEUR aussi, comme dans une vraie salle */
    const pris=new Set(); S.joueurs.forEach(function(j){ const p=String(j.pseudo||'').toUpperCase(); if(j.alea||(!j.bot&&p!=='JOUEUR'))pris.add(p); });
    /* (13/12, piste 20) LES RIVAUX RÉCURRENTS : en partie publique, 4 bots sur 10 sont tirés d'une réserve de 20 identités propre au joueur (sa graine) et à la
       classe : on recroise THEFALCON trois parties plus tard (le jeu dit « REVANCHE ! » s'il nous avait battu). (piste 9) Le blason d'un bot : sa classe, ou une
       voisine (±1, 3 sur 10) : tout le monde n'a pas le même. */
    let g=0; S.joueurs.forEach(function(j){ if(!g&&!j.bot&&j.graine)g=j.graine; });
    const vus=new Set(); S.joueurs.forEach(function(j){ if(j.alea)vus.add(j.alea>>>0); });
    S.joueurs.forEach(function(j){ if(j.bot&&!j.alea){
      let a=0;
      if(S.publique&&g&&R.botsVivants&&Math.random()<.4){ for(let essai=0;essai<6&&!a;essai++){ const k=crypto.randomInt(20),x=(Math.imul(g^0x9E3779B9,2654435761)^Math.imul(ECH_CL.indexOf(S.classe)+7,40503)^Math.imul(k+1,374761393))>>>0; if(x&&!vus.has(x))a=x; } }
      if(!a)a=crypto.randomInt(1,4294967295);
      const x=IDENT.identite(a,pris,S.classe); j.pseudo=x.pseudo; j.classe=x.classe; j.alea=x.alea; j.niveau=x.niveau; j.style=x.style; j.lag={ping:x.ping,gelA:0};
      if(R.botsVivants&&S.publique){ const k=ECH_CL.indexOf(S.classe),u=Math.random(); if(k>=0&&u<.15&&k>0)j.classe=ECH_CL[k-1]; else if(k>=0&&u>.85&&k<5)j.classe=ECH_CL[k+1]; }
      pris.add(x.pseudo); vus.add(a>>>0); } });
  }
  function choisirHote(S){
    if(S.publique)return; /* une salle publique n'a pas d'hôte */
    const h=S.joueurs.get(S.hote);
    if(h&&!h.bot&&h.connecte)return;
    for(const j of S.joueurs.values()){ if(!j.bot&&j.connecte){ S.hote=j.id; dire(S.code,'hôte →',j.pseudo); return; } }
  }
  function fermerSalle(S,pourquoi){ clearTimeout(S.minuterie); salles.delete(S.code); dire(S.code,'salle fermée',pourquoi); }
  function bienvenue(ws,S,j,reprise){
    const m={t:'bienvenue',id:j.id,jeton:j.jeton,salle:vue(S),reprise:!!reprise,maintenant:Date.now()};
    if(S.phase==='chargement'||S.phase==='decompte'||S.phase==='course')m.course={n:S.nCourse|0,graine:S.graine,carte:S.carte,palier:S.palier,chocs:!!R.chocs,pouvoirs:!!R.pouvoirs,t0:S.t0,ordre:S.ordre,classe:S.classe,publique:!!S.publique,couperet:S.coup?{premier:S.coup.premier,pas:S.coup.pas}:null,decompteMs:S.decompte||R.decompteMs,prochain:S.coup?prochainCouperet(S):null};
    /* (13/12, session DEBUG MULTI 2) LA FIN MANQUÉE : un joueur coupé au moment de la « fin » ne l'a jamais reçue (le jeu restait en course, MULTI.on vrai).
       Le dernier « fin » de la salle est redonné à la reprise, tant qu'aucune course neuve n'est partie ; le jeu ne le lit que s'il était dans CETTE course (n). */
    if(reprise&&S.fin)m.fin=S.fin;
    envoyer(ws,m);
  }

  /* (13/12, session DEBUG MULTI) une classe annoncée par le joueur n'est retenue que si c'est une VRAIE classe de la table : `R.classes['constructor']`
     (propriété héritée) donnait une salle sans couperet ni limite de temps (NaN), donc une course qui ne finissait jamais */
  function classeConnue(c){ return typeof c==='string'&&Object.prototype.hasOwnProperty.call(R.classes,c); }
  function creer(ws,m){
    if(ws.j)return envoyer(ws,{t:'erreur',code:'deja_en_salle'});
    if(m.v!==R.proto)return envoyer(ws,{t:'erreur',code:'version'});
    if(salles.size>=R.maxSalles)return envoyer(ws,{t:'erreur',code:'serveur_plein'});
    const code=codeNeuf(); if(!code)return envoyer(ws,{t:'erreur',code:'serveur_plein'});
    const S={classe:classeConnue(m.classe)?m.classe:R.classeDefaut,code:code,hote:null,phase:'attente',joueurs:new Map(),seq:0,graine:0,carte:null,t0:0,ordre:[],nDepart:0,minuterie:null,videA:0,creeA:Date.now()};
    const j=nouveauJoueur(S,ws,m,false); S.hote=j.id; salles.set(code,S);
    dire(code,'salle créée par',j.pseudo,'('+j.mes.appareil+', '+j.mes.voie+')'); noter({quoi:'entre',salle:code,pseudo:j.pseudo,appareil:j.mes.appareil,voie:j.mes.voie,hote:true});
    bienvenue(ws,S,j,false);
  }
  /* ----- LES PARTIES PUBLIQUES (2026-12-12) : « chercher » range le joueur dans la salle publique de sa classe qui attend, ou en ouvre une ----- */
  function humains(S){ let n=0; S.joueurs.forEach(function(j){ if(!j.bot)n++; }); return n; }
  function chercher(ws,m){
    if(ws.j)return envoyer(ws,{t:'erreur',code:'deja_en_salle'});
    if(m.v!==R.proto)return envoyer(ws,{t:'erreur',code:'version'});
    const classe0=classeConnue(m.classe)?m.classe:R.classeDefaut,t=Date.now(),ECH='EDCBAS';
    /* LA ZONE DE MONTÉE (12/12, Sacha : « dans les dernières parties de la classe E, tu dois être mis avec des joueurs nuls de la classe D ») */
    const montant=!!(R.publiqueZoneHaute&&m.montee===true&&ECH.indexOf(classe0)>=0&&ECH.indexOf(classe0)<5&&R.classes[ECH[ECH.indexOf(classe0)+1]]);
    const classe=montant?ECH[ECH.indexOf(classe0)+1]:classe0;
    /* (13/12) un montant ne tombe que dans une salle « faible » (bots les plus faibles du dessus), un joueur ordinaire jamais dans l'une d'elles */
    let S=choisirPublique(classe,montant);
    const neuve=!S;
    if(!S){
      if(salles.size>=R.maxSalles)return envoyer(ws,{t:'erreur',code:'serveur_plein'});
      const code=codeNeuf(); if(!code)return envoyer(ws,{t:'erreur',code:'serveur_plein'});
      S={classe:classe,publique:true,code:code,hote:null,phase:'attente',joueurs:new Map(),seq:0,graine:0,carte:null,t0:0,ordre:[],nDepart:0,minuterie:null,videA:0,creeA:t,
         departA:0,botA:0,faible:montant}; /* faible : ouverte par un montant, ses bots sont les plus faibles de la classe */
      const att=R.publiqueAttenteMs*(1+(R.publiqueAttenteAlea||0)*(Math.random()*2-1)); S.departA=t+att; S.botA=t+att*(.08+.14*Math.random());
      /* (13/12, pistes 9 et 24) une salle sur 8 part à 7 ; dans une sur 4, un pilote arrivé s'en va pendant la recherche (le jeu dit « X A QUITTÉ ») */
      S.cible=R.maxVoitures-(R.publiqueAttenteAlea>0&&Math.random()<R.publiqueSeptAlea?1:0);
      S.quitteA=R.publiqueAttenteAlea>0&&Math.random()<R.publiqueQuitteAlea?t+att*(.35+.35*Math.random()):0;
      salles.set(code,S);
    }else if(S.joueurs.size>=R.maxVoitures){ let dernier=null; S.joueurs.forEach(function(x){ if(x.bot)dernier=x; }); if(dernier)S.joueurs.delete(dernier.id); } /* un humain prend la place d'un bot */
    const j=nouveauJoueur(S,ws,m,false);
    j.cl=classe0; /* (MATCHMAKING) sa classe à lui, celle qu'il a annoncée (un montant garde la sienne : c'est la salle qui est du dessus) */
    const c0=S.classe; reclasser(S);
    dire(S.code,neuve?'salle PUBLIQUE classe '+classe+' ouverte par':'entre (publique '+S.classe+(c0!==S.classe?', était '+c0:'')+(classe!==S.classe?', joueur '+classe:'')+')',j.pseudo,'('+S.joueurs.size+' · '+humains(S)+' humain(s) · '+j.mes.appareil+', '+j.mes.voie+')');
    noter({quoi:'entre',salle:S.code,pseudo:j.pseudo,appareil:j.mes.appareil,voie:j.mes.voie,publique:true,classe:S.classe,sienne:classe0,humains:humains(S)});
    bienvenue(ws,S,j,false); maj(S);
  }
  /* ----- LE MATCHMAKING (2026-12-13, voir publiqueEcart dans REGLAGES) ----- */
  const ECH='EDCBAS';
  /* l'écart des classes des humains d'une salle publique (ordinaire), avec, s'il est donné, celui qui arrive */
  function bornesHumains(S,plus){
    let lo=plus!=null?plus:9,hi=plus!=null?plus:-1;
    S.joueurs.forEach(function(j){ if(j.bot)return; const k=ECH.indexOf(j.cl||S.classe); if(k<0)return; if(k<lo)lo=k; if(k>hi)hi=k; });
    return hi<0?null:{lo:lo,hi:hi};
  }
  function choisirPublique(classe,faible){
    const k=ECH.indexOf(classe),ecartMax=Math.max(0,R.publiqueEcart|0);
    let mieux=null,cle=null;
    salles.forEach(function(x){
      if(!x.publique||x.phase!=='attente'||!!x.faible!==faible||humains(x)>=R.maxVoitures)return;
      let ecart=0;
      if(x.classe!==classe){
        if(faible||!ecartMax||k<0)return; /* une salle faible : sa classe exacte seulement */
        const b=bornesHumains(x,k); if(!b||b.hi-b.lo>ecartMax)return;
        ecart=Math.abs(ECH.indexOf(x.classe)-k);
      }
      else if(!faible&&k>=0){ const b=bornesHumains(x,k); if(b&&b.hi-b.lo>ecartMax)return; }
      const c=[ecart,-humains(x),x.creeA];
      if(!cle||c[0]<cle[0]||(c[0]===cle[0]&&(c[1]<cle[1]||(c[1]===cle[1]&&c[2]<cle[2])))){ mieux=x; cle=c; }
    });
    return mieux;
  }
  /* la classe d'une salle publique ordinaire qui attend = celle de son humain le plus haut ; ses bots la suivent (leur pseudo et leur niveau ne dépendent
     pas de la classe : pseudos.cjs — seule leur voiture, tirée par le jeu dans la tranche de la classe, change) */
  function reclasser(S){
    if(!S.publique||S.faible||S.phase!=='attente'||!(R.publiqueEcart>0))return false;
    const b=bornesHumains(S,null); if(!b)return false;
    const c=ECH[b.hi]; if(!c||c===S.classe||!classeConnue(c))return false;
    dire(S.code,'classe de la salle',S.classe,'→',c);
    /* (fusion v1725) un bot de salle publique peut avoir un cran d'écart avec sa salle (botsVivants, nommerBots) : il garde cet écart, décalé comme la salle */
    const d=ECH.indexOf(c)-ECH.indexOf(S.classe);
    S.classe=c; S.joueurs.forEach(function(j){ if(!j.bot)return; const kb=ECH.indexOf(j.classe); j.classe=kb<0?c:ECH[Math.max(0,Math.min(5,kb+d))]; });
    return true;
  }
  /* le battement d'une salle publique qui attend : les bots arrivent un par un, puis elle part seule (pleine d'humains, ou à l'heure dite) */
  function publiqueBat(S,t){
    if(humainsConnectes(S)>=R.maxVoitures||t>=S.departA)return publiqueLance(S);
    const cible=S.cible||R.maxVoitures;
    if(S.quitteA&&t>=S.quitteA&&t<S.departA-1500){ /* un pilote s'en va : un bot arrivé, pas le dernier venu */
      S.quitteA=0; const L=Array.from(S.joueurs.values()).filter(function(x){ return x.bot; });
      if(L.length>=2){ S.joueurs.delete(L[Math.floor(Math.random()*(L.length-1))].id); S.botA=Math.min(S.botA,t+900+1800*Math.random()); maj(S); }
    }
    if(R.publiqueBotsUnParUn&&t>=S.botA&&S.joueurs.size<cible){
      nouveauJoueur(S,null,{},true);
      if(R.publiqueAttenteAlea>0&&S.joueurs.size<cible&&Math.random()<.22)nouveauJoueur(S,null,{},true); /* parfois deux d'un coup, comme de vrais joueurs */
      nommerBots(S);
      S.botA=t+(S.departA-t)/(cible-S.joueurs.size+1)*(.3+1.4*Math.random()); maj(S);
      /* pleine : elle part peu après sa dernière arrivée, sans attendre l'heure dite */
      if(S.joueurs.size>=cible&&R.publiqueAttenteAlea>0)S.departA=Math.min(S.departA,t+R.publiquePleineMs);
    }
  }
  function publiqueLance(S){
    S.joueurs.forEach(function(j,id){ if(!j.bot&&!j.connecte)S.joueurs.delete(id); });
    if(!humains(S))return fermerSalle(S,'publique sans joueur');
    reclasser(S);
    while(S.joueurs.size<(S.cible||R.maxVoitures))nouveauJoueur(S,null,{},true);
    nommerBots(S);
    const refus=lancer(S,{palier:R.publiquePalier}); if(refus){ diffuser(S,{t:'erreur',code:refus}); fermerSalle(S,'publique : '+refus); }
  }
  function rejoindre(ws,m){
    if(ws.j)return envoyer(ws,{t:'erreur',code:'deja_en_salle'});
    if(m.v!==R.proto)return envoyer(ws,{t:'erreur',code:'version'});
    const S=salles.get(texteDe(m.code).toUpperCase().slice(0,4));
    if(!S)return envoyer(ws,{t:'erreur',code:'salle_inconnue'});
    if(S.publique)return envoyer(ws,{t:'erreur',code:'salle_inconnue'}); /* on n'entre dans une salle publique que par « chercher » */
    if(S.phase!=='attente')return envoyer(ws,{t:'erreur',code:'en_course'});
    if(S.joueurs.size>=R.maxVoitures)return envoyer(ws,{t:'erreur',code:'salle_pleine'});
    const j=nouveauJoueur(S,ws,m,false);
    choisirHote(S);
    dire(S.code,'entre',j.pseudo,'('+S.joueurs.size+' · '+j.mes.appareil+', '+j.mes.voie+')'); noter({quoi:'entre',salle:S.code,pseudo:j.pseudo,appareil:j.mes.appareil,voie:j.mes.voie});
    bienvenue(ws,S,j,false); maj(S);
  }
  function reprendre(ws,m){
    if(ws.j)return envoyer(ws,{t:'erreur',code:'deja_en_salle'});
    const S=salles.get(texteDe(m.code).toUpperCase().slice(0,4));
    if(!S)return envoyer(ws,{t:'erreur',code:'salle_inconnue'});
    let j=null; const jeton=texteDe(m.jeton);
    S.joueurs.forEach(function(x){ if(!x.bot&&x.jeton&&x.jeton===jeton)j=x; });
    if(!j)return envoyer(ws,{t:'erreur',code:'jeton_refuse'});
    if(j.ws&&j.ws!==ws){ const vieux=j.ws; vieux.j=null; vieux.S=null; try{vieux.close(4000,'remplace');}catch(e){} }
    const absent=j.coupeA>0&&isFinite(j.coupeA)?Date.now()-j.coupeA:null;
    j.ws=ws; j.connecte=true; j.coupeA=0; j.av=m.av===1; ws.j=j; ws.S=S;
    if(j.mes){ j.mes.voie=ws.voie||j.mes.voie; if(j.mes.c)j.mes.c.reprises++; }
    choisirHote(S);
    dire(S.code,'revient',j.pseudo,absent!=null?'après '+absent+' ms':''); noter({quoi:'reprise',salle:S.code,pseudo:j.pseudo,phase:S.phase,apresMs:absent});
    bienvenue(ws,S,j,true); maj(S);
    if(S.phase==='course')diffuser(S,{t:'lien',id:j.id,ok:true});
  }
  function sortir(S,j){ /* le joueur quitte pour de bon */
    if(S.phase==='course'||S.phase==='decompte'||S.phase==='chargement'){ if(S.phase==='course')eliminer(S,j,'abandon'); else{ j.vivant=false; j.parti=true; } j.connecte=false; j.coupeA=Infinity; }
    else S.joueurs.delete(j.id);
    if(j.ws){ j.ws.j=null; j.ws.S=null; j.ws=null; }
    if(!salles.has(S.code))return;
    if(S.publique&&(S.phase==='attente'||S.phase==='fin')&&!humains(S))return fermerSalle(S,'publique sans joueur'); /* plus aucun humain : elle disparaît */
    /* (13/12, session DEBUG MULTI) une salle PRIVÉE qui attend et dont le dernier humain est parti POUR DE BON (quitter, pas une coupure : celui qui est coupé
       reste dans S.joueurs pour sa reprise) ferme tout de suite. Avant, elle vivait 60 s (salleVideMs) : une seule prise qui enchaînait creer/quitter
       remplissait les 200 salles en 5 s et tout le monde recevait serveur_plein */
    if(!S.publique&&(S.phase==='attente'||S.phase==='fin')&&!humains(S))return fermerSalle(S,'privée sans joueur');
    reclasser(S); /* (MATCHMAKING) l'humain le plus haut s'en va : la salle reprend la classe de ceux qui restent */
    choisirHote(S); maj(S); verifierCharge(S);
  }
  function coupe(ws){ /* la prise s'est fermée sans prévenir : le joueur a repriseMs pour revenir */
    const j=ws.j,S=ws.S; if(!j||!S||j.ws!==ws)return;
    j.ws=null; j.connecte=false; j.coupeA=Date.now();
    if(j.mes&&j.mes.c)j.mes.c.coupures++;
    dire(S.code,'coupure',j.pseudo); noter({quoi:'coupure',salle:S.code,pseudo:j.pseudo,phase:S.phase});
    if(S.phase==='course')diffuser(S,{t:'lien',id:j.id,ok:false}); /* (piste 23) les autres voient son lien rompu */
    choisirHote(S); maj(S); verifierCharge(S);
  }

  /* ----- la course ----- */
  function lancer(S,m){ /* m : le message « lancer » de l'hôte — son palier de départ (1 à 30) et, s'il en veut une, la carte */
    S.palier=entier(m&&m.palier,1,30); const voulue=(m&&typeof m.carte==='string')?m.carte.slice(0,24):null;
    S.joueurs.forEach(function(j,id){ if(!j.bot&&!j.connecte)S.joueurs.delete(id); });
    if(S.joueurs.size<R.minVoitures)return 'pas_assez';
    let nBots=0; S.joueurs.forEach(function(j){ if(j.bot)nBots++; });
    const K=R.classes[S.classe]||R.classes[R.classeDefaut],finTable=K.premier+(R.maxVoitures-2)*K.pas;
    /* (13/12) longue : une course de plus de 5 min se joue sur la route dont les traces vont le plus loin (les bots tiennent jusqu'au bout) */
    const p=BOTS.plan({graine:crypto.randomInt(1,2147483647),carte:R.cartes?R.cartes[crypto.randomInt(R.cartes.length)]:null,nBots:nBots,cartes:R.cartes,palier:S.palier,voulue:voulue,classe:S.classe,faible:!!S.faible,longue:finTable>300000}); /* (12/12) classe : les courses enregistrées de la classe de la salle */
    if(nBots&&p.palier)S.palier=p.palier; /* (13/12, B13) pas de traces à ce palier : celui, plus bas, qui en a (sinon des bots « factices » roulaient dans le vide) */
    S.graine=p.graine; S.carte=p.carte; S.t0=0; S.phase='chargement'; S.nDepart=S.joueurs.size; S.chocs={}; S.nCourse=(S.nCourse|0)+1; S.lanceA=Date.now(); S.fin=null;
    S.coup={premier:K.premier,pas:K.pas,n:0,retard:0}; S.finA=0; S.mortsTc=[]; S.planifs=[];
    /* (piste 12) le décompte court : tous les humains de la salle ont déjà couru dans cette session */
    { let hum=0,courts=0; S.joueurs.forEach(function(j){ if(!j.bot){ hum++; if(j.court)courts++; } }); S.decompte=hum&&courts===hum?Math.min(R.decompteMs,R.decompteCourtMs):R.decompteMs; }
    /* (piste 18) la grille est tirée au sort : le joueur n'est plus toujours en pole */
    S.ordre=Array.from(S.joueurs.keys()); if(R.botsVivants)for(let i=S.ordre.length-1;i>0;i--){ const k=crypto.randomInt(i+1),x=S.ordre[i]; S.ordre[i]=S.ordre[k]; S.ordre[k]=x; }
    let ib=0;
    /* LES MEILLEURES COURSES AUX MIEUX CLASSÉS : p.ordre range les courses enregistrées de la plus courte à la plus longue. (12/12, session PUBLIQUES) Tous les bots
       ont la classe de la salle : c'est leur NIVEAU (0 à 1, tiré de leur alea — pseudos.cjs) qui les range : le bot de plus haut niveau a la course la plus
       longue, et ainsi de suite, sans jamais deux fois la même tant qu'il y en a assez. Sans p.ordre (pas de traces) : comme avant. */
    const traces={};
    if(p.ordre&&p.ordre.length){
      const n=p.ordre.length,L=Array.from(S.joueurs.values()).filter(function(j){ return j.bot; }).sort(function(x,y){ return (x.niveau||0)-(y.niveau||0); }),nb=L.length;
      const u=nb<=n?Math.random():0; /* assez de courses pour tous : le même décalage pour tous, donc jamais deux fois la même, et pas toujours les mêmes */
      L.forEach(function(j,i){ traces[j.id]=p.ordre[Math.min(n-1,Math.floor((i+u)*n/nb))]; });
    }
    const traceDe=function(j){ return traces[j.id]!=null?traces[j.id]:null; };
    /* (13/12) LA COURSE DE BOTS À RELAIS (bots.cjs, course) : chaque bot part après SON temps de réaction, roule à sa cadence, et ne meurt seul que quand le
       serveur l'autorise (jamais deux morts à moins de mortEcartMs, ni contre un couperet). Sans traces pour la route : le pilote factice, comme avant. */
    S.bc=R.botsVivants?BOTS.course({graine:S.graine,carte:S.carte,palier:S.palier,classe:S.classe,autorise:function(tm){ return mortPermise(S,tm); }}):null;
    /* (2026-12-13, Sacha : « certains doivent spammer les figures, d'autres ne pas en faire du tout, certains doivent faire des faux départs (surtout dans les
       premières ligues), d'autres des départs parfaits ») LE TEMPÉRAMENT de chaque bot pour cette course (temperament.cjs) : il fixe l'heure de son lâcher,
       et part dans depart{bots} pour que chaque jeu le montre sur la grille. Il remplace les temps de réaction des pistes 4 et 16. */
    S.temps=TEMP.lachers(Array.from(S.joueurs.values()).filter(function(j){ return j.bot; }).map(function(j){ return {id:j.id,alea:j.alea,classe:j.classe,style:j.style}; }),S.graine,S.classe);
    const lacher=function(j){ return S.temps[j.id]?S.temps[j.id].r:null; };
    S.joueurs.forEach(function(j){
      j.vivant=true; j.rang=0; j.cause=null; j.e=null; j.neuf=false; j.prog=0; j.progA=0; j.charge=!!j.bot; j.chocA=0; j.zFr=null; j.zDer=0; j.zBase=0; j.tombe=0; j.credit=null; j.distA=0;
      j.parti=false; j.belierTue=false; j.chocsRecus=0; j.emotes=0; j.deco=null; j.fil=null;
      if(j.bot&&S.bc){ const st=j.style||'normal',k=ECH_CL.indexOf(S.classe);
        const cad=(st==='prudent'?.965+.025*Math.random():st==='kamikaze'?1.01+.02*Math.random():.975+.045*Math.random())*(S.classe==='A'?.96:1);
        const pCh=[.5,.4,.3,.25,.2,.15][k<0?2:k]*(st==='kamikaze'?1.6:st==='prudent'?.5:1);
        const chuteA=Math.random()<pCh?20000+Math.random()*Math.max(30000,finTable-20000):Infinity;
        j.pilote=S.bc.pilote({id:j.id,trace:traceDe(j)!=null?traceDe(j):(ib++)%S.bc.route.bots.length,retard:lacher(j),cadence:cad,chuteA:chuteA,style:st});
      }else j.pilote=j.bot?BOTS.pilote({graine:S.graine,carte:S.carte,palier:S.palier,index:ib++,plan:p,trace:traceDe(j),retard:lacher(j)}):null;
      if(j.mes){ j.mes.c=mesuresCourse(); j.mes.rtt=[]; }
    });
    if(S.bc&&R.botsVivants&&R.decoBots)planDeconnexion(S,finTable);
    dire(S.code,'chargement — palier',S.palier,'— graine',S.graine,(S.carte?'('+S.carte+') ':'')+'—',S.nDepart,'voitures dont',nBots,'bots'+(nBots?' ('+p.source+')':'')+(S.publique?' — PUBLIQUE classe '+S.classe:''));
    diffuser(S,{t:'depart',n:S.nCourse,graine:S.graine,carte:S.carte,palier:S.palier,t0:0,ordre:S.ordre,chocs:!!R.chocs,pouvoirs:!!R.pouvoirs,classe:S.classe,publique:!!S.publique,couperet:{premier:S.coup.premier,pas:S.coup.pas},decompteMs:S.decompte,bots:S.temps}); maj(S);
    clearTimeout(S.minuterie);
    S.minuterie=setTimeout(function(){ feu(S); },R.chargeMaxMs);
    return null;
  }
  /* LA BARRIÈRE DE CHARGEMENT : bâtir une piste prend de 1 à plusieurs secondes selon l'appareil. L'heure du départ n'est donc fixée
     qu'une fois que chaque joueur connecté a dit « charge » (ou après chargeMaxMs) : personne ne part pendant qu'un autre construit. */
  function verifierCharge(S){
    if(S.phase!=='chargement')return;
    let tous=true; S.joueurs.forEach(function(j){ if(!j.bot&&j.connecte&&!j.charge)tous=false; });
    if(tous)feu(S);
  }
  function feu(S){
    if(S.phase!=='chargement'||!salles.has(S.code))return;
    const dec=S.decompte||R.decompteMs;
    S.t0=Date.now()+dec; S.phase='decompte';
    S.joueurs.forEach(function(j){ j.progA=S.t0; });
    dire(S.code,'départ dans',dec,'ms');
    diffuser(S,{t:'feu',t0:S.t0,decompteMs:dec}); maj(S);
    /* (piste 22) un ou deux pilotes saluent pendant la présentation de la grille */
    if(R.botsVivants){ let n=0; botsVivantsDe(S).forEach(function(b){ if(n<2&&Math.random()<(b.style==='frimeur'?.4:b.style==='prudent'?.04:.13)){ n++; emoteBot(S,b,'salut',600+Math.random()*Math.max(800,dec-2500)); } }); }
    clearTimeout(S.minuterie);
    S.minuterie=setTimeout(function(){ if(S.phase==='decompte'){ S.phase='course'; maj(S);
      /* (B9) parti pendant la préparation : classé ABANDON, à la dernière place (il ne s'en sort plus sans rien) */
      /* (26/12/2026, bugs iOS) tous remis en course d'abord, PUIS classés un par un : à deux partis ils recevaient la même place (deux 5es sur 6, pas de 6e) */
      const P=[]; S.joueurs.forEach(function(j){ if(j.parti&&!j.bot){ j.vivant=true; j.parti=false; P.push(j); } }); P.forEach(function(j){ eliminer(S,j,'abandon'); }); finSiPersonne(S); } },dec); /* finSiPersonne : la session DEBUG MULTI (une course sans humain ne tourne pas à vide) */
  }
  /* ----- (13/12) LES AIDES DE LA COURSE DE BOTS ----- */
  /* l'heure (ms de course) du prochain couperet, répit compris (piste 40) */
  function prochainCouperet(S){ return S.coup.premier+S.coup.n*S.coup.pas+(S.coup.retard|0); }
  /* une mort « naturelle » de bot à l'heure tm est-elle permise ? jamais à moins de mortEcartMs d'une autre mort (faite ou prévue), ni d'un couperet */
  function mortPermise(S,tm){
    const E=R.mortEcartMs,L=(S.mortsTc||[]).concat(S.bc?S.bc.morts:[]);
    for(const x of L)if(Math.abs(x-tm)<E)return false;
    if(S.coup){ for(let n=S.coup.n;n<S.coup.n+3;n++){ const c=S.coup.premier+n*S.coup.pas+(S.coup.retard|0); if(Math.abs(c-tm)<E)return false; } }
    return true;
  }
  /* (piste 23) LA DÉCONNEXION SIMULÉE : dans une course sur 8, un bot perd son lien quelques secondes (sa caisse se fige chez tous, icône de lien rompu),
     puis revient (4 fois sur 5) ou sort « COUPÉ » comme un vrai joueur dont le téléphone a perdu le réseau */
  function planDeconnexion(S,finTable){
    if(Math.random()>=.125)return;
    const L=botsVivantsDe(S); if(!L.length)return;
    const b=auHasard(L),a=25000+Math.random()*Math.max(10000,Math.min(150000,finTable*.6)-25000);
    const fb=a+2000+5000*Math.random(); b.deco={a:a,b:fb,c:fb+4000+6000*Math.random(),revient:Math.random()<.8,fin:0};
  }
  function eliminer(S,j,cause,plus){
    if(S.phase!=='course'||!j.vivant)return;
    const t=Date.now(),tc=t-S.t0;
    j.vivant=false; j.rang=vivants(S)+1; j.cause=cause;
    (S.mortsTc=S.mortsTc||[]).push(tc);
    /* (piste 40) une mort qui n'est pas le couperet : le prochain couperet attend au moins couperetRepitMs (deux morts à 1 s d'écart, c'était illisible) */
    if(S.coup&&cause!=='couperet'){ const pc=prochainCouperet(S); if(pc-tc<R.couperetRepitMs)S.coup.retard=(S.coup.retard|0)+(R.couperetRepitMs-(pc-tc)); }
    const o=Object.assign({t:'elimine',id:j.id,rang:j.rang,cause:cause,vivants:vivants(S)},plus||{});
    if(S.coup)o.prochain=prochainCouperet(S); /* (piste 40) l'heure du prochain couperet (ms de course), répit compris : le jeu recale son compte à rebours */
    diffuser(S,o);
    dire(S.code,'éliminé',j.pseudo,'('+cause+') rang',j.rang+(o.par?' — par '+o.par:''));
    /* (piste 22) un humain tombe tout seul : un bot se moque, parfois */
    if(R.botsVivants&&!j.bot&&cause!=='couperet'&&cause!=='abandon'&&Math.random()<.12)emoteBot(S,bavard(botsVivantsDe(S)),'mdr',900+1200*Math.random());
    const v=vivants(S);
    if(v===1&&S.nDepart>=2)finir(S,'survivant');
    else if(v===0)finir(S,S.nDepart>=2?'tous':'survivant'); /* (B3) « survivant » seulement s'il en reste un */
    /* plus un seul humain en vie : personne ne regarde les bots finir. (13/12, piste 1) La course roule encore finApresHumainMs (il la regarde en spectateur,
       le jeu ne coupe plus net), puis s'arrête ; les bots restants sont classés devant, à la distance. */
    else if(R.finSansHumain&&humainsVivants(S)===0&&!S.finA)S.finA=t+R.finApresHumainMs;
  }
  /* (13/12, session DEBUG MULTI) QUITTER PENDANT LE CHARGEMENT OU LE DÉCOMPTE marque le joueur mort sans passer par eliminer() : au feu vert, on refait donc
     le même contrôle qu'à une élimination. Avant : deux humains en salle privée, l'un quitte au décompte, l'autre roulait seul sans jamais recevoir « fin »
     (jusqu'à 5 min en classe E, 21 en S) ; en publique, des bots roulaient sans personne pour les regarder */
  function finSiPersonne(S){
    if(S.phase!=='course')return;
    const v=vivants(S);
    if(v===0||(S.nDepart>=2&&v<=1))finir(S,'survivant');
    else if(R.finSansHumain&&humainsVivants(S)===0)finir(S,'bots_seuls');
  }
  function finir(S,raison){
    if(S.phase!=='course')return;
    Array.from(S.joueurs.values()).filter(function(j){return j.vivant;}).sort(function(a,b){return b.prog-a.prog;}).forEach(function(j,i){ j.rang=i+1; });
    S.phase='fin';
    const cl=Array.from(S.joueurs.values()).filter(function(j){return j.rang>0;}).sort(function(a,b){return a.rang-b.rang;})
      .map(function(j){ const c={id:j.id,pseudo:j.pseudo,rang:j.rang,dist:Math.max(0,Math.round(j.prog)),cause:j.cause}; if(!R.botsCaches)c.bot=j.bot; if(j.bot)c.alea=j.alea>>>0; return c; });
    S.finA=0;
    /* (piste 22) GG : les bots du podium le disent parfois */
    if(R.botsVivants)Array.from(S.joueurs.values()).forEach(function(j){ if(j.bot&&j.rang>=1&&j.rang<=3&&Math.random()<(j.style==='frimeur'?.75:j.style==='prudent'?.15:.35))emoteBot(S,j,'gg',1000+2000*Math.random()); });
    dire(S.code,'fin ('+raison+') :',cl.map(function(c){return c.rang+'.'+c.pseudo;}).join(' '));
    S.fin={t:'fin',n:S.nCourse|0,raison:raison,classement:cl};
    diffuser(S,S.fin); maj(S);
    /* (jalon 6) le journal de répétition : la course, puis ce que le serveur a mesuré de chaque joueur */
    let nb=0; S.joueurs.forEach(function(j){ if(j.bot)nb++; });
    noter({quoi:'course',salle:S.code,course:S.nCourse,graine:S.graine,carte:S.carte,palier:S.palier,raison:raison,dureeS:Math.round((Date.now()-S.t0)/100)/10,voitures:S.joueurs.size,bots:nb,chocs:!!R.chocs,
      classement:cl.map(function(c){ return c.rang+'.'+c.pseudo; }).join(' ')});
    S.joueurs.forEach(function(j){ const o=j.bot?null:bilanJoueur(S,j); if(!o)return; noter(o); dire(S.code,'  mesuré —',BILAN.ligne(o)); j.mes.c=null; });
  }
  function retour(S){
    S.phase='attente'; clearTimeout(S.minuterie);
    S.joueurs.forEach(function(j,id){
      if(!j.bot&&!j.connecte){ S.joueurs.delete(id); return; }
      j.vivant=true; j.rang=0; j.cause=null; j.e=null; j.neuf=false; j.pret=!!j.bot&&!R.botsVivants; j.pretA=j.bot?Date.now()+800+3200*Math.random():0; j.pilote=null;
    });
    choisirHote(S); maj(S);
  }

  /* ----- le battement du serveur : relais groupé, bots, coupures, inactifs, salles vides ----- */
  /* (13/12, session DEBUG MULTI) une exception imprévue dans UNE salle ne fait plus tomber le processus et toutes les autres salles avec lui */
  function tick(){
    const t=Date.now();
    salles.forEach(function(S){ try{ tickSalle(S,t); }catch(e){ dire(S.code,'ERREUR battement',e&&e.stack||e); } });
  }
  /* (24/12/2026) LE FIL D'UN BOT : ses poses d'avance, une par battement, de l'heure juste (tc) à tc+avanceBots. Le pilote tourne en avance ; sa mort attend son heure. */
  function enAvance(j,tc){
    const av=Math.max(0,R.avanceBots|0),L=j.fil||(j.fil=[]); let x=L.length?L[L.length-1]:null;
    if(!x||x.tc<tc-1000){ L.length=0; x=null; } /* le départ (ou un serveur resté bloqué plus d'une seconde) : le fil repart de l'heure juste */
    let u=x?x.tc:tc-R.tickMs,n=0;
    while(!(x&&x.mort)&&u<tc+av-1&&n++<40){ u=Math.min(tc+av,u+R.tickMs*1.5>tc+av?tc+av:u+R.tickMs); const r=j.pilote.etat(u); x=r.mort?{tc:u,mort:r.mort,e:null}:{tc:u,e:r.e}; L.push(x); }
    while(L.length>2&&L[1].tc<=tc-300)L.shift();
    if(x&&x.mort&&x.tc<=tc)return {mort:x.mort};
    const y=filA(j,tc); return {e:y?y.e:(j.e||L[0].e)};
  }
  /* sa pose à l'heure u (ms de course), entre deux poses du fil ; à la fin du fil (il va mourir) : la dernière */
  function filA(j,u){
    const L=j.fil; if(!L||!L.length)return null; let i=L.length-1; while(i>0&&L[i].tc>u)i--;
    const a=L[i],b=L[i+1]; if(a.mort)return i>0?{tc:L[i-1].tc,e:L[i-1].e}:null;
    if(!b||b.mort||u<=a.tc)return {tc:a.tc,e:a.e.slice()};
    const f=(u-a.tc)/((b.tc-a.tc)||1); return {tc:u,e:BOTS.entre(a.e,b.e,f)};
  }
  function tickSalle(S,t){
      /* (13/12) les événements planifiés de la salle (emotes, réactions des bots) */
      if(S.planifs&&S.planifs.length){ const P=S.planifs; S.planifs=[]; for(const x of P){ if(x.n!==(S.nCourse|0))continue; if(t>=x.a){ try{ x.fn(); }catch(e){ dire('ERREUR planif',e&&e.stack||e); } } else S.planifs.push(x); } }
      if(S.phase==='course'){
        const tc=t-S.t0;
        S.joueurs.forEach(function(j){ /* les bots roulent ici */
          if(!j.bot||!j.vivant||!j.pilote)return;
          const r=R.lagBots?j.pilote.etat(tc):enAvance(j,tc);
          if(r.mort){ eliminer(S,j,r.mort); return; }
          j.e=r.e; if(r.e[1]>j.prog){ j.prog=r.e[1]; j.progA=t; }
          /* (piste 23) la déconnexion simulée : plus rien n'est envoyé (sa caisse se fige chez tous), puis il revient ou sort « deconnexion » */
          const D=j.deco;
          if(D&&tc>=D.a&&!D.fin){
            if(j.connecte){ j.connecte=false; diffuser(S,{t:'lien',id:j.id,ok:false}); }
            if(tc>=D.b){ if(D.revient){ D.fin=1; j.connecte=true; diffuser(S,{t:'lien',id:j.id,ok:true}); } else if(tc>=D.c){ D.fin=1; eliminer(S,j,'deconnexion'); return; } }
            if(!D.fin)return;
          }
          /* (piste 14) LE FAUX LAG : la pose d'un bot n'est plus datée à la milliseconde du serveur (personne ne joue avec un ping nul) ; parfois un envoi
             manque, et de loin en loin sa caisse se fige 0,2 à 0,45 s, comme un humain en 4G */
          /* la pose envoyée est celle d'il y a ~ping/2, avec SA date : comme celle d'un humain qui arrive en retard (le jeu la place au bon instant) */
          j.ts=t; j.envoi=null; if(R.histoBots)(j.histo=j.histo||[]).push([tc,r.e]);
          const L=j.lag;
          if(L&&R.botsVivants&&R.lagBots){
            (L.h=L.h||[]).push([t,r.e]); if(L.h.length>14)L.h.shift();
            if(t<L.gelA)return;
            if(R.gelsBots&&Math.random()<.002){ L.gelA=t+180+270*Math.random(); return; } /* (14/12) les gels : seulement avec GELS_BOTS=1 (voir REGLAGES.gelsBots) */
            if(Math.random()<.02)return;
            const vise=t-L.ping*.5*(.7+.6*Math.random()); let x=L.h[0]; for(const h of L.h)if(h[0]<=vise)x=h;
            j.envoi=[x[0],x[1]];
          }
          j.neuf=true;
        });
        if(S.phase!=='course')return;
        /* deux listes : les jeux qui savent lire l'avance (av) et ceux d'avant ; les humains y sont les mêmes */
        const l=[],lv=[]; let nAv=0,nVieux=0;
        S.joueurs.forEach(function(j){ if(j.ws&&j.ws.readyState===1){ if(j.av)nAv++; else nVieux++; } });
        S.joueurs.forEach(function(j){ if(!(j.neuf&&j.vivant&&j.e))return; j.neuf=false;
          if(j.bot&&j.fil&&!j.envoi){ if(nAv){ const x=j.fil[j.fil.length-1]; if(!x.mort)l.push([j.id,S.t0+x.tc].concat(x.e)); } if(nVieux){ const x=filA(j,tc+R.avanceVieux); if(x)lv.push([j.id,Math.round(S.t0+x.tc)].concat(x.e)); } return; }
          const x=j.envoi?[j.id,j.envoi[0]].concat(j.envoi[1]):[j.id,j.ts].concat(j.e); l.push(x); lv.push(x); });
        if(nAv&&l.length){ const txt=JSON.stringify({t:'etats',ts:t,l:l}); S.joueurs.forEach(function(j){ if(j.av&&j.ws&&j.ws.readyState===1){ j.ws.send(txt); stats.envoyes++; } }); }
        if(nVieux&&lv.length){ const txt=JSON.stringify({t:'etats',ts:t,l:lv}); S.joueurs.forEach(function(j){ if(!j.av&&j.ws&&j.ws.readyState===1){ j.ws.send(txt); stats.envoyes++; } }); }
        Array.from(S.joueurs.values()).forEach(function(j){
          if(!j.vivant||S.phase!=='course')return;
          if(!j.bot&&!j.connecte&&t-j.coupeA>R.repriseMs)eliminer(S,j,'deconnexion');
          else if(tc>R.inactifMs&&t-j.progA>R.inactifMs)eliminer(S,j,'inactif');
        });
        /* (piste 1) le dernier humain est tombé il y a finApresHumainMs : on classe */
        if(S.phase==='course'&&S.finA&&t>=S.finA){ finir(S,'bots_seuls'); return; }
        /* LE COUPERET : à l'heure dite, le vivant le moins loin explose (à égalité de distance : celui qui y est arrivé le plus tard) */
        if(S.phase==='course'&&S.coup&&tc>=prochainCouperet(S)){
          S.coup.n++;
          let der=null; S.joueurs.forEach(function(j){ if(j.vivant&&(!der||j.prog<der.prog||(j.prog===der.prog&&j.progA>der.progA)))der=j; });
          if(der&&vivants(S)>1){ dire(S.code,'couperet n°'+S.coup.n,'→',der.pseudo,Math.round(der.prog)+' m'); eliminer(S,der,'couperet'); }
        }
        const fin9=S.coup?S.coup.premier+(R.maxVoitures-2)*S.coup.pas+(S.coup.retard|0)+60000:R.dureeMaxMs;
        if(S.phase==='course'&&tc>Math.max(R.dureeMaxMs,fin9))finir(S,'temps');
      }else{
        let change=false;
        /* (13/12, session DEBUG MULTI 2) EN FIN DE COURSE, le coupé garde sa place : il peut revenir lire la « fin » qu'il a manquée (bienvenue.fin). Avant, il était
           retiré dès repriseMs passé, sa reprise était refusée (jeton_refuse) et il ne voyait jamais le classement. Il part au retour en salle (retour) ou quand la salle ferme. */
        S.joueurs.forEach(function(j,id){ if(!j.bot&&!j.connecte&&t-j.coupeA>R.repriseMs&&S.phase!=='decompte'&&S.phase!=='chargement'&&S.phase!=='fin'){ S.joueurs.delete(id); change=true; } });
        if(change){ reclasser(S); choisirHote(S); maj(S); }
        /* (piste 17) en salle privée, un bot n'est pas « prêt » à la seconde où il entre */
        if(S.phase==='attente'&&!S.publique){ let pr=false; S.joueurs.forEach(function(j){ if(j.bot&&!j.pret&&t>=j.pretA){ j.pret=true; pr=true; } }); if(pr)maj(S); }
        /* (12/12) une salle publique : sans humain elle disparaît ; en attente, ses bots arrivent et elle part seule */
        if(S.publique&&(S.phase==='attente'||S.phase==='fin')){ if(!humains(S)){ fermerSalle(S,'publique sans joueur'); return; } if(S.phase==='attente')publiqueBat(S,t); }
      }
      if(humainsConnectes(S)===0){ if(!S.videA)S.videA=t; else if(t-S.videA>R.salleVideMs)fermerSalle(S,'vide'); }
      else S.videA=0;
  }

  /* ----- LES FRUITS-POUVOIRS (2026-12-12) : le jeu sème la même rangée de fruits chez tous (graine de la salle) ; le 1er qui en touche un le prend.
     Le serveur ne voit pas la route : il garde qui a pris quel fruit (un id par fruit, unique dans la course), choisit les cibles et le dit à toute la salle.
     Les bots enregistrés ne prennent rien et ne sont pas touchés (leur course est jouée d'avance). Rien ne tue : le jeu pousse, ralentit, fait glisser, tache. ----- */
  function fruitsDe(S){ if(!S.fruits||S.fruitsN!==S.nCourse){ S.fruits={}; S.prisN={}; S.nFruits=0; S.fruitsA={}; S.boucliers={}; S.flaques={}; S.rangs={}; S.fruitsN=S.nCourse; } return S; }
  function fruit(S,j,m,t){
    if(S.phase!=='course'||!j.vivant)return;
    if(!R.pouvoirs){ stats.fruitsRefuses++; return; }
    const k=typeof m.k==='string'?m.k:'',id=typeof m.id==='string'?m.id:'',F=fruitsDe(S);
    if(!FRUITS[k]||!id||id.length>24||F.fruits[id]||F.nFruits>=R.fruitsMax){ stats.fruitsRefuses++; return; }
    /* le fruit est-il vraiment là ? « z<piste>.<s×10>.<place> », sur la piste du joueur, près de lui, et de ce genre-là (la graine le dit) */
    const mm=/^z(\d{1,3})\.(\d{1,8})\.([0-2])$/.exec(id),rang=mm?mm[1]+'.'+mm[2]:id;
    if(!(R.fruitsBanc===true||(R.fruitsBanc==='dbg'&&id.slice(0,4)==='dbg.'))){
      const zj=j.e&&j.e.length>=2?j.e[0]:-1,sj=j.e&&j.e.length>=2?j.e[1]-(j.zBase||0):-1e9;
      if(!mm||+mm[1]!==zj||Math.abs(+mm[2]/10-sj)>R.fruitEcartM||!rangee(S.graine,+mm[1],+mm[2]).some(function(L){ return L[+mm[3]]===k; })){ stats.fruitsRefuses++; return; }
    }
    /* une nouvelle rangée : pas avant rangReposMs depuis la dernière (les fruits d'une même rangée, eux, se prennent ensemble) */
    const rj=F.rangs[j.id];
    if(rj&&rj.r!==rang&&t-rj.t<R.rangReposMs){ stats.fruitsRefuses++; return; }
    if(!rj||rj.r!==rang)F.rangs[j.id]={r:rang,t:t};
    const o={t:'pouvoir',k:k,de:j.id,id:id};
    const bots=[];
    if(k==='pasteque'){
      const z=Math.floor(+texteDe(m.z)),s=+texteDe(m.s),lat=+texteDe(m.lat);
      if(!(z>=0&&z<1000)||!isFinite(s)||!isFinite(lat)){ stats.fruitsRefuses++; return; }
      o.z=z; o.s=Math.round(Math.max(0,Math.min(1e6,s))*10)/10; o.lat=Math.round(Math.max(-60,Math.min(60,lat))*100)/100; o.face=+texteDe(m.face)<0?-1:1;
      F.flaques[id]={t:t,z:z,p:(j.e&&j.e.length>=5)?[j.e[2],j.e[3],j.e[4]]:null};
    }
    else if(k==='grenade'){ /* les voitures autour de lui (même piste, à portée) — et la distance, qui dose la poussée. Un BOT touché tombe (sa course est enregistrée : il ne peut pas être seulement poussé) */
      o.cibles=[];
      if(j.e&&j.e.length>=5)S.joueurs.forEach(function(x){
        if(x===j||!x.vivant||!x.e||x.e.length<5||x.e[0]!==j.e[0])return;
        const dx=x.e[2]-j.e[2],dy=x.e[3]-j.e[3],dz=x.e[4]-j.e[4],d=Math.sqrt(dx*dx+dy*dy+dz*dz);
        if(d<=R.grenadePortee){ o.cibles.push([x.id,Math.round(d*10)/10]); if(x.bot)bots.push(x); }
      });
    }
    else if(k==='mure'||k==='durian'){ o.cibles=[]; S.joueurs.forEach(function(x){ if(x!==j&&x.vivant)o.cibles.push(x.id); }); } /* les bots aussi : chez eux rien ne change, mais tout le monde voit le nuage ou l'encre sur leur caisse comme sur celle d'un joueur */
    else if(k==='ananas')F.boucliers[j.id]=t;
    F.fruits[id]=j.id; F.nFruits++; F.fruitsA[j.id]=t; stats.pouvoirs++;
    diffuser(S,o);
    for(const b of bots)botTombe(S,b);
  }
  /* ===== LES FRUITS DE NITRO PARTAGÉS (13/12/2026, pistes SURVIVANT 44 : « le premier qui passe prend ») =====
     Pouvoirs éteints, le jeu sème des fruits de nitro aux mêmes places chez tous (id « n<piste>.<s×10>.<place> »). Celui qui en prend un le dit (« fruitN ») ;
     le PREMIER est gardé et dit aux autres (« prisN ») : chez eux le fruit disparaît. Rien d'autre n'est vérifié qu'un id bien formé, sur la piste du joueur et près
     de lui (un fruit de nitro ne fait de mal à personne). Bornés par course comme les fruits-pouvoirs. */
  function fruitN(S,j,m){
    if(S.phase!=='course'||!j.vivant||R.pouvoirs)return;
    const id=typeof m.id==='string'?m.id:'',mm=/^n(\d{1,3})\.(\d{1,8})\.([0-2])$/.exec(id),F=fruitsDe(S);
    if(!mm||F.prisN[id]||F.nFruits>=R.fruitsMax){ stats.fruitsRefuses++; return; }
    const zj=j.e&&j.e.length>=2?j.e[0]:-1,sj=j.e&&j.e.length>=2?j.e[1]-(j.zBase||0):-1e9;
    if(+mm[1]!==zj||Math.abs(+mm[2]/10-sj)>R.fruitEcartM){ stats.fruitsRefuses++; return; }
    F.prisN[id]=j.id; F.nFruits++;
    const txt=JSON.stringify({t:'prisN',id:id,de:j.id});
    S.joueurs.forEach(function(x){ if(x!==j&&x.ws&&x.ws.readyState===1){ x.ws.send(txt); stats.envoyes++; } });
  }
  /* un bot qui tombe : marqué tout de suite (une seule chute), éliminé « chute » un instant plus tard — le temps que tout le monde le voie partir */
  function botTombe(S,b){
    if(b.tombe===S.nCourse||!b.vivant)return false;
    b.tombe=S.nCourse; stats.botsTombes++;
    setTimeout(function(){ try{ if(S.nCourse===b.tombe&&b.vivant&&S.phase==='course')eliminer(S,b,'chute'); }catch(e){ console.error('ERREUR chute d\'un bot',e); } },R.botChuteMs);
    return true;
  }
  /* (2026-12-12) un joueur a vu un bot entrer dans une flaque : le serveur ne voit pas la route, il vérifie que la flaque existe, est récente et sur la piste du bot */
  function glisse(S,j,m,t){
    const F=fruitsDe(S),b=S.joueurs.get(texteDe(m.id)),fl=F.flaques[typeof m.f==='string'?m.f:''];
    if(S.phase!=='course'||!b||!b.bot||!b.vivant||b.tombe===S.nCourse||!fl||t-fl.t>R.flaqueMs||!b.e||b.e.length<5||b.e[0]!==fl.z){ stats.fruitsRefuses++; return; }
    /* et le bot est bien près de la flaque : elle est ~9 m derrière celui qui l'a posée ; le bot est vu 120 ms dans le passé (~7 m) — 30 m de marge en tout */
    if(fl.p){ const dx=b.e[2]-fl.p[0],dy=b.e[3]-fl.p[1],dz=b.e[4]-fl.p[2]; if(dx*dx+dy*dy+dz*dz>30*30){ stats.fruitsRefuses++; return; } }
    if(botTombe(S,b))diffuser(S,{t:'chute',id:b.id,k:'pasteque',de:j.id,f:m.f});
  }

  /* ----- un message d'un joueur ----- */
  function recu(ws,brut){
    const t=Date.now();
    if(t-ws.fenetreA>=1000){ ws.fenetreA=t; ws.fenetreN=0; }
    if(++ws.fenetreN>R.maxMsgParSec){ stats.refuses++; return; }
    let m; try{ m=JSON.parse(brut); }catch(e){ stats.refuses++; return; }
    if(!m||typeof m!=='object'||typeof m.t!=='string'){ stats.refuses++; return; }
    stats.recus++;
    const j=ws.j,S=ws.S;
    /* (2026-12-15) UN JOUEUR EXCLU (trois signalements de trois joueurs en 24 h, moderation.cjs) n'entre dans aucune salle pendant 24 h */
    if((m.t==='creer'||m.t==='rejoindre'||m.t==='chercher'||m.t==='reprendre')&&MOD.exclu(ws.ip))return envoyer(ws,{t:'erreur',code:'exclu'});
    switch(m.t){
      case 'ping': return envoyer(ws,{t:'pong',c:m.c,s:t});
      case 'creer': return creer(ws,m);
      case 'rejoindre': return rejoindre(ws,m);
      case 'chercher': return chercher(ws,m);
      case 'reprendre': return reprendre(ws,m);
    }
    if(!j||!S)return envoyer(ws,{t:'erreur',code:'hors_salle'});
    switch(m.t){
      case 'etat': { /* e[0] = le numéro de piste, e[1] = la distance parcourue (m) ; le reste (pose de la caisse) est relayé tel quel */
        if(S.phase!=='course'||!j.vivant||!Array.isArray(m.e)||m.e.length<2||m.e.length>16)return;
        for(let i=0;i<m.e.length;i++){ if(typeof m.e[i]!=='number'||!isFinite(m.e[i]))return; }
        if(j.zFr!==m.e[0]){ j.zFr=m.e[0]; j.zBase=j.zDer||0; } j.zDer=m.e[1]; /* (fruits) le début de sa piste en cours, dans sa distance cumulée : e[1]−zBase ≈ sa place s sur cette piste */
        j.e=m.e; j.ts=(typeof m.ts==='number'&&isFinite(m.ts))?m.ts:t; j.neuf=true;
        if(m.e[1]>j.prog){
          /* (13/12, session DEBUG MULTI 2) LA DISTANCE ANNONCÉE EST BORNÉE (« etat accepte une distance quelconque ») : elle fait le classement et désigne la
             victime du couperet. Un crédit de distance se remplit à distMax m/s, plafonné à distRafale m : les vrais bonds du jeu (raccourcis d'1 km en 0,1 s,
             changements de zone) passent, une distance inventée (1e9 m) non. Mesuré sur les 7 h de courses enregistrées (bots/) : 1,5 km/s au pire sur 10 s,
             270 m/s de moyenne au mieux sur une course ; le plafond est bien au-dessus. */
          const dtc=Math.max(0,Math.min(60,(t-(j.distA||t))/1000)); j.distA=t; j.credit=Math.min(R.distRafale,(j.credit==null?R.distRafale:j.credit)+dtc*R.distMax);
          const dp=Math.min(m.e[1]-j.prog,j.credit); if(dp<m.e[1]-j.prog)stats.distBornees++;
          j.credit-=dp; j.prog+=dp; j.progA=t; }
        else j.distA=t;
        { const c=j.mes&&j.mes.c; /* (jalon 6) la cadence, les trous et le retard de ses poses */
          if(c){ if(c.derA){ const d=t-c.derA; if(d>c.trouMax)c.trouMax=d; if(d>500)c.trous++; } else c.premA=t;
            c.derA=t; c.poses++; if(typeof m.ts==='number'&&isFinite(m.ts)&&c.ret.length<6000)c.ret.push(t-m.ts); } }
        return;
      }
      case 'choc': { /* (jalon 5) un joueur dit avoir touché `avec`. Retenu si : les chocs sont allumés, les deux roulent encore, même piste, proches, et pas
                        déjà un choc entre ces deux-là à l'instant (les DEUX signalent le même contact : un seul est gardé). Renvoyé aux deux ;
                        un bot ne dévie pas (sa course est enregistrée) : le joueur seul le reçoit. */
        if(!R.chocs||S.phase!=='course'||!j.vivant||!j.e||j.e.length<5)return;
        const k=S.joueurs.get(texteDe(m.avec));
        if(!k||k===j||!k.vivant||!k.e||k.e.length<5){ stats.chocsRefuses++; return; }
        const dx=j.e[2]-k.e[2],dy=j.e[3]-k.e[3],dz=j.e[4]-k.e[4];
        if(j.e[0]!==k.e[0]||dx*dx+dy*dy+dz*dz>R.chocPortee*R.chocPortee){ stats.chocsRefuses++; return; }
        const cle=j.id<k.id?j.id+'|'+k.id:k.id+'|'+j.id;
        if(S.chocs[cle]&&t-S.chocs[cle]<R.chocReposMs){ stats.chocsRefuses++; return; }
        /* (2026-12-12) les protections : le départ, et une voiture qui vient d'être choquée (par n'importe qui) */
        if(t<S.t0+R.chocDepartMs||t-(j.chocA||0)<R.chocProtegeMs||t-(k.chocA||0)<R.chocProtegeMs){ stats.chocsRefuses++; return; }
        S.chocs[cle]=t; j.chocA=t; k.chocA=t; stats.chocs++;
        const c={t:'choc',a:j.id,b:k.id,cote:+texteDe(m.cote)<0?-1:1,long:Math.max(-9,Math.min(9,+texteDe(m.long)||0))};
        /* (2026-12-12) LE COUP DE BÉLIER (nitro tenue ≥ 1 s, par l'arrière) : retenu si celle de derrière (long > 0 : k est devant j) est un joueur dont le dernier
           état dit bien sa nitro tenue (e[11], avec la marge d'un état en retard) */
        /* (2026-12-12, DA : « en classe E, pas de bélier ») les débutants n'ont que l'auto-tamponneuse */
        if(m.belier===1&&S.classe!=='E'){ const arr=c.long>0?j:k; if(!arr.bot&&arr.e&&arr.e.length>11&&arr.e[11]>=R.belierNitro)c.belier=1; }
        envoyer(j.ws,c); if(!k.bot)envoyer(k.ws,c);
        /* (2026-12-12, DA, M24) UN BÉLIER CONTRE UN BOT : sa course enregistrée ne peut pas être poussée ; il est jeté dans le vide comme un joueur le serait :
           éliminé, cause « chute », et chaque jeu le montre tomber du côté opposé à celui qui l'a frappé (ejecte.par)
           (13/12, piste 39, question 3 tranchée) UN SEUL bélier mortel par attaquant et par course : les suivants font vaciller le bot (il lève le pied). */
        const dev=c.belier?(c.long>0?k:j):null,arr=dev?(dev===k?j:k):null;
        if(dev&&dev.bot&&!(arr.belierTue&&R.botsVivants)){ arr.belierTue=true; eliminer(S,dev,'chute',{ejecte:{par:arr.id},par:arr.id}); return; }
        /* (piste 10) UN BOT RÉAGIT AU CHOC : il ralentit un instant sur sa ligne ; parfois il râle ; s'il en prend trop, il lui arrive de quitter la partie */
        if(R.botsVivants)[j,k].forEach(function(b){
          if(!b.bot||!b.vivant||!b.pilote||!b.pilote.secoue)return;
          const fort=!!(dev===b); b.pilote.secoue(t-S.t0+(b.fil&&b.fil.length?R.avanceBots:0),fort?1000:550,fort?.6:.82); b.chocsRecus=(b.chocsRecus|0)+1;
          if(Math.random()<(b.style==='kamikaze'?.45:.28))emoteBot(S,b,'grr',500+1000*Math.random());
          if((fort||b.chocsRecus>=3)&&Math.random()<(fort?.15:.08)&&!b.rage){ b.rage=true;
            planifier(S,1200+1500*Math.random(),function(){ if(b.vivant&&S.phase==='course'&&mortPermise(S,Date.now()-S.t0))eliminer(S,b,'abandon'); else b.rage=false; }); }
        });
        return;
      }
      case 'mort': { /* (13/12, piste 31) mort{cause,par} : `par` = qui m'a choqué il y a moins de 3 s ; retenu seulement si le serveur a bien arbitré ce choc */
        let plus=null; const par=typeof m.par==='string'?m.par.slice(0,12):'';
        if(par&&par!==j.id&&S.joueurs.has(par)&&S.chocs){ const cle=j.id<par?j.id+'|'+par:par+'|'+j.id; if(S.chocs[cle]&&t-S.chocs[cle]<3500)plus={par:par}; }
        return eliminer(S,j,propre(m.cause||'chute'),plus); }
      case 'emote': { /* (13/12, piste 22) une emote à toute la salle : 4 pictos, une toutes les emoteReposMs au plus ; les bots répondent parfois */
        const k=typeof m.k==='string'?m.k:'';
        if(!EMOTES[k]||t-(j.emoteA||0)<R.emoteReposMs)return; j.emoteA=t;
        diffuser(S,{t:'emote',id:j.id,k:k});
        if(R.botsVivants){ const b=auHasard(S.phase==='fin'||S.phase==='attente'?Array.from(S.joueurs.values()).filter(function(x){ return x.bot; }):botsVivantsDe(S));
          if(k==='salut'&&S.phase!=='course'&&Math.random()<.3)emoteBot(S,b,'salut',800+1700*Math.random());
          else if(k==='gg'&&S.phase==='fin'&&Math.random()<.4)emoteBot(S,b,'gg',700+1500*Math.random());
          else if(k==='grr'&&Math.random()<.15)emoteBot(S,b,'mdr',900+1500*Math.random()); }
        return; }
      case 'fruit': return fruit(S,j,m,t);
      case 'fruitN': return fruitN(S,j,m);
      case 'glisse': return glisse(S,j,m,t);
      case 'pare': { /* mon ananas a encaissé un coup : toute la salle voit les écailles voler. Un seul « pare » par ananas donné, et dans son temps */
        const F=fruitsDe(S),b=F.boucliers[j.id];
        if(S.phase!=='course'||!j.vivant||!b||t-b>R.bouclierMs||!FRUIT_PARE[m.k]){ stats.fruitsRefuses++; return; }
        delete F.boucliers[j.id]; stats.pares++;
        return diffuser(S,{t:'pare',de:j.id,k:m.k});
      }
      case 'charge': if(S.phase==='chargement'){ j.charge=true; if(j.mes&&j.mes.c&&j.mes.c.chargeMs==null)j.mes.c.chargeMs=t-S.lanceA; verifierCharge(S); } return;
      case 'pret': if(S.phase==='attente'){ j.pret=!!m.v; maj(S); } return;
      case 'bot': {
        if(S.hote!==j.id||S.phase!=='attente')return envoyer(ws,{t:'erreur',code:'refuse'});
        if(+texteDe(m.n)>0){ if(S.joueurs.size>=R.maxVoitures)return envoyer(ws,{t:'erreur',code:'salle_pleine'}); nouveauJoueur(S,null,{},true); }
        else{ let dernier=null; S.joueurs.forEach(function(x){ if(x.bot)dernier=x; }); if(dernier)S.joueurs.delete(dernier.id); }
        nommerBots(S); return maj(S);
      }
      case 'lancer': {
        if(S.hote!==j.id||S.phase!=='attente')return envoyer(ws,{t:'erreur',code:'refuse'});
        const refus=lancer(S,m); if(refus)envoyer(ws,{t:'erreur',code:refus});
        return;
      }
      case 'retour': if(S.hote===j.id&&S.phase==='fin')retour(S); else envoyer(ws,{t:'erreur',code:'refuse'}); return;
      case 'quitter': return sortir(S,j);
      case 'signaler': { /* (2026-12-15) LE SIGNALEMENT (règle 1.2 d'Apple) : signaler{id,raison : pseudo|triche|autre}. Dix au plus par prise. Deux signaleurs dans la salle = son pseudo devient
           JOUEUR pour tous ; trois adresses en 24 h = exclu 24 h (moderation.cjs). Chaque signalement va dans les journaux, signalements.jsonl et le webhook de Sacha. */
        const c=S.joueurs.get(texteDe(m.id)); if(!c||c===j)return;
        ws.nSig=(ws.nSig|0)+1; if(ws.nSig>10)return envoyer(ws,{t:'signale',id:c.id});
        const rep=MOD.signaler(S.code,{id:j.id,pseudo:j.pseudo,ip:ws.ip},{id:c.id,pseudo:c.pseudo,ip:c.ws&&c.ws.ip,bot:!!c.bot},texteDe(m.raison));
        if(rep.renomme&&c.pseudo!=='JOUEUR'){ c.pseudo='JOUEUR'; maj(S); }
        if(rep.exclu&&c.ws){ envoyer(c.ws,{t:'erreur',code:'exclu'}); sortir(S,c); }
        return envoyer(ws,{t:'signale',id:c.id}); }
      case 'annuler': sortir(S,j); return envoyer(ws,{t:'annule'}); /* (12/12) je ne cherche plus de partie publique */
    }
  }

  /* ----- LE JEU SERVI PAR LE MÊME PORT (R.jeu : le dossier VERSION PRINCIPALE) : une seule adresse pour la page et pour la salle, donc un seul
     tunnel, et le jeu trouve son serveur tout seul (MULTI.adresse). sw.js n'est PAS servi : pas de cache de service worker entre deux essais. ----- */
  const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.ico':'image/x-icon','.mp3':'audio/mpeg','.ogg':'audio/ogg','.wav':'audio/wav','.m4a':'audio/mp4','.mp4':'video/mp4','.webm':'video/webm','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.wasm':'application/wasm','.glb':'model/gltf-binary','.bin':'application/octet-stream','.txt':'text/plain; charset=utf-8'};
  const COMPRESSIBLE={'.html':1,'.js':1,'.css':1,'.json':1,'.webmanifest':1,'.svg':1,'.txt':1},GZ=new Map();
  function compresse(fichier,etiq,suite){
    const g=GZ.get(fichier);
    if(g&&g.etiq===etiq){ if(g.buf)return suite(g.buf); g.file.push(suite); return; }
    const e={etiq:etiq,buf:null,file:[suite]}; GZ.set(fichier,e);
    const rate=function(){ if(GZ.get(fichier)===e)GZ.delete(fichier); const F=e.file; e.file=[]; F.forEach(function(x){ x(null); }); };
    fs.readFile(fichier,function(err,d){ if(err)return rate();
      zlib.gzip(d,{level:6},function(err2,z){ if(err2)return rate(); e.buf=z; const F=e.file; e.file=[]; F.forEach(function(x){ x(z); }); }); });
  }
  function servirJeu(req,res){
    if(!R.jeu||(req.method!=='GET'&&req.method!=='HEAD')){ res.writeHead(404); return res.end(); }
    let chemin; try{ chemin=decodeURIComponent(String(req.url).split('?')[0]); }catch(e){ res.writeHead(400); return res.end(); }
    if(chemin.indexOf('\0')>=0){ res.writeHead(400); return res.end(); } /* (13/12) GET /%00 : fs.stat levait une exception que rien ne rattrapait (le processus tombait) */
    if(chemin.charAt(chemin.length-1)==='/')chemin+='index.html';
    const fichier=path.normalize(path.join(R.jeu,chemin));
    if(fichier.indexOf(R.jeu+path.sep)!==0||(!R.avecSW&&path.basename(fichier)==='sw.js')){ res.writeHead(404); return res.end(); }
    fs.stat(fichier,function(err,st){
      if(err||!st.isFile()){ res.writeHead(404); return res.end(); }
      const tete={'Content-Type':TYPES[path.extname(fichier).toLowerCase()]||'application/octet-stream','Content-Length':st.size,'Cache-Control':'no-cache'};
      const plage=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||''); /* les sons et les films demandent des plages (Safari) */
      if(plage&&(plage[1]||plage[2])){
        let a=plage[1]?+plage[1]:Math.max(0,st.size-(+plage[2])),b=plage[1]&&plage[2]?Math.min(+plage[2],st.size-1):st.size-1;
        if(a>b||a>=st.size){ res.writeHead(416,{'Content-Range':'bytes */'+st.size}); return res.end(); }
        tete['Content-Range']='bytes '+a+'-'+b+'/'+st.size; tete['Content-Length']=b-a+1; tete['Accept-Ranges']='bytes';
        res.writeHead(206,tete); if(req.method==='HEAD')return res.end(); return fs.createReadStream(fichier,{start:a,end:b}).on('error',function(){ res.destroy(); }).pipe(res);
      }
      /* (jalon 6, le tunnel) le fichier n'a pas changé depuis la dernière visite : rien n'est renvoyé */
      /* MESURÉ PAR LE TUNNEL (11/12) : Cloudflare recompresse les pages HTML au passage et leur RETIRE l'étiquette ETag (il la garde aux autres fichiers) —
         index.html (4,9 Mo, 13 s par le tunnel) repartait donc en entier à chaque visite. La date du fichier, elle, passe : c'est elle qui sert quand
         le navigateur n'a pas d'étiquette à présenter. */
      const etiq='W/"'+st.size+'-'+Math.round(st.mtimeMs)+'"',modif=Math.floor(st.mtimeMs/1000)*1000; tete['ETag']=etiq; tete['Last-Modified']=new Date(modif).toUTCString();
      const inm=req.headers['if-none-match'],ims=Date.parse(req.headers['if-modified-since']||'');
      if(inm?inm===etiq:(ims>=modif)){ res.writeHead(304,{'ETag':etiq,'Last-Modified':tete['Last-Modified'],'Cache-Control':'no-cache'}); return res.end(); }
      const entier=function(){ tete['Accept-Ranges']='bytes'; res.writeHead(200,tete); if(req.method==='HEAD')return res.end(); fs.createReadStream(fichier).on('error',function(){ res.destroy(); }).pipe(res); }; /* (13/12) un fichier verrouillé ou retiré entre stat et l'ouverture (Windows, pendant un assemblage) ne fait plus tomber le serveur */
      /* le texte part compressé (index.html : 13,5 Mo → ~3 Mo), compressé une fois puis gardé en mémoire tant que le fichier ne change pas */
      if(COMPRESSIBLE[path.extname(fichier).toLowerCase()]&&st.size>1024&&st.size<64*1024*1024&&/\bgzip\b/.test(String(req.headers['accept-encoding']||''))){
        return compresse(fichier,etiq,function(buf){
          if(!buf)return entier();
          tete['Content-Encoding']='gzip'; tete['Vary']='Accept-Encoding'; tete['Content-Length']=buf.length;
          res.writeHead(200,tete); if(req.method==='HEAD')return res.end(); res.end(buf);
        });
      }
      entier();
    });
  }

  /* ----- les prises ----- */
  const serveur=http.createServer(function(req,res){
    if(req.url==='/sante'){
      let n=0; salles.forEach(function(S){ n+=S.joueurs.size; });
      res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});
      let np=0; salles.forEach(function(S){ if(S.publique)np++; });
      /* (13/12, piste 19) chez l'hébergeur (le jeu n'est pas servi d'ici), /sante ne dit plus combien de prises tiennent combien de voitures : 1 prise pour
         8 voitures disait les bots à qui la lisait */
      if(!R.jeu)return res.end(JSON.stringify({ok:true,salles:salles.size,publiques:np,depuisS:Math.round((Date.now()-stats.depuis)/1000)}));
      return res.end(JSON.stringify({ok:true,salles:salles.size,publiques:np,voitures:n,prises:wss.clients.size,depuisS:Math.round((Date.now()-stats.depuis)/1000),recus:stats.recus,envoyes:stats.envoyes,refuses:stats.refuses,distBornees:stats.distBornees,ipRefusees:stats.ipRefusees}));
    }
    /* (12/12, Sacha : « une page avec un bouton palier 1, palier 2, palier 3 ») LA PAGE D'ESSAI et la liste des routes de bots qu'elle affiche */
    const chemin=String(req.url||'').split('?')[0];
    /* (13/12, session DEBUG MULTI) la page d'essai et /routes n'existent que là où le jeu est servi (ce PC, le tunnel) : chez l'hébergeur (SANS_JEU=1),
       chaque visite de /routes relisait les 19 Mo de traces d'un bloc (≈ 3 s de gel sur 0,1 processeur) et quelques visites par seconde figeaient toutes les courses */
    if(!R.jeu&&(chemin==='/routes'||chemin==='/essai'||chemin==='/essai/')){ res.writeHead(404); return res.end(); }
    if(chemin==='/routes'){
      BOTS.recharger(); /* un fichier de traces ajouté pendant que le serveur tourne est pris à la prochaine visite de la page d'essai */
      res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'});
      /* l'adresse du dernier tunnel (journal/ADRESSE.txt, écrite par tunnel.cjs) : la page d'essai vérifie elle-même qu'elle répond encore */
      let tunnel=null; try{ const l=fs.readFileSync(path.join(__dirname,'journal','ADRESSE.txt'),'utf8').split(/\r?\n/).filter(Boolean); const u=l[l.length-1]||''; if(/^https:\/\/[a-z0-9.-]+\/$/.test(u))tunnel=u.slice(0,-1); }catch(e){}
      return res.end(JSON.stringify({ok:true,chocs:!!R.chocs,max:R.maxVoitures,tunnel:tunnel,routes:BOTS.routes().map(function(r){ return {carte:r.carte,graine:r.graine,palier:r.palier,jeu:r.jeu,bots:r.bots.map(function(b){ return {nom:b.nom,classe:b.classe,dureeS:Math.round(b.duree/1000),mort:b.mort}; })}; })}));
    }
    /* /survivant : l'entrée directe (Sacha, 12/12) : le jeu sans film ni auto-école, ouvert sur l'écran SURVIVANT */
    if(chemin==='/survivant'||chemin==='/survivant/'){ res.writeHead(302,{'Location':'/?dev=1&lecon=non&plaque=0&survivant=1','Cache-Control':'no-store'}); return res.end(); }
    if(chemin==='/essai'||chemin==='/essai/'){
      return fs.readFile(path.join(__dirname,'essai.html'),function(e,d){ if(e){ res.writeHead(404); return res.end('essai.html manque'); } res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'}); res.end(d); });
    }
    try{ servirJeu(req,res); }catch(e){ dire('ERREUR http',e&&e.stack||e); try{ res.writeHead(500); res.end(); }catch(e2){} }
  });
  const wss=new WebSocketServer({server:serveur,maxPayload:R.maxOctets});
  const parIp=new Map(),PROXY=R.proxy!=null?!!R.proxy:(process.env.RENDER==='true'||process.env.PROXY==='1');
  function adresseDe(req){
    if(PROXY){ const x=String(req.headers['x-forwarded-for']||'').split(',')[0].trim(); if(x)return x.slice(0,64); }
    return String((req.socket&&req.socket.remoteAddress)||'?');
  }
  /* (13/12, session DEBUG MULTI) une erreur du serveur de prises (port déjà pris…) passe par serveur.once('error') au démarrage, pas en exception nue */
  wss.on('error',function(e){ dire('ERREUR prises',e&&e.message||e); });
  wss.on('connection',function(ws,req){
    /* (13/12, session DEBUG MULTI) L'ÉCOUTEUR D'ERREUR AVANT TOUT : une prise refusée (origine, plein) qui envoyait ensuite une trame trop grosse
       émettait 'error' sans personne pour l'écouter, et le processus tombait avec toutes les salles (prouvé : 5 Ko sans en-tête Origin) */
    ws.on('error',function(){});
    if(R.origines.length&&R.origines.indexOf(req.headers.origin)<0){ ws.close(1008,'origine'); return; }
    if(wss.clients.size>R.maxPrises){ ws.close(1013,'plein'); return; }
    /* (13/12, session DEBUG MULTI 2) PAS PLUS DE maxPrisesParIp PRISES PAR ADRESSE : une seule machine ne remplit plus les 1000 prises. Chez Render (variable
       RENDER posée par l'hébergeur) toutes les prises arrivent par son relais : la vraie adresse est la 1re de X-Forwarded-For. Ailleurs (ce PC, les tests qui ouvrent des dizaines de prises locales) : pas de limite. */
    ws.ip=adresseDe(req);
    { const n=(parIp.get(ws.ip)|0)+1; if(PROXY&&n>R.maxPrisesParIp){ stats.ipRefusees++; ws.close(1013,'plein'); return; } parIp.set(ws.ip,n); ws.compte=true; }
    ws.j=null; ws.S=null; ws.coeur=true; ws.fenetreA=Date.now(); ws.fenetreN=0;
    ws.ua=String(req.headers['user-agent']||'').slice(0,300); ws.voie=req.headers['cf-ray']?'tunnel':'direct'; /* (jalon 6) pour le journal : quel appareil, par quel chemin */
    /* la réponse à un ping de mesure porte l'heure de son envoi : l'aller-retour de CE joueur (le battement de cœur, lui, part sans rien) */
    ws.on('pong',function(d){ ws.coeur=true; const a=d&&d.length?+d.toString():0; if(a>0&&ws.j&&ws.j.mes){ const r=Date.now()-a,L=ws.j.mes.rtt; if(r>=0&&r<60000){ L.push(r); if(L.length>4000)L.shift(); } } });
    ws.on('message',function(d,binaire){ if(!binaire)try{ recu(ws,d.toString()); }catch(e){ dire('ERREUR',e&&e.stack||e); } });
    ws.on('close',function(){ if(ws.compte){ ws.compte=false; const n=(parIp.get(ws.ip)|0)-1; if(n>0)parIp.set(ws.ip,n); else parIp.delete(ws.ip); } coupe(ws); });
  });
  /* LA CADENCE DU RELAIS NE DÉPEND PAS DE L'HORLOGE DE WINDOWS. MESURÉ (tests/charge.cjs, 10/12) : sans programme qui affine l'horloge du système
     (un navigateur ouvert le fait), un setInterval de 66 ms bat toutes les 78 ms (5 × 15,6) : 12,8 paquets/s au lieu de 15. On bat donc plus
     souvent et on relaie quand l'heure est venue : la moyenne reste à 1000/tickMs quel que soit le grain de l'horloge. */
  let tickA=Date.now()+R.tickMs;
  const horlogeTick=setInterval(function(){ const n=Date.now(); if(n+4<tickA)return; tickA=Math.max(tickA+R.tickMs,n+R.tickMs/2); tick(); },Math.max(4,Math.floor(R.tickMs/5)));
  const horlogeCoeur=setInterval(function(){
    wss.clients.forEach(function(ws){ if(!ws.coeur){ ws.terminate(); return; } ws.coeur=false; try{ws.ping();}catch(e){} });
  },R.coeurMs);

  const horlogeMesure=R.mesureMs>0?setInterval(function(){ const n=String(Date.now()); wss.clients.forEach(function(ws){ if(ws.j&&ws.readyState===1)try{ ws.ping(n); }catch(e){} }); },R.mesureMs):null;

  function fermer(){
    clearInterval(horlogeTick); clearInterval(horlogeCoeur); clearInterval(horlogeMesure);
    salles.forEach(function(S){ clearTimeout(S.minuterie); }); salles.clear();
    wss.clients.forEach(function(ws){ try{ws.terminate();}catch(e){} });
    return new Promise(function(ok){ wss.close(function(){ serveur.close(function(){ ok(); }); }); });
  }
  return new Promise(function(ok,ko){
    serveur.once('error',ko);
    serveur.listen(R.port,function(){ ok({port:serveur.address().port,fermer:fermer,salles:salles,stats:stats,reglages:R}); });
  });
}

module.exports={rangee:rangee,demarrer:demarrer,REGLAGES:REGLAGES};
if(require.main===module){
  demarrer({journal:process.env.JOURNAL==='0'?null:(process.env.JOURNAL||path.join(__dirname,'journal'))}).then(function(s){
    console.log('CASH CAR multijoueur : à l\'écoute sur le port '+s.port+' (santé : /sante)'+(s.reglages.jeu?' — le jeu : http://localhost:'+s.port+'/':''));
    /* les bots : ce qui est chargé, et si les traces datent d'une autre version du jeu que celle servie (une trace ne vaut que sur SA piste) */
    if(s.reglages.journal)console.log('  journal de répétition : '+s.reglages.journal+' (relu par « node bilan.cjs »)');
    const L=BOTS.routes(); let v=null; try{ v=(fs.readFileSync(path.join(s.reglages.jeu,'sw.js'),'utf8').match(/cashcar-v\d+/)||[null])[0]; }catch(e){}
    if(!L.length)console.log('  bots : aucune trace dans '+BOTS.dossier()+' — ils rouleront tout droit, hors de la route (outils/multi/enregistrer-bot.cjs en fabrique)');
    else{
      console.log('  bots : '+L.length+' route(s) enregistrée(s), '+L.reduce(function(n,r){ return n+r.bots.length; },0)+' courses — '+L.map(function(r){ return r.carte+' ('+r.bots.length+')'; }).join(', '));
      const vieux=L.filter(function(r){ return v&&r.jeu&&r.jeu!==v; });
      if(vieux.length)console.log('  ⚠ bots : '+vieux.length+' route(s) enregistrée(s) sur '+vieux[0].jeu+', le jeu servi est '+v+' — si les pistes ont changé depuis, les bots sortiront de la route : `node tests/bots-traces.cjs` le dit');
    }
  })
    .catch(function(e){ console.error('CASH CAR multijoueur : démarrage impossible —',e.message); process.exit(1); });
}
