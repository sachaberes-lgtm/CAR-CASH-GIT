/* ===== LES MISSIONS v2 — LA TABLE (2026-10-16, Sacha : « on remplace tout le système actuel de défis en carnets / groupes de 3 par des
   MISSIONS libres ; toutes les missions sont ouvertes en même temps, sans ordre imposé ») =====
   Une ligne par mission : `id` (2 à 12 lettres a-z0-9 : c'est la clé de la sauvegarde, ne jamais la renommer), `f` la famille
   (exploit · aura · argent · moteur · collection · exploration · secret · multi), `k` ce qu'on mesure (voir m2Val), `v` le seuil ('tot' = tout
   le lot, compté au chargement), `r` la récompense — {cash} versé en banque · {car:'NOM'} une caisse · {cat,id} un habillage · {vide:1}
   (récompense à définir par Sacha : l'emplacement existe, vide). `t`/`en` le texte ({v} = le seuil), `u` l'unité de la barre
   ('' nombre · 's' secondes · 'kmh' · '$' · 'aura' · 'b' oui/non · 'mn' minutes:secondes).
   ⚠ Un objet donné par une mission ne s'achète plus : le patch de CAR_UNLOCK juste dessous, celui de COSM après les peintures.
   Les SECRÈTES (`f:'secret'`) ne se montrent qu'une fois trouvées. Console : dbgMissions(). Les seuils sont ceux de la demande de
   Sacha ; les mesures (atteignables ou non) sont au journal, « LES MISSIONS v2 ». */
