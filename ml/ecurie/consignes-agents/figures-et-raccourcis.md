# Consigne : pourquoi les bots prennent quatre fois moins de raccourcis que les joueurs, et deux fois moins de figures payées

(30/11/2026, 3 h 37, complétée à 3 h 39, session principale. Agent sans écran, payé sur la clé d'API. Sacha a dit « oui » à la question « Je
lance cette étude sur la clé d'API (8 $ au plus) : oui, ou pas maintenant ? » : ce travail prend 8 $ au plus.)

## Le contexte

Sacha, le 30/11 : « on s'en fou si les bot jouent pas exactement comme moi tant qu'il font des figure dans les air et prennent des racourcis ».
Le but ne change pas : un bot par palier de moteur, qui n'y meurt presque pas, sans réflexes surhumains (la main du bot garde les délais d'un
humain). Ce qui change : on ne cherche plus à copier la main de Sacha. On juge un bot à ce qu'il fait : ses figures, ses raccourcis, son palier.

**Les deux idées de Sacha, données avec son oui (30/11, 3 h 39)** : « ca manque de bot qui aurait l'air de s'enuyer quand la route est normal
et qui du coup se mettrai a sortir expres de la route pour faire des figure on pourrait aussi mettre comme objectif de garder remplie la barre
de flow ». Deux choses à en tirer : (a) un bot qui, sur une route sans difficulté, sort exprès pour faire des figures, sans attendre un
raccourci ; (b) un but simple pour le cerveau : tenir pleine la barre de flow (`code/gameplay/sensations-flow.js`, à lire sans y toucher ; le
bot la voit : `flow` et `flowNiveau` dans `ml/bot/yeux.js`, ligne 71). Lis ce qui la remplit et ce qui la vide avant de compter quoi que ce soit.

**Lis d'abord** (5 minutes) : `ml/ecurie/etude/figures-et-raccourcis/LISEZ-MOI.md` et `sorties/face-aux-joueurs.txt` du même dossier. Ce qu'ils
établissent, sur 14 parties de joueurs au clavier de plus de 60 s et 48 courses naturelles par pilote :

| par minute de jeu | joueurs | témoin (c0025) | `copie-15` | main machine |
|---|---|---|---|---|
| raccourcis (une pose qui gagne 60 m de piste ou plus) | 3,1 | 0,8 | 0,8 | 0,9 |
| figures payées | 5,0 | 2,4 | 2,4 | 2,1 |
| part du temps en l'air | 29 % | 20 % | 19 % | 12 % |
| hauteur médiane d'un vol posé | 41 m | 8 m | 12 m | 8 m |

La main machine (aucun délai, palier 24 sur ses bonnes courses) ne coupe pas plus que le témoin : l'écart ne vient donc pas de la main. Il
vient de ce que le cerveau choisit. Ce cerveau a été écrit prudent le 26/11 : ses réglages `racc*` et `fig*` (`ml/ecurie/pilote-voltige.js`,
lignes 55 à 94, avec les mesures qui les ont motivés) et `raccCartes:{grotte:0,canyon:0,jade:0}` lui interdisent toute sortie voulue dans trois
maps. Une note du code dit : « Les joueurs, eux, y coupent (grotte : 5 raccourcis par minute) ».

## Les données déjà là

- **Les joueurs** : `ml/bot/etalon/` (se lit par `partiesJoueurs` de `ml/bot/mesures.js` ; `ml/bot/ressemblance.js` montre le filtre « clavier »
  et les quinze mesures d'une partie ; `ml/bot/voltige.js`, `volsDe(partie)` : chaque vol avec sa durée, sa hauteur, son gain de piste, ses
  figures, sa pose ou sa mort). Chaque partie porte ses routes (`routes[i].P` : les points de la piste) : on sait où le joueur a décollé.
- **Les bots**, 48 courses naturelles chacun, mêmes graines (6000000 + 37 × i), partie complète dans `<graine>.json.gz` (`{resultat, partie,
  touches}`) : le témoin `ml/ecurie/etude/echelle-de-bots/handicap-essai/parties/temoin/`, la main machine `…/handicap-essai/parties/machine/`,
  `copie-15` `ml/ecurie/etude/contre-coups/parties/copie-15/`. Les textes des pilotes : `…/handicap-essai/pilotes/temoin.js` et `machine.js`.
- **Le format d'une partie** : colonnes `t r m s lat h kmh vm st sv doigt steer nit drift dessous x y z` (`m` = 0 au sol, 1 ou 2 en l'air ;
  `r` = le numéro de la route), événements `ev` : `decol`, `fig`, `pose`, `figure_payee`, `route`, `mort`.
