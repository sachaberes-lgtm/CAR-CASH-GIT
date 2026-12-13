# Consigne : comment Sacha tient les paliers 15 à 20 avec une vraie main, et si ce geste peut se donner au bot

(29/11/2026, 20 h 30, session principale. Agent sans écran, payé sur la clé d'API. Sacha a dit « Oui, lance » à la question « Je lance l'étude
"comment tu compenses le délai de ta main" sur la clé d'API (12 $ au plus) ? » : ce travail prend 12 $ au plus.)

## Le contexte

Sacha veut des bots « réalistes » : « je veux juste un niveau de bot par palier de moteur […] c'est a dire qu'ils ne meurt pas ou presque pas a
un niveau de palier moteur donner ». Ils doivent avoir l'air humain, et sa règle du 25/11 tient : « pas de reflexes surhumains ».

Ce que la nuit du 28 au 29 a établi (**lis d'abord**, 15 minutes : `ml/ecurie/etude/echelle-de-bots/NUIT-DU-28-AU-29.md`, puis
`ml/ecurie/etude/echelle-de-bots/main-decomposee/LISEZ-MOI.md`, puis `ml/ecurie/etude/murs-des-maps-fermees/LISEZ-MOI.md` § 4 piste n° 2 et § 5) :

- Le champion c0025 (le pilote « témoin » : son cerveau + la main « clavier », aux délais d'un humain) est un bot de niveau 3. Avec la main
  « machine » (aucun délai) le même cerveau monte au palier 22.
- Deux réglages de la main suffisent chacun à le plafonner vers le palier 10 : le délai de réaction, et les coups de volant brefs.
- Aucun réglage de la main ne donne un bot plus fort sans réaction surhumaine ou sans s'éloigner de la façon de jouer de Sacha.
- **Sacha, avec une vraie main, tient pourtant les paliers 15 à 20.** Ses morts par minute, au naturel : paliers 1 à 3 : 0,09 ; 4 à 6 : 0,37 ;
  7 à 9 : 0,25 ; 10 à 12 : 0,19 ; 13 à 15 : 0,75 ; 16 à 20 : 0,85. Le témoin : 0,27 ; 0,50 ; 0,45 ; 1,05 ; 4,8.
- L'explication avancée, **jamais mesurée** : Sacha compense le délai de sa main (il agit plus tôt, ou vise là où la caisse sera).

Ce n'est qu'une hypothèse parmi d'autres. Ton travail est de la départager des autres par des comptes, pas de la confirmer.

## Les données déjà là (aucune course à jouer pour les deux premières questions)

- **Sacha** : 16 parties au clavier, dans `ml/bot/etalon/` (les fichiers que `JOUEURS.sacha` de `ml/bot/etalon.js` lui donne). Lis-les par
  `partiesJoueurs` de `ml/bot/mesures.js` (doublons écartés, secondes chances recollées), comme le font
  `ml/ecurie/etude/murs-des-maps-fermees/comparer-sacha.js` et `ml/ecurie/etude/niveaux-par-palier/humain.js`. Les 4 parties de Léo (au doigt) sont
  écartées. Format : un échantillon toutes les 0,11 à 0,12 s, colonnes `t r m s lat h kmh vm st sv doigt steer nit drift dessous x y z` (`r` =
  la route, `m` = 0 au sol, `s` = mètres depuis le début de la route, `lat` = écart à l'axe, `steer` = le volant lissé, `nit` = la nitro) ; les
  événements `ev` (`decol`, `pose`, `mort`, `piece`…) ; le tracé de chaque route dans `routes[r].P` (un point tous les 20 m : x, y, z, cap, pente,
  dévers, envers).
- **Les bots, même format** (48 parties chacun, mêmes graines) : `ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/{temoin,machine,main-lente}/`
  et `ml/ecurie/etude/echelle-de-bots/main-decomposee/parties/{reaction-50,reaction-0,sans-coups,sans-suivi,nitro-tenue,machine-reaction}/`
  (fichiers `.json.gz`). `ml/ecurie/etude/murs-des-maps-fermees/commun.js` sait les lire (`partiesDe`), donne le palier à chaque instant
  (`palierAuTemps`) et la vitesse de croisière d'un palier (`vCroisiere`).
- **Une échelle toute faite** : témoin (palier moyen 6,9) → `reaction-50` (9,7) → `reaction-0` (10,2) → `sans-coups` (10,8) → machine (22,3), et
  vers le bas `main-lente` (4,9). Une mesure qui sépare Sacha du témoin **et** qui bouge dans le même sens le long de cette échelle est une
  bonne candidate ; une mesure qui sépare Sacha du témoin mais ne bouge pas le long de l'échelle ne l'est pas.
- La main du bot : `ml/bot/doigts.js` (les limites `HUMAIN`, le profil `MAIN_CLAVIER`, le commentaire des lignes 99 à 112 sur ce qui a été mesuré
  chez les joueurs : par exemple 1,24 changement de sens du volant par seconde chez les joueurs contre 0,89 chez le bot) ; les appuis reconstruits
  du volant lissé : `ml/bot/appuis.js`. Le cerveau : `ml/evolution/modele.js` (la loi de volant vers la ligne 272 ; elle a déjà un « cap
  d'avance », `avanceCap`). Des études plus anciennes sur des sujets voisins, à ne lire que si tu en as besoin : `ml/ecurie/etude/avant-le-bord/`,
  `ml/ecurie/etude/sortie-preparee/`, `ml/ecurie/etude/humains.md`, `ml/ecurie/etude/conduite.md`.

## Les trois questions, dans cet ordre

1. **Que fait Sacha que le témoin ne fait pas, au sol, à palier égal ?** (tranches 4 à 6, 7 à 9, 10 à 12, 13 à 15 ; au-delà le témoin n'a presque
   pas de temps roulé, dis-le.) Départage ces explications, chacune avec son compte, pour Sacha, le témoin et les pilotes de l'échelle :
   - **l'avance** : son volant part-il plus tôt par rapport à la route ? (le décalage, en secondes, entre le volant et la courbure de la route à
     l'endroit où est la caisse ; ou l'instant où le volant part par rapport au début d'un virage.) Dis la finesse de ta mesure : les parties
     sont à 9 échantillons par seconde ; un décalage plus petit qu'un échantillon ne se lit que sur beaucoup de virages mis ensemble ;
   - **le placement** : est-il mieux placé avant le virage (écart à l'axe, côté par rapport au sens du virage, part du temps au-delà de 0,7
     demi-largeur) ?
   - **la vitesse** : roule-t-il moins vite par rapport à la croisière du palier, lève-t-il la nitro ou freine-t-il avant les virages
     (`nit`, `drift`, `kmh`) ?
   - **le dosage** : ses coups de volant sont-ils plus courts, plus nombreux, plus souvent inversés, et la caisse en travers moins longtemps ?
   - **le rattrapage** : meurt-il moins parce qu'il sort moins de la route, ou parce qu'il survit mieux à une sortie (un `decol` par le bord,
     une pose) ? Compte les sorties par minute et la part des sorties mortelles ;
   - **l'exposition** : ne joue-t-il simplement pas les mêmes maps aux mêmes paliers ? Refais les comptes par map quand le temps roulé le permet.
   Pour chaque mesure : la valeur de chaque pilote, et l'étendue entre les parties de Sacha (un intervalle par tirage des parties, 16 parties
   seulement : écris-le). **Classe les explications** : « établie », « dans le bon sens », « rien de visible », « contredite ».
2. **Quelle règle donner au bot, la main restant humaine ?** Une ou deux règles au plus, tirées de ta réponse à la question 1, écrites dans une
   copie du texte du pilote témoin (`ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/temoin.js`) rangée dans ton dossier, ou obtenues par
   des gènes existants (fabrique comme `ml/ecurie/etude/niveaux-par-palier/expert-prudent/fabriquer.js`). **Interdit** : raccourcir la réaction,
   retirer les coups brefs ou le suivi retardé, dépasser les limites `HUMAIN` : ce sont les réglages déjà essayés, et ils sortent de la règle de
   Sacha. Prouve dans ton compte rendu que le profil de la main de tes pilotes est le même que celui du témoin (compare les deux textes).
   Si la question 1 ne désigne aucune règle, écris-le et arrête-toi là : c'est un résultat.
3. **La règle rend-elle le bot plus fort ?** L'épreuve à palier imposé, sans changement
   (`node ml/ecurie/etude/niveaux-par-palier/jouer.js --pilote <fichier> --dossier <chemin relatif à niveaux-par-palier, par exemple
   ../delai-de-la-main/essai/<pilote>> --paliers 5,7,9,11 --de 0 --n 16 --etiquette <nom>`, puis `analyser.js --dossier …`). Le repère existe
   déjà et n'est pas rejoué : c0025 sur ces graines, paliers 5, 7, 9 et 11 ensemble : 44 morts en 51 minutes, 0,87 mort par minute
   (`ml/ecurie/etude/niveaux-par-palier/resultats.json`). Reprends la règle de `ml/ecurie/etude/niveaux-par-palier/champion-ryzen/prediction.md` et
   de son `comparer.js` : une seule mesure principale (les morts et le temps roulé, paliers 5, 7, 9, 11 ensemble, test exact à un côté) ; « net »
   si p < 0,01 ; « candidat » si p < 0,05 et un rythme plus bas d'au moins 20 % (un candidat se confirme sur des graines neuves : ce sera fait par
   la session principale, pas par toi) ; sinon « rien de net ». Avec 16 graines, seul un rythme divisé par deux environ se voit : écris-le.
   **Avant la première épreuve** : `prediction.md` avec l'heure lue à l'horloge (`date +%H:%M`), la mesure, la règle, tes paris chiffrés ; et
   `juger.js`, qui rend le verdict à partir des dossiers de l'essai, pour que la session principale puisse le relancer si tu t'arrêtes avant la fin.
   Tu ne juges pas si le pilote « a l'air humain » (cela demande des courses naturelles et le juge : ce sera fait ensuite s'il y a un candidat).

## Ce que tu produis, dans `ml/ecurie/etude/delai-de-la-main/` (dossier neuf)

- **`LISEZ-MOI.md`. Écris-en une première version dès que la première explication de la question 1 est comptée, et tiens-la à jour après chaque
  compte** : deux agents de la nuit dernière ont touché leur plafond de dépense avant d'écrire leur compte rendu. Plan : « En une minute » ; les
  trois questions ; « ce que cela ne dit pas » ; chaque affirmation chiffrée avec la commande qui la redonne. Français simple, pour un jury qui
  ne code pas ; un mot du métier expliqué en une demi-phrase la première fois. Si un essai tourne encore, une section « En cours » en tête dit
  la commande lancée, à quelle heure, et comment juger.
- Tes scripts (commentés en français, `/* … */`, jamais de `//` en milieu de ligne), leurs sorties dans `sorties/`, `prediction.md`, `juger.js`,
  tes pilotes dans `pilotes/`.

## Les règles strictes

- **Le jeu ne change pas** : rien dans `code/`, `VERSION PRINCIPALE/`, `ml/bot/`, `ml/reel/`, `ml/evolution/`. Tu n'écris QUE dans ton dossier
  (les sorties de l'épreuve y vont par `--dossier`). Tu ne modifies aucun fichier existant.
- Tu n'arrêtes aucun processus. Quatre épreuves à la fois au plus. Tu ne lances ni `banc.js`, ni `evoluer.js`, ni `chaine.js`, ni `boucle.js`.
- Limites de calcul : 130 épreuves au plus (deux pilotes × quatre paliers × 16 graines), aucune autre course. Un essai lancé en arrière-plan
  s'arrête seul (pas de boucle sans fin) ; pour l'attendre, une seule commande qui dort dix minutes, pas une lecture toutes les trente secondes.
- **Aucun commit**, aucune commande git qui écrit.
- Une affirmation sans compte ne va pas dans le LISEZ-MOI ; un « n sur N » ou un intervalle à côté de chaque taux. Si l'échantillon est trop
  petit, écris-le. Ne présente pas une impression comme un fait. Une heure écrite est une heure lue à l'horloge.
- Ménage ton budget : écris des scripts qui rangent leurs chiffres dans `sorties/` et n'affichent que quarante lignes ; ne lis jamais un fichier
  de parties à l'écran. Vise 5 $ pour la question 1, 2 $ pour la question 2, 3 $ pour la question 3, et **garde 2 $** pour finir le LISEZ-MOI
  et ton rapport.
- **Le dépôt est public.** Aucune clé, aucune adresse e-mail, aucun nom de PC, aucun détail de famille ou de logement, aucun nom d'école. Les
  deux PC : « le Xeon » (celui-ci) et « le Ryzen ». Les prénoms : Sacha, Léo ; « la session principale » pour celle qui t'a lancé.
- Français partout.

Ton rapport final : douze lignes au plus : le classement des explications et ce qui le prouve, la ou les règles essayées, le résultat de l'essai
contre ta prédiction, ce qui reste incertain, ce qui tourne encore s'il y a lieu.
