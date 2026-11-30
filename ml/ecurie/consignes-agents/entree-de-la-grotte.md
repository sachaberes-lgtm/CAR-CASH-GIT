# Consigne : pourquoi les pilotes meurent au même endroit au début de la grotte (et du canyon) au palier 30, et si ce passage se franchit

(29/11/2026, 5 h 12, session principale ; une première version disait « 5 h 35 » par erreur. Agent sans écran, payé sur la clé d'API dans l'enveloppe de 40 $ accordée par Sacha pour la nuit ; ce
travail en prend 10 au plus.)

## Le contexte

Sacha veut un **expert** : un bot qui, « meme au palier 30 a vitesse max », « ne meurt pas ou tres rarement » (il peut avoir l'air d'un robot ;
« vu que la vitesse est plaffoner ca devrait etre possible »). Le meilleur candidat est le pilote « machine » : le cerveau du champion c0025
avec une main sans délai (`ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/machine.js`).

Cette nuit, l'épreuve à palier imposé (`ml/ecurie/etude/niveaux-par-palier/epreuve.js` : le palier est imposé au premier portail, l'horloge part
une fois la caisse au sol à 85 % de la vitesse du palier, le palier est tenu, 300 s au plus) a été contrôlée puis jouée par ce pilote et cinq
variantes à un seul gène changé. **Lis d'abord** `ml/ecurie/etude/niveaux-par-palier/expert-une-molette/LISEZ-MOI.md` (10 minutes), puis
`ml/ecurie/etude/murs-des-maps-fermees/LISEZ-MOI.md` (l'autopsie de la nuit : scénarios, mécanique du virage, ce que fait Sacha) et
`ml/ecurie/etude/experts-palier-30/LISEZ-MOI.md` § 1 (ce que le code du jeu dit du palier et de la construction des routes).

Le fait à expliquer (`expert-une-molette/traversees.js`, les six pilotes ensemble, palier 30, 96 épreuves, 94 morts) :

| map | visites | traversées en vie | mortes | où tombe la mort, en mètres depuis le début de la route |
|---|---|---|---|---|
| grotte | 38 | 3 | 35 (toutes « roche ») | médiane 1 988 ; la moitié entre 1 792 et 2 103 ; 31 sur 35 avant 3 000 m (route de 14,5 km) |
| canyon | 11 | 0 | 11 (toutes « paroi ») | médiane 2 732 ; 6 sur 11 avant 3 000 m |
| ville | 51 | 22 | 29 | médiane 2 907 ; 16 sur 29 avant 3 000 m |
| espace, nuages, jade | 89 | 70 | 19 | étalée |

Au palier 22, la grotte : 16 traversées en vie sur 48, 19 morts sur 31 avant 3 000 m (médiane 1 774 m). Au palier 16 (pilote machine seul) les
morts ne sont plus groupées au début. Dans les dernières lectures avant les morts de la grotte au palier 30, la caisse roule à 500 à 600 m/s
(la vitesse du palier est de 439 m/s) et passe d'un bord à l'autre en une à deux secondes ; ce n'est qu'une impression sur une vingtaine de cas.

Les données déjà là, sans rien jouer :
- les 256 épreuves : `ml/ecurie/etude/niveaux-par-palier/machine/sorties/impose-<N>-<graine>.json` et
  `…/expert-une-molette/<pilote>/sorties/…` (champs `journal` = une lecture toutes les 2 s, `avantMort` = les 3 dernières secondes, `mort`,
  `horloge`, `routes`, `cause`, `censure`, `tenu_s`) ;
- les 48 courses naturelles du pilote machine, parties complètes (un échantillon toutes les 0,11 s, le tracé de chaque route dans
  `partie.routes[r].P`) : `ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/machine/` ; il y meurt 10 fois dans la grotte au palier 30 ;
- les sondes et les outils de l'autopsie : `ml/ecurie/etude/murs-des-maps-fermees/` (`commun.js`, `sonde.js`, `mecanique.js`, `essai.js` qui
  tient une map toute la course par le crochet du jeu `dbgBancCarte`).

## Les trois questions, dans cet ordre

1. **Le fait tient-il ?** Refais le compte par ton propre script. Les morts naturelles du pilote machine dans la grotte et le canyon (parties
   gardées) tombent-elles au même endroit de la route ? À quels paliers le groupement apparaît-il ?
