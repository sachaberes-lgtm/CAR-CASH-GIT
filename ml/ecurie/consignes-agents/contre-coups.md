# Consigne : les contre-coups de volant de Sacha, et si le bot peut prévoir l'effet de ses propres coups

(29/11/2026, 23 h 58, session principale. Agent sans écran, payé sur la clé d'API. Sacha a dit « Oui, lance » à la question « Je lance l'étude de
tes contre-coups de volant sur la clé d'API (6 $ au plus) ? » : ce travail prend 6 $ au plus.)

## Le contexte

Sacha veut des bots « réalistes » : « je veux juste un niveau de bot par palier de moteur […] c'est a dire qu'ils ne meurt pas ou presque pas a
un niveau de palier moteur donner ». Ils doivent avoir l'air humain, et sa règle du 25/11 tient : « pas de reflexes surhumains ».

**Lis d'abord** (10 minutes) : `ml/ecurie/etude/delai-de-la-main/LISEZ-MOI.md`, puis `ml/ecurie/etude/delai-de-la-main/naturel/LISEZ-MOI.md`.
Ce qu'ils établissent, sur les 16 parties de Sacha au clavier et les 48 parties du pilote « témoin » (le champion c0025, main aux délais d'un
humain), aux paliers 4 à 15 :

- Sacha glisse de côté (« en travers » : vitesse de côté au-dessus de 0,35 fois la vitesse) 6,3 % du temps au sol, le témoin 11,9 %.
- Le travers vient des coups de volant brefs : le pilote `sans-coups` n'en a que 2,3 %, la main machine 0,9 %.
- Sacha tapote aussi. Mais 49 % de ses coups repartent de l'autre côté, contre 29 % pour le témoin. Ce trait va **à l'inverse** de l'échelle
  des bots (machine : 18 %) : ce n'est pas le niveau qui le donne.
- Une règle a été essayée (le cerveau vise depuis la place où sera la caisse 0,2 s ou 0,4 s plus tard) : elle ne réduit pas le travers
  (11,9 % et 14,2 %) et ne change pas le palier. Écartée.

L'idée à mesurer, **jamais mesurée** : Sacha arrête lui-même la glissade que son coup de volant vient de lancer, par un contre-coup donné sans
attendre de voir la glissade. Le bot, lui, corrigerait d'après un état du jeu vieux de 0,15 s, sans tenir compte des coups qu'il a déjà
envoyés. Ce n'est qu'une hypothèse. Deux autres lectures au moins existent, et ton travail est de les départager par des comptes :

- **le contre-coup est un remède** : un coup suivi d'un contre-coup glisse moins longtemps qu'un coup laissé seul ;
- **le contre-coup est un symptôme** : un zigzag autour de la ligne, qui ne réduit rien (le travers bas de Sacha viendrait d'ailleurs : des
  coups plus courts, des erreurs plus petites au départ, une autre ligne) ;
- **le contre-coup est une réaction ordinaire**, donnée après avoir vu la glissade, comme le ferait le bot, seulement plus souvent.

## Les données déjà là

- **Sacha** : 16 parties au clavier (`ml/bot/etalon/`), et **les bots** (48 parties chacun, mêmes graines) : tout se lit par
  `ml/ecurie/etude/delai-de-la-main/commun-delai.js` (`parties(p)`, `ECHELLE`, `tranche`, `kappa`, `intervalle`, et `C` = les outils de
  `ml/ecurie/etude/murs-des-maps-fermees/commun.js` : `lire`, `palierAuTemps`, `vCroisiere`). Reprends-le par `require`, ne le recopie pas.
  `mesurer.js` du même dossier montre comment les coups, leur durée et leur inversion ont été comptés (rubrique `dosage`).
- Les deux pilotes « prévoit » en courses naturelles : `ml/ecurie/etude/delai-de-la-main/naturel/parties/{prevoit-20,prevoit-40}/` ; le
  témoin : `ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin/`. `naturel/analyser-naturel.js` montre le compte du travers.