const M2=[
  /* (2026-11-11, Sacha : « rends les missions plus longues à obtenir, toutes ; là on crée un compte, on gagne 3 missions par partie, c'est trop ») DEUXIÈME relève, ~×1,5 à ×2 sur toutes :
     exploits fig2 6 · fig5 12 · air5 12 s · parf10 25 · fren « atteins » → tiens 15 s · fren30 60 s · kmh1000 1 800 · vie5min 12 min · tours5 12 ; aura 40 k / 80 k / 120 k ;
     argent 250 k / 1 M / 2,5 M / 5 M ; moteur 18 / 28 ; collections 8 / 15 / 20 (voitures, 23 en tout), 8 / 15 (couleurs), 8 / 10 (traînées, 11 en tout), 8 / 12 (ailes, 14 en tout), 5 / 12 (figures, 13 en tout) ; compteurs à vie ×2 ;
     mis10 15 ; secrètes morts 200 · 45 s au-dessus des nuages · 20 s de lac · 15 rejeux · 10 jours. Les morts « bêtes » (3 s, arrêt, vol à 0, nitro pleine) :
     voir m2Mort. Ce qui est déjà réussi le reste (SAVE.d.m2.ok). */
  /* (2026-11-10, Sacha : « on gagne toutes les missions trop vite dès le début du jeu, rends-les plus longues et plus dures ») seuils relevés ; l'id est une clé de sauvegarde, il GARDE son ancien nombre : fig2 2→4 · fig5 5→8 · air5 5→8 s · parf10 10→15 · fren30 30→45 s · kmh1000 1000→1500 · vie5min 5→8 min · tours5 5→8 · aura10k 10 000→20 000 · aura20k 20 000→40 000 · eng10 10→14 · eng20 20→25 ; les récompenses ne bougent pas ; celles qui sont déjà réussies le restent (SAVE.d.m2.ok) */
  // EXPLOITS — à réussir en une seule partie
  {id:'fig2',f:'exploit',k:'fig',v:6,u:'',r:{cash:1000},t:'FAIS {v} FIGURES DANS UN SEUL SAUT',en:'LAND {v} TRICKS IN A SINGLE JUMP'},
  {id:'fig5',f:'exploit',k:'fig',v:12,u:'',r:{cash:15000},t:'FAIS {v} FIGURES DANS UN SEUL SAUT',en:'LAND {v} TRICKS IN A SINGLE JUMP'}, /* (2026-11-18, Sacha) avant : LE SCARABÉE — retiré du jeu, l'argent à la place — montant posé par Claude, À VALIDER PAR SACHA */
  {id:'air5',f:'exploit',k:'airP',v:12,u:'s',r:{cash:2000},t:'RESTE {v} S EN L\'AIR, PUIS POSE-TOI EN PARFAIT',en:'STAY {v} S IN THE AIR, THEN LAND A PERFECT'},
  {id:'parf10',f:'exploit',k:'parf',v:25,u:'',r:{cash:25000},t:'FAIS {v} POSES PARFAITES D\'AFFILÉE',en:'LAND {v} PERFECTS IN A ROW'}, /* (2026-11-18, Sacha) avant : LE COMBI — il devient la secrète `nuages10`, l'argent à la place — montant posé par Claude, À VALIDER PAR SACHA */
  {id:'fren',f:'exploit',k:'frenT',v:15,u:'s',r:{cash:10000},t:'TIENS LA FRÉNÉSIE {v} S',en:'HOLD FRENZY FOR {v} S'}, /* (2026-11-11) avant : ATTEINS LA FRÉNÉSIE (oui/non), tombée dès la 1re partie */
  {id:'fren30',f:'exploit',k:'frenT',v:60,u:'s',r:{cash:25000},t:'TIENS LA FRÉNÉSIE {v} S',en:'HOLD FRENZY FOR {v} S'}, // (2026-10-19, Sacha) avant : traînée sang — absente du garage, l'argent à la place
  {id:'kmh1000',f:'exploit',k:'kmh',v:1800,u:'kmh',r:{cash:20000},t:'DÉPASSE {v} KM/H',en:'GO PAST {v} KM/H'},
  {id:'vie5min',f:'exploit',k:'vie',v:720,u:'mn',r:{cash:30000},t:'TIENS 12 MIN SANS MOURIR',en:'SURVIVE 12 MIN WITHOUT DYING'}, // (2026-10-19, Sacha) avant : LA JEEP — absente du garage, l'argent à la place
  {id:'tours5',f:'exploit',k:'tours',v:12,u:'',r:{cash:20000},t:'FRÔLE {v} TOURS EN UN SAUT (CRYPTO CITY)',en:'SKIM {v} TOWERS IN ONE JUMP (CRYPTO CITY)'}, // (2026-10-19, Sacha) avant : LE TAXI JAUNE — absente du garage, l'argent à la place
  {id:'parfmaps',f:'exploit',k:'cartesP',v:'tot',u:'',r:{cash:15000},t:'POSE-TOI EN PARFAIT SUR CHAQUE MAP',en:'LAND A PERFECT ON EVERY MAP'}, // (proposition de la demande : LA STRATOS, à valider par Sacha) /* (2026-10-22, Sacha : « tableau des voitures » : LA STRATOS a sa nouvelle mission (météo) ; avant : LA STRATOS — À VALIDER */
  // AURA — le record d'une partie
  {id:'aura10k',f:'aura',k:'aura',v:40000,u:'aura',r:{cash:15000},t:'ATTEINS {v} D\'AURA EN UNE PARTIE',en:'REACH {v} AURA IN ONE RUN'},
  {id:'aura20k',f:'aura',k:'aura',v:80000,u:'aura',r:{cash:30000},t:'ATTEINS {v} D\'AURA EN UNE PARTIE',en:'REACH {v} AURA IN ONE RUN'},
  {id:'aura50k',f:'aura',k:'aura',v:120000,u:'aura',r:{cat:'aile',id:'phenix'},t:'ATTEINS {v} D\'AURA EN UNE PARTIE',en:'REACH {v} AURA IN ONE RUN'},
  // ARGENT — le total ACCUMULÉ depuis le début (pas le solde en banque)
  {id:'cash100k',f:'argent',k:'gagne',v:250000,u:'$',r:{cash:10000},t:'ACCUMULE {v}',en:'EARN {v} IN TOTAL'}, /* (2026-10-22, Sacha : « tableau des peintures ») la peinture passe à l'achat (1 €), la mission paie de l'argent — À VALIDER */
  {id:'cash500k',f:'argent',k:'gagne',v:1000000,u:'$',r:{cash:25000},t:'ACCUMULE {v}',en:'EARN {v} IN TOTAL'}, /* (2026-10-22, Sacha : « tableau des peintures ») la peinture passe à l'achat (1 €), la mission paie de l'argent — À VALIDER */
  {id:'cash1m',f:'argent',k:'gagne',v:2500000,u:'$',r:{cash:50000},t:'ACCUMULE {v}',en:'EARN {v} IN TOTAL'}, /* (2026-10-22, Sacha : « tableau des peintures ») la peinture passe à l'achat (1 €), la mission paie de l'argent — À VALIDER */
  {id:'cash2m',f:'argent',k:'gagne',v:5000000,u:'$',r:{cash:100000},t:'ACCUMULE {v}',en:'EARN {v} IN TOTAL'},
  // MOTEUR — le record d'une partie (le palier affiché = index + 1)
  {id:'eng10',f:'moteur',k:'eng',v:18,u:'',r:{cash:5000},t:'MONTE AU PALIER {v} DU MOTEUR',en:'REACH ENGINE TIER {v}'},
  {id:'eng20',f:'moteur',k:'eng',v:28,u:'',r:{cash:15000},t:'MONTE AU PALIER {v} DU MOTEUR',en:'REACH ENGINE TIER {v}'},
  {id:'eng30',f:'moteur',k:'eng',v:30,u:'',r:{cat:'trainee',id:'foudre'},t:'MONTE AU PALIER {v} DU MOTEUR',en:'REACH ENGINE TIER {v}'}, /* (2026-11-21, Sacha : traînées retirées pour l'instant) la FOUDRE DIVINE n'existe plus dans COSM : m2Dispo cache la mission et m2Prend la fait attendre — elle revient, avec sa traînée, quand on remet les traînées */
  // COLLECTION — ce que le joueur possède (« toutes » : sans les objets gagnés par mission)
  {id:'car5',f:'collection',k:'cars',v:8,u:'',r:{cash:50000},t:'COLLECTE {v} VOITURES',en:'COLLECT {v} CARS'},
  {id:'car10',f:'collection',k:'cars',v:15,u:'',r:{cash:150000},t:'COLLECTE {v} VOITURES',en:'COLLECT {v} CARS'},
  {id:'car20',f:'collection',k:'cars',v:20,u:'',r:{cash:300000},t:'COLLECTE {v} VOITURES',en:'COLLECT {v} CARS'},
  {id:'carall',f:'collection',k:'carsT',v:'tot',u:'',r:{car:'LE TRÔNE CENTRAL'},t:'COLLECTE TOUTES LES VOITURES EN ARGENT DU JEU',en:'COLLECT EVERY CAR SOLD FOR GAME MONEY'},
  /* (2026-10-22, Sacha : « tableau des voitures ») LA DOLORÈS : « débloque toutes les voitures rares » (celles qui s'achètent : les rares gagnées par mission ne comptent pas, sinon elle se bloquerait elle-même) ; l'ancienne mission « DÉPASSE 1000 KM/H » paie 20 000 $ à la place (À VALIDER PAR SACHA) */
  {id:'rares',f:'collection',k:'raresT',v:'tot',u:'',r:{cash:150000}, /* (2026-11-18, Sacha) avant : LA DOLORÈS — elle devient la secrète `mois1`, l'argent à la place — montant posé par Claude, À VALIDER PAR SACHA */t:'ACHÈTE TOUTES LES VOITURES RARES',en:'BUY EVERY RARE CAR'},
  /* (2026-10-22, Sacha) LE CHARGEUR : « réussir 10 missions » — secrète, comme dans le tableau */
  /* (2026-10-22, Sacha : « tableau des voitures ») les caisses à compteur À VIE (m2Val : pu, nitS, nmaxS, figs, airS, revives, glace) */
  {id:'pu100',f:'exploit',k:'pu',v:250,u:'',r:{car:'LE DÉFIEUR'},t:'RAMASSE {v} POWER-UPS',en:'PICK UP {v} POWER-UPS'},
  {id:'nmax100',f:'exploit',k:'nmaxS',v:200,u:'s',r:{car:'LE SAMOURAÏ'},t:'BRÛLE {v} S DE NITRO EN MODE NITRO MAX',en:'BURN {v} S OF NITRO IN NITRO MAX MODE'},
  {id:'figs500',f:'exploit',k:'figs',v:1000,u:'',r:{car:'ATCHOUM'},t:'FAIS {v} FIGURES',en:'LAND {v} TRICKS'},
  {id:'nit2000',f:'exploit',k:'nitS',v:4000,u:'s',r:{car:'LA TAURINE'},t:'BRÛLE {v} S DE NITRO',en:'BURN {v} S OF NITRO'},
  {id:'air1000',f:'exploit',k:'airS',v:2000,u:'s',r:{car:'LE MASTODONTE'},t:'PASSE {v} S EN L\'AIR',en:'SPEND {v} S IN THE AIR'},
  {id:'verglas100',f:'exploit',k:'verglasKm',v:200,u:'km',r:{cash:30000}, /* (2026-11-18, Sacha) avant : L'ICEBERG — elle passe en boutique (l'offre de l'hiver), l'argent à la place — montant posé par Claude, À VALIDER PAR SACHA */t:'ROULE {v} KM SUR LE VERGLAS (GLACIER)',en:'DRIVE {v} KM ON THE BLACK ICE (THE GLACIER)'},
  {id:'km100k',f:'exploit',k:'kmTot',v:20000, /* (2026-11-05, Opus : jury ECO-06) 100 000 km = 250 h de conduite : 10 000 km (~25-30 h), l'ordre des autres compteurs à vie */u:'km',r:{cash:100000},t:'ROULE {v} KM',en:'DRIVE {v} KM'}, /* (2026-11-18, Sacha) avant : LA QUEUE DE CANARD — retirée du jeu, l'argent à la place — montant posé par Claude, À VALIDER PAR SACHA */
  {id:'meteo',f:'exploration',k:'meteoMap',v:'tot',u:'',r:{car:'LA STRATOS'},t:'JOUE UNE MAP SOUS TOUTES SES MÉTÉOS',en:'PLAY ONE MAP IN EVERY WEATHER'},
  {id:'silence',f:'secret',k:'flag',v:1,u:'b',r:{car:'LA SILENCIEUSE'},t:'FAIS UNE PARTIE SANS SON NI MUSIQUE',en:'PLAY A WHOLE RUN WITH SOUND AND MUSIC OFF (SETTINGS)'},
  /* (2026-10-22, Sacha : « HOT ROD : atteindre le palier 10 du moteur avec la musique activée ») secrète : `m2Tick` pose le drapeau `palier10` (engTier + 1 ≥ 10, SND.music allumé) */
  /* (2026-10-25, Sacha : « c'est pas palier 10 tout court, c'est palier 10 de CHAQUE musique du jeu ») le défi compte maintenant les morceaux de Pouce bleu
     (la musique de course, un par partie) sur lesquels on a atteint le palier 10 : `m2Tick` range leur id dans `c.musP10` ; réussi quand TOUS y sont (m2Val/m2Seuil) */
  {id:'palier10',f:'secret',k:'musP10',v:'tot',u:'',r:{car:'LE HOT ROD'},t:'ATTEINS LE PALIER 10 SUR CHAQUE MUSIQUE DU JEU',en:'REACH TIER 10 ON EVERY SONG IN THE GAME'},
  {id:'mis10',f:'exploration',k:'misok',v:15,u:'',r:{car:'LE CHARGEUR'},t:'RÉUSSIS {v} MISSIONS',en:'COMPLETE {v} MISSIONS'},
  {id:'col5',f:'collection',k:'peint',v:8,u:'',r:{cash:10000},t:'COLLECTE {v} COULEURS',en:'COLLECT {v} PAINTS'},
  {id:'col10',f:'collection',k:'peint',v:15,u:'',r:{cash:10000},t:'COLLECTE {v} COULEURS',en:'COLLECT {v} PAINTS'},
  {id:'colall',f:'collection',k:'peintT',v:'tot',u:'',r:{cash:50000},t:'COLLECTE TOUTES LES COULEURS HORS OFFRES PAYANTES',en:'COLLECT EVERY PAINT EXCEPT PREMIUM OFFERS'}, /* (2026-10-22, Sacha : « tableau des peintures ») SUPER GUERRIER devient une peinture secrète (palier 24) ; la collection paie de l'argent — À VALIDER */
  {id:'ai5',f:'collection',k:'aile',v:8,u:'',r:{cash:3000},t:'COLLECTE {v} AILES',en:'COLLECT {v} WINGS'},
  {id:'ai10',f:'collection',k:'aile',v:12,u:'',r:{cash:10000},t:'COLLECTE {v} AILES',en:'COLLECT {v} WINGS'},
  {id:'aiall',f:'collection',k:'aileT',v:'tot',u:'',r:{cash:50000},t:'ACHÈTE TOUTES LES AILES',en:'BUY EVERY WING'},
  {id:'fig3',f:'collection',k:'figure',v:5,u:'',r:{cash:3000},t:'COLLECTE {v} FIGURES',en:'COLLECT {v} TRICKS'},
  {id:'fig8',f:'collection',k:'figure',v:12,u:'',r:{cash:10000},t:'COLLECTE {v} FIGURES',en:'COLLECT {v} TRICKS'},
  {id:'figall',f:'collection',k:'figureT',v:'tot',u:'',r:{cash:50000},t:'COLLECTE TOUTES LES FIGURES',en:'COLLECT EVERY TRICK'},
  {id:'toutall',f:'collection',k:'toutT',v:'tot',u:'',r:{cash:500000},t:'COLLECTE TOUS LES OBJETS HORS OFFRES PAYANTES',en:'COLLECT EVERYTHING EXCEPT PREMIUM OFFERS'}, // (2026-10-19, Sacha) avant : {vide:1}, la récompense à définir — c'est l'argent
  // EXPLORATION
  {id:'maps',f:'exploration',k:'cartes',v:'tot',u:'',r:{cash:30000},t:'JOUE SUR CHAQUE MAP AU MOINS UNE FOIS',en:'PLAY EVERY MAP AT LEAST ONCE'}, /* (2026-10-22, Sacha : « tableau des voitures » : L'ORIGAMI passe à l'argent ; avant : L\'ORIGAMI — À VALIDER */
  /* (2026-10-22, Sacha : « tableau des voitures ») LE ROUGE-GORGE : « avoir exploré chaque map » — même mesure que L'ORIGAMI (à confirmer : deux missions identiques) */
  {id:'maps2',f:'exploration',k:'cartes',v:'tot',u:'',r:{car:'LE ROUGE-GORGE'},t:'AVOIR EXPLORÉ CHAQUE MAP',en:'HAVE EXPLORED EVERY MAP'},
  // SECRÈTES — invisibles tant qu'elles ne sont pas trouvées ; chacune donne une caisse, montrée en silhouette noire à la boutique (2026-10-19 : six d'entre elles donnent de l'ARGENT, leur caisse n'étant plus au garage — une secrète en argent n'a pas de scène de révélation, elle se RÉCUPÈRE comme les autres)
  {id:'morts100',f:'secret',k:'morts',v:200,u:'',r:{car:'LE CORBILLARD'},t:'MEURS {v} FOIS',en:'DIE {v} TIMES'}, /* (2026-11-07, Sacha : « le corbillard doit être une mission secrète ») avant : f:'exploit', visible dans les paliers ; secrète, elle ne se montre qu'une fois trouvée */
  {id:'mort3s',f:'secret',k:'flag',v:1,u:'b',r:{cash:5000},t:'MEURS DANS LES 3 PREMIÈRES SECONDES',en:'DIE IN THE FIRST 3 SECONDS'}, // (2026-10-19, Sacha) avant : LA SANS-PERMIS — absente du garage, l'argent à la place
  {id:'arret',f:'secret',k:'flag',v:1,u:'b',r:{cash:5000},t:'RESTE À L\'ARRÊT JUSQU\'À EXPLOSER',en:'STAND STILL UNTIL YOU BLOW UP'}, // (2026-10-19, Sacha) avant : LE GRILLE-PAIN — absente du garage, l'argent à la place
  {id:'nitplein',f:'secret',k:'flag',v:1,u:'b',r:{cash:10000},t:'MEURS LA JAUGE DE NITRO PLEINE',en:'DIE WITH A FULL NITRO TANK'}, // (2026-10-19, Sacha) avant : LA BOULE — absente du garage, l'argent à la place
  {id:'air0',f:'secret',k:'flag',v:1,u:'b',r:{cash:20000},t:'MEURS PILE À 0 S DE VOL RESTANT',en:'DIE WITH EXACTLY 0 S OF AIRTIME LEFT'}, /* (2026-10-22, Sacha : « tableau des voitures » : LE SPECTRE passe à l'argent ; avant : LE SPECTRE — À VALIDER */
  {id:'kmh2000',f:'secret',k:'kmh',v:2000,u:'kmh',r:{cash:25000},t:'DÉPASSE {v} KM/H',en:'GO PAST {v} KM/H'}, /* (2026-10-22, Sacha : « tableau des voitures » : LE MUR DU SON passe en boutique ; avant : LE MUR DU SON — À VALIDER */
  {id:'lave',f:'secret',k:'flag',v:1,u:'b',r:{cash:20000},t:'ROULE DANS LA LAVE',en:'DRIVE INTO THE LAVA'}, /* (2026-11-18, Sacha) avant : L'AIGLE DE FEU — elle passe en boutique (1,61 €), l'argent à la place — montant posé par Claude, À VALIDER PAR SACHA */
  {id:'abysse',f:'secret',k:'prof',v:'prof',u:'',r:{cash:15000},t:'DESCENDS 400 M DANS LES PICS DE JADE',en:'DROP 400 M IN THE JADE PEAKS'} /* (2026-11-12) la mer de Jade est retirée : l'abysse devient la descente entre les pics flottants */, // (2026-10-20, Sacha : LE SQUALE passe à la boutique payante, 1,61 €) avant : LE SQUALE — il ne se gagne plus, l'argent à la place (15 000 $ : comme LE GLACIER et LA DEUCHE, À VALIDER PAR SACHA)
  {id:'nuage30',f:'secret',k:'vol',v:45,u:'s',r:{cash:20000},t:'RESTE {v} S EN L\'AIR AU-DESSUS DES NUAGES',en:'STAY {v} S IN THE AIR ABOVE THE CLOUDS'}, /* (2026-10-22, Sacha : « tableau des voitures » : LA CAISSE-NUAGE retirée ; avant : LA CAISSE-NUAGE — À VALIDER */
  {id:'terre',f:'secret',k:'flag',v:1,u:'b',r:{car:'COMÈTE'},t:'FAIS UN SALTO DEVANT LA TERRE',en:'FLIP IN FRONT OF THE EARTH'},
  {id:'lac10',f:'secret',k:'lac',v:20,u:'s',r:{cash:15000},t:'GLISSE {v} S SUR UN LAC GELÉ',en:'SLIDE {v} S ON A FROZEN LAKE'}, // (2026-10-19, Sacha) avant : LE GLACIER — absente du garage, l'argent à la place
  {id:'sansnit',f:'secret',k:'flag',v:1,u:'b',r:{cash:10000},t:'FAIS UNE PARTIE ENTIÈRE SANS TOUCHER NITRO',en:'PLAY A WHOLE RUN WITHOUT TOUCHING NITRO'}, /* (2026-10-22, Sacha : « tableau des voitures » : LA SILENCIEUSE a sa nouvelle mission (silence) ; avant : LA SILENCIEUSE — À VALIDER */
  {id:'sanspiece',f:'secret',k:'flag',v:1,u:'b',r:{cash:15000},t:'FAIS UNE PARTIE SANS RAMASSER UNE SEULE PIÈCE',en:'PLAY A WHOLE RUN WITHOUT PICKING UP A COIN'}, // (2026-10-19, Sacha) avant : LA DEUCHE — absente du garage, l'argent à la place
  {id:'rejoue10',f:'secret',k:'rejoue',v:15,u:'',r:{car:'LE SHIBA'},t:'REJOUE {v} FOIS DE SUITE SANS REVENIR AU MENU',en:'REPLAY {v} TIMES IN A ROW WITHOUT THE MENU'},
  {id:'nuit3h',f:'secret',k:'flag',v:1,u:'b',r:{car:'LA NOCTAMBULE'},t:'JOUE À 3 H DU MATIN',en:'PLAY AT 3 AM'},
  {id:'jours7',f:'secret',k:'jours',v:10,u:'',r:{cash:25000},t:'JOUE {v} JOURS DIFFÉRENTS',en:'PLAY ON {v} DIFFERENT DAYS'}, // (2026-10-19, Sacha) avant : LA DÉESSE — absente du garage, l'argent à la place
  {id:'jours30',f:'secret',k:'jours',v:30,u:'',r:{cash:25000},t:'JOUE {v} JOURS DIFFÉRENTS',en:'PLAY ON {v} DIFFERENT DAYS'},
  /* ===== LES DEUX SECRÈTES DU TRI DES VOITURES (2026-11-18, Sacha : « La combi, mets-la en voiture secrète, qui se débloque après avoir passé 10 niveaux dans les nuages. La Dolores aussi […]
     C'est après avoir téléchargé le jeu depuis 1 mois. Pas avoir joué tous les jours depuis 1 mois, mais avoir téléchargé le jeu depuis 1 mois ») =====
     `nuagesPasse` : les PORTAILS franchis en sortant d'un niveau de la mer de nuages (carte 'nuages', toutes météos), comptés à vie dans `m2.c.sc.nuages_passes` par secPorte
     (defis-moteur.js) — un compteur NEUF : il part de 0 pour tout le monde à cette version (aucun compteur d'avant ne disait les niveaux FINIS par map).
     `installJ` : les jours entiers depuis la naissance du compte (`SAVE.d.prof.ne`, posé au tout premier lancement ; une sauvegarde d'avant le 17/10 l'a reçu ce jour-là).
     Une fois réussie, une mission le reste (`m2.ok`) : reculer l'horloge ne reverrouille rien. */
  {id:'nuages10',f:'secret',k:'nuagesPasse',v:10,u:'',r:{car:'LE COMBI'},t:'PASSE {v} NIVEAUX DANS LES NUAGES',en:'CLEAR {v} LEVELS IN THE CLOUDS'},
  {id:'mois1',f:'secret',k:'installJ',v:30,u:'',r:{car:'LA DOLORÈS'},t:'GARDE LE JEU {v} JOURS',en:'KEEP THE GAME FOR {v} DAYS'}, /* (2026-10-22, Sacha : « tableau des voitures » : L'ÉTERNELLE passe en boutique ; avant : L\'ÉTERNELLE — À VALIDER */
  /* ===== LES LIGUES DU MULTIJOUEUR (2026-12-12, Sacha : « la mission, c'est atteindre la Ligue E, atteindre la Ligue B… la voiture E, tu la débloques lors de ta
     première partie en rang E : c'est lancer une partie multijoueur ») =====
     Une mission par ligue, de E à S ; chacune donne LA japonaise de sa ligue (code/voitures/classe-*.js). `k:'ligue'` lit la plus haute ligue atteinte
     (SAVE.d.ex.classe, 0 à 6, posée par ligueAtteinte : voitures/classes-atelier.js) ; `lg` = le rang de la ligue (E 1 … S 6). La E tombe au départ de
     la 1re course à plusieurs (multi/multi-ligue.js) ; de D à S, c'est le classement du multijoueur qui appelle ligueAtteinte('D'…'S').
     `\u00a0` (espace insécable) : la lettre de la ligue ne tombe jamais seule à la ligne (la fiche de la boutique coupait « …LIGUE » / « S »). */
  {id:'ligue1',f:'multi',k:'ligue',lg:1,v:1,u:'b',r:{car:'LA GAMINE'},t:'LANCE UNE PARTIE MULTIJOUEUR',en:'START A MULTIPLAYER RACE'},
  {id:'ligue2',f:'multi',k:'ligue',lg:2,v:1,u:'b',r:{car:'LA SPÉCIALE'},t:'ATTEINS LA LIGUE\u00a0D',en:'REACH LEAGUE\u00a0D'},
  {id:'ligue3',f:'multi',k:'ligue',lg:3,v:1,u:'b',r:{car:'LA ROTATIVE'},t:'ATTEINS LA LIGUE\u00a0C',en:'REACH LEAGUE\u00a0C'},
  {id:'ligue4',f:'multi',k:'ligue',lg:4,v:1,u:'b',r:{car:'L\'INDESTRUCTIBLE'},t:'ATTEINS LA LIGUE\u00a0B',en:'REACH LEAGUE\u00a0B'},
  {id:'ligue5',f:'multi',k:'ligue',lg:5,v:1,u:'b',r:{car:'LA FOUDRE BLEUE'},t:'ATTEINS LA LIGUE\u00a0A',en:'REACH LEAGUE\u00a0A'},
  {id:'ligue6',f:'multi',k:'ligue',lg:6,v:1,u:'b',r:{car:'LA SYMPHONIE'},t:'ATTEINS LA LIGUE\u00a0S',en:'REACH LEAGUE\u00a0S'}];
