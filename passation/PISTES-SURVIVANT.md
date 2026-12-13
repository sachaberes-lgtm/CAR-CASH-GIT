# SURVIVANT — pistes de game design (13/12/2026)

Relecture complète du mode multijoueur sur `origin/main` (v1717) : `code/multi/*`, `serveur-multi/serveur.cjs`, `bots.cjs`, `pseudos.cjs`, les traces de `serveur-multi/bots/`.
Rien n'est codé : c'est une liste à trier. Chaque piste a un numéro : dis « GO 3, 7, 12 » et on code celles-là.
Effort : 🟢 une heure ou moins · 🟡 une demi-journée · 🔴 un vrai chantier.

---

## Le verdict en cinq lignes

1. **Le principe tient.** Le couperet, la colonne de gauche, le départ à la nitro et le podium du vainqueur font un vrai jeu.
2. **L'illusion du « vrai multi » casse surtout à la FIN, pas à la recherche.** Je meurs à 0:40 et la course s'arrête aussitôt, alors que 7 « joueurs » roulaient encore. Le 1er est même écrit « SURVIVANT ».
3. **Les bots trahissent par la répétition** : traces en double (deux bots identiques au mètre près), morts groupées à la même tour, départ en file indienne, pas de flamme de nitro, aucune réaction aux chocs.
4. **Les moments forts n'ont pas de retour** : se faire dépasser, quitter la dernière place, un rival qui explose, le duel final. Et on n'explose même pas quand c'est le couperet qui nous tue.
5. **Les classes hautes ne suivent pas la table des durées.** En S, le couperet est réglé pour 20 min, mais les bots meurent tout seuls entre 5 et 7 min. On gagne la classe S rien qu'en survivant 7 minutes.

---

## Le top 12 : le plus d'effet pour le moins d'effort

| # | Piste | Effort |
|---|---|---|
| 1 | **Après ma mort, la course continue 4 à 6 s en spectateur** avant le classement (au lieu de couper net), et « SURVIVANT » seulement si la course a vraiment fini par élimination. | 🟢 |
| 2 | **La nitro des bots** : le rejeu jette la 12e valeur de la trace (`bots.cjs:130`), donc aucun bot n'a de flamme bleue ni de son de nitro. Correctif d'une ligne. | 🟢 |
| 3 | **Retirer les traces en double** au chargement (même durée et même distance). Ça évite deux bots clones à 0,35 s l'un de l'autre. | 🟢 |
| 4 | **Départ des bots désynchronisé** : un temps de réaction de 0,2 à 1,5 s par bot (au lieu de 350 ms × rang). Parfois un départ raté, parfois un bot qui part avant le joueur. | 🟢 |
| 5 | **Exploser quand le couperet me tue** (aujourd'hui la partie se solde sans explosion, `multi-coeur.js:276`), et faire exploser à l'image les rivaux tués par le couperet (aujourd'hui ils disparaissent d'un coup). | 🟢 |
| 6 | **La colonne de gauche à la couleur de la voiture**, comme l'étiquette au-dessus de la voiture (aujourd'hui, palette par ordre d'arrivée : les deux ne correspondent pas, `multi-ecrans.js:193`). | 🟢 |
| 7 | **« TU N'ES PLUS DERNIER ! »** en vert avec un son, et une petite flèche ▲▼ quand on gagne ou perd une place. | 🟢 |
| 8 | **L'écart à la bombe sur ma ligne** (« +42 M » ; rouge sous 50 m). L'avant-dernier bat aussi, plus doucement. | 🟢 |
| 9 | **Bots qui « vivent » dans l'attente** : 1 partie sur 8 à 7 pilotes, un bot qui part pendant la recherche (« X A QUITTÉ »), des blasons voisins (±1 classe). | 🟡 |
| 10 | **Un bot réagit à un choc** : il ralentit 0,5 s sur sa ligne. Parfois il « rage-quitte » après un coup de bélier (« X A QUITTÉ LA PARTIE »). | 🟡 |
| 11 | **Mettre la durée des classes A et S d'accord avec les bots** (raccourcir la table ou enregistrer des traces plus longues), voir la question 1. | 🟡 |
| 12 | **REJOUER plus rapide** : la présentation de 12 s raccourcie à 6 s dès la 2e course de la session, et la recherche suivante lancée pendant que la jauge s'anime. | 🟡 |

---

## A. Rendre les bots humains

### Ce qui les trahit aujourd'hui (vu dans le code et dans les traces)
- **Clones** : `virtuose-1` et `virtuose-2` (classe S, nuages) sont identiques au mètre près, tout comme `intraitable-2` et `redoutable-2`.
- **Morts groupées** : sur ville en E, 4 bots meurent sur la même tour entre 19 et 21 s. Sur espace en A, 5 bots sur 7 meurent entre 157 et 162 s. Au bout de quelques parties, on reconnaît les chutes.
- **Départ en file indienne** : toutes les traces font la même trajectoire pendant 10 s, un bot toutes les 0,35 s, toujours derrière le joueur. Jamais de faux départ, jamais de départ parfait.
- **Mouvement trop propre** : la pose d'un bot est datée à l'heure exacte du serveur. Pas un seul à-coup, alors qu'un vrai joueur lague.
- **Mur immobile** : un bot touché ne dévie pas et ne ralentit pas. Seul le joueur est poussé.
- **Toujours 8/8, toujours la pole** : la salle est toujours pleine. Le joueur arrive toujours dans une salle vide, il est donc n°1 de la liste et en pole. Personne n'annule, personne ne se déconnecte.
- **Le seul qui fait une figure à la présentation, c'est un bot** (les humains n'en font pas).
- **Pseudos neufs à chaque partie** : jamais de revanche, jamais un visage connu.
- **Fuites pour un curieux sur PC** : `bot:true` part dans les messages `salle` et `fin`, la page `/routes` est publique et liste les bots, et `/sante` dit `prises:1` pour 8 voitures.

