# Les vols annoncés : ce que les yeux du bot promettent d'un vol, et ce qui arrive vraiment

(30/11/2026, agent de la session principale, sans écran. Commencé à 12 h 43, heure lue à l'horloge. Document tenu à jour après chaque compte.)

## Le verdict sur 48 graines neuves : la règle est écartée (session principale, 30/11, 14 h 13)

192 courses sans jeton de 13 h 20 à 14 h 10 (quatre pilotes, graines i = 144 à 191), jugées par `juger.js` écrit avant les courses, puis
recomptées par un second chemin (`recompte-session.js`, qui ne lit ni `commun.js` ni `juger.js` : mêmes différences de palier).

| pilote | palier, contre `voltige-3` | sorties voulues mortes | figures dans ces sorties | verdict A | verdict B (contre le témoin) |
|---|---|---|---|---|---|
| `voltige-marge-20` | − 0,19 (de − 1,34 à + 0,97) | 6 sur 95, contre 7 sur 88 (p = 0,44) | 47 contre 106 | rien de net ; moins de morts : pas montré | rien de net |
| `voltige-marge-16` | + 0,08 (de − 0,75 à + 0,92) | 5 sur 91, contre 7 sur 88 (p = 0,36) | 71 contre 106 | rien de net ; moins de morts : pas montré | « passe » |

**Ce que j'en conclus : attendre plus d'air avant la figure retire des figures et ne rend ni palier ni vies.** À 2,0 s, le pilote fait moins de la
moitié des figures de ses sorties voulues (47 contre 106), et en meurt autant. La règle n'est pas gardée.

Le « passe » de `voltige-marge-16` contre le témoin n'est pas un mérite de la règle : c'est l'effet de `voltige-3` lui-même, que la dose 1,6 s
change peu. Sur ce lot, `voltige-3` seul fait + 1,05 figure en l'air par minute contre le témoin (de + 0,45 à + 1,65).

**Les figures en l'air, comptées à part des bumps** (le contrôle surprise du 30/11 l'a relevé : les « figures payées » de cette étude et de la
précédente mélangent les deux). Sur les 144 graines neuves jouées par `voltige-3` et le témoin (i = 48 à 191), intervalles à 99 % :

| par course | témoin | `voltige-3` | différence |
|---|---|---|---|
| figures en l'air par minute | 0,74 | 1,66 | + 0,91 (de + 0,57 à + 1,26) |
| bumps par minute | 1,35 | 1,22 | − 0,13 (de − 0,38 à + 0,12) |
| palier | 7,09 | 6,24 | − 0,85 (de − 1,52 à − 0,19) |

Le bot qui sort exprès fait donc **plus de deux fois plus de figures en l'air** que le témoin, pour 0,85 palier de moins. Les joueurs au clavier en
font 2,9 par minute. Commande : `node ml/ecurie/etude/vols-annonces/recompte-session.js` (sortie : `sorties/recompte-session.txt`).

**Mes paris** (`prediction-session.md`, 13 h 20) : verdict A « rien de net » pour les deux, tenu ; « moins de morts » pas montré, tenu ; verdict B
de `voltige-marge-16` : je donnais 10 % à « passe », perdu. Mes chiffres attendus étaient trop bas pour tout le monde sur ce lot (figures payées
de `voltige-3` : 2,2 pariées, 2,62 mesurées).

**Ce qui reste** : la cause désignée par l'agent est dans les yeux (le rayon qui annonce un vol est joué sans figure, `ml/bot/yeux.js` l. 874 et
878). Y toucher change les yeux et demande de prévenir Sacha. Je n'ouvre pas d'étude de plus là-dessus : le contrôle surprise demande une échelle
de bots livrée avant toute nouvelle étude.

## En une minute

- **La seconde perdue d'une sortie voulue part dans les figures, plus exactement dans les appuis sur le réacteur qui les lancent.**
  Une figure se lance par deux appuis brefs sur NITRO ; en vol, chaque appui donne un petit coup d'accélération. Le rayon qui décide la
  sortie est joué sans figure et sans appui. Sur les 240 sorties voulues : 0 appui, le vol tient l'annonce (dépassement médian 0 s, 18 vols) ;
  2 appuis (une figure), + 0,56 s (136 vols) ; 3 ou 4 appuis, + 1,25 s (55 vols) ; 5 ou plus, + 1,78 s (27 vols). Environ 0,38 s par appui.
  Les 18 morts sont toutes des jauges d'air vides, et la médiane de leurs appuis est 4 (2 pour les vols posés).