- **Le format** : un échantillon toutes les 0,11 à 0,12 s ; colonnes `t r m s lat h kmh vm st sv doigt steer nit drift dessous x y z`
  (`steer` = le volant LISSÉ, `m` = 0 au sol, `lat` = écart à l'axe). **Pour les bots seulement**, le fichier porte aussi `touches` : les
  vrais appuis, `[image, "G"|"D"|"N", 1|0]`, à 60 images par seconde. Sacha n'a pas ce journal : ses coups ne se lisent que sur le volant lissé
  (un coup lu dure 2 à 3 images de plus que l'appui ; durées à un échantillon près). **Étalonne ta lecture** : sur les bots, compare les coups
  et contre-coups lus sur le volant lissé à ceux du journal des touches (combien de vrais contre-coups la lecture voit, manque ou invente),
  et écris cette finesse à côté de chaque chiffre tiré des parties de Sacha.
- **La main du bot** : `ml/bot/doigts.js` (le profil `MAIN_CLAVIER` : réaction du volant 120 / 200 / 320 ms, suivi retardé de 150 ms, coups
  de 70 / 130 / 300 ms, repos, `inversion` ; les lignes 99 à 112 disent ce qui a été mesuré chez les joueurs le 25/11 ; vers la ligne 413 la
  main coupe un coup quand l'ordre s'inverse, réglage `contre`). **Le cerveau** : `ml/evolution/modele.js` (la loi de volant au sol vers la
  ligne 272) ; ce qu'il perçoit : `ml/bot/yeux.js`. `ml/bot/appuis.js` compare déjà la main d'un bot à celle des joueurs.

## Les trois questions, dans cet ordre

1. **Qu'est-ce qu'un contre-coup de Sacha, et à quoi sert-il ?** Aux paliers 4 à 15, au sol.
   - Après un coup dans un sens : dans quelle part des cas le coup suivant part de l'autre côté, et au bout de combien de temps (du relâché
     du premier au départ du second) ? La distribution, pour Sacha, le témoin et les pilotes de l'échelle. Pour le témoin, donne-la aussi au
     journal des touches. Un contre-coup de Sacha arrive-t-il trop tôt pour être une réaction à une glissade vue (le bot : 0,15 s de retard de
     vue + 0,2 s de réaction) ? Dis ce que la finesse de la lecture permet d'affirmer, et rien de plus.
   - Ce que fait la caisse : la vitesse de côté avant le coup, à son plus fort, après le contre-coup ; la durée de la glissade ; le
     contre-coup tombe-t-il avant ou après le plus fort de la glissade ?
   - **La comparaison qui départage, à l'intérieur d'un même pilote** : les coups de Sacha suivis d'un contre-coup contre ses coups laissés
     seuls, à situation voisine (écart à l'axe, vitesse, courbure de la route, palier) : le temps en travers dans la seconde qui suit, le plus
     grand écart atteint, une sortie par le bord dans les 2 s. Même comparaison pour le témoin (il contre 29 % de ses coups). Si un coup
     contré ne glisse pas moins qu'un coup seul, chez l'un comme chez l'autre, le contre-coup n'est pas un remède : écris-le.
   - **D'où vient le travers de chacun** : partage le temps en travers de Sacha et du témoin selon ce qui le précède (un coup seul, un coup
     contré, deux coups du même côté à la suite, aucun coup : un virage tenu). Où est l'écart de 6 points entre eux ?
   - Classe les trois lectures (remède, symptôme, réaction ordinaire) : « établie », « dans le bon sens », « rien de visible », « contredite ».
     16 parties : un intervalle par tirage des parties à côté de chaque chiffre de Sacha.
2. **Que fait le bot au même endroit, et pourquoi ?** Par la lecture du code, puis par le journal des touches du témoin. Est-il vrai que
   l'ordre de volant du cerveau, au sol, ne tient pas compte des coups déjà envoyés et pas encore vus ? Que fait la main d'un ordre qui
   s'inverse pendant un coup (`contre`, `inversion`, repos) ? Combien de temps passe, chez le témoin, entre le départ d'un coup et le
   contre-coup qui le suit ? Cite les lignes. Si l'hypothèse est fausse (le bot en tient déjà compte), écris-le : c'est un résultat.
3. **Une règle, la main restant la même.** Une règle, deux pilotes au plus (deux forces de la même règle), seulement si les questions 1 et 2
   la désignent. Elle s'écrit dans une copie du texte du pilote témoin (`ml/ecurie/etude/echelle-de-bots/handicap-essai/pilotes/temoin.js`),
   comme l'a fait `ml/ecurie/etude/delai-de-la-main/fabriquer.js` : par exemple, le cerveau garde en mémoire ses derniers ordres de volant et
   corrige l'état perçu de l'effet qu'ils auront, ou il prévoit le contre-coup au moment où il ordonne le coup. **Interdit** : raccourcir la
   réaction, retirer les coups brefs ou le suivi retardé, dépasser les limites `HUMAIN`, toucher à `ml/bot/`. Prouve que le profil de la main
   de tes pilotes est le même objet que celui du témoin.
   - **Avant toute course** : `prediction.md`, avec l'heure lue à l'horloge (`date +%H:%M`), la règle, et tes paris chiffrés pour les 48
     graines (le travers aux paliers 4 à 15, la part des coups contrés au journal des touches, le palier moyen).
   - **Un essai de bon fonctionnement, pas une preuve** : 12 courses naturelles au plus (les graines 6000000 + 37 × i, i = 0 à 5, pour chaque
     pilote), par `node ml/ecurie/etude/delai-de-la-main/naturel/course.js --pilote <fichier> --nom <nom> --graine <N> --sortie <fichier.json.gz>`
     (depuis la racine du dépôt ; des chemins relatifs, jamais `/c/...` ; trois à la fois au plus ; une course dure 1 à 4 minutes). Vérifie
     que le pilote roule, que sa part de coups contrés au journal des touches a bougé, que ses coups restent ceux d'une main humaine (coups
     par minute, durées, écarts : contre le témoin et contre Sacha), et donne le travers sur ces 6 graines contre le témoin sur les mêmes
     graines. **Six graines ne prouvent rien : écris-le.** Le verdict se fera sur les 48 graines, par la session principale, sans jeton :
     prépare-le. Écris `juger.js`, qui applique `prediction.md` aux dossiers `parties/<pilote>/<graine>.json.gz` (même compte du travers que
     `naturel/analyser-naturel.js`, différence contre le témoin graine par graine, intervalle à 99 % par tirage des graines), et qui marche
     avec 6 graines comme avec 48.
   - Si les questions 1 et 2 ne désignent aucune règle, écris-le et arrête-toi là : c'est un résultat.