2. **Pourquoi là ?** Départage, avec des comptes, trois explications (elles peuvent se cumuler) :
   - **le tracé** : toutes les grottes ont-elles le même accident au même endroit (virage, vrille, pente, dévers, passage « à l'envers »,
     rétrécissement, obstacle) entre 1,5 et 2,3 km ? Dessine le profil des trois premiers kilomètres sur toutes les graines disponibles ;
   - **la vitesse d'arrivée** : la caisse sort du portail bien au-dessus de la vitesse du palier ; les traversées en vie arrivent-elles moins
     vite, ou avec la nitro levée ?
   - **une oscillation du pilote** : l'écart à l'axe grandit-il d'un coup de volant à l'autre avant la sortie (le pilote corrige trop à cette
     vitesse) ? Compare les 3 traversées en vie et les morts sur le même tronçon (rejoue celles qu'il faut avec une sonde, image par image).
3. **Ce passage se franchit-il ?** Monte une épreuve dans ton dossier : palier 30 imposé **et** grotte tenue (puis canyon si le temps reste),
   en repartant de `epreuve.js` (copie-la, ne la modifie pas) et du crochet `dbgBancCarte`. Vérifie d'abord que ton épreuve redonne le fait
   (le pilote machine y meurt bien au même endroit). Puis essaie **quatre pilotes au plus**, choisis d'après ta réponse à la question 2
   (gènes existants seuls ou ensemble, fabriqués comme dans `expert-une-molette/fabriquer.js` ; ou une règle nouvelle écrite dans une copie
   du texte du pilote, dans ton dossier). **Écris `prediction.md` avant leur première épreuve, avec l'heure** : la mesure (la part des
   visites de la grotte traversées en vie, et la part des épreuves qui passent les 3 premiers kilomètres), la règle, tes paris.
   Dis à la fin, clairement : « franchissable de façon répétée par tel pilote (n sur N) », « franchi quelquefois », ou « jamais franchi ».

## Ce que tu produis, dans `ml/ecurie/etude/entree-de-la-grotte/` (dossier neuf)

- **`LISEZ-MOI.md`. Écris-en une première version dès que la question 1 est faite, et tiens-la à jour après chaque question** : le premier
  agent de cette nuit a touché son plafond avant de l'écrire. Plan : « En une minute » ; les trois questions ; « ce que cela ne dit pas » ;
  chaque affirmation chiffrée, une par ligne, avec la commande qui la redonne. Français simple, pour un jury qui ne code pas ; les mots du
  métier expliqués en une demi-phrase.
- Tes scripts (commentés en français, `/* … */`), leurs sorties dans `sorties/`, `prediction.md`, tes pilotes dans `pilotes/`.

## Les règles strictes

- **Le jeu ne change pas** : rien dans `code/`, `VERSION PRINCIPALE/`, `ml/bot/`, `ml/reel/`, `ml/evolution/`. Tu n'écris QUE dans ton dossier.
  Tu ne modifies aucun fichier existant.
- Tu n'arrêtes aucun processus. Deux épreuves à la fois au plus. Tu ne lances ni `banc.js`, ni `evoluer.js`, ni `chaine.js`, ni `boucle.js`,
  ni le `jouer.js` d'un autre dossier.
- Limites de calcul : 30 rejeux avec sonde au plus ; 120 épreuves au plus (le repère compris), 300 s au plus après l'horloge, régime allégé.
  Avant de te fier à un rejeu, vérifie une fois qu'il redonne la même course (empreinte).
- **Aucun commit**, aucune commande git qui écrit.
- Une affirmation sans compte ne va pas dans le LISEZ-MOI ; un « n sur N » ou un intervalle à côté de chaque taux. Si l'échantillon est trop
  petit, écris-le. Ne présente pas une impression comme un fait.
- Pour l'expert, tout est permis côté main (pas de délai) ; mais dis-le si un pilote ne survit qu'en roulant bien en dessous de la vitesse du
  palier : Sacha veut un expert « impressionnant », « pour le spectacle ».
- Ménage ton budget : écris des scripts, ne lis pas les fichiers de données à l'écran ; garde 2 $ pour finir le LISEZ-MOI et ton rapport.
- Français partout. Aucun nom de PC, aucune adresse, aucune clé. Les deux PC : « le Xeon » (celui-ci) et « le Ryzen ».

Ton rapport final : douze lignes au plus : le fait, la cause retenue et ce qui la prouve, le résultat de l'essai contre la prédiction, la
réponse à « franchissable ? », ce qui reste incertain.
