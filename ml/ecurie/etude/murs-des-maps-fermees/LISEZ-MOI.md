# Les murs des maps fermées : pourquoi les bots meurent contre la roche, la paroi et la tour (29/11/2026)

Étude sans changement du jeu. Consigne : `ml/ecurie/consignes-agents/murs-des-maps-fermees.md`. Données : les parties gardées de l'essai du
handicap (pilotes `machine` = le cerveau c0025 avec une main sans délai, et `temoin` = le même cerveau avec la main « clavier », à réaction
humaine), des sondes (rejeux à l'identique qui gardent ce que le pilote voyait), les 16 parties de Sacha au clavier, et un essai de 48 courses.
Un premier agent a écrit les scripts, les sondes, la prédiction et lancé l'essai ; un second agent a dépouillé l'essai et écrit ce texte.

Mots du métier : **palier** = le niveau du moteur (1 à 30), il fixe la vitesse ; **croisière** = la vitesse normale du palier (la nitro va
au-delà) ; **sortie par le bord** = la caisse quitte la route par le côté et part en vol ; **pose** = elle retombe sur la route ; **cap** = l'angle
entre la caisse et la route (0 = dans l'axe ; 0,35 rad ≈ 20°) ; **rad** = radian (0,1 rad ≈ 6°) ; **demi-largeur** = 28 m de l'axe au bord ;
**délai de main** = le temps entre la décision et le geste (0 pour `machine`, réaction humaine d'environ 0,25 s pour `temoin`) ; **graine** = le
numéro qui fixe le tirage d'une course (deux bras joués sur les mêmes graines se comparent « par paires »).

## En une minute

- **Ce qui tue** : presque toujours une **sortie par le bord** suivie d'un choc dans le vol qui suit (vol mortel médian : 0,1 à 0,6 s).
  Les 97 morts contre le décor (59 `machine`, 38 `temoin`) entrent toutes dans un des six scénarios ; aucune n'en reste dehors.
  - `machine` (main sans délai) : surtout des **rebonds** (16 : il ressort moins de 1 s après une pose), des **raccourcis voulus en ville** (14),
    des **sauts** (11) et des **sorties rasantes** (8). Aux paliers 21 à 30 : rebonds 12, sauts 8, sorties rasantes 7 (sur 35).
  - `temoin` (main humaine) : surtout des **embardées** (12 : la caisse arrive au bord en travers, 0,3 rad ou plus), des **sorties de sous la
    dalle** (12) et des **rebonds** (8). Il roule en travers (|cap| > 0,35 rad) 8,7 à 17,6 % du temps au sol, contre 0 à 3,3 % pour `machine` et
    0,8 à 10,1 % pour Sacha.
- **Évitable ?** Pour les bots réalistes aux paliers bas, oui en principe : Sacha, avec une main humaine, survit à 44 de ses 45 sorties par le
  bord de la grotte à 0,3 rad ou plus, quand `temoin` meurt de 15 sur 77. Pour l'expert au palier 30 à pleine vitesse, **rien ne prouve qu'un
  passage sans mort existe** : selon les formules du jeu, le virage le plus serré du canyon ne se tient plus au-dessus de 1,10 × la croisière, et
  `machine` roule aux paliers 21-30 à 1,15 à 1,21 × (médiane).
- **L'essai** (48 courses de `temoin` modifié, 12 graines par bras, carte tenue) : les deux pistes jouées sont **réfutées** par leur propre
  clause. Couper les raccourcis en ville ne baisse pas les morts « tour » (7 contre 5 ; le hasard ne peut pas être écarté) mais baisse les sorties
  par le bord de 27 % et le temps en travers de 30 %, et la caisse vit plus longtemps sur 9 graines sur 12. Viser la ligne deux fois plus doucement
  dans la grotte ne change pas le temps en travers (−3 %) : selon la prédiction elle-même, c'est la main qui fait balancer la caisse, pas la
  consigne du cerveau.
- **Piste n° 1** (les deux familles) : le **rebond** : après une pose près du bord, la caisse repart, souvent de l'autre côté, dans la seconde
  (24 morts sur 97, dont 12 des 35 de `machine` aux paliers 21 à 30). Voir § 4.

## 1. Le mécanisme

Les 97 morts « cibles » (grotte/roche, canyon/paroi, ville/tour) de `machine` et `temoin`, regardées sur les 5 dernières secondes
(`autopsie.js`, `approche-bord.js`). Les scénarios ont été écrits après avoir regardé les données ; le premier qui convient gagne
(`scenarios.js`) :

| scénario | ce que c'est | total | `machine` grotte/canyon/ville (dont paliers 21+) | `temoin` grotte/canyon/ville |
|---|---|---|---|---|
| A sortie de sous la dalle | la caisse roulait sous une dalle (la route du dessus) dans la demi-seconde avant de partir | 19 | 3/4/0 (4) | 7/2/3 |
| B raccourci voulu en ville | le volant tirait vers le bord : le pilote a voulu couper par le vide | 19 | 0/0/14 (2) | 0/0/5 |
| C saut | le décollage fatal est un saut, pas une sortie par le bord | 11 | 4/5/2 (8) | 0/0/0 |
| D rebond | la caisse repart moins de 1 s après une pose | 24 | 8/7/1 (12) | 2/1/5 |
| E embardée | plus de 1 s au sol, puis sortie à 0,3 rad ou plus | 15 | 2/1/0 (2) | 7/4/1 |
| F sortie rasante | plus de 1 s au sol, sortie à moins de 0,3 rad | 9 | 3/5/0 (7) | 1/0/0 |
| aucun | | 0 | | |

Ce qui les accompagne (`scenarios.txt`, `chaine-vols.txt`, `apres-sortie.txt`, `sorties-de-route.txt`, `letalite-angle.txt`) :
- **Vitesse et nitro** : à la sortie, de 1,05 × la croisière (médiane, scénario A) à 1,65 × (scénario B) ; nitro tenue avant le raccourci voulu
  dans 18 cas sur 19, avant un rebond dans 1 sur 24.
- **Les rebonds** : 29 des 59 morts de `machine` arrivent moins de 1 s après une pose (10 sur 38 pour `temoin`). Pour `machine`, le vol d'avant
  partait du bord 28 fois sur 29 ; la pose se fait loin de l'axe (médiane 0,87 demi-largeur, 17 sur 29 au-delà de 0,8) ; la caisse ressort du côté
  **opposé** 19 fois sur 29 : elle se pose près d'un bord et repart de l'autre côté. Côté du virage des rebonds : 12 à l'extérieur, 1 à l'intérieur.
- **Le vol fatal est court** : durée médiane du vol mortel 0,13 à 0,61 s selon la map et le pilote, contre 1,25 à 2,35 s pour les vols de même
  angle qui se reposent. Il n'y a presque pas de temps pour se rattraper en l'air.
- **La gravité monte avec l'angle** (tous lots ensemble) : dans la grotte, une sortie à moins de 0,3 rad tue 6 fois sur 164, de 0,3 à 0,6 rad
  17 fois sur 138, au-delà 10 fois sur 36. Au canyon même les sorties rasantes tuent (13 sur 93 sous 0,3 rad).
- **Combien de sorties** : aux paliers 21+, `machine` sort par le bord 10,5 fois par minute dans la grotte (13 mortelles sur 96), 11,9 au canyon
  (14 sur 71), 13,2 en ville (2 sur 74). Aux paliers 1-20, `temoin` sort 4,5 fois par minute dans la grotte (16 mortelles sur 104), 5,1 au
  canyon (7 sur 29), 8,6 en ville (14 sur 112).

## 2. Est-ce évitable ?

**Ce que le pilote voyait** (`bilan-sondes.txt`, `ligne-excentree.txt`, `bilan-machine.txt`). 31 courses déjà jouées (20 `temoin`, 11 `machine`)
ont été rejouées avec une sonde ; les 31 se sont rejouées à l'identique, mêmes échantillons et mêmes événements (30 contrôles dans
`sorties/sondes/journal.jsonl` ; le 31e, `machine` 6001110, rejouée seule pour imprimer une vue entière, a son contrôle dans son fichier). Sur 158 sorties par le bord regardées de l'intérieur (35 mortelles) :
- la « tenue de route » des yeux (l'alerte « la caisse va passer le bord ») annonçait le bord avant **chaque** sortie (158 sur 158), mais
  seulement 0,2 à 0,5 s avant (médiane), et ne l'a jamais marqué « mortel » (0 sur 35 mortelles) ;
- le virage annoncé n'était presque jamais trop rapide : vitesse au-dessus de la vitesse sûre 2 fois sur 158, braquage demandé au-dessus de 1
  (impossible) 2 fois ; braquage médian 0,41 à 0,75. Ces sorties ne sont donc pas forcées par un virage infranchissable ;
- en ville, les morts suivaient une sortie **voulue** (raccourci engagé) : 5 sur 5 pour `machine`, 5 sur 6 pour `temoin` ;
- `machine` vise une ligne excentrée (15 m ou plus de l'axe) dans 25 à 31 % de ses décisions au sol, mais dans 49 à 62 % de celles de la seconde
  avant une sortie ;
- `temoin` a la caisse en travers (|cap| > 0,3 rad) dans 12,5 à 16 % de ses décisions au sol, mais dans 50 à 58 % de celles de la seconde avant
  une sortie ;
- les 30 sorties de `machine` aux paliers 21+ dans la grotte et le canyon (6 courses sondées, 10 mortelles) se rangent en : voulue 3 (2 mortelles),
  rebond 6 (3), virage trop rapide annoncé 1 (1), ligne déjà à plus de 18 m de l'axe 4 (1), autre 16 (3). **Trop peu pour conclure.**

**La mécanique** (`mecanique.txt`, formules lues dans le code du jeu, aucune course). Au palier 30, la croisière est de 1 580 km/h ; la voiture
tient un virage de 172 m de rayon à cette vitesse (198 m à 1,2 ×) ; le plus petit virage que le canyon dessine fait 185 m et ne se tient plus
au-dessus de 1 745 km/h, soit 1,10 × la croisière (1,20 × au palier 25, 1,28 × au palier 20). L'erreur de cap la plus grande qu'on rattrape
avant le bord, à 1,2 × la croisière, dans un virage qui prend déjà la moitié du volant :

| palier | main sans délai : depuis l'axe / depuis une ligne à 18 m | main humaine (0,25 s) : depuis l'axe / depuis 18 m |
|---|---|---|
| 10 | 0,58 / 0,35 rad | 0,40 / 0,19 rad |
| 20 | 0,45 / 0,27 rad | 0,24 / 0,10 rad |
| 30 | 0,38 / 0,22 rad | 0,17 / 0,07 rad |

C'est un modèle simple (un seul virage-type, pas les vrais couloirs), un ordre de grandeur et non une mesure.

**Ce que fait Sacha** (16 parties au clavier ; `comparer-sacha.txt`, `sorties-de-route-sacha.txt`, `cap-au-sol.txt`, `vitesse-laterale.txt`) :
- il sort par le bord aussi souvent que les bots (grotte, paliers 1-20 : 7,9 par minute, `temoin` 4,5), à des angles plus grands que `machine`
  (médiane grotte 0,34 rad, `machine` 0,24, `temoin` 0,42), mais **il en meurt beaucoup moins** : grotte 1 sur 70 (`temoin` 16 sur 104) ; à
  0,3 rad et plus, 1 sur 45 (`temoin` 15 sur 77, `machine` 11 sur 52) ;
- ses vols de 0,3 rad et plus qui se reposent durent 2,3 s (médiane) ; les données ne disent pas s'il choisit mieux ses sorties ou s'il conduit
  mieux en l'air ;
- il roule moins en travers que `temoin` (|cap| > 0,35 rad dans la grotte aux paliers 1-20 : 7,3 et 5,2 % du temps au sol, contre 8,7 et 16,9 %)
  mais plus que `machine` (0,6 et 1,5 %) ;
- lui aussi meurt : canyon paliers 10-20, 4 morts en 2,4 min ;
- au-delà du palier 20, il n'a que 0,2 à 0,5 min sur chaque map : **rien à comparer à `machine` au palier 30.**

**Réponse.**
- *Expert (`machine`, palier 30)* : il n'est presque jamais en travers ; il meurt de rebonds, de sauts et de sorties rasantes, souvent depuis une
  ligne excentrée, à une vitesse (1,15 à 1,21 × la croisière, médiane aux paliers 21-30) qui dépasse ce que le plus petit virage du canyon
  permet (1,10 ×). **Rien ne dit qu'un passage sans mort existe à pleine vitesse** ; la formule dit qu'il faut lever la nitro au moins dans les
  virages les plus serrés du canyon. Sans délai de main, la marge de cap est de 0,38 rad depuis l'axe et 0,22 rad depuis une ligne à 18 m.
  Mais attention : aux paliers 21+, les sorties mortelles de `machine` ne sont pas plus rapides que celles qu'il survit (canyon 1,09 × contre
  1,18 × la croisière, médianes ; grotte 1,18 contre 1,20). La vitesse fait sortir plus souvent (10,5 à 13,2 sorties par minute aux paliers 21+,
  1,0 à 5,7 aux paliers 1-20), elle ne rend pas, à elle seule, la sortie mortelle.
- *Réalistes (`temoin`, main humaine)* : la marge fond avec le palier (0,40 rad au palier 10, 0,24 au palier 20, 0,17 au palier 30, depuis
  l'axe). Aux paliers 1-20, les morts viennent surtout du travers (embardées) et des sorties de sous la dalle, et Sacha, avec la même sorte de main,
  survit à bien plus de sorties : **évitable aux paliers bas** ; au-delà du palier 20, rien ne le dit.

## 3. L'essai

**Ce qui a été joué** (`essai.js`, `lot-essai.sh`, `prediction.md` écrite à 0 h 49 avant la première course). Pilote `temoin` (famille
« réalistes » : la main ne change pas), une seule carte tenue toute la course, 240 s au plus, régime allégé, une course à la fois. Graines
7000000 + 37 i (i = 0 à 11), les mêmes pour les deux bras de chaque test. 48 courses jouées, 0 panne, 0 erreur, la carte tenue dans les 48, même
version du jeu partout. Un seul réglage change par bras (vérifié en comparant le texte des pilotes) :
- **test A, ville** : `ville0` = `temoin` sans aucun raccourci volontaire en ville (`raccCartes.ville = 0`) ;
- **test B, grotte** : `cap15` = `temoin` qui rejoint sa ligne deux fois plus doucement (`capLigne` 0,30 → 0,15).

Les courses finissent tôt (paliers 2 à 13 atteints) : l'essai parle des **paliers bas**. Le témoin y meurt bien moins contre la tour que le
repère de la prédiction (0,24 contre 0,78 par minute) ; il y meurt aussi beaucoup par « vide » et « air » (7 morts sur 12).

**Le résultat, ligne par ligne** (`node juger-prediction.js`). « Rapport » = la valeur de la variante divisée par celle du témoin, sur les totaux
des 12 courses ; l'intervalle est à 95 % ; « par graine » = sur combien des 12 paires la variante fait plus bas / plus haut (le reste : égalité).

| prédiction | témoin | variante | rapport [IC 95 %] | par graine (plus bas / plus haut) | verdict |
|---|---|---|---|---|---|
| A1 morts « tour » par minute : `ville0` ≤ 40 % du témoin | 0,241 (5 en 20,8 min) | 0,225 (7 en 31,2 min) | 0,93 [0,26 ; 3,7] | 4 / 4 | **non tenue** |
| A2 sorties par le bord par minute : baisse ≥ 30 % | 5,88 (122) | 4,30 (134) | 0,73 [0,58 ; 0,88] | 10 / 2 | **non tenue** (−27 %) |
| A3 pièces par minute : pas plus de 10 % en dessous | 227 | 256 | 1,13 [0,96 ; 1,40] | 3 / 9 | **tenue** |
| A, réfutée si les morts « tour » par minute de `ville0` restent au-dessus de 70 % du témoin | | | 0,93 | | **réfutée** |
| B1 temps au sol à \|cap\| > 0,35 rad : `cap15` ≤ 5 % | 7,8 % | 7,6 % | 0,97 [0,84 ; 1,11] | 6 / 6 | **non tenue** |
| B2 sorties par le bord par minute : baisse ≥ 30 % | 3,56 (113) | 4,70 (133) | 1,32 [0,91 ; 1,88] | 3 / 9 | **non tenue** (hausse) |
| B3 morts « roche » par minute : baisse ≥ 30 % | 0,189 (6 en 31,8 min) | 0,282 (8 en 28,3 min) | 1,50 [0,46 ; 5,2] | 3 / 7 | **non tenue** |
| B4 pièces par minute : pas plus de 15 % en dessous | 235 | 224 | 0,95 [0,78 ; 1,12] | 7 / 5 | **tenue** |
| B, réfutée si le temps en travers ne baisse pas d'au moins 25 % | | | 0,97 (−3 %) | | **réfutée** |

Lectures sévères choisies là où `prediction.md` laisse un doute : A2 demande « au moins 30 % » et la baisse mesurée est de 27 % (l'intervalle va de
12 à 42 %) : non tenue. A1 et la clause de A se jugent sur la valeur mesurée, alors qu'avec 5 et 7 morts l'intervalle est si large (0,26 à 3,7)
qu'aucune des deux bornes n'est exclue : la clause dit « réfutée », les données seules ne trancheraient pas. Intervalles : morts par la loi de
Poisson (exact, conditionnel) ; sorties par le bord, temps en travers et pièces par un tirage au hasard des 12 paires de graines (les sorties
arrivent groupées par course, l'intervalle de Poisson, plus étroit, est aussi dans la sortie du script).

**Ce que l'essai montre, sans plus** : (1) en ville, sans raccourci, `temoin` sort moins souvent par le bord (10 graines sur 12), roule moins en
travers (0,70 [0,58 ; 0,86], 10 sur 12), vit plus longtemps (31,2 contre 20,8 min ; 9 graines sur 12, test du signe p = 0,15) et ramasse autant ;
mais il meurt autant contre la tour par minute. Les sondes (5 morts « tour » sur 6 après une sortie voulue) ne suffisaient donc pas : avec 12
graines on ne sait pas d'où viennent les 7 morts « tour » de `ville0`. (2) Dans la grotte, la consigne de cap du cerveau n'est pas ce qui met la
caisse en travers ; la prédiction l'attribue alors à la main. Douze graines par bras ne permettent aucun verdict sur les morts elles-mêmes.

## 4. Les pistes

Aucune n'est codée dans le pilote de référence. Rangées par nombre de morts visées et par solidité de la preuve.

1. **Le rebond après une pose près du bord** (les deux familles). Scénario D : 24 morts sur 97 (16 `machine` dont 12 aux paliers 21+, 8
   `temoin`) ; et 29 des 59 morts de `machine` tombent à moins de 1 s d'une pose. La caisse se pose à 0,87 demi-largeur de l'axe (médiane) et
   ressort du côté opposé 19 fois sur 29 : la correction qui suit la pose la jette de l'autre côté. Ce qu'on changerait : le geste existant
   « la ligne qui suit la caisse après la pose » (`suitOn`, à 0 dans `temoin` et `machine` ; son effet passé est dans `ml/evolution/notes/gestes.md`,
   non relu ici). Ce n'est pas un réflexe plus rapide : il vaut donc aussi pour les réalistes. Prédiction : les sorties par le bord à moins de 1 s
   d'une pose, par minute sur grotte + canyon, baissent d'au moins 40 % ; les morts de scénario D de moitié. Mesure la moins chère : un essai par
   paires comme celui-ci (12 graines, grotte puis canyon tenus) en jugeant d'abord le compte de sorties à moins de 1 s d'une pose, fréquent, donc
   mesurable avec 12 graines.
2. **Une main humaine qui anticipe son propre délai** (réalistes). Scénario E (12 morts `temoin`) et une part des sorties de sous la dalle (12
   `temoin`). L'essai B montre que le travers ne vient pas de la consigne de cap ; Sacha, avec une main humaine, roule moins en travers dans la
   grotte (7,3 % contre 8,7 % aux paliers 1-9) et survit à 44 sorties larges sur 45. Ce qu'on changerait : une règle nouvelle, le cerveau vise
   l'état prévu de la caisse 0,25 s plus tard (le délai de la main reste le même : aucun réflexe plus rapide). Prédiction : temps en travers dans la
   grotte de 7,8 % à 5,5 % ou moins, sorties par le bord −20 %. Mesure la moins chère : le même essai par paires sur la grotte, jugé sur le temps en
   travers (l'essai B montre que cette mesure se lit à ±15 % près avec 12 graines).
3. **Lever la nitro dans les virages les plus serrés aux paliers 25-30** (expert). Scénarios F et C aux paliers 21+ (7 + 8 = 15 morts de
   `machine`). La formule du jeu dit que le plus petit virage du canyon ne se tient plus au-dessus de 1,10 × la croisière au palier 30 ; mais les
   sorties mortelles de `machine` n'y sont pas plus rapides que les autres (1,09 contre 1,18), d'où le 3e rang. Prédiction : sorties par le bord
   par minute dans le canyon aux paliers 21+ de 11,9 à 8 ou moins. Mesure la moins chère, sans aucune course : dans les parties gardées de
   `machine`, compter les sorties par minute roulée au-dessus et au-dessous de 1,10 × la croisière aux paliers 21+ ; si le taux n'est pas plus haut
   au-dessus, abandonner la piste.

## 5. Ce que cela ne dit pas

- Les sondes regardent 30 courses (158 sorties, 35 mortelles) ; aux paliers 21+, 6 courses de `machine` (30 sorties, 10 mortelles).
- Sacha n'a presque pas joué au-delà du palier 20.
- La mécanique est un modèle simple ; elle ne mesure pas la place que laisse vraiment chaque virage.
- Les scénarios sont une classification « premier qui convient » : un rebond qui part de sous la dalle compte en A, pas en D.
- L'essai ne joue que `temoin` aux paliers bas (2 à 13) sur deux maps ; rien sur le canyon, rien sur `machine`, rien au palier 30. Avec 5 à 8 morts
  par bras, aucun écart de morts n'y est établi, dans un sens ou dans l'autre.
- Personne n'a regardé de quoi meurent les courses de l'essai (aucune sonde, aucune autopsie de ces 48 parties) : c'est la prochaine mesure
  gratuite (`autopsie.js` ne lit aujourd'hui que les parties de l'essai du handicap).
- Les trois pistes du § 4 sont des hypothèses ; leurs prédictions chiffrées n'ont pas été jouées.

**Ce que le second agent a ajouté ou changé** : il n'a modifié aucun script du premier agent. Il a ajouté `juger-prediction.js` (le jugement par
paires de graines, avec intervalles), qui écrit `sorties/essai/juge.json`, et relancé `analyser-essai.js`, qui a réécrit `sorties/essai/bilan.json`
(l'ancien datait de 1 h 24, avant la fin de l'essai). Les 15 scripts légers (ni course ni rejeu) ont été relancés : leurs 15 sorties texte et
leurs 8 fichiers JSON se refont à l'octet près.

## 6. Chaque affirmation chiffrée

Toutes les commandes se lancent depuis ce dossier ; aucune ne joue de course.

- 97 morts cibles, 59 `machine`, 38 `temoin`, six scénarios, 0 hors scénario, comptes par map et par palier : `node autopsie.js && node approche-bord.js && node scenarios.js`
- Vitesse / croisière 1,05 à 1,65, nitro 18 sur 19 (raccourci) et 1 sur 24 (rebond), rebonds 12 dehors / 1 dedans : `node scenarios.js`
- 29 morts sur 59 (`machine`) et 10 sur 38 (`temoin`) à moins de 1 s d'une pose ; vol d'avant parti du bord 28 sur 29 ; pose à 0,87 demi-largeur, 17 sur 29 au-delà de 0,8 ; côté opposé 19 sur 29 : `node chaine-vols.js`
- Vol mortel médian 0,13 à 0,61 s, vols repris 1,25 à 2,35 s ; Sacha grotte 1 morte sur 45 sorties à 0,3 rad et plus, `temoin` 15 sur 77, `machine` 11 sur 52 ; vol repris de Sacha 2,27 s : `node apres-sortie.js`
- Grotte : 6 morts sur 164 sorties sous 0,3 rad, 17 sur 138 de 0,3 à 0,6, 10 sur 36 au-delà ; canyon 13 sur 93 sous 0,3 ; angles médians grotte 0,24 / 0,42 / 0,34 : `node letalite-angle.js`
- Sorties par minute et mortelles (`machine` 21+ : 10,5 / 11,9 / 13,2 par minute, 13 sur 96, 14 sur 71, 2 sur 74 ; `temoin` 1-20 : 4,5 / 5,1 / 8,6, 16 sur 104, 7 sur 29, 14 sur 112) ; vitesse des sorties mortelles et survécues (canyon 21+ 1,09 / 1,18, grotte 1,18 / 1,20) : `node sorties-de-route.js`
- Sacha : 7,9 sorties par minute dans la grotte aux paliers 1-20, 1 mortelle sur 70 : `node sorties-de-route.js sacha`
- 31 rejeux identiques : `cat sorties/sondes/journal.jsonl` et, pour le 31e, `node -e "console.log(require('./commun').lire('sorties/sondes/machine-6001110.json.gz').verif)"`
- 158 sorties sondées, 35 mortelles ; tenue 158 sur 158, 0,2 à 0,5 s avant, jamais « mortel » ; vitesse sûre dépassée 2 fois, braquage > 1 2 fois, médian 0,41 à 0,75 ; ville : voulue 5 sur 5 et 5 sur 6 : `node bilan-sondes.js`
- Ligne à 15 m ou plus : 25 à 31 % des décisions, 49 à 62 % avant une sortie (`machine`) ; travers > 0,3 rad : 12,5 à 16 % et 50 à 58 % (`temoin`) : `node ligne-excentree.js`
- 30 sorties de `machine` aux paliers 21+ sondées, 10 mortelles, rangées voulue 3 / rebond 6 / limite 1 / ligne 4 / autre 16 : `node bilan-machine.js`
- Croisière 1 580 km/h, rayon 172 m (198 m à 1,2 ×), plus petit virage du canyon 185 m tenu jusqu'à 1,10 × (1,20 au palier 25, 1,28 au palier 20) ; erreurs de cap rattrapables du tableau : `node mecanique.js`
- Temps en travers (> 0,35 rad) : `machine` 0 à 3,3 %, `temoin` 8,7 à 17,6 %, Sacha 0,8 à 10,1 % ; grotte 1-9 / 10-20 : Sacha 7,3 / 5,2, `temoin` 8,7 / 16,9, `machine` 0,6 / 1,5 : `node cap-au-sol.js`
- Vitesse / croisière de `machine` aux paliers 21-30 : 1,15 à 1,21 ; Sacha canyon 10-20 : 4 morts en 2,4 min ; Sacha 0,2 à 0,5 min par map au-delà du palier 20 : `node comparer-sacha.js`
- Vitesse latérale (Sacha 17,3 m/s médiane aux paliers 10-20, `machine` 10,0) : `node vitesse-laterale.js`
- Essai : 48 courses, 0 panne, 0 erreur, carte tenue 48 sur 48, paliers atteints 2 à 13, causes des morts : `grep '^{' sorties/essai/courses.jsonl` (champs `pannes`, `erreurs`, `carteTenue`, `palier`, `causesMorts`)
- Essai, morts, minutes, sorties, travers, pièces, survie par graine (9 sur 12, p = 0,15 ; 5 sur 12 pour `cap15`) : `node analyser-essai.js`
- Essai, rapports, intervalles et comptes par graine du tableau du § 3 : `node juger-prediction.js`