/* ===== « TOUTES LES … » DIT CE QU'ELLE COMPTE (25/12/2026, « chaque chiffre affiché est vrai ») ===== COLLECTE TOUTES LES VOITURES montrait 1 / 18 quand le garage en a 40 : elle ne
   compte que celles qui s'achètent en argent du jeu (m2Col : ni les récompenses de mission, ni les offres payantes). Pareil pour les rares (6 sur 16), les couleurs (50 sur 83), les
   ailes (14 sur 15, le phénix se gagne) et « tous les objets » (95). Les FIGURES sont bien toutes là. Aucun compte ne change, seulement les mots. `?sans=toutesjustes` = avant */
if(/[?&]sans=[^&]*toutesjustes/.test(location.search))for(const x of [['carall','COLLECTE TOUTES LES VOITURES','COLLECT EVERY CAR'],['rares','DÉBLOQUE TOUTES LES VOITURES RARES','UNLOCK EVERY RARE CAR'],['colall','COLLECTE TOUTES LES COULEURS','COLLECT EVERY PAINT'],
  ['aiall','COLLECTE TOUTES LES AILES','COLLECT EVERY WING'],['toutall','COLLECTE TOUS LES OBJETS DU JEU','COLLECT EVERYTHING IN THE GAME']]){const m=M2.find(function(q){return q.id===x[0];});if(m){m.t=x[1];m.en=x[2];}}