### Pistes
13. 🟢 Lecture de la trace à ×0,97–1,03 par bot : deux bots sur la même route ne restent pas collés.
14. 🟢 Un faux lag : un peu de bruit sur l'heure des poses, et de temps en temps un envoi sauté. Le bot « saccade » une fraction de seconde comme un humain en 4G.
15. 🟢 Écarter les traces qui finissent en « ABANDON » à 240 s ou 300 s pile : ce sont des coupures de l'outil d'enregistrement, pas des morts (plusieurs bots qui abandonnent à la même seconde).
16. 🟢 Un bot sur 15 environ reste AFK sur sa case au départ, puis repart 2 à 4 s plus tard (ou sort « inactif »). C'est très humain.
17. 🟢 En salle privée, un délai avant que les bots soient « PRÊTS » (aujourd'hui ils le sont dès leur entrée).
18. 🟢 Ne plus mettre le joueur toujours en pole : place sur la grille tirée au sort.
19. 🟢 Cacher les fuites : plus de `bot:true` dans les messages, `/routes` réservé au DEV, `/sante` sans le compte des prises.
20. 🟡 **Rivaux récurrents** : une petite réserve de 20 à 30 identités par classe (pseudo, voiture, couleur, niveau), tirée d'une graine propre au joueur. On recroise « THEFALCON » trois parties plus tard, avec un « REVANCHE ! » s'il nous avait battu.
21. 🟡 **Personnalités** : étiqueter les traces par style (prudent, kamikaze, frimeur qui fait des figures) et attribuer un style à chaque identité. Le frimeur fait toujours des figures, le prudent finit souvent 3e à 5e.
22. 🟡 **Emotes de bots** : 4 pictos courts (😡 après un choc, 👋 au départ, GG au podium, 😂 quand le joueur tombe), avec une petite chance par événement. Il faut un petit affichage côté jeu, et les mêmes emotes pour le joueur (voir 34).
23. 🟡 Déconnexion simulée : de temps en temps, un bot passe « déconnecté » quelques secondes en course (icône de lien rompu), puis revient ou est éliminé « COUPÉ ». Les vrais joueurs mobiles font ça tout le temps.
24. 🟡 Un humain qui prend la place d'un bot pendant la recherche : aujourd'hui le bot disparaît sans un mot. Afficher « X A QUITTÉ » à ce moment-là.
25. 🔴 Plus de traces par classe et par carte, avec des départs différents (ligne large, coupée, prudente) : c'est le vrai remède à la répétition. La classe S n'a aujourd'hui que la carte nuages.
26. 🔴 Pour plus tard : des bots pilotés en direct par le serveur (prévu en tête de `bots.cjs`). Seuls eux peuvent viser, se venger ou doubler. Un ersatz réaliste avant ça : garder plusieurs variantes d'une même course et choisir au départ celle qui croise le joueur.

---

## B. La course : tension, lisibilité, retours

### Constats
- **Tension en escalier** : la 1re minute n'a aucun enjeu de place, puis un pic toutes les 30 à 150 s, mais seulement pour le dernier. En A et S, de longs plateaux.
- **Le danger n'est montré qu'au dernier, et seulement dans les 10 dernières secondes.** Le son d'alarme ne joue que pendant les 3 dernières.
- **« TU ES DERNIER ! » se réécrit toutes les 250 ms** et écrase les autres annonces (`multi-ecrans.js:490`), dont « X A EXPLOSÉ ».
- **On ne sait pas qui nous a tapé.** Le jeu le sait (`C.dernier.avec`) mais ne l'affiche jamais. Une chute après un choc dit « DANS LE VIDE », sans le nom du coupable.
- **Contre un bot, le choc est injuste** : le bot ne bouge pas, et le joueur est poussé de 2,5 m vers un bord sans mur.
- **Le coup de bélier sur un bot l'élimine d'office** (`serveur.cjs:519`) : c'est la stratégie gagnante, sans aucun risque.
- **Les fruits de nitro sont « chacun les siens »** : on ne se les dispute pas, donc il n'y a pas de course à la trajectoire.

### Pistes : retours aux moments clés
27. 🟢 Ne dire « TU ES DERNIER ! » qu'une fois, puis laisser la place au fil des annonces.
28. 🟢 Alarme sonore dès 10 s (comme la vignette rouge), avec une vibration à chaque seconde des 3 dernières.
29. 🟢 Fil des annonces sur 2 ou 3 lignes empilées, couleur par cause : EXPLOSÉ (rouge), TOMBÉ (gris), SORTI PAR X (or).
30. 🟢 Bandeau « X T'A PERCUTÉ » ou « TU AS PERCUTÉ X », depuis `C.dernier`.
31. 🟢 « SORTI PAR X » : si je meurs moins de 3 s après un choc, le dire dans le verdict, et chez tout le monde.
32. 🟢 « +1 PLACE » quand un rival devant moi tombe.
33. 🟢 Annonce « DERNIÈRE EXPLOSION » au dernier couperet, puis **« DUEL FINAL »** à 2 vivants, avec une jauge d'écart entre les deux et un changement de musique.
34. 🟡 Emotes du joueur : 4 boutons discrets, à la présentation de la grille et en spectateur. Les bots en envoient aussi (22).
35. 🟡 Musique qui monte avec le nombre de survivants (couche de batterie à 4, tempo plus rapide à 2).
36. 🟡 Une flèche au bord de l'écran pour la voiture juste derrière, si elle est à moins de 30 m. On sent la menace sans rétro.
37. 🟡 La bombe dessinée au-dessus de la voiture du dernier, à l'image (et pas seulement dans la colonne).

### Pistes : équité et choix tactiques
38. 🟢 Choc contre un bot : pousser le joueur moitié moins fort, et faire bouger un peu le bot à l'image.
39. 🟢 Bélier sur un bot : l'éjecter vers le bord (il peut se rattraper ou tomber selon le terrain) plutôt que l'éliminer d'office. Sinon, un seul bélier mortel par course.
40. 🟢 Après une mort naturelle, repousser le prochain couperet de 5 s, pour ne pas enchaîner deux morts à 1 s d'écart.
41. 🟢 Faire clignoter la voiture pendant sa seconde de protection après un choc : on comprend pourquoi le 2e coup ne passe pas.
42. 🟡 **Aspiration** : 1 à 2 s derrière une voiture donne un petit gain de vitesse. C'est le rattrapage naturel qui manque, et ça crée des duels.
43. 🟡 Petit bonus de nitro pour le porteur de la bombe : il a une chance de se sauver, et ça crée des retournements.
44. 🟡 Fruits de nitro partagés en partie classée : le premier qui passe prend. On se dispute la trajectoire.
45. 🟡 Une seconde chance pendant la 1re minute, qui coûte de la distance (chute à 0:30 = 8e place sèche aujourd'hui, 30 s d'attente pour 30 s de jeu).

### Pistes : le spectateur (quand il existe)
46. 🟢 Un bouton NOUVELLE PARTIE visible tout de suite en spectateur.
47. 🟡 La caméra passe toute seule sur une explosion ou sur le duel final.
48. 🟡 Quand le premier a passé un portail : une vue classement animée au lieu de l'image figée « TROP LOIN DEVANT ».

---

## C. Avant et après la course

### Recherche et départ
49. 🟢 Afficher le temps écoulé « 0:07 » pendant la recherche : ça ne promet rien et ça fait vrai.
50. 🟢 Un ping (« 42 ms ») et un petit drapeau sur chaque ligne de la recherche ; quelques pilotes à 80–140 ms.
51. 🟢 « 1 2xx PILOTES EN LIGNE » discret sur l'écran d'entrée (chiffre qui varie avec l'heure).
52. 🟢 Après le GO, dire au débutant ce qui s'est passé : « TROP TÔT », « TROP TARD », « DÉPART NORMAL ». Aujourd'hui, celui qui n'appuie pas part plus mou qu'en solo sans savoir pourquoi.
53. 🟢 Décider du sort de « AU 3e FEU » sur le bouton NITRO : c'est encore de l'aide écrite alors que l'aide sous les feux a été retirée. Option : le 3e feu clignote en or au tout premier départ seulement, et le mot disparaît.
54. 🟡 **Le départ parfait est trop facile** : une seule tape au 3e feu donne toujours PARFAIT (2,5 à 3,4 s jusqu'au GO, plus que les 2 s de chauffe). Ajouter une surchauffe (tenir trop longtemps après le 5e feu fait perdre le parfait), ou une fenêtre plus courte.
55. 🟢 Compter les départs parfaits d'affilée (« 3 DÉPARTS PARFAITS ! »).

### Fin et récompenses
56. 🟢 Montrer les pièces gagnées sur l'écran de fin, et « PLAFOND ATTEINT » quand c'est le cas (aujourd'hui, rien).
57. 🟢 « ENCORE 18 PTS → ZONE DE MONTÉE » sous la jauge ; « DANGER : DESCENTE » à 0 point.
58. 🟢 Une petite prime par explosion survécue : le 8e repart toujours avec quelque chose, et le 4e ne tombe pas de 10 000 à 0.
59. 🟢 « À UNE PLACE DU PODIUM » pour le 4e.
60. 🟡 Une mini-cérémonie pour le 2e et le 3e (la caméra sur leur bloc, plus courte que celle du 1er).
61. 🟢 Les compteurs courses / victoires / podiums sont déjà enregistrés mais jamais affichés : les mettre sur l'écran d'entrée, avec la meilleure place par classe.
62. 🟢 Annoncer le match de montée AVANT de jouer (« MATCH DE MONTÉE : CLASSE D ») et payer la prime de la classe du dessus si on gagne.
63. 🟢 Un bouclier de 2 courses après une descente aussi : aujourd'hui on retombe à 60 points sans protection, juste sous la zone de montée (75). Effet yo-yo.

---

## D. Progression et rétention

### Constat chiffré (calculé sur les réglages, places équiprobables)
Points moyens par course : E +10,6 · D +6 · C +2,9 · **B −0,1** · A −3,3 · S −6,9.
Il faut donc environ 10 courses pour quitter E, 13 pour D et 28 pour C, puis **un mur en B**. Le joueur moyen recule en A et S. C'est voulu jusqu'à un point, mais le mur de B arrive tôt.
À long terme, il n'y a rien : le classement S est promis dans le code mais n'existe pas, et il n'y a ni saison, ni série, ni défi Survivant.

### Pistes
64. 🟢 Adoucir B : +2 points de plus aux places 3 et 4, pour que la moyenne de B soit légèrement positive.
65. 🟡 Défis du jour Survivant : un départ parfait, un top 3, survivre à 4 explosions. Ils se branchent sur les missions existantes.
66. 🟢 Premier podium du jour : prime ×2.
67. 🟢 Série de podiums : +5 points de bonus à partir du 3e podium d'affilée.
68. 🟢 Faire compter les courses Survivant pour les missions de relance (« rejoue 10 fois de suite »).
69. 🔴 Un vrai classement en S (aujourd'hui seulement promis dans un commentaire), puis des saisons d'un mois.

---

## E. Bugs et incohérences repérés (vérifiés dans le code)

| | Problème | Où |
|---|---|---|
| B1 | Nitro des bots jetée au rejeu : jamais de flamme ni de son de nitro chez les bots. | `serveur-multi/bots.cjs:130` |
| B2 | Mort par le couperet sans explosion : `solder()` mène droit à `endGame()`. | `code/multi/multi-coeur.js:214-218, 276` |
| B3 | La course s'arrête dès que le seul humain meurt, et le 1er est écrit « SURVIVANT » alors qu'il n'a survécu à rien. | `serveur.cjs:346`, `multi-ecrans.js:515` |
| B4 | « La course continue : n en vie » s'affiche alors qu'en partie classée elle ne continue pas. | `multi-ecrans.js:529` |
| B5 | Couleurs de la colonne ≠ couleurs des voitures et des étiquettes. | `multi-ecrans.js:193` contre `multi-depart.js:589` |
| B6 | « TU ES DERNIER ! » réécrit toutes les 250 ms par-dessus les autres annonces. | `multi-ecrans.js:490` |
| B7 | Classe S : couperet réglé pour 20 min (1re explosion à 5:00), mais les traces S meurent entre 5:07 et 7:03. La fiche annonce « 20 MIN MAX ». En A, même décalage (traces de 3:40 à 5:45 pour une table de 10 min). | `serveur.cjs:49`, `bots/nuages-510101.json` |
| B8 | **Couper le réseau en course évite de perdre ses points** : les points ne sont jugés que sur `elimine` ou `fin`. Sur « connexion perdue », rien n'est jugé. Fermer l'appli fait probablement pareil. | `multi-recompenses.js:72-80`, `multi-coeur.js:172` |
| B9 | Quitter pendant la PRÉPARATION ne coûte rien (ANNULER reste visible, et le serveur sort le joueur sans le classer). | `serveur.cjs:275` |
| B10 | Match de montée : la fiche et le conseil montrent le couperet de MA classe, pas celui de la classe où je joue. | `multi-ecrans.js:109, 381` |
| B11 | `?classe=` marche sans le mode DEV dans `MULTI.chercher` et `MULTI.creer` : un joueur peut se ranger où il veut. | `multi-coeur.js:191, 195` |
| B12 | Doublons de traces : virtuose-1 = virtuose-2, intraitable-2 = redoutable-2. | `serveur-multi/bots/nuages-510101.json` |
| B13 | Salle privée au palier 4 ou plus (ou aux paliers 2-3 hors de nuages) : bots « factices » qui roulent tout droit dans le vide. | `bots.cjs:133-145` |
| B14 | À vérifier en jeu : `MULTI.VMAX=250` coupe la prédiction des autres au-delà de 250 unités/s. Avec `SPD=0.48`, ça fait environ 430 km/h affichés : les rivaux en nitro pourraient avancer par sauts. | `multi-coeur.js:326, 344` |
| B15 | Commentaires et mode d'emploi périmés (7 s de décompte au lieu de 12, 20 s d'attente au lieu de 6 à 16, « ajoute des bots → LANCER »). | `multi-depart.js:16-25`, `serveur.cjs:20`, `LISEZ-MOI.md:10` |

---

## Questions à trancher (Sacha)

1. **Classes A et S** : la table du 12/12 (A 10 min, S 20 min) ou des courses plus courtes, calées sur les bots (par exemple A 6 min, S 8 min) ? Avis de game designer : 20 min sur téléphone, c'est trop long, et c'est intenable tant que les bots meurent à 7 min. Je raccourcirais.
2. **Après ma mort** : quelques secondes de spectateur (piste 1), ou la course qui continue en vrai jusqu'au bout avec un bouton NOUVELLE PARTIE ? La 2e option est plus crédible, mais elle fait attendre.
3. **Le coup de bélier sur un bot** : il élimine d'office aujourd'hui. On garde ce côté « carnage » ou on le rend plus juste (piste 39) ?
4. **Emotes** : oui ou non ? (C'est ce qui fait le plus « humain » à bas coût, mais c'est une nouvelle interface.)
