# Le délai de la main : comment Sacha tient les paliers 15 à 20 avec une vraie main (29/11/2026)

Écrit par un agent sans écran lancé par la session principale, à partir de 20 h 26 (heure lue à l'horloge du Xeon). Rien n'a changé dans le jeu ;
tout est dans ce dossier. Aucun commit.

## Relu par la session principale (29/11, 21 h 30)

- Tous les scripts de ce dossier ont été relancés : leurs sorties sont identiques, au caractère près, à celles que l’agent a laissées.
- Ses deux chiffres « établis » ont été recomptés par un autre code (`controle.js`, `sorties/controle.txt`) : sorties mortelles 10 sur 223 pour Sacha,
  43 sur 445 pour le témoin ; maps fermées 5 sur 95 contre 32 sur 200 ; temps en travers 6,3 % contre 11,9 % (l’agent : 11,5 %, sa définition
  du temps au sol diffère un peu). Les comptes tiennent.
- **Réserve sur le mot « établie »** : tout repose sur 16 parties et 10 sorties mortelles de Sacha ; six explications et plusieurs découpages ont
  été regardés sur les mêmes parties ; et l’autopsie de la nuit (`../murs-des-maps-fermees/`), qui disait déjà que Sacha survit à ses sorties dans
  la grotte, lisait en grande partie ces mêmes parties : ce n’est pas une seconde preuve. À lire comme « le plus gros écart mesuré », pas comme un fait acquis.
- **La suite, sans jeton, est faite** (`naturel/LISEZ-MOI.md`, 22 h) : 96 courses naturelles des deux pilotes sur les 48 graines du témoin.
  **La règle ne réduit pas le travers** (11,9 % pour `prevoit-20`, comme le témoin ; 14,2 % pour `prevoit-40`) et le palier atteint ne bouge pas
  (6,7 contre 6,9). Le « 22 % de morts en moins » de l’épreuve, plus bas, était du hasard.

## Rien ne tourne plus

L'épreuve (lancée à 20 h 38, finie vers 21 h 23) : pour chaque pilote `p` (`prevoit-20`, `prevoit-40`),
`node ml/ecurie/etude/niveaux-par-palier/jouer.js --pilote ml/ecurie/etude/delai-de-la-main/pilotes/<p>.js --dossier ../delai-de-la-main/essai/<p>-a --paliers 5,7 --de 0 --n 16 --etiquette <p>`
(et `-b` avec `--paliers 9,11`), quatre à la fois ; journaux `essai/journal-*.txt`. Le verdict se refait par
`node ml/ecurie/etude/delai-de-la-main/juger.js` (règle dans `prediction.md`, écrite à 20 h 37, avant la première épreuve).

## En une minute

- **Ce qui sépare le plus Sacha du témoin** (le bot c0025 avec la main « clavier », aux délais d'un humain), paliers 4 à 15 ensemble : Sacha ne
  meurt **pas** moins parce qu'il sort moins de la route (il sort **plus** : 11,0 sorties par le bord par minute au sol contre 9,4) mais parce
  qu'**une sortie le tue deux fois moins souvent** : 10 sur 223 (4,5 %) contre 43 sur 445 (9,7 %). L'écart est tout entier dans les maps fermées
  (grotte, canyon, ville : 5 sur 95 contre 32 sur 200) ; dans les maps ouvertes c'est pareil (5 sur 128 contre 11 sur 245). Le mécanisme de
  cette survie n'est pas identifié.
- **Au sol, Sacha roule deux fois moins « en travers »** (la caisse glisse de côté à plus de 0,35 fois sa vitesse) : 6,3 % du temps au sol contre
  11,5 %, dans chaque tranche de paliers. C'est la seule mesure qui sépare Sacha du témoin **et** bouge dans le même sens le long de l'échelle.
- **Son volant part plus tôt** (aucun retard sur la route contre 0,15 s ; 0,2 s plus tôt au début des virages) et **repart deux fois plus souvent
  en sens inverse** (49 % des coups contre 29 %). Mais raccourcir la réaction du bot ne déplace ni l'une ni l'autre mesure.
- **Il ne ralentit pas** : il roule plus vite que le témoin (1,47 contre 1,36 fois la croisière du palier), nitro allumée 74 % du sol contre 59 %.
- **La règle essayée** (une seule, à deux forces) : le cerveau vise depuis la place où sera la caisse 0,2 s (ou 0,4 s) plus tard. La main ne
  change pas (profil identique : `sorties/fabriquer.txt`).
- **Le résultat de l'épreuve : rien de net.** Paliers 5, 7, 9 et 11 ensemble : `prevoit-20` 0,68 mort par minute (43 en 63,1 min), contre
  0,87 pour c0025 (44 en 50,6 min) : 22 % de moins, p = 0,15 ; `prevoit-40` 0,84 (54 en 64,1 min), p = 0,48. Aucun candidat.
- **Ce qui reste à chercher** : pourquoi une sortie par le bord tue Sacha deux fois moins dans la grotte, le canyon et la ville. C'est là qu'est
  l'essentiel de l'écart mesuré, et cette étude ne l'explique pas.

## 1. Que fait Sacha que le témoin ne fait pas, au sol, à palier égal ?

**Les données.** Sacha : 16 parties au clavier de `ml/bot/etalon/` (lues par `partiesJoueurs` de `ml/bot/mesures.js`, celles au doigt de Léo
écartées). Les bots : 48 parties chacun, mêmes graines, de l'essai du handicap et de la main décomposée. Aucune course jouée pour cette question.
**Le temps roulé est petit chez Sacha** : 10,8 minutes aux paliers 4 à 6, 7,9 aux paliers 7 à 9, 5,4 aux paliers 10 à 12, 5,4 aux paliers 13 à 15
(4, 2, 1 et 4 morts). Le témoin n'a que 1,5 minute aux paliers 13 à 15 et 0,3 minute au-delà : **au-delà du palier 12, la comparaison avec le
témoin ne se fait pas** ; les tranches sont donc aussi mises ensemble (paliers 4 à 15 : 29,5 minutes de Sacha, 64,6 du témoin).
**Les intervalles** (entre crochets) sont à 95 %, par tirage des parties avec remise (1000 tirages) : avec 16 parties pour Sacha, ils sont
larges.

**L'échelle des bots** (palier moyen atteint) : main lente 4,9 → témoin 6,9 → réaction divisée par deux (`reaction-50`) 9,7 → réaction à zéro
(`reaction-0`) 10,2 → sans coups de volant brefs (`sans-coups`) 10,8 → main machine 22,3.

Paliers 4 à 15 ensemble (`sorties/resume.txt` ; tranche par tranche dans le même fichier et dans `sorties/mesures.txt`) :

| mesure | Sacha | main lente | témoin | réaction 50 | réaction 0 | sans coups | machine | verdict |
|---|---|---|---|---|---|---|---|---|
| décalage du volant sur la route (s ; négatif = en retard) | 0,00 [−0,06 ; 0,05] | −0,15 | −0,15 [−0,18 ; −0,13] | −0,15 | −0,31 | −0,07 | −0,09 | dans le bon sens |
| départ du volant avant un virage (s, moyenne) | −0,72 [−0,80 ; −0,64] | −0,50 | −0,51 [−0,56 ; −0,46] | −0,47 | −0,50 | −0,66 | −0,63 | dans le bon sens |
| part du sol au-delà de 0,7 demi-largeur | 7,6 % [6,4 ; 9,1] | 8,5 % | 9,4 % [8,7 ; 10,1] | 9,1 % | 9,7 % | 3,8 % | 4,0 % | dans le bon sens, faible |
| vitesse / croisière du palier | 1,47 [1,45 ; 1,49] | 1,38 | 1,36 [1,34 ; 1,39] | 1,37 | 1,38 | 1,55 | 1,59 | contredite (il va plus vite) |
| nitro allumée au sol | 74 % [71 ; 76] | 59 % | 59 % [57 ; 61] | 62 % | 60 % | 72 % | 75 % | contredite |
| durée d'un coup de volant lu (s) | 0,20 [0,195 ; 0,203] | 0,25 | 0,24 [0,237 ; 0,252] | 0,23 | 0,23 | 0,16 | 0,14 | suit l'échelle (réglage de la main) |
| coups qui repartent de l'autre côté | 49 % [46 ; 53] | 29 % | 29 % [28 ; 30] | 28 % | 28 % | 25 % | 18 % | style de Sacha, pas le niveau |
| temps au sol en travers | 6,3 % [5,4 ; 7,3] | 11,7 % | 11,5 % [10,6 ; 12,6] | 11,0 % | 10,6 % | 2,3 % | 0,9 % | **établie** |
| sorties par le bord par minute au sol | 11,0 [10,2 ; 12,1] | 9,1 | 9,4 [8,5 ; 10,4] | 9,3 | 8,8 | 4,6 | 2,2 | contredite (il sort plus) |
| part des sorties mortelles | 4,5 % (10/223) [2,4 ; 7,8] | 12,0 % | 9,7 % (43/445) [7,9 ; 12,2] | 5,8 % | 6,2 % | 12,5 % | 5,1 % | **établie** |

Explication par explication :

- **L'avance : dans le bon sens.** Le décalage est celui où la corrélation entre le volant et la courbure de la route à l'endroit où sera la
  caisse est la plus forte, cherché de −1 à +1 s par pas de 0,05 s, la route étant interpolée entre ses points (un tous les 20 m). La mesure
  n'est donc pas limitée aux 0,11 s d'un échantillon, mais elle n'a de sens que sur des milliers d'échantillons mis ensemble : tranche par
  tranche, l'intervalle de Sacha fait 0,3 s de large. Le volant de Sacha suit la route sans retard (0,00 s), celui du témoin avec 0,15 s de
  retard. Au début d'un virage (la courbure passe sous un rayon de 290 m après avoir été presque droite ou de l'autre sens : 235 virages chez
  Sacha, 545 chez le témoin), le volant de Sacha passe 0,3 dans le sens du virage 0,72 s avant que la caisse y arrive, celui du témoin 0,51 s
  avant ; centre du volant donné : + 0,21 s contre + 0,30 s. **Mais l'échelle ne suit qu'à moitié** : retirer la réaction du bot (− 200 ms)
  ne fait pas partir son volant plus tôt (− 0,50 s), et son décalage empire (− 0,31 s) ; seuls les pilotes sans coups brefs (sans coups,
  machine) partent plus tôt. Le moment où le volant part dépend donc surtout de la loi du cerveau, pas du délai de la main.
- **Le placement : dans le bon sens, faible.** Sacha passe un peu moins de temps près du bord (7,6 % contre 9,4 %, intervalles qui se touchent) ;
  dans la seconde avant un virage, il est à peine plus à l'intérieur (+ 0,015 demi-largeur contre − 0,035). L'échelle ne bouge qu'aux deux
  derniers pilotes.
- **La vitesse : contredite.** Sacha roule plus vite que le témoin et garde plus la nitro, y compris dans la seconde avant un virage (1,50 contre
  1,44 fois la croisière ; nitro 76 % contre 63 %). Il ne freine pas : variation de vitesse sur les 2 s d'avant + 2 % contre + 9 %. Il ne
  compense pas en ralentissant. Le drift (glisse provoquée) est quasi absent chez tous (0,1 % du sol).
- **Le dosage : établie pour le travers.** Sacha roule en travers 6,3 % du temps au sol contre 11,5 % ; tranche par tranche 7,0 / 7,2 / 4,8 /
  4,9 % contre 10,3 / 11,7 / 16,6 / 17,6 % (le témoin empire en montant, Sacha non ; aux paliers 13 à 15 le témoin n'a que 6 parties). L'échelle
  suit : 11,7 → 11,5 → 11,0 → 10,6 → 2,3 → 0,9 %. Ses coups de volant lus sont plus courts (0,20 s contre 0,24 s ; l'échelle suit aussi, mais
  c'est un réglage de la main, interdit ici) et **repartent bien plus souvent de l'autre côté** (49 % contre 29 % ; changements de sens de la
  glisse 1,29 par seconde contre 0,92) : des contre-coups qui arrêtent la glissade. Ce dernier trait va **à l'inverse** de l'échelle (machine :
  18 %) : c'est la façon de faire de Sacha, pas ce qui fait le niveau d'un bot.
- **Le rattrapage : établie. Il survit mieux à ses sorties, il ne sort pas moins.** Une sortie par le bord est comptée mortelle si une mort
  suit avant la pose suivante (8 s au plus). Toutes les morts du témoin aux paliers 4 à 15 suivent une sortie par le bord (43 sur 43). Le rythme
  des morts se décompose donc en « sorties par minute × part mortelle » : Sacha 11,0 × 4,5 %, le témoin 9,4 × 9,7 %. Test exact de Fisher à un
  côté (il traite chaque sortie comme indépendante, il est donc optimiste ; l'intervalle par tirage des parties est la mesure prudente) :
  toutes maps p = 0,012 ; maps fermées (grotte, canyon, ville) 5/95 contre 32/200, p = 0,006 ; maps ouvertes 5/128 contre 11/245, p = 0,51 ;
  sorties à plus de 0,35 de travers 6/136 contre 36/306, p = 0,009 (`sorties/tests.txt`). **À angle de sortie égal, Sacha survit mieux** ; son
  angle de sortie n'est presque pas plus petit (médiane 0,41 contre 0,47). Ce qui fait la différence dans les maps fermées **n'est pas
  identifié** : le vol mortel dure 0,5 à 1 s (médiane), presque pas de temps pour se rattraper en l'air ; en vol, le volant de Sacha tire vers la
  route 17 % du temps contre 45 % pour le témoin, mais chez le témoin cela ne sépare pas les sorties mortelles des autres (42 % contre 45 %).
  L'échelle ne suit pas proprement (12,0 / 9,7 / 5,8 / 6,2 / 12,5 / 5,1 %) : les bots forts gagnent surtout en **sortant moins** (sans coups
  4,6, machine 2,2 sorties par minute), pas en survivant mieux.
- **L'exposition : rien de visible.** La part mortelle de Sacha, map par map, appliquée au mélange de maps du témoin, donne encore 4,5 %
  (`sorties/sorties-de-route.txt`). Map par map (mortelles / sorties) : canyon 2/15 contre 7/26, grotte 2/42 contre 13/77, ville 1/38 contre
  12/97, nuages 1/30 contre 4/35, espace 1/56 contre 4/109, jade 3/42 contre 3/101. Petits nombres : seul l'ensemble des maps fermées compte.

**Classement.** *Établie* : le rattrapage (une sortie tue Sacha deux fois moins, l'écart est dans les maps fermées) et le travers (deux fois
moins de temps en travers ; c'est la mesure qui suit l'échelle). *Dans le bon sens* : l'avance (son volant part plus tôt, mais l'échelle ne la
relie pas au délai de la main) et le placement (faible). *Contredite* : la vitesse (il roule plus vite) et « il sort moins de la route » (il
sort plus). *Rien de visible* : l'exposition. L'hypothèse « il compense le délai en agissant plus tôt » n'est donc ni prouvée ni réfutée : il
agit plus tôt, mais ce qui le sépare le plus du témoin est de survivre aux sorties, et ce mécanisme-là reste inconnu.

## 2. La règle donnée au bot

La question 1 désigne un geste que la règle de Sacha permet de copier : **arrêter la glissade avant qu'elle ne devienne un travers**, en agissant
tôt. La règle qui le traduit dans le cerveau, sans toucher la main, est la piste n° 2 des murs : **viser depuis la place où sera la caisse**.
Au sol, le cerveau envoie à la main une ligne (l'écart à l'axe visé) ; la main la suit avec un état du jeu vieux de 0,15 s et un ordre parti
0,2 s après la décision. La règle retire de la ligne le glissement de côté prévu pendant TAU secondes (vitesse × sinus du cap de la caisse par
rapport à la route) ; la correction ne pousse jamais la ligne au-delà de la bande permise du témoin plus loin que la ligne du témoin elle-même.
Dans la loi de la main, cela revient à donner 1,2 fois (TAU = 0,2 s) ou 1,4 fois (TAU = 0,4 s) plus de poids au cap de la caisse.

- `pilotes/prevoit-20.js` : TAU = 0,2 s ; `pilotes/prevoit-40.js` : TAU = 0,4 s. Fabriqués par `fabriquer.js` à partir du texte du témoin
  (`../echelle-de-bots/handicap-essai/pilotes/temoin.js`, identique octet pour octet à c0025 du banc, `6d76492dc893.js`, vérifié par sha1).
- **La preuve que la main est la même** (`sorties/fabriquer.txt`) : une seule ligne du témoin remplacée par six (la règle et son commentaire),
  le texte du `PROFIL` identique, et le profil lu par `piloter.charger` (celui que la main applique : réaction du volant 120 à 320 ms, suivi
  retardé, coups brefs, aucune erreur ajoutée) est le même objet que celui du témoin. Rien n'est raccourci, aucun coup bref retiré, aucune
  limite `HUMAIN` touchée.
- Ce que la règle ne vise pas : la survie aux sorties dans les maps fermées, dont le mécanisme n'est pas identifié. Je n'ai pas inventé de
  seconde règle pour elle : la question 1 ne la désigne pas.

## 3. La règle rend-elle le bot plus fort ?

**Non : rien de net.** Joué de 20 h 38 à 21 h 23 : 128 lignes, dont 114 épreuves réellement lancées (les graines mortes avant le premier
portail ne sont pas rejouées : `jouer.js` les déduit). Verdict de `juger.js` (`sorties/verdict.json`), règle de `prediction.md` :

| pilote | paliers 5 / 7 / 9 / 11 : morts / minutes (épreuves tenues) | ensemble | rapport au repère | p (mieux) | verdict |
|---|---|---|---|---|---|
| repère c0025 (non rejoué) | 11/13,0 · 11/15,0 · 11/9,8 · 11/12,8 (11 par palier) | 44 morts en 50,6 min = 0,87 /min | | | |
| `prevoit-20` | 10/24,4 · 11/18,9 · 11/8,3 · 11/11,5 (11 par palier) | 43 morts en 63,1 min = 0,68 /min | 0,78 | 0,15 | **rien de net** |
| `prevoit-40` | 12/24,5 · 14/18,6 · 14/12,3 · 14/8,6 (14 par palier) | 54 morts en 64,1 min = 0,84 /min | 0,97 | 0,48 | **rien de net** |

- **Contre mes paris** : `prevoit-20` est tombé où je l'attendais (0,68 pour 0,70 parié, p = 0,15 pour ≈ 0,15) ; `prevoit-40` un peu moins
  bien que parié (0,84 pour 0,75), sans être nettement pire (p (pire) = 0,60).
- `prevoit-20` fait 22 % de morts en moins par minute, mais p = 0,15 : avec 16 graines, seul un rythme divisé par deux environ se voit ; ce
  gain, s'il existe, est trop petit pour cette épreuve. Il est aussi inégal : mieux aux paliers 5 et 7 (0,41 et 0,58 contre 0,85 et 0,73),
  pas aux paliers 9 et 11 (1,33 et 0,95 contre 1,12 et 0,86). Ce n'est **pas** un candidat (il faudrait p < 0,05).
- Avec la règle plus forte (0,4 s), le gain disparaît : rien ne suggère qu'il suffise de pousser la règle.
- Ce que l'épreuve ne dit pas : si la règle a vraiment réduit le temps en travers (le journal de l'épreuve n'a qu'un point toutes les 1,4 s
  environ, trop peu pour le mesurer) ; `prevoit-40` a tenu 14 épreuves par palier au lieu de 11 (moins de graines mortes avant le premier
  portail), ce qui ne change pas la mesure par minute mais rend les deux lots un peu moins semblables.

## Ce que cela ne dit pas

- 16 parties de Sacha, 29,5 minutes aux paliers 4 à 15, 11 morts : chaque chiffre de Sacha a un intervalle large. Au-delà du palier 12, le
  témoin n'a presque pas de temps roulé (1,5 minute aux paliers 13 à 15) : **rien ici n'explique directement les paliers 15 à 20**.
- « Le travers » se lit sur la vitesse de côté de l'écart à l'axe, pas sur l'angle de la caisse (l'enregistrement ne donne pas le cap de la
  caisse) ; une sortie « mortelle » est une mort avant la pose suivante, dans les 8 s.
- Les virages sont repérés par une règle écrite pour cette étude (rayon sous 290 m) ; d'autres seuils donneraient d'autres comptes.
- Rien ici ne dit si un pilote « a l'air humain » (il faut des courses naturelles et le juge).

## Chaque affirmation chiffrée, et la commande qui la redonne (depuis ce dossier)

- La question 1 : `node extraire.js && node mesurer.js --voir <morts|avance|virage|placement|vitesse|dosage|rattrapage>` (écrit
  `sorties/extrait.json`, `sorties/mesures.json`, `sorties/mesures.txt`), puis `node resume.js` (`sorties/resume.txt`).
- Sorties par le bord, angle, maps, vol, exposition : `node sorties-de-route.js` (`sorties/sorties-de-route.txt` et `.json`) ; tests exacts :
  `node tests.js` (`sorties/tests.txt`).
- Les pilotes et la preuve de la main : `node fabriquer.js` (`sorties/fabriquer.txt`). Le verdict : `node juger.js` (`sorties/verdict.json`).