/* les réglages des détections (mesurés : voir le journal) — `partie` : une « partie entière » dure au moins ça (s de conduite), sinon trois
   caisses tombaient en mourant à la 2e seconde ; `frole` : la distance (m) d'un flanc de tour qui compte comme frôlé ; `prof` : le fond de
   la mer de Jade (m sous la surface) — EAU.fond n'est jamais atteint (la poussée ramène avant), le seuil est le fond qu'on atteint vraiment. */
const M2K={partie:60,frole:6,prof:400,debut:3,bete:20}; /* prof : (2026-11-12, plus de mer) les mètres de DESCENTE dans une vallée de Jade (voir l'ABÎME, defis-moteur.js) */ /* bete : la mort à partir de laquelle les secrètes « bêtes » se trouvent (m2Mort) */ // prof : le fond de la mer de Jade (420 m) — mesuré : en tenant la plongée on le passe en ~25 s
/* (2026-11-21, lot defispossibles) LES MISSIONS QUI NE COMPTENT QUE SUR UNE MAP : leurs sources, comme DEF_SOURCES (economie/boutique-vitrine.js) — `c` les cartes qui comptent.
   Une map hors du tirage ici (SF_HORS) : la mission quitte la liste tant qu'elle n'est pas réussie (m2Jouable, missions/defis-moteur.js). verglas100 et lac10 : le verglas et
   les lacs gelés n'existent que sur LE GLACIER (BANQ), hors du JOUER depuis le 30/10. */
