/* ===== LE MULTIJOUEUR EN ANGLAIS (24/12/2026, passe de sortie — VU au banc : le jeu en anglais, tout le SURVIVANT restait en français) =====
   Les écrans du multi composent leurs phrases en français, à deux cents endroits (texte, innerHTML, étiquettes de la grille, podium). Plutôt que d'y toucher un par un, UN traducteur :
     · MT(s) : la phrase française → l'anglaise. D'abord la phrase exacte (MU_EN), puis les phrases à trous (MU_RX : nombres, noms, classes, euros, places). En français : s, intacte ;
     · muLangueSuit(noeud) : surveille un calque du multi (#multi, le podium) ; tout texte qui s'y écrit est traduit AVANT d'être peint (l'observateur passe avant l'image) ;
     · muLangue() : la langue a changé (applyLangDOM) — on relit le tout, dans un sens ou dans l'autre (le français d'origine est gardé sur le nœud).
   Les pseudos ne passent jamais (MU_NOMS). Une phrase neuve sans anglais reste en français et se voit dans dbgMuLangue(). `?sans=mulangue` = avant. */
const MU_EN={
 /* le choix, l'entrée */
 'JOUER':'PLAY','SOLO':'SOLO','RETOUR':'BACK','ANNULER':'CANCEL','QUITTER':'QUIT','CONTINUER':'CONTINUE','REJOUER':'PLAY AGAIN','NOUVELLE PARTIE':'NEW RACE','OK':'OK',
 'Ta route, ton argent, ton record.':'Your road, your cash, your record.','SURVIVANT':'SURVIVOR','8 pilotes, une route. Le dernier en vie gagne.':'8 drivers, one road. Last one alive wins.',
 'EN LIGNE':'ONLINE','TON PILOTE':'YOUR DRIVER','TON PSEUDO':'YOUR NAME','LES CLASSES':'CLASSES','VOIR LES':'SEE','RECOMPENSES':'REWARDS','JOUEUR':'PLAYER',
 'DEBLOQUEE':'UNLOCKED','DEJA DANS TON GARAGE':'IN YOUR GARAGE','1ER PRIX':'1ST PRIZE','COURSE':'RACE','MAX':'MAX','8 PILOTES · TOUTES LES':'8 DRIVERS · EVERY',
 'LE DERNIER EXPLOSE · SURVIS':'THE LAST ONE EXPLODES · SURVIVE','DEFIS':'GOALS','ZONE DE MONTEE':'PROMOTION ZONE','DANGER : DESCENTE':'DANGER: DEMOTION','1 VICTOIRE = MONTEE DIRECTE':'1 WIN = INSTANT PROMOTION',
 'BOUCLIER : DESCENTE EVITEE':'SHIELD: DEMOTION AVOIDED','NOUVELLE VOITURE A DEBLOQUER !':'NEW CAR TO UNLOCK!','LE SERVEUR SE REVEILLE...':'WAKING THE SERVER UP...','CONNEXION LENTE...':'SLOW CONNECTION...','JOUER EN SOLO':'PLAY SOLO','Encore une minute au plus.':'One more minute at most.','On continue d\'essayer...':'Still trying...','Le serveur se réveille, une minute au plus...':'Waking the server up, one minute at most...','Connexion...':'Connecting...','Connexion lente, on continue...':'Slow connection, still trying...',
 'UN DEPART PARFAIT':'ONE PERFECT START','FINIS SUR LE PODIUM':'FINISH ON THE PODIUM','GAGNE UNE COURSE':'WIN A RACE','SURVIS A 4 ELIMINATIONS':'SURVIVE 4 KNOCKOUTS','JOUE 3 COURSES':'PLAY 3 RACES',
 '2 FOIS DANS LA 1RE MOITIE':'2 TOP-HALF FINISHES','2 DEPARTS PARFAITS':'2 PERFECT STARTS',
 /* la salle privée (cachée) */
 'SALLE PRIVEE':'PRIVATE ROOM','CREER UNE SALLE':'CREATE A ROOM','OU REJOINS UN AMI':'OR JOIN A FRIEND','REJOINDRE':'JOIN','CODE DE SALLE':'ROOM CODE','JE SUIS PRET':'I AM READY','PRET':'READY','PRET (ANNULER)':'READY (CANCEL)',
 'LANCER':'START','Pour jouer avec tes amis : crée une salle et donne-leur le code.':'To play with friends: create a room and give them the code.','Code copié !':'Code copied!',
 'Les places vides se rempliront de pilotes de ta classe.':'Empty spots will be filled with drivers of your class.','Le code fait 4 lettres.':'The code has 4 letters.',
 /* les erreurs */
 'Cette salle n\'existe pas.':'This room does not exist.','Cette salle est pleine.':'This room is full.','La course est déjà partie : attends la suivante.':'The race has already started: wait for the next one.',
 'Ta version du jeu est trop ancienne : recharge la page.':'Your game is out of date: please update it.','Ta version du jeu est trop ancienne : mets l\'app à jour.':'Your game is out of date: please update the app.','Il faut au moins 2 voitures.':'At least 2 cars are needed.','Seul l\'hôte peut faire ça.':'Only the host can do that.',
 'Le serveur est plein. Réessaie dans un instant.':'The server is full. Try again in a moment.','Termine l\'auto-école avant de jouer en ligne.':'Finish driving school before playing online.','Tu es déjà dans une salle.':'You are already in a room.',
 'Ce pseudo n\'est pas autorisé. Choisis-en un autre.':'This name is not allowed. Please choose another one.','Tu as été exclu du mode en ligne pour 24 h après plusieurs signalements.':'You are banned from online play for 24 hours after several reports.',
 'Le serveur ne répond pas. Réessaie dans un instant.':'The server is not responding. Try again in a moment.','Pas de connexion internet. Vérifie ton réseau et réessaie.':'No internet connection. Check your network and try again.',
 'Tu es parti trop longtemps : ta place est perdue.':'You were away too long: your spot is gone.','Le serveur ne répond plus.':'The server stopped responding.','Connexion perdue, on te reconnecte...':'Connection lost, reconnecting...',
 /* la recherche */
 'RECHERCHE DE PILOTES...':'LOOKING FOR DRIVERS...','PARTIE TROUVEE !':'RACE FOUND!','CONNEXION...':'CONNECTING...','ON TE RECONNECTE...':'RECONNECTING...','PLACE LIBRE':'FREE SPOT','RECHERCHE':'SEARCHING','TOI':'YOU','REVANCHE !':'REMATCH!','(BOT)':'(BOT)',
 'LE COUPERET':'THE CUT','LE BELIER':'THE RAM','LES RACCOURCIS':'SHORTCUTS','· nitro tenue, fonce dans un pilote pour le pousser hors de la route.':'· hold nitro and slam into a driver to push them off the road.',
 '· couper dans le vide fait gagner des places… si tu te poses.':'· cutting through the void gains places… if you land it.','PREPARATION DE LA COURSE...':'PREPARING THE RACE...','DERNIERS REGLAGES...':'FINAL TOUCHES...',
 'CONSTRUCTION DE LA PISTE...':'BUILDING THE TRACK...','EN ATTENTE DES AUTRES...':'WAITING FOR THE OTHERS...','EN ATTENTE DES AUTRES…':'WAITING FOR THE OTHERS…','DEPART DANS':'STARTING IN',
 /* le départ */
 'LE DERNIER EN VIE GAGNE':'LAST ONE ALIVE WINS','DEPART PARFAIT !':'PERFECT START!','BON DEPART':'GOOD START','FAUX DEPART':'FALSE START','LACHEE TROP TOT':'RELEASED TOO SOON','DEPART NORMAL':'NORMAL START',
 'TIENS LA NITRO JUSQU\'AU VERT':'HOLD NITRO UNTIL GREEN','NITRO TENUE DES LE 3e FEU = ELAN':'HOLD NITRO AT 3rd LIGHT = BOOST','NITRO BLOQUEE':'NITRO LOCKED','x2 FIGURE':'x2 TRICK','ESPACE':'SPACE','PLUS ASSEZ DE NITRO':'NOT ENOUGH NITRO',
 'TOUPIE':'SPIN','TONNEAU':'BARREL ROLL','SALTO':'FLIP',
 /* la course */
 'TU ES DERNIER !':'YOU ARE LAST!','TU N\'ES PLUS DERNIER !':'NOT LAST ANYMORE!','NITRO DE SURVIE !':'SURVIVAL NITRO!','DUEL FINAL':'FINAL DUEL','SECONDE CHANCE !':'SECOND CHANCE!',
 'CONNEXION PERDUE · ON TE RECONNECTE':'CONNECTION LOST · RECONNECTING','CONNEXION RETABLIE':'CONNECTION RESTORED','CONNEXION PERDUE · TU CONTINUES EN SOLO':'CONNECTION LOST · YOU CARRY ON SOLO','CONNEXION PERDUE':'CONNECTION LOST','ELIMINE':'WRECKED','LE COUPERET T\'A EU':'THE CUT GOT YOU','DANS LE VIDE':'INTO THE VOID','ABANDON':'GAVE UP',
 'SPECTATEUR':'SPECTATOR','TU REGARDES':'YOU ARE WATCHING','LA COURSE CONTINUE':'THE RACE GOES ON','TA PLACE :':'YOUR PLACE:','ABANDONNER ?':'GIVE UP?','ABANDONNER':'GIVE UP','ECHAP = CONTINUER':'ESC = CONTINUE',
 'Ta voiture roule toute seule pendant que tu choisis. Si tu abandonnes, tu es éliminé tout de suite.':'Your car drives itself while you choose. If you give up, you are knocked out right away.',
 /* la fin */
 'RESULTAT':'RESULT','CLASSEMENT':'RANKING','COURSE TERMINEE':'RACE OVER','VICTOIRE !':'VICTORY!','PODIUM !':'PODIUM!','EN TETE':'LEADING','Abandon.':'You gave up.',
 'Dernier en vie : la course est à toi.':'Last one alive: the race is yours.','En tête quand la course s\'est arrêtée.':'Leading when the race stopped.','À une place du podium !':'One place off the podium!','Le couperet t\'a eu.':'The cut got you.',
 'Tombé dans le vide.':'Fell into the void.','Contre une tour.':'Into a tower.','Contre une façade.':'Into a building.','Contre la paroi.':'Into the cliff.','Sur un pic.':'Onto a spike.','Écrasé au sol.':'Crashed to the ground.','La police t\'a eu.':'The police got you.',
 'Resté à l\'arrêt.':'Stood still.','À l\'eau.':'Into the water.','Dans la lave.':'Into the lava.','Contre la roche.':'Into the rocks.','Contre un arbre.':'Into a tree.','Sur la glace.':'On the ice.','Resté sans bouger.':'Did not move.','Connexion perdue.':'Connection lost.',
 'Résultats dans un instant...':'Results in a moment...','PIECES':'COINS','PLAFOND ATTEINT':'CAP REACHED','1ER PODIUM DU JOUR : PRIME ×2':'1ST PODIUM OF THE DAY: PRIZE ×2','PRIME DE SURVIE':'SURVIVAL BONUS',
 'CHUTE':'FELL','AU SOL':'CRASHED','PAROI':'CLIFF','FACADE':'BUILDING','TOUR':'TOWER','PIC':'SPIKE','GLACE':'ICE','POLICE':'POLICE','A L\'ARRET':'STOPPED','A L\'EAU':'WATER','LAVE':'LAVA','ROCHE':'ROCK','SATELLITE':'SATELLITE','CANYON':'CANYON','SABLE':'SAND','OASIS':'OASIS',
 'OBELISQUE':'OBELISK','PYRAMIDE':'PYRAMID','RIVIERE':'RIVER','SEINE':'SEINE','ARBRE':'TREE','POUDREUSE':'SNOW','SOUS-BOIS':'WOODS','EXPLOSE':'EXPLODED','DECONNECTE':'OFFLINE','INACTIF':'INACTIVE',
 /* le podium */
 '1ER':'1ST','2E PLACE !':'2ND PLACE!','MEDAILLE D\'ARGENT · 2E':'SILVER MEDAL · 2ND','3E PLACE !':'3RD PLACE!','MEDAILLE DE BRONZE · 3E':'BRONZE MEDAL · 3RD','TOUCHE POUR PASSER':'TAP TO SKIP','TOUCHE POUR CONTINUER':'TAP TO CONTINUE','CLIQUE POUR PASSER':'CLICK TO SKIP','CLIQUE POUR CONTINUER':'CLICK TO CONTINUE','LE PODIUM':'THE PODIUM',
 'PIECES DE LA COURSE':'RACE COINS','PRIME DE VICTOIRE':'WINNER\'S PRIZE','1ER PODIUM DU JOUR':'1ST PODIUM OF THE DAY','DEFI REUSSI':'GOAL DONE','TES GAINS':'YOUR REWARDS','TOTAL':'TOTAL','TROP FORT POUR TA CLASSE !':'TOO GOOD FOR YOUR CLASS!','MONTEE DE CLASSE':'PROMOTED',
 /* ce que lit VoiceOver */
 'Solo : ta route, ton record':'Solo: your road, your record','Survivant : 8 pilotes, une route, le dernier en vie gagne':'Survivor: 8 drivers, one road, last one alive wins','Retour':'Back','Accueil':'Home','Ton pseudo':'Your name','Règles, signaler, pilotes bloqués':'Rules, report, blocked drivers',
 'Défis du jour':'Daily goals','Jouer une partie classée':'Play a ranked race','Salle privée':'Private room','Pilote précédent':'Previous driver','Pilote suivant':'Next driver','Partager le code':'Share the code','Quitter la salle':'Leave the room','Le code d\'un ami (4 lettres)':'A friend\'s code (4 letters)'};