- **Rejouer une course** (une seule à la fois compte pour une ; 1 à 4 minutes) : `node ml/ecurie/etude/delai-de-la-main/naturel/course.js
  --pilote <fichier> --nom <nom> --graine <N> --sortie <fichier.json.gz>`, depuis la racine du dépôt, chemins relatifs, jamais `/c/...`.

## Les trois questions, dans cet ordre

1. **Où et comment les joueurs coupent et font leurs figures, et ce que fait le bot au même genre d'endroit.** Map par map (nuages, ville,
   grotte, jade, canyon, espace) et par tranche de palier.
   - Les joueurs : raccourcis par minute, gain de piste, durée et hauteur du vol, d'où ils partent (dans un virage ? par quel bord ? à quelle
     vitesse ?), figures par vol, part des vols posés, **et ce que cela leur coûte : morts par raccourci tenté, morts en vol par minute**.
   - Le témoin et la main machine : les mêmes comptes. Dans quelles maps l'écart se fait-il ? Combien de l'écart total vient des trois maps
     interdites (`raccCartes`), combien des maps permises ?
   - **L'entonnoir du bot, dans les maps permises** : combien de fois par minute le cerveau regarde une sortie, combien de sorties passent
     chacun de ses filtres (`raccVirage`, `raccGain`, `raccAxe`, `raccTmin`, `raccTmax`, `raccChute`, `raccAir`, `raccBord`, `raccAttente`,
     `raccJumeau`, `permis`), combien il en engage, combien se posent. Quel filtre écarte le plus de sorties que les joueurs, eux, prennent ?
     Pour le compter, rejoue quelques courses avec un pilote qui tient un journal de ses décisions (une copie du texte du témoin, dans ton
     dossier) : **vérifie d'abord qu'elle rend la même course que le témoin sur une graine** (mêmes empreintes).
   - Les figures : un bot fait-il moins de figures parce qu'il vole moins, ou moins par vol à vol égal (durée, hauteur) ? Sépare les deux.
   - **Les sorties « pour le plaisir »** (l'idée (a) de Sacha) : chez les joueurs, quelle part des vols part d'une route sans difficulté (peu
     de courbure sur 400 m, large, pas de couloir) et ne gagne presque pas de piste, mais porte des figures ? Combien par minute, de quelle
     durée, à quelle hauteur, et combien finissent par une mort ? Le bot en fait-il (son cerveau ne regarde les sorties que dans un virage :
     `raccVirage`) ?
   - **La barre de flow** (l'idée (b)) : ce qui la remplit et ce qui la vide, d'après le code du jeu. Les parties ne la gardent pas : dis si
     elle se recalcule depuis une partie (événements `figure_payee`, `pose`, pièces, temps) et avec quelle finesse ; sinon, ton pilote à
     journal note `flow` et `flowNiveau` à chaque décision sur les courses que tu rejoues. Le témoin : quelle part du temps la barre est-elle
     pleine, à quel niveau roule-t-il, et qu'est-ce qui la lui fait perdre ?
2. **Ce que coûte l'audace au bot.** Avec ce que dit la question 1 : si le bot coupait aussi souvent que les joueurs dans les maps permises,
   combien de morts de plus, d'après ses propres vols (part de ses raccourcis engagés qui finissent par une mort, contre celle des joueurs) ?
   Les joueurs meurent-ils moins par raccourci parce qu'ils choisissent mieux la sortie, ou parce qu'ils se rattrapent mieux en l'air ? Dis ce
   que 14 parties permettent d'affirmer, et rien de plus.
3. **Deux pilotes au plus, une règle chacun.** Choisis d'après les questions 1 et 2 parmi : « l'ennui » (sur une route sans difficulté, quand
   la jauge d'air et la barre de flow le permettent, le bot sort exprès, fait ses figures et revient se poser : l'idée (a) de Sacha, à
   essayer en premier si le compte des morts ne l'interdit pas) ; « tenir le flow » (le bot cherche le prochain geste qui remplit la barre
   quand elle baisse : l'idée (b)) ; desserrer le filtre qui coûte le plus de raccourcis pour le moins de morts ; rouvrir une map interdite ;
   lancer plus de figures par vol. Elle s'écrit dans une copie du texte du pilote
   témoin, comme `ml/ecurie/etude/contre-coups/fabriquer.js`. **Interdit** : toucher à la main (réaction, coups brefs, suivi retardé, limites
   `HUMAIN`), toucher à `ml/bot/`. Prouve que le profil de la main de tes pilotes est le même objet que celui du témoin.
   - **Avant toute course d'essai** : `prediction.md`, avec l'heure lue à l'horloge (`date +%H:%M`), la règle, et tes paris chiffrés pour les
     48 graines : raccourcis par minute, figures payées par minute, palier moyen, morts en vol par minute, et la part du temps où la barre
     de flow est pleine si elle se mesure depuis une partie. La règle de jugement, écrite
     d'avance : la règle « passe » si les raccourcis ou les figures payées montent nettement (intervalle à 99 % de la différence contre le
     témoin, graine par graine, tout entier au-dessus de zéro) **sans que le palier moyen baisse nettement** ; sinon « rien de net » ou
     « coûte du palier ».
   - **Un essai de bon fonctionnement, pas une preuve** : 12 courses naturelles au plus (i = 0 à 5 pour chaque pilote), trois à la fois au plus.
     **Six graines ne prouvent rien : écris-le.** Le verdict se fera sur les 48 graines, par la session principale, sans jeton : écris
     `juger.js`, qui applique `prediction.md` aux dossiers `parties/<pilote>/<graine>.json.gz` et marche avec 6 graines comme avec 48.
   - Si les questions 1 et 2 ne désignent aucune règle, écris-le et arrête-toi là : c'est un résultat.

## Ce que tu produis, dans `ml/ecurie/etude/figures-et-raccourcis/`

- **`LISEZ-MOI.md`** : il existe déjà (la mesure de départ, par la session principale). **Ajoute ta partie sous un titre à toi dès que le
  premier compte de la question 1 est fait, et tiens-la à jour après chaque compte** : deux agents ont déjà touché leur plafond de dépense
  avant d'écrire leur compte rendu. Plan : « En une minute » ; les trois questions ; « ce que cela ne dit pas » ; chaque affirmation chiffrée
  avec la commande qui la redonne. Français simple, pour un jury qui ne code pas ; un mot du métier expliqué en une demi-phrase la première fois.
- Tes scripts (commentés en français, `/* … */`, jamais de `//` en milieu de ligne), leurs sorties dans `sorties/`, `prediction.md`,
  `juger.js`, tes pilotes dans `pilotes/`, les parties de l'essai dans `parties/<pilote>/<graine>.json.gz`.

## Les règles strictes

- **Le jeu ne change pas** : rien dans `code/`, `VERSION PRINCIPALE/`, `ml/bot/`, `ml/reel/`, `ml/evolution/`, `ml/ecurie/pilote-voltige.js`. Tu
  n'écris QUE dans ton dossier. Tu ne modifies aucun autre fichier existant.
- Tu n'arrêtes aucun processus que tu n'as pas lancé. Tu ne lances ni `banc.js`, ni `evoluer.js`, ni `chaine.js`, ni `boucle.js`, ni aucune
  épreuve à palier imposé. 20 courses au plus en tout (le journal des décisions et l'essai compris), et aucune autre. Pour attendre des
  courses, une seule commande qui dort, pas une lecture toutes les trente secondes. À la fin, aucun de tes processus ne tourne encore.
- **Aucun commit**, aucune commande git qui écrit.
- Une affirmation sans compte ne va pas dans le LISEZ-MOI ; un « n sur N » ou un intervalle à côté de chaque taux. Si l'échantillon est
  trop petit, écris-le. Ne présente pas une impression comme un fait. Une heure écrite est une heure lue à l'horloge.
- Ménage ton budget : des scripts qui rangent leurs chiffres dans `sorties/` et n'affichent que quarante lignes ; ne lis jamais un fichier
  de parties à l'écran. Vise 3 $ pour la question 1, 1 $ pour la question 2, 3 $ pour la question 3, et **garde 1 $** pour finir le
  LISEZ-MOI et ton rapport.
- **Le dépôt est public.** Aucune clé, aucune adresse e-mail, aucun nom de PC, aucun détail de famille ou de logement, aucun nom d'école.
  Les deux PC : « le Xeon » (celui-ci) et « le Ryzen ». Les prénoms : Sacha, Léo ; « la session principale » pour celle qui t'a lancé.
- Français partout.

Ton rapport final : douze lignes au plus : où se fait l'écart (maps, filtres), ce que coûte l'audace, la règle écrite ou la raison de ne pas en
écrire, le résultat de l'essai de bon fonctionnement, ce qui reste incertain.