const M2_CARTES={verglas100:{c:['banquise']},lac10:{c:['banquise']}};
/* (2026-11-05, Sacha : « corrige-le ») M2_METEO_MIN — le nombre de temps à avoir joués sur une map (m2Meteo) — vit ICI, avant l'appel de m2Etat du démarrage :
   déclarée dans defis-moteur.js, elle était lue par la migration (m2MigreV2 → m2Seuil → m2Meteo) AVANT sa ligne — « Cannot access before initialization » à
   chaque chargement, et la migration s'arrêtait net (le même piège que M2_COLK le 18/10). `?meteo=ancien` : l'ancien calcul. */
const M2_METEO_MIN=/[?&]meteo=ancien\b/.test(location.search)?1:3;
/* (2026-10-18) ⚠ CES DEUX-LÀ SONT ICI, AVANT L'APPEL DE m2Etat DU DÉMARRAGE (voir « la migration de la sauvegarde, une fois »), et nulle part plus bas : la migration
   (m2MigreV2 → m2Val / m2Seuil → m2Col) les lit, et un `const` / `let` lu avant sa ligne est en zone morte (ReferenceError). Le try/catch de l'appel avalait
   l'erreur : la migration des missions v2 s'arrêtait net, sans bruit, depuis le 16/10. M2_COLK : la catégorie de collection de chaque `k` ; M2_RECO : le cache de m2Reco. */