## Ce que tu produis, dans `ml/ecurie/etude/contre-coups/` (dossier neuf)

- **`LISEZ-MOI.md`. Écris-en une première version dès que le premier compte de la question 1 est fait, et tiens-la à jour après chaque
  compte** : deux agents ont déjà touché leur plafond de dépense avant d'écrire leur compte rendu. Plan : « En une minute » ; les trois
  questions ; « ce que cela ne dit pas » ; chaque affirmation chiffrée avec la commande qui la redonne. Français simple, pour un jury qui ne
  code pas ; un mot du métier expliqué en une demi-phrase la première fois.
- Tes scripts (commentés en français, `/* … */`, jamais de `//` en milieu de ligne), leurs sorties dans `sorties/`, `prediction.md`,
  `juger.js`, tes pilotes dans `pilotes/`, les parties de l'essai dans `parties/<pilote>/<graine>.json.gz`.

## Les règles strictes

- **Le jeu ne change pas** : rien dans `code/`, `VERSION PRINCIPALE/`, `ml/bot/`, `ml/reel/`, `ml/evolution/`. Tu n'écris QUE dans ton
  dossier. Tu ne modifies aucun fichier existant.
- Tu n'arrêtes aucun processus. Tu ne lances ni `banc.js`, ni `evoluer.js`, ni `chaine.js`, ni `boucle.js`, ni aucune épreuve à palier imposé.
  12 courses au plus, et aucune autre. Pour attendre des courses, une seule commande qui dort, pas une lecture toutes les trente secondes.
- **Aucun commit**, aucune commande git qui écrit.
- Une affirmation sans compte ne va pas dans le LISEZ-MOI ; un « n sur N » ou un intervalle à côté de chaque taux. Si l'échantillon est
  trop petit, écris-le. Ne présente pas une impression comme un fait. Une heure écrite est une heure lue à l'horloge.
- Ménage ton budget : des scripts qui rangent leurs chiffres dans `sorties/` et n'affichent que quarante lignes ; ne lis jamais un fichier
  de parties à l'écran. Vise 3 $ pour la question 1, 0,5 $ pour la question 2, 1,5 $ pour la question 3, et **garde 1 $** pour finir le
  LISEZ-MOI et ton rapport.
- **Le dépôt est public.** Aucune clé, aucune adresse e-mail, aucun nom de PC, aucun détail de famille ou de logement, aucun nom d'école.
  Les deux PC : « le Xeon » (celui-ci) et « le Ryzen ». Les prénoms : Sacha, Léo ; « la session principale » pour celle qui t'a lancé.
- Français partout.

Ton rapport final : douze lignes au plus : le classement des trois lectures et ce qui le prouve, ce que fait le bot, la règle écrite ou la
raison de ne pas en écrire, le résultat de l'essai de bon fonctionnement, ce qui reste incertain.