const MU_ORD=function(n){n|=0;const d=n%100;return n+(d>10&&d<14?'th':n%10===1?'st':n%10===2?'nd':n%10===3?'rd':'th');};
const MU_EUR=function(n){return '€'+String(n).replace(/\s/g,',');};
const MU_RX=[
 [/^([+−-]?)€ ?(\d[\d ]*)$/,(m,s,n)=>s+MU_EUR(n)],
 [/^(\d+)(?:er|e)$/i,(m,n)=>MU_ORD(n)],
 [/^(\d)E ([^ ].*)$/,(m,n,a)=>MU_ORD(n).toUpperCase()+' '+a], /* le bas du podium : « 4E LILOU_77 » */
 [/^CLASSE ([A-S])$/,'CLASS $1'],[/^CLASSE ([A-S]) !$/,'CLASS $1!'],[/^A GAGNER EN CLASSE ([A-S])$/,'WIN IT IN CLASS $1'],
 [/^(\d[\d ]*) EN LIGNE$/,(m,n)=>n.replace(/ /g,',')+' ONLINE'],[/^(\d[\d ]*) PILOTES EN LIGNE$/,(m,n)=>n.replace(/ /g,',')+' DRIVERS ONLINE'],[/^(\d+) PILOTES$/,'$1 DRIVERS'],
 [/^DEFIS DU JOUR · € ?(\d[\d ]*) CHACUN$/,(m,n)=>'DAILY GOALS · '+MU_EUR(n)+' EACH'],
 [/^TOP (\d) : TU GAGNES DES POINTS$/,'TOP $1: YOU EARN POINTS'],[/^MATCH DE MONTEE : CLASSE ([A-S]) · SA PRIME SI TU FINIS SUR LE PODIUM$/,'PROMOTION RACE: CLASS $1 · ITS PRIZE IF YOU MAKE THE PODIUM'],
 [/^MATCH DE MONTEE · CLASSE ([A-S])$/,'PROMOTION RACE · CLASS $1'],[/^CLASSE ([A-S]) · TOUT LE MONDE EST LA$/,'CLASS $1 · EVERYONE IS HERE'],[/^CLASSE ([A-S]) · PARTIE CLASSEE$/,'CLASS $1 · RANKED RACE'],
 [/^COURSES?$/,m=>m==='COURSES'?'RACES':'RACE'],[/^VICTOIRES?$/,m=>m==='VICTOIRES'?'WINS':'WIN'],[/^PODIUMS?$/,m=>m],
 [/^SERIE (\d+) · PROCHAINE VICTOIRE ×([\d,]+)$/,(m,a,b)=>'STREAK '+a+' · NEXT WIN ×'+b.replace(',','.')],[/^SERIE (\d+) · POINTS ×([\d,]+)$/,(m,a,b)=>'STREAK '+a+' · POINTS ×'+b.replace(',','.')],[/^SERIE (\d+)$/,'STREAK $1'],
 [/^ENCORE (\d+) PTS → ZONE DE MONTEE$/,'$1 PTS TO PROMOTION ZONE'],[/^SURCLASSE ! CLASSE ([A-S]) !$/,'OUTCLASSED THEM! CLASS $1!'],[/^RETOUR EN CLASSE ([A-S])$/,'BACK TO CLASS $1'],[/^TROP FORT ! CLASSE ([A-S]) !$/,'TOO GOOD! CLASS $1!'],
 [/^(.+) A QUITTE$/,'$1 LEFT'],[/^· toutes les (\d+:\d+), le dernier explose\. Ne traîne jamais en queue !$/,'· every $1, the last one explodes. Never linger at the back!'],
 [/^C'est (.+) qui lance la course\.$/,'$1 starts the race.'],[/^Viens jouer à CASH CAR avec moi : salle (.+)$/,'Come and play CASH CAR with me: room $1'],
 [/^\/ (\d+) EN VIE$/,'/ $1 ALIVE'],[/^(\d+) \/ (\d+) EN VIE$/,'$1 / $2 ALIVE'],[/^EN VIE : (\d+) \/ (\d+)$/,'ALIVE: $1 / $2'],[/^SUR (\d+)$/,'OF $1'],
 [/^SORTI PAR (.+)$/,'KNOCKED OUT BY $1'],[/^(.+) SORTI PAR TOI$/,'YOU KNOCKED OUT $1'],[/^(.+) EXPLOSE$/,'$1 EXPLODES'],[/^(.+) RELANCE\.\.\.$/,'$1 RESTARTS...'],
 [/^La course continue : (\d+) en vie\.$/,'The race goes on: $1 alive.'],[/^Éliminé : (.+)\.$/,(m,c)=>'Knocked out: '+(MU_EN[sansAcc(c).toUpperCase()]||c).toLowerCase()+'.'],[/^Erreur : (.+)$/,'Error: $1'],
 [/^Course quittée en cours : comptée (\d+)(?:er|e) \(([+−]\d+) pts\)\.$/,(m,n,d)=>'Race left early: counted as '+MU_ORD(n)+' ('+d+' pts).'],[/^SURVIVANT : course quittée en route, ([+−-]?\d+) pts de pilote$/,'SURVIVOR: race left early, $1 driver pts'],
 [/^PRIME DE LA CLASSE ([A-S])$/,'CLASS $1 PRIZE'],[/^PRIME DU (\d)E$/,(m,n)=>MU_ORD(n).toUpperCase()+' PLACE PRIZE'],[/^(\d+) PODIUMS D'AFFILEE : \+(\d+) PTS$/,'$1 PODIUMS IN A ROW: +$2 PTS'],
 [/^DEFI REUSSI : (.+)$/,(m,t)=>'GOAL DONE: '+(MU_EN[t]||t)],[/^(.+) EST TROP LOIN DEVANT$/,'$1 IS TOO FAR AHEAD'],[/^(.+) EST HORS DE VUE$/,'$1 IS OUT OF SIGHT'],[/^(.+) · (\d+)(?:er|e)$/,(m,a,n)=>a+' · '+MU_ORD(n)],
 [/^(\d+) DEPARTS PARFAITS !$/,'$1 PERFECT STARTS!'],[/^TOI · PLACE (\d+)$/,'YOU · SPOT $1'],[/^(.*) · PLACE (\d+)( · BOT)?$/,'$1 · SPOT $2$3'],
 [/^COUP DE BELIER SUR (.+)$/,'YOU RAMMED $1'],[/^(.+) T'A ENVOYE VOLER$/,'$1 SENT YOU FLYING'],[/^(.+) T'A PERCUTE$/,'$1 HIT YOU'],[/^TU AS PERCUTE (.+)$/,'YOU HIT $1'],[/^COUP D'EPAULE · (.+)$/,'SIDE HIT · $1'],
 [/^Classe ([A-S]) : ses gains et sa durée$/,'Class $1: rewards and length'],[/^Classe ([A-S])$/,'Class $1'],[/^Défis du jour : (\d) sur (\d)$/,'Daily goals: $1 of $2']];
const MU_L={on:!/[?&]sans=[^&]*mulangue/.test(location.search),m:new Map(),dit:new Set(),manque:{},ob:null,L:[]},MU_NOMS='.muPlP,.muN,.mdP,.mdEtiq b,input,textarea,style,script,[data-nt]';
function MT(s){
  if(LANG!=='en'||!MU_L.on||typeof s!=='string'||!/[A-Za-zÀ-ÿ€]/.test(s))return s;
  let r=MU_L.m.get(s);if(r!==undefined)return r;
  const p=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),k=p[2].replace(/[\s\u00a0]+/g,' ');r=undefined;
  if(Object.prototype.hasOwnProperty.call(MU_EN,k))r=MU_EN[k];
  else for(const x of MU_RX)if(x[0].test(k)){r=k.replace(x[0],x[1]);break;}
  if(r===undefined&&typeof I18N[k]==='string')r=I18N[k]; /* le dictionnaire du jeu : les noms des cartes, des voitures */
  if(r===undefined){if(!MU_L.dit.has(k)&&/[A-Za-zÀ-ÿ]{3}/.test(k)&&Object.keys(MU_L.manque).length<200)MU_L.manque[k]=1;r=s;}else{MU_L.dit.add(r);r=p[1]+r+p[3];}
  if(MU_L.m.size>800){MU_L.m.clear();MU_L.dit.clear();}MU_L.m.set(s,r);return r;
}
function muNoeud(n){ /* un nœud de texte : traduit s'il ne l'est pas déjà ; son français reste dessus */
  const v=n.nodeValue;if(!v||n.__en===v&&LANG==='en')return;
  if(LANG!=='en'){if(n.__en!==undefined&&n.__en===v)n.nodeValue=n.__fr;n.__en=n.__fr=undefined;return;}
  const e=n.parentElement;if(!e||e.closest(MU_NOMS))return;const t=MT(v);if(t!==v){n.__fr=v;n.__en=t;n.nodeValue=t;}
}
function muArbre(r){
  if(r.nodeType===3){muNoeud(r);return;}if(r.nodeType!==1)return;
  const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT);let n;while((n=w.nextNode()))muNoeud(n);
  const A=r.hasAttribute('aria-label')?[r]:[];r.querySelectorAll('[aria-label]').forEach(function(e){A.push(e);});
  for(const e of A){const a=e.getAttribute('aria-label');if(e.dataset.frAria===undefined){if(LANG!=='en')continue;e.dataset.frAria=a;}const t=LANG==='en'?MT(e.dataset.frAria):e.dataset.frAria;if(t!==a&&(LANG!=='en'||t!==e.dataset.frAria))e.setAttribute('aria-label',t);}
}
function muLangueSuit(n){
  if(!MU_L.on||!n)return;MU_L.L=MU_L.L.filter(function(x){return x.isConnected&&x!==n;});MU_L.L.push(n);
  if(!MU_L.ob)MU_L.ob=new MutationObserver(function(M){if(LANG!=='en')return;for(const m of M){if(m.type==='characterData')muNoeud(m.target);else m.addedNodes.forEach(muArbre);}});
  MU_L.ob.observe(n,{childList:true,subtree:true,characterData:true});if(LANG==='en')muArbre(n);
}
function muLangue(){MU_L.m.clear();for(const n of MU_L.L)try{muArbre(n);}catch(e){}const P=document.getElementById('muPseudo');if(P)P.placeholder=MT('JOUEUR');}
try{for(const k in MU_EN)if(I18N[k]===undefined)I18N[k]=MU_EN[k];}catch(e){}
try{muLangueSuit(document.getElementById('multi'));muLangue();}catch(e){}
window.dbgMuLangue=function(){return {langue:LANG,calques:MU_L.L.map(function(x){return x.id;}),manque:Object.keys(MU_L.manque)};};