const M2_COLK={cars:'voiture',peint:'peinture',trainee:'trainee',aile:'aile',figure:'figure'};
let M2_RECO=null;
/* l'état de la partie en cours (jamais sauvegardé) : ctl = secondes de conduite (sans le largage), vie = depuis la dernière (re)naissance,
   parf = poses parfaites d'affilée, lac = glisse tenue sur un lac gelé, tourV = les tours frôlées pendant CE saut (tourMax : le meilleur saut de la partie), run = missions
   réussies pendant cette partie (l'écran de mort), deb = la partie a été comptée (jour, heure). */
const M2R={lv:'',sonne:false,ctl:0,vie:0,parf:0,lac:0,tourV:[],tourMax:0,run:[],t:0,deb:false,figV:0,volT:0,figMax:0,airPm:0,v0:null}; // figV/volT : les figures et la durée VÉCUE (hors de l'eau) du saut en cours — le bump retranche du temps à fallT, pas à volT
/* LES CAISSES QUI SE GAGNENT PAR MISSION : leur condition devient la mission (`k:'mis'`), l'ancienne reste dans `av` — la migration de
   la sauvegarde (m2Migre) la relit pour rendre à chacun ce qu'il avait déjà (une mise à jour ne confisque rien) ; une caisse qui se
   vendait (à l'argent du jeu ou en euros) ne s'achète plus. Les caisses RETIRÉES ne reviennent qu'avec leur gabarit (SHAPES). */
{for(const m of M2){const r=m.r;if(!r||!r.car)continue;const i=CARS.findIndex(function(c){return c&&c.name===r.car;});if(i<0)continue;
  const c=CARS[i],rr=carRar(i),u=CAR_UNLOCK[i];CAR_UNLOCK[i]={k:'mis',id:m.id,av:u||null};c.rar=rr; // la rareté d'avant est GARDÉE (elle se lisait du prix ou du défi)
  if(c.retire&&typeof SHAPES[c.shape]==='function'){c.retire=0;c.revenue=1;}} // `revenue` : une retirée qui revient comme récompense de mission
  /* les quatre caisses des carnets 6 à 9 (LA PUCE, LA GROUPE B, LE HOT ROD, LE MASTODONTE) ne sont la récompense d'aucune mission v2 : sans
     carnet, plus personne ne pourrait les avoir. Elles passent à l'argent du jeu (prix posés par Claude, À VALIDER PAR SACHA), comme les
     trophées de la carrière ; leur rareté ne bouge pas ; `exK`/`exV` gardent le carnet — qui l'avait relevé l'a dans `owned` (m2MigreV2). */
  const PX9={6:300e3,7:5e6,8:8e6,9:10e6}; // (2026-10-19, Léo : la grille des prix) LA PUCE 400 000 → 30 000 : une Mini, la moins chère des rares
  CAR_UNLOCK.forEach(function(u,i){if(!u||u.k!=='carnet'||!PX9[u.v])return;const rr=carRar(i);CAR_UNLOCK[i]={p:PX9[u.v],exK:'carnet',exV:u.v};CARS[i].rar=rr;});}