- Ce n'est **pas** un décollage en retard (retard médian − 0,02 s sur l'instant prévu), ni la main au départ du vol (le volant extérieur est
  lâché à 0,15 s, comme pour les raccourcis).
- **Le mécanisme, vu par le radar du bot pendant le vol** (6 courses rejouées avec un pilote qui note tout, identiques à l'original) : pendant
  les deux appuis d'une figure, la caisse **monte** (souvent 20 à 30 m en un tiers de seconde) et la pose prévue recule de 0,26 s en médiane
  (0,04 s sans appui). Une fois sur trois (12 vols sur 34), ce recul pousse la pose prévue au-delà de l'air qui reste : le pilote passe alors au
  réacteur tenu (« vers la route » avec réacteur), et ces vols-là dépassent de 1,54 s (0,59 s pour les autres).
- **Dans la grotte, la jade et le canyon** (un pilote qui a le droit d'y couper, 12 courses) : 6 raccourcis sur 26 tuent (23 %, 11–42 %).
  3 sont des vols plus longs qu'annoncé (jauge d'air vide après une montée à 113–170 m, avec des appuis) ; 2 un obstacle dans la première
  seconde, que le rayon annonçait comme une pose ; 0 pose en travers sur 20. Les courses durent 100 s contre 249 s pour le témoin.
- **La règle écrite** : n'autoriser une figure, dans une sortie voulue, que s'il reste au moins 2,0 s (ou 1,6 s) d'air de plus que le retour
  prévu, au lieu de 0,8 s. Deux pilotes, `prediction.md` et `juger.js` prêts pour 48 graines neuves que la session principale jouera. Essai de
  bon fonctionnement sur 3 graines par pilote : ils courent, la règle agit. Rien n'est jugé.

## Question 1 — où part la seconde perdue d'une sortie voulue

Aucune course rejouée pour ces comptes : les 240 sorties voulues déjà jouées par `voltige-3` (96 courses), `voltige-8` et `voltige-3-1fig`
(48 chacun), et, pour comparer, les raccourcis de ces pilotes et du témoin suivi (`suivi-temoin`, 144 courses), dont 229 hors de la ville.

### Ce que l'on compare

À l'engagement, le pilote note (`V|E`) : l'attente avant le bord, la durée de vol annoncée, la façon de piloter (238 fois sur 240 « vers la
route »). La partie montre : l'instant du décollage, la hauteur, l'écart à l'axe au plus loin, l'instant où la caisse repasse au-dessus de la
route, la pose ou la mort, les figures, et les touches tenues à chaque image.

### Le vol, phase par phase (vols posés)

| | sorties voulues (217) | raccourcis hors ville (181) |
|---|---|---|
| annoncé | 2,98 s | 2,67 s |
| décollage, retard sur l'annonce | − 0,02 s | − 0,02 s |
| au plus loin de l'axe (101 m et 100 m) | 0,90 s | 0,83 s |
| de nouveau au-dessus de la route | 2,25 s | 1,87 s |
| posé | 3,65 s | 2,80 s |
| hauteur maximale | 49 m | 47 m |

La seconde se perd après le point le plus éloigné : le retour vers la route (+ 0,25 s) et surtout la descente au-dessus de la route
(1,21 s contre 0,81 s). Commande : `node ml/ecurie/etude/vols-annonces/q1-seconde.js` (`sorties/q1-seconde.txt`).

### Les causes, séparées

| appuis sur NITRO pendant le vol | sorties voulues : vols | dépassement médian | 1 s de plus | morts (toutes : jauge d'air vide) | raccourcis hors ville : vols | dépassement médian | morts |
|---|---|---|---|---|---|---|---|
| 0 | 18 | 0 s | 0 sur 18 (0–18 %) | 0 sur 18 | 116 | 0 s | 0 sur 116 |
| 1 | 4 | + 0,14 s | 1 sur 4 | 0 sur 4 | 42 | − 0,10 s | 6 sur 42 |
| 2 (une figure) | 136 | + 0,56 s | 37 sur 136 (20–35 %) | 4 sur 136 (1–7 %) | 46 | + 0,03 s | 1 sur 46 |
| 3 ou 4 | 55 | + 1,25 s | 36 sur 55 (52–77 %) | 7 sur 55 (6–24 %) | 23 | + 1,47 s | 7 sur 23 |
| 5 ou plus | 27 | + 1,78 s | 22 sur 27 (63–92 %) | 7 sur 27 (13–45 %) | 2 | + 1,75 s | 0 sur 2 |

(Commande : `node ml/ecurie/etude/vols-annonces/q1-appuis.js`, `sorties/q1-appuis.txt`. Entre parenthèses : l'intervalle où le vrai taux a
95 chances sur 100 de se trouver.)

- Droite des moindres carrés : + 0,38 s par appui pour les sorties voulues, + 0,39 s pour les raccourcis hors ville ; à zéro appui, − 0,06 s
  et − 0,01 s : **sans appui, le rayon tient ce qu'il annonce, dans les deux cas.**
- Une réserve : un vol qui s'allonge laisse le temps d'une figure de plus ; ces comptes ne disent pas, seuls, ce qui vient en premier. Une
  figure seule (2 appuis) coûte + 0,56 s aux sorties voulues mais presque rien aux raccourcis (+ 0,03 s) : à vérifier vol par vol (ci-dessous).
- Autres causes regardées (`sorties/q1-seconde.txt`, `q1-causes.txt`) : décollage en retard de plus de 0,2 s : 3 vols sur 240 ; volant
  extérieur tenu plus de 0,3 s après le décollage : 0 sur 240 ; la caisse qui repasse de l'autre côté de la route : 44 sur 240 (18 %), autant
  que les raccourcis (42 sur 229).

### Vol par vol, avec ce que le radar prévoit (6 courses rejouées)

Pour voir l'ordre des choses, `fabriquer-trace.js` écrit `pilotes/voltige-3-trace.js` : `voltige-3` plus des notes, sans changer un ordre
(profil de la main identique). À l'engagement, il note en plus ce que le rayon dit de la pose (abscisse, écart, angle, air restant) ; à chaque
vue en vol (toutes les 0,1 s), ce que le radar prévoit pour la façon tenue. 6 graines rejouées (6002183, 6002442, 6002775, 6003256, 6003959,
6004292), de 12 h 49 à 12 h 52 : **les 6 courses sont identiques à celles de `voltige-3`** (mêmes empreintes du jeu et des touches).
34 sorties voulues. Commandes : `node ml/ecurie/etude/vols-annonces/q1-trace.js`, `q1-fenetres.js`, `q1-facons.js` (sorties du même nom).

- **Ce qui est déjà là au décollage** : la première vue en vol prévoit 0,12 s de plus que l'annonce (moyenne ; médiane 0,19 s) ; le reste du
  dépassement (0,79 s en moyenne sur 0,92 s) vient pendant le vol.
- **Autour d'une figure** (médiane de la pose prévue dans les 0,35 s d'avant, contre 0,25 à 0,6 s après) : + 0,26 s (41 figures ; p25 0,11,
  p75 0,49). Autour d'un instant sans appui (même fenêtre) : + 0,04 s (134 instants ; p75 0,23). Un appui seul : + 0,27 s (8, trop peu).
- **La bascule au réacteur** : 12 vols sur 34 (35 %, 21–52 %) passent de « vers la route » à « vers la route avec réacteur », à 1,95 s de vol en
  médiane, juste après la figure (0,95 s). À la vue d'avant, le radar disait « air » (la pose prévue dépassait l'air restant) pour 9 bascules sur 13,
  « libre » (rien avant la fin de l'air) pour 3, « pose » pour 1 (relu à la main dans la sortie de la commande en tête de `q1-facons.js`).
  Ces vols tiennent le réacteur 29 % du vol, montent à 70 m (37 m pour les autres) et dépassent de 1,54 s (0,59 s pour les autres).
- Sur les 240 vols : avec exactement une figure (2 appuis), + 0,58 s et 2 morts sur 125 ; une figure et le réacteur tenu ensuite (3 appuis),
  + 1,32 s et 4 morts sur 26.

**Réponse à la question 1.** La seconde perdue ne vient ni du décollage, ni d'une main lente au départ, ni d'une pose manquée rattrapée : elle
vient de la figure. Ses deux appuis sur NITRO font monter la caisse ; le rayon qui a décidé la sortie ne les jouait pas (il est joué sans figure).
Une fois sur trois, la montée fait manquer d'air au retour prévu, et le réacteur tenu qui suit allonge encore le vol. Les morts (18 sur 240)
sont toutes des jauges d'air vides, après 4 appuis en médiane (2 pour les vols posés). Le même prix se lit sur les raccourcis : + 0,39 s par
appui, et 0 s sans appui.

### Ce que le rayon des yeux ne joue pas (à dire à Sacha, sans rien y changer)

Le rayon qui décide une sortie par le bord est joué depuis le décollage avec `tFig` = 0 et aucun appui sur NITRO : `ml/bot/yeux.js`, ligne 878
(`o.rayons=eventail(ES,liste,plafond,true,0,long9)`), et le prélude de la ligne 874 (les touches tenues au bord : volant, manche, réacteur,
jamais les deux appuis d'une figure). Ce qu'il faudrait, si Sacha le décide : un rayon de plus, « vers la route avec une figure », qui joue
les deux appuis à l'instant où le pilote lance sa figure (vers 1 s de vol). **Rien n'a été changé dans les yeux.**

## Question 2 — le rayon dans la grotte, la jade et le canyon

`racc-interdites` = le témoin suivi, plus les notes de la trace, plus **un seul changement** : `raccCartes:{}` (le droit de couper partout ;
profil de la main identique, `sorties/fabriquer-trace.txt`). 12 courses de 12 h 55 à 13 h 02, sur les 12 graines où le témoin passe le plus de
temps dans ces trois maps. Ce n'est pas un candidat : une mesure. Commandes : `node ml/ecurie/etude/vols-annonces/q2-interdites.js`
(`sorties/q2-interdites.txt`), `q2-fins.js` (`sorties/q2-fins.txt`).

| | engagés | volés | posés | morts en vol | dépassement médian des poses |
|---|---|---|---|---|---|
| grotte | 28 | 19 | 14 | 5 (2 roche, 3 jauge d'air vide) | + 0,10 s |
| jade | 5 | 3 | 2 | 1 (un pic) | + 1,08 s (2 vols) |
| canyon | 4 | 4 | 4 | 0 | + 1,24 s (4 vols) |
| les trois | 37 | 26 | 20 | **6 sur 26 (23 %, 11–42 %)** | |

- **Les poses tiennent l'annonce dans la grotte** (+ 0,10 s sur 14 poses) ; dans la jade et le canyon, trop peu de vols pour dire (6).
- **Aucune pose en travers** : 0 mort dans les 2 s qui suivent une pose, sur 20 (0–16 %).
- **Les 6 morts, une par une :**
  - 2 contre un obstacle **dans la première seconde** (roche à 0,9 s, pic à 0,6 s) : le rayon de l'engagement annonçait une pose ; en vol, le
    radar a vu le pic 0,37 s avant, la roche pas du tout (aucune vue de radar avant le choc). Soit le rayon ne voit pas l'obstacle, soit la
    caisse ne suit pas la trajectoire jouée au décollage : ces deux courses ne permettent pas de trancher ;
  - 1 contre la roche à 3,8 s pour 3,47 s annoncées, après un vol un peu plus long que prévu (radar : choc vu 0,73 s avant) ;
  - 3 jauges d'air vides à 6 s, sur des vols annoncés à 1,9 à 3,1 s, qui sont montés à 113 à 170 m, avec 2 à 6 appuis sur NITRO (des plongeons
    « viser », trois fois avec réacteur tenu) : le radar annonçait la mort 1 à 2,4 s avant, sans issue. C'est le mécanisme de la question 1.
- **Le rayon ne ment donc pas d'une seule façon** : 3 morts sur 6 sont un vol plus long qu'annoncé (le même défaut que les sorties voulues),
  2 sur 6 un obstacle rencontré très tôt, 0 une pose en travers. Avec 6 morts, ces parts sont fragiles.
- **Le prix pour la course** : survie médiane 100 s contre 249 s pour le témoin sur les mêmes graines, palier médian 5 contre 12. 6 des 12
  courses finissent sur un raccourci engagé dans ces maps ; les vols subis y tuent aussi un peu plus (5 sur 48, 10 %, contre 8 sur 145, 6 %).
  L'interdit du 26/11 était justifié : couper dans ces maps, tel que le bot vole aujourd'hui, coûte beaucoup plus qu'il ne rapporte.

## Question 3 — une règle : la marge d'air avant la figure

La question 1 la désigne : la figure fait reculer la pose, et quand la marge d'air est courte, le pilote finit au réacteur tenu. Le compte
qui fixe la dose (`node ml/ecurie/etude/vols-annonces/q3-marge.js`, `sorties/q3-marge.txt`, 30 premières figures de sorties voulues : trop peu)
: marge (air restant moins retour prévu) sous 2 s, bascule au réacteur 8 sur 17 et dépassement médian 1,2 à 1,5 s ; 2 s ou plus, 3 sur 13 et
0,32 s. Le pilote exige aujourd'hui 0,8 s.

- **Les pilotes** (`fabriquer-marge.js`) : `voltige-marge-20` et `voltige-marge-16` = `voltige-3-trace` avec une marge de 2,0 s ou 1,6 s avant
  une figure, dans les seules sorties voulues de la règle voltige. Profil de la main identique.
- **`prediction.md`** (écrit à 13 h 06, heure lue, avant toute course d'essai) : la règle, les paris, la règle de jugement. **`juger.js`** est
  prêt pour les 48 graines neuves i = 144 à 191 (graine = 6 000 000 + 37 i) : la session principale y joue `voltige-marge-20`,
  `voltige-marge-16`, `voltige-3` et `suivi-temoin`, sans jeton, puis lance `node ml/ecurie/etude/vols-annonces/juger.js` depuis la racine.
- **L'essai de bon fonctionnement** (3 graines par pilote : 6002442, 6002775, 6003256 ; 13 h 07 à 13 h 10) : les pilotes courent sans erreur,
  la règle agit (sorties voulues : 6 figures en 12 vols pour la marge 2,0 s, 11 en 12 pour 1,6 s, 19 en 16 pour `voltige-3`), le juge lit
  tout. Les courses ont été plus courtes que celles de `voltige-3` (27, 114 et 94 s pour la marge 2,0 s contre 134, 213 et 124 s), avec une
  mort jauge vide dans une sortie voulue **sans figure** (graine 6002442 : la caisse est montée à 82 m avec un seul appui). **Trois graines ne
  prouvent rien**, mais ce vol dit que la figure n'est pas la seule cause de montée.

## Ce que cela ne dit pas

- **Ce qui fait monter la caisse pendant une figure** dans le jeu (la poussée des deux appuis, la flèche du geste, l'assiette au moment de
  l'appui) : seule la montée est mesurée (souvent 20 à 30 m en un tiers de seconde), pas sa cause dans le code du jeu.
- **Le sens de la flèche** entre figure et vol long : sur les 240 vols anciens, un vol long laisse aussi le temps d'une figure de plus. La
  trace (34 vols) montre l'ordre des choses — la pose prévue recule pendant la figure, 0,26 s contre 0,04 s sans appui — mais sur 6 courses.
- **Pourquoi une figure coûte + 0,56 s à une sortie voulue et presque rien (+ 0,03 s) à un raccourci** : pas expliqué.
- **Les deux morts précoces de la question 2** (0,6 et 0,9 s) : obstacle invisible au rayon, ou trajectoire réelle différente de la jouée ?
  Pas tranché. 6 morts en tout : les parts sont fragiles.
- **Si la règle de marge marche** : rien n'est jugé ; seules les 48 graines neuves le diront. Elle coûtera sans doute des figures, ce qui
  va contre ce que Sacha voulait voir.
- Les joueurs n'ont pas de suivi : on ne sait pas comment leurs figures affectent leurs vols.

## Les comptes de cette étude

30 courses jouées au plus étaient permises : 24 jouées (6 `voltige-3-trace`, 12 `racc-interdites`, 3 + 3 d'essai), trois à la fois, toutes
finies. Aucun fichier existant modifié, aucun commit. Les heures de ce document ont été lues à l'horloge.
