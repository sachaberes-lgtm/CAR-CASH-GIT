# Résultats : le retour du vrai iPhone sur v1767 (sessions Fable, 15 et 16/12/2026)

Branche `retour-iphone-fable`, partie d'`origin/retour-iphone-v1767` (v1767 + la note du Mac). Rien n'est poussé sur `main`, rien n'est envoyé aux stores.
À lire avec `passation/RETOUR-IPHONE-V1767.md` (la demande, lots A à F) et `passation/RESULTATS-FABLE.md` (la session d'avant, lots 0 à 8).
**Tout ce qui suit est mesuré au banc, sur un PC. Rien n'a été vu sur un iPhone : « réglé au banc, à confirmer ».**

## v1780 (16/12 après-midi) : spectateur éteint, pas de final spin en multi, code de classe

`7917e525c`, installée sur l'iPhone 13 Pro en build 142 (téléphone verrouillé : pas relancée après l'installation).

- **Mode spectateur éteint** (`?avec=spectateur` le rallume) : éliminé, on passe de l'explosion et du verdict à l'écran de fin. Banc à deux joueurs : `muFin` à la mort (v1779 : `muSpect`).
- **Pas de final spin après une course à plusieurs** : la garde ne regardait que `MULTI.on`, vrai seulement pendant la course ; une fois la course finie, l'écran de mort de la partie Survivant ouvrait la machine. Garde ajoutée sur `RUNX.multi`.
- **Code « classe d », « classe b », « classe a »** (RÉGLAGES › ENTRER UN CODE) : le pilote passe dans cette classe à 0 point ; la classe max (ligue des japonaises) ne bouge pas, aucune voiture débloquée. Pas de code pour revenir en E.
- **« On ne voit pas les autres démarrer avec nous »** : au banc à deux joueurs (v1779 et v1767 pareil), les autres sont bien sur la grille et partent au GO. Mais les 8 voitures sont alignées sur toute la largeur (7 m entre deux), et la caméra des feux (15,5 m derrière) ne couvre en portrait que ±4 m à hauteur de la ligne : les voisins sont hors du cadre, on ne les voit qu'en train de nous doubler. Pas corrigé : c'est un choix de mise en scène (grille plus serrée, ou caméra plus haute au départ, ou moi en dernière rangée).

## ⚠ v1779 (16/12 après-midi) : ce que Sacha a vu sur l'iPhone, et ce qui a changé

La v1778 installée sur l'iPhone 13 Pro (build 140) a déçu. Ce que la boîte noire du téléphone et le banc en disent, et ce que fait la v1779 (`d4a299f43`, installée en build 141) :

| Ce que Sacha a vu | Cause | v1779 |
|---|---|---|
| « écran noir, plus le serpent » | le lancement de 12:55 est passé en arrière-plan à 1,7 s pour 201 s ; le filet natif du serpent (120 s d'horloge) l'avait retiré ; au retour : 13 s de noir avant le film | le serpent est redemandé au retour dans l'app tant que le film n'est pas parti (`?sans=serpentretour`) |
| « le film apparaît, mais quand tu tapes dessus il se passe rien » | lot H : film 20 s plus tôt, boule toujours à la même heure (19,4 s de film sans réponse) | **lot H éteint par défaut** (`?avec=filmtot`) ; banc : 47,7 / 54,7 / 60,1 s, comme avant le lot |
| « des voitures 2D avant les vraies » (multi) | les photos gardées des voitures portent une empreinte (`code/rendu`, `code/voitures`…) : elle a changé, toutes ont été refaites ; en attendant, des silhouettes. Une seule fois par mise à jour qui touche ces dossiers | **lot K éteint** (`?avec=photofin`) : plus de silhouettes à l'écran de fin ; **lot J éteint** (`?avec=questiondouce`) : il retardait le repos du guichet que les photos attendent |
| « plus de collisions entre les joueurs » | **pas reproduit** : au banc (Survivant nuages, 7 bots, ma voiture forcée sur les bots), 3 chocs en v1778 comme en v1767, à 60 et 30 i/s ; serveur en ligne : chocs allumés, inchangés. Rappel : pas de choc les 3 premières secondes, ni avec un bot qui n'a pas encore rejoint sa trace | rien de changé : à préciser par Sacha (au départ ? avec des bots ou de vrais joueurs ?) |

Les interrupteurs H, J, K de la suite de ce document s'écrivent maintenant `?avec=` (ils sont éteints par défaut). Le lot I reste allumé.

## Dernière session avant l'envoi (16/12) : lots H à L, et la fusion avec `main`

Demande : `passation/CONSIGNE-FABLE-DERNIERE-SESSION.md`. Mesures de départ : `passation/MESURES-IPHONE-V1772-V1773-NUIT.md`. Le détail de chaque lot est plus bas, sections H à L et « La fusion avec main ».
**Comme le reste de ce document : tout est mesuré au banc (cette fois sur le Mac, puce simulée, ralenti ×5). Rien n'a été vu sur un iPhone.**

### Ma recommandation pour l'envoi

**Envoyer la pointe de cette branche (v1778), à condition que le contrôle final ci-dessous passe sur l'iPhone.** Pas avant : la version qui partirait n'a jamais tourné sur un téléphone.

- La v1778 contient les lots H à K **et** `main` (v1746 : la conformité Apple, le départ du Survivant refait, le démarrage de l'ordinateur). La conformité Apple est obligatoire pour la resoumission : aucune version sans `main` ne peut partir.
- Le commit d'avant (`524c05ece`, v1777) contient les lots sans `main`. Il sert à comparer si un doute porte sur la fusion plutôt que sur un lot.
- **Le lot à surveiller est H** : c'est le seul qui change l'ordre du premier lancement. I, J et K sont des filets : ils ne font rien tant que le défaut qu'ils visent n'arrive pas.
- **Un `?sans=` ne se passe pas dans l'app de l'App Store** : `CC_QS` n'existe que dans l'app de mesure (build Debug). Si un lot déçoit au contrôle, il faut l'éteindre dans le code avant de bâtir l'app : c'est une ligne par lot. Dis-moi lequel, ou fais-le à la main (la constante est citée dans le tableau des interrupteurs).

### Les versions

| Version | Commit | Contenu | Interrupteur |
|---|---|---|---|
| v1774 | `d2082c9db` | H : le film part dès que l'indispensable est lié, ou à 20 s | `sans=filmtot` ; réglage `filmtotmax=NN` (secondes) |
| v1775 | `c06be84ed` | I : le filet du guichet compte le temps vu et passe à 45 s | `sans=filetvu` |
| v1776 | `1bdaa2ba3` | J : la question « as-tu fini ? » recule après une image longue | `sans=questiondouce` |
| v1777 | `524c05ece` | K : plus de photo neuve à l'écran de fin du Survivant | `sans=photofin` |
| — | — | L : défaut non confirmé, rien de changé | — |
| v1778 | `1e3b29575` | `main` (v1746) fusionné dans la branche | — |

Pour revenir à la v1773 dans l'app de mesure : `&sans=filmtot,filetvu,questiondouce,photofin`.

Où éteindre un lot dans le code : `FILM_TOT.on` (`code/interface/vignette-moteur.js`), `FILET_VU` et `Q_DOUCE` (`code/rendu/guichet-puce.js`), `PH_FIN_TEL` (`code/multi/multi-ecrans.js`). Puis `node code/assembler.cjs`, et `sw.js` +1.

### Le contrôle final sur l'iPhone (liste courte)

App de mesure « CC BANC » bâtie depuis la pointe de la branche, par câble, téléphone chaud. « Avant » = la même app lancée avec `&sans=filmtot,filetvu,questiondouce,photofin`. Alterner après / avant.

| # | Passage | Ce qu'on lit | Pour dire « on envoie » |
|---|---|---|---|
| 1 à 3 | **3 premiers lancements** (app supprimée puis réinstallée, écran allumé), plus 1 « avant » | `film`, `boule`, `menu` dans le résumé ; la ligne `filmtot` ; le pire trou après le film ; à l'œil : le film saccade-t-il, le menu est-il complet quand il s'ouvre | `film` avant 25 s (48 s avant) ; aucun gel de plus d'une seconde à l'ouverture du menu ; le film reste regardable ; le menu n'arrive pas plus tard qu'« avant » |
| 4 à 6 | **3 relances** (app déjà lancée une fois), plus 1 « avant » | les mêmes ; la ligne `guichet` : `forcées` ; `gpp.COMPLETION` (pire) | rien n'est pire qu'« avant » ; `forcées 0` ; pas de ligne `filmtot` avec « plafond » (en relance le paquet finit avant) |
| 7 et 8 | **2 Survivant nuages**, 7 bots, jusqu'à l'écran de fin, puis retour au menu. **Avant le premier : ouvrir le Survivant à la main et accepter les règles** (l'écran vient de `main` ; sans cela le passage automatique reste bloqué au menu, comme mon banc l'a été) | le gel au retour au menu ; `carPhoto` dans les blocages ; `gpp.COMPLETION` (pire) au départ ; `forcées` ; à l'œil : le départ refait (il vient de `main`), les bots fluides, le classement de fin | aucun blocage `carPhoto` après la course ; pas de gel de plus d'une seconde au retour au menu ; `gpp.COMPLETION` pire sous 250 ms (761 avant) ; le départ et la course se jouent normalement |

En plus, une fois, à l'œil : **le classement de fin du Survivant montre des silhouettes** à la place des photos des bots pas encore photographiés. C'est voulu (lot K). Si ça ne te plaît pas, `sans=photofin` rend les photos, avec leur gel.

**Si un passage déçoit :**

- le film saccade trop, ou le menu s'ouvre trop vide au premier lancement : essayer `&filmtotmax=30`, puis `&sans=filmtot` ;
- une ligne `forcées` qui n'est pas 0 avec « filet 45 s » : `&sans=filetvu` et me le dire ;
- des caisses ou des décors qui apparaissent en retard en course : `&sans=questiondouce` ;
- tu veux les photos à l'écran de fin : `&sans=photofin`.

### Prêt à emballer : ce que le git dit

Vérifié sur `origin` le 16/12.

- **`main` (v1746) n'a pas le travail du démarrage iPhone** (v1747 à v1777 : 59 commits de cette branche). Après la fusion faite ici, `main` est entièrement contenu dans la branche : la mettre sur `main` sera une avance simple, sans conflit. **Je ne l'ai pas fait : c'est ta décision.**
- **Deux commits de `origin/conformite-apple` ne sont nulle part ailleurs** : `e2f8f700c` (le `www/` de l'app refait sur la v1746 et le build passé à 137) et `24df5bdf3` (la marche à suivre de la resoumission, `passation/RESOUMISSION-APPLE-2026-12-15.md`). Je ne les ai pas fusionnés : ils touchent `app-ios/`, et leur `www/` (v1746) serait de toute façon périmé. **À faire au moment d'emballer** : reprendre le texte de la resoumission, refaire `cd app-ios && npm run sync` depuis la version qui part, et passer le build à 137 (ou plus si le 137 a déjà été envoyé).
- **Sur `main` et sur cette branche, l'app est encore au build 134 et embarque le jeu du 13/12** (`app-ios/www/maj.json`). Sans `npm run sync`, l'app partirait avec l'ancien jeu.
- **Le build 137 n'est jamais parti** : `~/cash-car/envoi-137.log` finit par `No signing certificate "iOS Distribution" found`, `Cloud signing permission error`, `EXPORT FAILED`. Il faut te reconnecter dans Xcode (Réglages, Accounts) avant tout envoi. Je ne peux pas le faire à ta place.
- **Une branche de jeu n'est pas intégrée** : `origin/survivant-bots-allure` (`684647f20`, 14/12 : les bots du Survivant avec toutes les voitures et toutes les couleurs). Elle n'est ni dans `main` ni ici. Je ne l'ai pas fusionnée : c'est une nouveauté, et elle touche le départ que `main` vient de refaire. À toi de dire si elle part dans cet envoi.
- Les autres branches récentes sont déjà dans `main` ou dans cette branche, ou ne concernent pas le build (`evolution-ryzen`, mesures, notes). `origin/fluide-survivant-ips` a un commit en plus qui n'ajoute qu'un script de mesure et une note.
- Le dossier iCloud `Documents/GitHub/CAR-CASH-GIT` (branche `demarrage-a-froid`) contient deux commits jamais poussés et des restes de synchronisation : c'est un `www/` de la v1661, périmé. Rien à en reprendre. Ne pas emballer depuis ce dossier.
- D'après l'audit d'un agent (non revérifié par moi) : aucun secret en clair dans le dépôt ; les points du refus d'Apple sont traités dans `main` (plus de « jackpot » ni de « casino », un diamant à la place du billet, la modération du Survivant). Trois points ne se vérifient pas depuis le code : le webhook de signalement côté serveur, les réglages d'App Store Connect, la page de confidentialité en ligne.

## Note : les comptes de trous ont été refaits le 16/12

Les comptes de trous sous le serpent de ce document ont été refaits le 16/12 avec `outils/banc-demarrage/trous-serpent.cjs`.
La première version les sous-comptait : elle lisait les notes de la boîte noire, où la sonde n'écrit que ses 20 premiers trous. Tout trou venu après (vers 20 s et plus) manquait.
**Les chiffres ci-dessous sont les bons.**
Le premier lancement des lots B à F n'est pas recomptable : la sonde du jeu ne garde que ses 60 derniers trous, et il y en a 64 à 99. Il l'est au lot G, où le banc garde sa propre liste.

## En bref

- **Le banc sait maintenant ramer comme l'iPhone chaud.** Ralenti ×5 (`--cpu 5`), il retrouve le « prêt » vers 37 à 47 s, la boule vers 46 à 55 s, une centaine de programmes au « prêt » (110 au banc relancé, 116 à 118 en premier lancement, 105 sur l'iPhone), et le pire pas de la piste à 2 ms près (lot A).
- **Moins de temps perdu sous le serpent, et plus aucun trou de plus d'une seconde.** Résultat final, de v1767 à v1773, au banc ralenti, relancé, après la lecture du script : 6 trous de plus de 250 ms au lieu de 10, 3,4 s perdues au lieu de 11 s, et plus aucun de plus d'une seconde (le pire fait 0,9 s au lieu de 3 s). En premier lancement : 7 trous au lieu de 12, 3,7 s au lieu de 11,9 s, le pire 0,9 s au lieu de 3,2 s (5,8 s dans le pire passage v1767). C'est au banc : à confirmer sur l'iPhone. La lecture du script elle-même (≈ 11 s au banc) n'est pas découpable, et la cible « aucun trou de plus de 250 ms » n'est pas atteinte (section G).
- **Le démarrage n'est pas plus court.** Le film part vers 36 à 38 s, la boule est prête vers 45 s, le menu vers 50 s, comme en v1767. Les lots visaient les gels, pas la durée.
- **La boule de l'iPhone à 49 s n'est pas une boule en retard.** Sur l'iPhone, le « prêt » est à 40,8 s, et la boule suit environ 8 s plus tard : c'est le cas normal. La boule y arrive tard parce que le « prêt » arrive tard (voir « Les choix », point 3).
- **Au banc, la boule qui attend 20 s est comprise, et à moitié réglée.** Au banc, une boule sur deux ou trois arrivait 20 s après le film (57 à 60 s). Cause : quand le film part avant la fin du « départ d'avance » (la première course bâtie d'avance), celui-ci ne recevait plus rien. Il avance maintenant sous le film : la course est bâtie quand la boule s'ouvre, et le canyon revient à 8 à 12 s. Mais sur la carte la plus longue à bâtir, la grotte, la boule attend encore 19 à 20 s. Un réglage la ramène à 13 s (`?filmfaimavant=14`) ; il est éteint par défaut parce qu'il prend des images au film. Au banc : à confirmer sur l'iPhone.
- **Le lissage a un prix.** Le travail de fond coupé en tranches avance moins vite : le film part désormais à son plafond dans tous les passages. En relancé, il manque les tôles ; en premier lancement, les tôles ou la liaison des programmes (les tôles 1 fois sur 3 en F, 3 fois sur 7 en G).
- **Les 105 programmes ne sont sans doute pas un défaut.** La ligne `programmes` compte ceux que three a fait naître ; le banc comptait ceux envoyés à la puce (36 à 45). Au banc, l'écart s'explique ainsi. Sur l'iPhone, le nombre envoyé à la puce n'a pas été mesuré : à confirmer (passage 5 de la liste « À refaire »). La boîte noire écrit maintenant les deux, avec le compte par demandeur (lot C).
- **Les gels notés « menu » seraient ceux du serpent**, vus par un autre témoin : cet état est celui du jeu sous le serpent et sous le film. C'est vrai pour trois des quatre gels de l'iPhone ; celui de 52 s tombe après la boule (lot D). Hypothèse, à confirmer sur l'iPhone.
- **La boîte noire ne perd plus le début d'un lancement** : un résumé à part (`cashcarLancement`), affiché en tête par `lire-banc.sh`, et la page cachée ne compte plus dans les plafonds (lot E ; essayé au banc avec une page cachée simulée, à confirmer dans l'app).
- **L'ordinateur ne bouge pas** : `ordi-sain.cjs` SAIN avant et après, menu à 39,7 s les deux fois (et SAIN en v1773, menu à 35,5 s). Les corrections des lots B, D et G sont au téléphone seulement ; celles du lot E (le résumé, le temps vu) tournent aussi sur l'ordinateur (voir F, « L'ordinateur ne bouge pas »).
- **Deux choses n'ont jamais tourné** : rien n'a été vu sur un iPhone, et le python de `lire-banc.sh` n'a pas pu être lancé sur ce PC. Les deux sont en tête de la liste « À refaire sur l'iPhone », à la fin.

Versions : v1768 (lot B), v1769 (C), v1770 (D), v1771 (E), v1772 (F), v1773 (G). Vingt-deux interrupteurs `?sans=`, un par correction, listés à la fin.

## A. Un banc qui rame comme un iPhone chaud

### Ce qui a été ajouté aux bancs

Les deux bancs (`outils/banc-demarrage/lancement-froid.cjs --iphone 1` et `outils/multi/banc-iphone-survivant.cjs`) avaient déjà `--cpu N` (`Emulation.setCPUThrottlingRate` de Chrome), mais rien n'était calé ni relevé pour le comparer au téléphone. Ajouté :

- **`resume.vrai`** : les chiffres que le vrai iPhone note lui-même dans sa boîte noire, lus de la même façon — étapes libérées, « prêt en », `programmes` au « prêt » (`renderer.info.programs.length`), nombre d'étapes, ligne `dense`, trous de plus de 120 ms et de plus de 250 ms sous le serpent, le pire, et les six pires avec leur ligne `JS … · GL … · fil …`. `sortie.serpent` garde les 60 derniers trous (`dbgSerpent()`).
- **`--hz 60`** (le défaut avec la puce simulée) : les images de la page arrivent à 60 par seconde quel que soit l'écran du PC. Sans cela, dans une session de bureau à distance, Chrome sans fenêtre tourne à 32 images par seconde et tout le démarrage s'allonge (chaque étape du chargement prend une image).
- **`pcRef_ms`** : la vitesse du PC au moment du passage (une boucle de calcul fixe, la meilleure de cinq), écrite dans chaque sortie. Elle sert à écarter un passage fait pendant que le PC travaillait à autre chose.
- **`BANC_PRIORITE=haute`** (variable d'environnement, Windows) : le Chrome du banc passe en priorité haute. À utiliser quand le PC est occupé.
- **`--cpuprofil "a:b"`** : le profil du processeur entre deux instants du lancement, avec pour chaque image de plus de 250 ms les fonctions qui y ont coûté le plus (temps propre et temps total). C'est l'outil du lot B.
- **`--tot "expr"`** sur le banc du démarrage aussi (il n'existait que sur celui du Survivant) : par exemple `--q "appareil=iPhone14,2" --tot "dbgPiloteSim({t:2})"` pour l'état thermique 2.
- `tableau-iphone.cjs` : six colonnes de plus (étapes, « prêt », pire trou du serpent, trous > 120 et > 250 ms, programmes au « prêt »).

**Une erreur de mesure corrigée au passage.** `--profil <dossier>` (le profil Chrome chaud, obligatoire avec la puce simulée) allumait aussi le profileur de V8 pendant tout le film : toutes les mesures du 14/12 ont été faites avec lui. Il ne s'allume plus que sur `--profil 1`. L'effet sur les chiffres du 14/12 n'a pas été chiffré à part.

### Les conditions du PC, ce 15/12

PC Xeon 4 cœurs, **dans une session de bureau à distance (écran à 32 Hz)**, et **un autre travail occupait environ 80 % du processeur pendant toute la session** (un entraînement de bots lancé ailleurs, laissé tel quel). `pcRef_ms` : 255 à 280. Le 14/12, le PC était libre et à 60 Hz.
Conséquence : même sans ralentissement, le banc d'aujourd'hui est plus lent que celui du 14/12 (film à 13,3 s au lieu de 7,9 s). **Les chiffres de ce document ne se comparent qu'entre eux**, avant et après, mesurés le même soir, en alternance.

### Le calage : N = 5

Tous les passages : v1767, puce simulée, profil Chrome chaud, 60 Hz, priorité haute.

| | Vrai iPhone chaud (th 2) | ×1 | ×4 | **×5**, relancé (`--lien 20`) | **×5**, puce à 350 ms |
|---|---|---|---|---|---|
| Étapes libérées | **23,4 s** | 5,7 | 20,4 | **29,3 · 26,5** | 29,0 |
| « Prêt » (le film peut partir) | **40,8 s** | 13,3 | 30,1 | **37,9 · 37,2** | 47,0 (plafond « lier ») |
| Boule prête | **≈ 49 s** | 20,2 | 51,5 (plafond) | **46,2** · 58,6 (plafond « depart-avance ») | 55,3 |
| Pire trou sous le serpent | **9,66 s** | 1,7 | 9,9 | **13,4 · 12,9** | 12,8 |
| Une image de `loop()` de plusieurs secondes | **3,6 s** | 0,34 | 1,3 | **1,5 à 2,0** (deux par passage) | 2,0 |
| Trous de plus de 120 ms sous le serpent | **52** | 7 | 22 | **25 · 26** | 70 |
| `programmes` au « prêt » | **105** | 91 | 107 | **110** | 118 |
| Le pire pas de l'étape « piste » | **474 ms** | 119 | 336 | **472** | 455 |
| Ligne `dense` | 158 im, 4228 ms | 299 im, 1458 ms | 124 im, 3279 ms | 103 im, 4052 ms | 157 im, 4907 ms |

**Retenu : `--cpu 5`.** Le vrai iPhone (cache de la puce à moitié chaud) tombe entre le ×5 relancé et le ×5 à 350 ms : « prêt » 40,8 s entre 37,9 et 47,0 ; boule 49 s entre 46,2 et 55,3 ; 52 trous entre 25 et 70 ; 105 programmes pour 110 ; et le pire pas de la piste est le même à 2 ms près (474 contre 472), ce qui cale le calcul pur.

**Ce que le ×5 reproduit :**
- la durée d'ensemble (« prêt », boule) ;
- **les 105 programmes au « prêt »** : 91 sans ralentissement, 107 à ×4, 108 à 111 à ×5 relancé, 116 à 120 à ×5 en premier lancement. Au banc, c'est donc un effet de la lenteur, pas une différence entre le banc et l'iPhone (voir le lot C) ; à confirmer sur l'iPhone ;
- des images de `loop()` de 1,5 à 2 s juste à la fin des étapes ;
- le filet des 15 s de `chargementTick` : à ×6 (trop lent, non retenu) il se déclenche et donne la même signature que l'iPhone, en plus fort : `trou 13312 ms · JS image loop 12957 + étape garage 2770`. À ×5 il passe à 2 s près (les étapes durent 12,6 à 13 s après la première image).

**Ce que le ×5 ne reproduit pas, ou mal :**
- **La lecture du script est trop lente au banc.** Le premier grand trou (12,9 à 13,4 s) est la lecture du script du jeu par Chrome ralenti, dont 4,5 s d'un seul `texImage2D` à la création du moteur de rendu : c'est Chrome sous Windows qui démarre sa carte graphique (`#renderer 4630 ms` au banc, **29 ms** sur l'iPhone). Sur l'iPhone la toile 3D existe à 4 s, au banc à 13,7 s.
- **Ce qui suit est donc trop court au banc** : de la toile au « prêt », 24 s au banc contre 37 s sur l'iPhone. Les deux erreurs se compensent dans le total. Un N plus grand rapprocherait la suite mais éloignerait encore le début.
- **Les gels du film et du menu** (1,2 à 1,9 s sur l'iPhone) : 0,1 à 0,4 s au banc.
- **Le trou de 9,66 s de l'iPhone** n'est pas identifié (sa ligne est perdue). Au banc, le trou de cette taille est la lecture du script ; sur l'iPhone il tombe très probablement après. Hypothèse : le filet des 15 s se serait déclenché à 19,7 s (même signature qu'au banc à ×6), alors que les étapes ne demandent que 4 s de calcul à ×5 ; le fil aurait donc été pris ailleurs une dizaine de secondes. Non prouvé : à confirmer avec le résumé du lot E.
- Le Survivant n'a pas de mesure sur l'iPhone en v1767 : rien à quoi le comparer.

### Le Survivant, ralenti ×5 (v1767, nuages, 7 bots, relancé)

| | ×1 | ×5 |
|---|---|---|
| Film · boule · menu | 13,3 · 20,3 · 25,3 s | 38,3 · 45,3 · 50,5 s |
| Pire gel au menu | 0,1 s | 0,4 s |
| Pire gel dans la salle (le Survivant ouvert, avant le départ) | 1,0 s | **6,1 s** |
| Pire gel au départ (décompte et 8 premières secondes) | 0,1 s | **5,7 s** |
| Pire gel en course | 0,2 s | 0,1 s |
| Images par seconde : salle · départ · course | 30 · 59 · 59 | 10 · 9 · 17 |
| Coupure de la 3D, erreur | 0 | 0 |

Un seul passage de chaque. À ×5 la salle et le départ gèlent 6 s : c'est du calcul (aucun appel WebGL ne bloque plus de 30 ms). Le Survivant ralenti n'est pas dans les lots B à E ; il est noté ici pour la suite.

### Les commandes

```
# démarrage, iPhone chaud, relancé puis « premier lancement » (profil Chrome chaud ; le premier passage sur un profil neuf est une amorce, à jeter)
BANC_PRIORITE=haute node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --profil <dossier> --cpu 5 --lien 20
BANC_PRIORITE=haute node outils/banc-demarrage/lancement-froid.cjs --iphone 1 --reel 1 --profil <dossier> --cpu 5 --lien 350
# le profil du processeur des 48 premières secondes
… --cpu 5 --lien 20 --cpuprofil 0:48
# Survivant
BANC_PRIORITE=haute node outils/multi/banc-iphone-survivant.cjs --carte nuages --profil <dossier> --cpu 5 --lien 20
```

Les passages du calage sont rangés dans `passation/mesures-fable/retour-lotA-v1767.json`.

## B. Les trous sous le serpent (v1768)

### D'où ils venaient

Le profil du processeur au banc ralenti (`--cpu 5 --cpuprofil 0:48`, v1767) nomme les fonctions qui tiennent le fil principal pendant chaque trou. Les plus longs, hors lecture du script :

| Trou (v1767, ×5) | Qui tenait le fil | Ce qui a été fait |
|---|---|---|
| 3,4 s juste après la lecture du script | `openGarage` 2,4 s : le tic de 140 ms de la coque rappelait `garAccueil` avant que l'étape « garage » soit passée, et l'atelier se bâtissait d'un bloc | l'étape tient ; l'atelier est un générateur mené par tranches (`?sans=ateliertranches`) |
| image `loop` de 2,4 s (première vraie image du menu) | `richInit` 1,2 s (la pluie de richesse de l'écran titre) + un compile de scène 0,65 s | `richInit` est un générateur mené par une étape du chargement (`?sans=richessetranches`) |
| image `loop` de 1,6 s | `combiChauffe` 1,56 s : la découpe de la tôle du combi | la fabrique du combi est un générateur ; sa préchauffe rend la main toutes les 28 ms (`?sans=combitranches`) |
| dans le trou de la lecture du script | `chauffe` du film 2,4 s : 660 vignettes de la boule, leur conversion en ImageBitmap, le son hors ligne | la chauffe du film est une suite de tâches de 24 ms (`?sans=filmtranches`) |
| 0,57 s (minuteur à 9 s) | `fruitsChauffe` : cinq maillages + un compile de TOUTE la scène | une tâche par fruit, et un compile de ses seuls objets (`?sans=fruitstranches`, `?sans=compileseul`) |
| compiles de scène (0,3 à 0,65 s chacun) | `nuageChauffe`, `fruitsChauffe` : toute la scène, caché compris, d'un bloc | le caché de la scène naît en tranches sous le serpent, un enfant de la scène après l'autre (`?sans=cachestranches`) |
| image `loop` de 3,6 s sur l'iPhone (à 19,7 s) | hypothèse, reproduite au banc à ×6 mais pas mesurée sur l'iPhone : le filet des 15 s de `chargementTick`. Passé 15 s, il vidait tout le chargement restant d'un bloc. L'instant de départ de ce filet sur l'iPhone n'est pas connu (le 4,7 s souvent cité est celui du banc du 14/12) | au téléphone le filet ne vide plus rien : le chargement continue à son rythme (`?sans=filetdoux`) |

### Ce qui reste, et pourquoi

Mesuré au banc ralenti (`--cpu 5 --lien 20`, 60 Hz, relancé), passages alternés v1767 / v1768, puis le profil du processeur de la v1768 :

| Trou restant (v1768, ×5) | Qui tient le fil | Pourquoi il reste |
|---|---|---|
| 6,7 s (10,6 à 11,7 s sans le profileur) | la lecture du script : le jeu est UNE fonction de 14 Mo, que le navigateur lit puis exécute d'un trait (3,6 s d'exécution, 2,9 s de lecture) ; au banc s'y ajoutent 4,4 s de démarrage de la carte graphique de Chrome sous Windows, que l'iPhone n'a pas | indivisible sans couper le script en plusieurs fichiers : hors de ce lot |
| 1,2 s | `envCielCalc` (0,96 s) : le ciel d'ambiance du premier biome calculé sur le fil principal, son calcul d'avance par le travailleur n'étant pas demandé au lancement | repris au lot D |
| 1,2 s (0,8 s de calcul) | la première tranche de la piste : `pisteRoute` 0,49 s | une tranche du générateur de la piste, pas recoupée |
| 1,1 s | `initAudio` au départ du film (le banc de sons : `gomBatit` 0,43 s, `gomChant` 0,37 s) | voulu à cet instant (lot 6 de la v1765 : dans le noir d'avant le film) ; repris au lot D |
| 0,8 s | la première vraie image du menu : `garageRender` 0,24 s, `chuteRender` 0,22 s, un compile 0,17 s | repris au lot D |
| 0,7 s | l'étape « garage » : `garageShow` 0,53 s (`garageFamilles` 0,26 s, `buildCar` 0,22 s) | repris au lot D |
| 0,5 s | `garArgent` 0,42 s : les liasses de l'atelier, un seul pas du générateur de l'atelier | repris au lot D |
| 0,3 à 0,45 s | `buildCloudsG` 0,38 s, `pisteRoute` 0,33 s, un pas de `richInitG` 0,27 s (`fruitGeo`), `spawnPickupsG` 0,22 s | des pas de générateurs déjà en tranches, un peu gros à ×5 |

### Les chiffres (banc ralenti ×5, relancé)

| | v1767 | v1767 | v1768 | v1768 | v1768 (profil) |
|---|---|---|---|---|---|
| Passage | b4-av-1 | b4-av-2 | b4-ap-1 | b4-ap-2 | b4-ap-prof |
| Étapes finies | 29,9 s | 27,7 s | 29,2 s | 27,6 s | 25,0 s |
| « Prêt » | 39,2 s | 36,0 s | 38,2 s | 36,2 s | 33,0 s |
| Film · boule · menu | 39,9 · 46,9 · 52,1 | 37,4 · 57,4 · 62,7 | 39,5 · 46,5 · 51,5 | 37,5 · 44,5 · 49,9 | 34,5 · 41,5 · 46,9 |
| Lecture du script (le premier trou) | 11,1 s | 12,6 s | 11,7 s | 10,6 s | 6,7 s |
| Ensuite, trous de plus de 250 ms : nombre · somme | 9 · 12,9 s | 8 · 9,4 s | 14 · 8,0 s | 11 · 6,7 s | 16 · 8,8 s |
| Ensuite, trous de plus de 1 s | 4 | 4 | 3 | 2 | 3 |
| Ensuite, les pires | 5,6 · 2,2 · 1,6 · 1,1 s | 3,0 · 2,2 · 1,5 · 1,0 s | 1,3 · 1,3 · 1,0 · 0,8 s | 1,2 · 1,1 · 0,99 · 0,8 s | 1,2 · 1,2 · 1,1 · 0,8 s |
| Programmes nés au « prêt » | 109 | 109 | 91 | 93 | 91 |
| Programmes envoyés à la puce avant la boule | 36 | 35 | 36 | 36 | 36 |

Lecture :
- **Le temps perdu dans les trous après la lecture du script baisse, leur nombre non.** La somme passe de 9 à 13 s à 7 à 9 s, et le pire trou de 3 à 5,6 s à 1,2 ou 1,3 s. Mais il reste 11 à 16 trous de plus de 250 ms (contre 8 et 9 en v1767), dont 2 ou 3 de plus d'une seconde (contre 4) : le travail est maintenant coupé en tranches, et à ×5 beaucoup de tranches dépassent encore 250 ms. Les trous restants sont nommés dans le tableau précédent. La cible « moins de 250 ms » n'est pas atteinte.
- **La durée totale ne bouge pas** (boule à 44,5 à 46,5 s contre 46,9 s) : le même travail est fait, en tranches. Au banc, c'est la lecture du script et la liaison des programmes qui fixent la durée. Le serpent, lui, n'est plus figé : 46 à 50 trous de plus de 120 ms contre 22 à 26, parce que le fil rend la main entre les tranches.
- Le passage b4-av-2 (boule à 57,4 s) est le cas, déjà vu au lot A, où la boule attend 20 s après le film. Il existe aussi en v1768 (passage b5-ap-1 : film à 37,7 s, boule à 57,8 s). La cause est trouvée et ne tient pas à ce lot : quand le film part avant la fin du « départ d'avance », celui-ci ne reçoit une tranche que si l'image du film n'est pas en retard, et à ×5 toutes le sont. Il n'avance plus, et la boule attend son plafond de 20 s. Repris au lot D.
- Le profil du processeur allège la lecture du script (pas de 4,4 s de `texImage2D` : le profileur démarre la carte graphique plus tôt). Les passages « profil » ne se comparent qu'entre eux.

### Un défaut de ma première version, trouvé au banc

Trois passages sur cinq de ma première version ouvraient le menu 0,2 s après le départ du film, sans la boule. Cause : j'avais nommé `FILM_TR` l'interrupteur de la chauffe en tranches, et ce nom masquait, dans la fonction de l'intro, l'objet `FILM_TR` du film (`interface/vignette-moteur.js`). Le film plantait à chaque image (`Cannot create property 'fin' on boolean`), et son filet ouvrait le jeu à la troisième. Corrigé (l'interrupteur s'appelle `CHAUFFE_TR`), et une image du film qui plante le dit désormais une fois dans la console (`console.warn('intro', …)`) : jusque-là elle ne laissait aucune trace. Le banc rend aussi `introErr`. Cinq passages après la correction : la boule à chaque fois, `introErr` vide.

Une relecture indépendante (sous-session Opus, lecture seule) a confirmé cette cause et relevé quatre points, tous intégrés : le chargement qui restait au départ du film se vide d'un bloc dans le noir d'avant le film, au lieu de continuer sous la boule ; une image n'enchaîne les étapes qu'après une étape légère (moins de 12 ms) ; une exception pendant la construction de l'atelier ne laisse plus un générateur fermé ; la découpe du combi ne prend qu'une demi-image.

### Les interrupteurs

`?sans=filetdoux`, `?sans=ateliertranches`, `?sans=richessetranches`, `?sans=combitranches`, `?sans=filmtranches`, `?sans=fruitstranches`, `?sans=compileseul`, `?sans=cachestranches`. Ils se cumulent (`?sans=filetdoux,combitranches`). Tout est au téléphone seulement : gardé sur `ALLEGE` ou `TEL_NATIF`, et pour `compileseul` et `cachestranches` sur `PAQ.on` (les paquets du guichet, `TEL_PUCE`). L'ordinateur garde le chemin de la v1767, sauf un ordinateur jugé lent (`POSTE.allege`), qui prend `ALLEGE` et donc le chemin du téléphone.

Les passages sont rangés dans `passation/mesures-fable/retour-lotB-v1768.json`.

## C. Pourquoi 105 programmes au « prêt », et pas 36 à 45 (v1769)

### Les deux chiffres ne comptaient pas la même chose

- **« programmes 105 »** dans la ligne `chargement` de la boîte noire, c'est `renderer.info.programs.length` : tous les programmes **nés** dans three, y compris ceux que le guichet de la puce garde en file sans les envoyer (rang « course » et rang « reste » : la puce ne les reçoit qu'une fois le menu ouvert).
- **« 36 à 45 avant la boule »** dans mon tableau, c'était le nombre de programmes **envoyés à la puce** (`linkProgram`) avant la boule : le paquet « menu » seul.

L'iPhone ne lierait donc pas le double. C'est vrai au banc, dans les deux sens ; sur l'iPhone, le nombre envoyé à la puce n'a pas été mesuré, c'est à confirmer (passage 5 de « À refaire ») :

| Banc | nés au « prêt » | envoyés à la puce avant la boule |
|---|---|---|
| v1767, sans ralentissement (lot 8) | 91 | 36 à 45 |
| v1767, ralenti ×5 | 108 à 111 (116 à 120 au premier lancement) | 35 à 36 (36 à 44 au premier lancement) |
| iPhone chaud, v1767 | 105 | non mesuré |
| v1768 et v1769, ralenti ×5 | 91 à 93 (99 au premier lancement) | 36 à 38 (45 au premier lancement) |

### D'où venaient les 15 à 20 de plus quand le démarrage est lent

L'écart entre 105 et 36 à 45 a donc deux parts. La plus grosse (une cinquantaine) est la file du guichet : des programmes nés, pas encore envoyés. Le reste (15 à 20) ne paraît que sur un démarrage lent :

`?guichetqui=1` au banc ralenti (v1767) nomme les demandeurs. Deux chauffes à heure fixe compilaient **toute la scène, caché compris** : `fruitsChauffe` (un minuteur à 9 s : 51 programmes) et `nuageChauffe` (35) (relevé pendant la session, non rangé). Sur un démarrage rapide, elles passent quand la scène est encore presque vide ; sur un démarrage lent, la scène est déjà là, et tout son caché naît d'un coup sous le serpent. Aucune des pistes de la note n'est en cause : `TEL_PUCE`, la map tirée, la qualité N1 ou N2 ne changent pas ce compte au banc.

Depuis le lot B, ces deux chauffes ne compilent que leurs objets (`compileSeul`), et le caché naît par tranches. Ces programmes restent en file au rang « course » : ils ne coûtent rien à la puce avant le menu.

### La boîte noire le dit maintenant elle-même

Chaque programme mis en file est compté pour son demandeur (`GUI.parQui`, posé par `guichetPour(nom, fn)` autour de chaque compile nommé ; `code/rendu/guichet-puce.js`). Deux lignes de genre `programmes` sont écrites, au « prêt » puis quand la course est prête :

```
36.8 programmes | prêt · nés 91 (three 91) · envoyés à la puce 36 · prêts 36 · en file 55 (rang 0 : 0, course : 55, reste : 0) · par demandeur : caché 46, passes 12, menu 11, fruits 7, dessin 7, nuages 6, compile 2
```

(banc ralenti ×5, relancé, passage c2-ap-l20 ; relevé pendant la session, non rangé : le passage c2-ap-l20 du fichier du lot C n'a pas gardé cette ligne. Les passages des lots D et F en ont de toutes pareilles, par exemple d2-ap-2 : « nés 91 · envoyés à la puce 37 · en file 54 »). Lecture : 91 programmes existent, 36 sont partis à la puce et sont prêts, 55 attendent le menu. Les demandeurs : `caché` = le caché de la scène en tranches ; `passes` = les passes d'écran ; `menu` = la voiture du menu ; `fruits`, `nuages` = les deux chauffes ; `dessin` = nés dans le dessin d'une image ; `compile` = un compile sans nom. `caché (menu)` apparaît si le caché finit de naître au menu.

Sur l'iPhone, **le chiffre à comparer aux 36 à 45 du banc est « envoyés à la puce »**, pas « nés ». Si « envoyés à la puce » dépasse 50 au « prêt » sur l'iPhone, la liste par demandeur dira qui.

`dbgGuichet()` rend les mêmes chiffres (`parQui`, `compte`). Le banc garde les lignes `programmes`. Rien d'autre ne change dans le jeu : c'est un compteur, téléphone seulement (le guichet), sans interrupteur.

Les passages sont rangés dans `passation/mesures-fable/retour-lotC-v1769.json`.

## D. Les gels notés « menu » (`titreCiel`, `inGarage`, `garMenuH`) et la boule en retard (v1770)

### Ce que cet état désigne

Les quatre gels de 1,2 à 4,4 s de la note, entre 19 et 52 s, portent tous l'état `post figDir bvF touch inGarage garMenuH titreCiel`. Ce n'est pas le menu vu par le joueur, du moins pour trois des quatre gels : à ces instants l'iPhone est encore sous le serpent, puis sous le film. C'est l'état du jeu **dessous** : le menu y est déjà ouvert (l'atelier, le ciel du titre), parce que le chargement dense rend de vraies images du menu sous le serpent. Ces trois gels seraient donc les mêmes que ceux du lot B, vus par un autre témoin. Le gel de 52 s, lui, tombe après la boule (prête vers 49 s) : sous la boule ou au vrai menu. Hypothèse tirée du banc, à confirmer sur l'iPhone. Au banc ralenti, une fois le menu réellement affiché, le pire gel est de 0,3 à 0,5 s, en v1767 comme après.

Ce qui tourne dans cet état, d'après le profil du processeur : la pluie de richesse, l'atelier, le combi, les compiles de scène (lot B), puis ce qui restait après le lot B et qui est traité ici.

### La boule qui attend 20 s : le départ d'avance mourait de faim sous le film

Mesuré au banc ralenti, en v1767 comme en v1768 : un passage sur deux ou trois, la boule n'est prête que 20 s après le départ du film, au lieu de 7 (boule à 57 à 60 s, soit « prêt » + 21 s).

Ce n'est pas ce qui arrive sur l'iPhone de la note : son « prêt » est à 40,8 s et sa boule vers 49 s, soit environ 8 s après. C'est le cas normal ; la boule y arrive tard parce que le « prêt » arrive tard. Ce lot règle la boule qui attend 20 s au banc, pas les 49 s de l'iPhone.

- Sur un téléphone lent, le film part à son plafond (`INTRO_PLAFOND`, 30 s), le « départ d'avance » (la première course bâtie d'avance) pas fini.
- Le film lui donne alors une tranche de 4 ms par image, **mais seulement si l'image n'est pas en retard** (`filmTranche`, `code/moteur/intro-161.js`). À ×5 elles le sont presque toutes (622 images sur 673 au-delà de 20 ms, relevé pendant la session, non rangé ; dans les passages rangés, d1-sans-1 a 324 images sur 441 au-delà de 20 ms) : la ligne `chargement2` dit « tranches 4 ms : 0, sautées 97 ».
- Le départ d'avance n'avance donc plus du tout, et la boule tourne jusqu'à son propre plafond (20 s de film). Le toucher ouvre ensuite le menu avec un départ d'avance « PAS FINI ».

Correction (`?sans=filmfaim`, téléphone seulement) : une fois la boule écrite, si elle n'attend plus que le départ d'avance, chaque image lui donne 14 ms, en retard ou non ; avant, pendant que le film s'écrit, la règle d'avant reste, sauf si aucune tranche n'est passée depuis 180 ms.

| Banc ralenti ×5, relancé, v1770 | film | boule | boule − film | départ d'avance fini | images du film au-delà de 34 ms |
|---|---|---|---|---|---|
| d1-ap-1 | 38,5 s | 46,0 s | 7,5 s | 46,1 s | 76 sur 448 |
| d1-ap-2 | 38,7 s | 45,7 s | 7,0 s | 43,6 s | 74 sur 438 |
| d1-ap-3 | 39,1 s | 46,5 s | 7,4 s | 46,5 s | 80 sur 438 |
| d1-sans-1 (`?sans=filmfaim`) | 40,4 s | 47,4 s | 7,0 s | 41,1 s (fini dans le noir) | 49 sur 441 |
| d1-sans-2 (`?sans=filmfaim`) | 39,5 s | **59,5 s** | **20,0 s** | PAS FINI | 161 sur 877 |

Avec la correction, les trois passages donnent la boule 7 à 7,5 s après le film, départ d'avance fini. Sans elle, un passage sur deux retombe à 20 s (comme b4-av-2 en v1767, b5-ap-1 et c1-ap-l20 en v1768 et v1769). Le prix : une trentaine d'images de plus au-delà de 34 ms pendant que la boule attend (la boule tourne un peu moins vite pendant une à trois secondes).

Le budget de la boule qui attend se règle sans refaire l'app : `?filmfaim=20` (14 par défaut). Quand le film part alors que le départ d'avance n'a presque rien fait (passage d2-ap-1, sur la grotte : film à 33,1 s, boule à 47,3 s), la boule attend encore 14 s : c'est le temps du travail lui-même, fait à 14 ms par image, et le départ d'avance est cette fois fini au toucher.

### Les blocs de calcul restants (cinq corrections, préparées par un agent Opus, appliquées et mesurées ici)

| Correction | Interrupteur | Avant (v1768, profil ×5) | Après (v1770, profil ×5) |
|---|---|---|---|
| Le ciel d'ambiance du premier biome est demandé au travailleur dès que le niveau est connu (`envTot`, `code/voitures/finition.js`) : il n'était jamais demandé pour la piste bâtie au lancement | `?sans=cieltot` | un trou de 1,2 s (`envCielCalc` 0,96 s) | le trou a disparu |
| Les deux boucles du son de la gomme sont calculées d'avance par tranches du chargement, puis recopiées à la création du son (`gomTamponsG`, `code/son/graphe-audio.js`) ; mêmes échantillons, vérifié au bit près sous node | `?sans=gommeavance` | 1,1 s au départ du film (`initAudio`) | 0,53 s |
| Les liasses de l'atelier en tranches (`garArgentG`, `code/economie/argent-atelier.js`) ; même résultat au bit près | `?sans=argenttranches` | 0,49 s | 0,27 s, dont 0,14 s de ramasse-miettes |
| L'étape « garage » reprend la caisse que l'étape « caisse » vient de bâtir, au lieu de la rebâtir (`garageShow`, `code/interface/garage-lacher.js`) | `?sans=caisseaccueil` | 0,69 s | 0,45 s (il reste `garageFamilles` 0,26 s) |
| La mise en page de l'accueil est forcée une fois d'avance (`menuPret`, `code/interface/habillages-accueil.js`) | `?sans=menupret` | 0,81 s (première vraie image du menu) | 0,79 s : pas de gain mesurable |

### Les chiffres (banc ralenti ×5, relancé)

| | v1767 (d2-av-1) | v1770 (d2-ap-1) | v1770 (d2-ap-2) | v1770, profil (d2-ap-prof) |
|---|---|---|---|---|
| Étapes finies | 27,6 s | 25,4 s | 29,8 s | 24,5 s |
| Film · boule · menu | 37,4 · 44,4 · 49,6 | 33,1 · 47,3 · 52,4 | 38,1 · 45,1 · 50,3 | 32,3 · 39,3 · 44,2 |
| Après la lecture du script, trous de plus de 250 ms : nombre · somme | 10 · 10,6 s | 11 · 5,2 s | 9 · 5,2 s | 15 · 6,4 s |
| Trous de plus de 1 s | 4 | 1 | 1 | 1 |
| Les pires | 3,1 · 2,3 · 1,6 · 1,2 s | 1,1 · 0,6 · 0,6 s | 1,3 · 0,8 · 0,7 s | 1,3 · 0,8 · 0,5 s |

### Ce qui reste au-dessus de 250 ms (profil v1770, ×5)

- **1,3 s** (1,0 s de calcul) : la première tranche de la piste (`pisteRoute` 0,46 s et ce qui l'entoure). C'est maintenant le seul trou de plus d'une seconde après la lecture du script.
- **0,8 s** : la première vraie image du menu (`garageRender` 0,21 s, `chuteRender` 0,20 s, un compile 0,18 s). `menuPret` ne l'a pas réduite.
- **0,53 s** : `initAudio` (la console de son 0,15 s, la création du contexte audio, native).
- **0,45 s** : l'étape « garage » (`garageFamilles` 0,26 s : le HTML des deux bandes et sa mise en page ; le repousser décentrerait la barre des familles).
- **0,3 à 0,4 s** : des pas de générateurs déjà en tranches (`buildCloudsG`, `pisteRoute`, un fruit, `spawnPickupsG`, `buildCar` de l'étape « caisse »).
- **0,4 à 0,6 s**, plusieurs par passage : des images de `loop()` pendant la liaison des programmes et des tranches de la piste.

La cible « moins de 250 ms » n'est donc pas atteinte : 9 à 15 trous la dépassent encore, pour 5,2 à 6,4 s cumulées, contre 10 trous et 10,6 s en v1767 (d2-av-1). Le nombre ne baisse pas : à ×5, beaucoup de tranches dépassent encore 250 ms. Ce qui baisse, c'est la somme (≈ 11 s en v1767, ≈ 8 s au lot B, 5 à 6 s au lot D) et le pire trou (3 à 6 s en v1767, 1,1 à 1,3 s ici).

Les passages sont rangés dans `passation/mesures-fable/retour-lotD-v1770.json`.

## E. La boîte noire : le résumé du dernier lancement, et la page cachée (v1771)

Écrit par une sous-session Opus, relu par une autre, appliqué et passé au banc ici.

### Le résumé : `localStorage.cashcarLancement`

Une seule clé, réécrite à chaque jalon du lancement en cours. Le lancement d'avant est gardé une fois dans `avant`. Elle ne passe pas par les 80 entrées de la boîte noire : une partie de 7 minutes ne l'efface plus.

- **Le socle** (`code/page/debut-corps.html`, un des tout premiers scripts du corps, en tête de celui de la boîte noire) ouvre l'objet : version, heure, app ou web, paramètres. Il existe même si le grand script ne se charge jamais.
- **Les jalons** (`code/moteur/resume-lancement.js`, nouveau morceau) : `etapes`, `lier`, `pret` (avec le plafond, ce qui manquait s'il a joué, les programmes, la ligne du guichet et le compte par demandeur du lot C), `film`, `boule`, `menu`.
- À chaque écriture : **les 5 pires trous** avec leur ligne `JS … GL …`, leur nombre et leur somme ; **`th` et la batterie**, le premier relevé connu gardé à part (`etat0`, « au départ »).
- Coût : une écriture par jalon, au plus une toutes les 5 s pendant l'attente. Rien à chaque image. 2 à 3 Ko.
- `window.dbgLancement()` rend l'objet ; le banc le range dans sa sortie (`lancement`).

Extrait du passage e1-ap-l20 (banc ralenti ×5) : `"j":{"etapes":30.1,"lier":37.3,"pret":37.3,"film":38.3,"boule":55.9,"menu":60.8}`, `"retenu":["chauffe-intro","etapes","lier","tôles"]`, `"nTrous":52,"trousS":25`, puis les cinq pires trous, le premier étant la lecture du script (`11277 ms · JS tâche longue 10612 · GL texImage2D 4505`).

### Le lecteur

`sh outils/banc-perf/lire-banc.sh` affiche ce résumé **en tête**, avant les entrées de la boîte noire : une ligne par jalon, le guichet, les programmes par demandeur, l'état du téléphone au départ, les 5 pires trous, « LANCÉ CACHÉ » s'il y a lieu, et le lancement précédent sur une ligne. Toutes ses lignes commencent par `#` : `garde-iphone.cjs` et `iphone-auto.sh`, qui ne lisent que les lignes datées, ne voient rien changer. Une valeur inattendue dans le résumé n'empêche pas la suite de sortir.

### La page cachée au lancement

`window.__ccTempsVu()` = le temps écoulé moins le temps passé `document.hidden`. Le plafond du film (`introPoll`) et le filet des 15 s du chargement comparent ce temps vu. Le résumé note les intervalles cachés (`cache`, `cacheS`, `cacheDebut`) et le lecteur écrit « LANCÉ CACHÉ … → passage à écarter ». Rien d'autre ne change au démarrage.

Essai (Chrome sans fenêtre, page cachée simulée 8 s puis 3 s ; relevé pendant la session, non rangé) : au « prêt », 32,7 s brutes mais 25,9 s vues, le plafond de 30 s n'a pas joué.

### Les interrupteurs

`?sans=resumelancement` (rien n'est écrit), `?sans=tempsvu` (les plafonds comme avant ; le caché est quand même noté).

Contrairement aux lots B, D et G, ce lot n'est pas gardé sur le téléphone : le résumé et le temps vu tournent partout, ordinateur compris. Sur l'ordinateur, le temps vu ne change rien tant que la page reste visible ; si elle est cachée pendant le lancement, le plafond du film et le filet des 15 s ne comptent plus ce temps-là.

### Ce qui n'est pas vérifié

- **Le bloc python du lecteur n'a jamais tourné** : il n'y a pas de Python sur ce PC. Il a été relu deux fois, ligne à ligne. À lancer une fois sur le Mac avant de s'y fier : `sh outils/banc-perf/lire-banc.sh banc | head -30`.
- **Le vrai « caché »** : l'essai simule `document.hidden`. Si la vue web de l'app ne dit pas « caché » quand elle est lancée en arrière-plan, le temps vu ne retire rien et le plafond joue comme avant. Signe à guetter : `cache` vide alors que `attend` stagne sur « etapes ».
- La sonde du serpent ferme toujours son guet à 60 s de temps brut, et le chien de garde des 8 s compte aussi le temps caché : non touchés (la note demandait de ne rien changer d'autre).

### Deux retouches du lot D faites ici, après relecture

Dans la « faim » du film : après un pas indécoupable qui a débordé de plus de 50 ms, l'image suivante reste libre (la boule ne se fige pas en enchaînant de gros pas) ; et le compteur de débordement suit le budget de la tranche.

Le passage est rangé dans `passation/mesures-fable/retour-lotE-v1771.json`.

## F. Contrôle (v1772)

Banc ralenti du lot A : `--cpu 5 --hz 60`, puce simulée, profil Chrome chaud, priorité haute, un seul banc à la fois. « Avant » = v1767 (une copie montée depuis `origin/retour-iphone-v1767`, `--jeu`), « après » = v1771, **le même soir, en alternance**. La v1772 n'ajoute à la v1771 que le réglage `?filmfaimavant`, éteint par défaut (un passage relancé de contrôle en v1772 : film 33,9 s, boule 42,6 s, menu 47,4 s). Le PC était occupé à 80 % par un autre travail pendant toute la série (`pcRef_ms` 248 à 280) : les chiffres ne se comparent qu'entre eux.

« Médiane · pire ». Les trous sont comptés après la lecture du script (le premier grand trou, que le jeu ne peut pas couper) et jusqu'au départ du film.

### Relancé (`--lien 20`), 6 passages de chaque

| | v1767 | v1771 |
|---|---|---|
| Étapes libérées (s) | 28,8 · 30,4 | 28,8 · 30,2 |
| « Prêt » : le film peut partir (s) | 36,4 · 39,2 | 35,3 · 37,7 |
| Le film part (s) | 38,0 · 39,9 | 36,2 · 38,6 |
| Boule prête (s) | 45,4 · 57,4 | 45,3 · 52,9 |
| Boule prête, après le départ du film (s) | 7,0 · 20,0 | 7,2 · 19,0 |
| Le menu (s) | 50,5 · 62,7 | 50,6 · 57,6 |
| Lecture du script (le premier grand trou, s) | 12,2 · 12,6 | 11,1 · 11,7 |
| **Ensuite, trous de plus de 250 ms sous le serpent** | **9 · 11** | **10,5 · 13** |
| **… leur somme (s)** | **11,6 · 13,3** | **5,5 · 8,2** |
| … dont plus de 1 s | 4 · 4 | 1 · 2 |
| **… le pire (s)** | **4,3 · 5,8** | **1,2 · 3,4** (un passage, voir plus bas) |
| Pire gel pendant le film et la boule (s) | 0,1 · 0,1 | 0,1 · 1,1 (un passage, voir plus bas) |
| Pire gel au menu (s) | 0,3 · 0,3 | 0,3 · 0,4 |
| Images par seconde pendant le film | 35,5 · 32,6 | 32,0 · 26,8 |
| Pire appel bloquant (ms) | 30 · 30 | 30 · 33 |
| Programmes nés au « prêt » (`programmes`) | 109 · 111 | 91 · 92 |
| Programmes envoyés à la puce avant la boule | 35,5 · 36 | 36,5 · 37 |
| Programmes envoyés à la puce à la fin du relevé (quelques secondes de menu) | 38 · 39 | 56 · 59 |
| Le film est parti à son plafond | 2 sur 6 (manquait le départ d'avance) | 6 sur 6 (manquaient les tôles) |
| Le départ d'avance fini quand la boule s'ouvre | 5 sur 6 | 6 sur 6 |
| Coupures de la 3D, erreurs | 0 | 0 |

Les passages : v1767 = b4-av-1, b4-av-2, d2-av-1, f-av-l20-1, f-av-l20-2, f-av-l20-3 (rangés dans les fichiers des lots B, D et F) ; v1771 = ff-14-1, ff-14-2, f-ap-l20-3, f-ap-l20-4, f-ap-l20-5, f-ap-l20-6.

### Premier lancement (`--lien 350`), 3 passages de chaque

| | v1767 | v1771 |
|---|---|---|
| Étapes libérées (s) | 28,2 · 29,4 | 28,7 · 29,3 |
| « Prêt » : le film peut partir (s) | 47,0 · 47,1 | 47,0 · 47,1 |
| Le film part (s) | 48,4 · 48,6 | 47,9 · 48,1 |
| Boule prête (s) | 55,4 · 55,6 | 54,9 · 55,1 |
| Le menu (s) | 60,4 · 60,8 | 60,1 · 60,5 |
| Lecture du script (s) | 11,7 · 12,6 | 10,5 · 10,9 |
| Ensuite, trous de plus de 250 ms sous le serpent | non recomptable (voir G) | non recomptable (voir G) |
| … leur somme (s) | non recomptable (voir G) | non recomptable (voir G) |
| … dont plus de 1 s | non recomptable (voir G) | non recomptable (voir G) |
| … le pire (s) | non recomptable (voir G) | non recomptable (voir G) |
| Pire gel pendant le film et la boule (s) | 0,2 · 0,2 | 0,2 · 0,2 |
| Pire gel au menu (s) | 0,1 · 0,4 | 0,2 · 0,2 |
| Images par seconde pendant le film | 34,3 · 31,0 | 30,8 · 30,1 |
| Pire appel bloquant (ms) | 261 · 285 | 100 · 299 |
| Programmes nés au « prêt » | 118 · 120 | 99 · 101 |
| Programmes envoyés à la puce avant la boule | 44 · 44 | 44 · 44 |
| Le film est parti à son plafond | 2 sur 3 (la liaison, 47 s) | 3 sur 3 (la liaison ; une fois les tôles) |
| Coupures de la 3D, erreurs | 0 | 0 |

Les trous de ce tableau ne se recomptent pas : en premier lancement il y en a 64 à 99 de plus de 120 ms, et la sonde du jeu n'en garde que les 60 derniers. Le lot G les compte, le banc y gardant sa propre liste.

Un passage sur trois, de chaque côté, n'a envoyé que 36 ou 37 programmes et a été « prêt » plus tôt (45,1 s en v1767, 40,9 s en v1771) : le paquet du menu dépend de ce que le tirage met à l'écran.

### Ce que ces tableaux disent

- **Le temps perdu dans les trous est divisé par deux, leur nombre ne baisse pas.** Après la lecture du script, en relancé, la somme passe de 11,6 s à 5,5 s (médianes), et le pire trou de 4 à 6 s à 1,2 s dans 5 passages sur 6. Mais il reste 8 à 13 trous de plus de 250 ms (médiane 10,5), contre 9 en v1767 : le travail est coupé en tranches, et à ×5 beaucoup dépassent encore 250 ms. C'est le lot G qui fait baisser le nombre. En premier lancement, les trous ne sont pas recomptables (voir plus haut).
- **Les instants n'ont pas bougé.** Le film part vers 36 à 38 s, la boule est prête vers 45 s, le menu vers 50 s (48, 55 et 60 s en premier lancement). Les lots demandaient des trous plus courts, pas un démarrage plus court, et ce temps est tenu par trois choses que cette session n'a pas touchées : la lecture du script (11 s au banc), les étapes du chargement (une par image), et la liaison des programmes du menu.
- **La boule en retard n'est qu'à moitié réglée au banc** : voir ci-dessous.

### Le prix du lissage : le film part avant la fin des tôles

En v1767, les tôles (les caisses chauffées sous le serpent) et le départ d'avance passaient par gros blocs : c'étaient les trous de 2 à 6 s, mais le travail était fait quand la liaison se libérait. En v1771 ce travail passe par tranches de 28 ms, et il n'est plus fini à ce moment-là : **le film part à son plafond dans tous les passages** (en relancé, « tôles » manquant ; en premier lancement, les tôles ou la liaison). La faim du film (lot D) finit alors le départ d'avance sous le film ; les tôles finissent au menu.

Pourquoi les tranches avancent si lentement n'a pas été profilé. Le chiffre de la ligne `dense` donne une piste : dans trois passages (f-ap-l20-4, 5 et 6), 48 à 52 images de chargement en 4,1 à 4,6 s pendant la liaison, à 22 à 24 ms de travail chacune, soit un quart du temps ; dans les trois autres (ff-14-1, ff-14-2, f-ap-l20-3), 106 à 114 images en 7 à 11 s, à 24 ou 25 ms chacune. Le reste part très probablement dans les vraies images du menu rendues sous le serpent (`denseTick` : une toutes les 250 ms tant que des programmes de l'écran attendent leur liaison, toutes les 60 ms sinon, puis une par seconde une fois le paquet du menu complet), qui coûtent cher sur un processeur ralenti. Hypothèse, non profilée. En v1767 un bloc de tôle ne se laissait pas interrompre ; une tranche, si.

Conséquence mesurée : la boule est prête 7 s après le film dans 4 passages sur 6 (ville, espace, et deux sans départ d'avance relevé), 10,8 s sur le canyon (f-ap-l20-4, canyon-soir), **19 s sur la grotte** (f-ap-l20-6, grotte-midi). La carte tirée est rangée dans chaque passage (champs `carte` et `departAvance`).

### La grotte : la carte la plus longue à bâtir

Le départ d'avance de la grotte demande 5,3 à 6,2 s de calcul au banc ralenti quand il va jusqu'au bout (champ `departAvance.cpu`, v1771 et après), contre 3,1 à 3,9 s pour le canyon et 1,2 à 2,4 s pour la ville, l'espace, les nuages et la jade. Passages sur la grotte, relancé : la plupart forcés (`?carte=grotte`), deux tombés sur la grotte par le tirage.

| | film | boule, après le film | départ d'avance au toucher | images par seconde du film |
|---|---|---|---|---|
| v1767 (3 passages : gr-av-1 et gr-av-2 forcés ; b4-av-2, tiré au hasard) | 35,9 à 37,7 s | 20,0 · 20,1 · 20,1 s | **pas fini**, les trois fois | 33 |
| v1771 et v1772, réglages par défaut (3 passages : gr-ap0-1 et gr-ap0-2 forcés, en v1772 ; f-ap-l20-6, tiré au hasard, en v1771) | 33,9 à 35,9 s | 19,0 · 19,6 · 19,7 s | fini | 26 à 27 |
| `?filmfaimavant=8` (1 passage, forcé) | 34,0 s | 15,8 s | fini | 25 |
| **`?filmfaimavant=14`** (3 passages, forcés) | 34,2 à 35,1 s | **12,5 · 12,9 · 14,9 s** | fini | 23 à 24 |
| `?filmfaimavant=20` (1 passage, forcé) | 34,5 s | 14,6 s | fini | 23 |

- **En v1767 comme en v1771, la boule de la grotte attend son plafond de 20 s.** La différence : en v1771 la première course est bâtie quand la boule s'ouvre ; en v1767 elle ne l'est pas, et le reste se paie au premier départ.
- **Un réglage existe, éteint par défaut : `?filmfaimavant=14`.** Le film qui s'écrit donne lui aussi 14 ms par image au départ d'avance, au lieu d'attendre que la boule soit écrite. Sur trois passages, la boule est prête 12,5 à 14,9 s après le film au lieu de 19 à 20 s, et le film tourne à 23 ou 24 images par seconde au lieu de 26 ou 27 (33 en v1767, où il ne donne presque rien au départ d'avance). À 8 ms le gain est moindre ; à 20 ms il n'est pas meilleur qu'à 14 (un seul passage de chaque). C'est un choix d'image, donc il est laissé à Sacha (voir « Les choix »).

### Un gel de 1,1 s pendant la boule, vu une fois

Passage f-ap-l20-3 (v1771) : deux images séparées de 0,8 s puis de 1,1 s juste avant et juste après « boule prête ». Aucune tâche longue n'a été relevée à ces instants, aucun appel WebGL n'a attendu plus de 30 ms, la page n'était pas cachée (le résumé du lot E le dit : `cache` vide). Le fil de la page était donc libre et les images ne sont pas venues : très probablement le PC, occupé ailleurs. Non revu sur les 18 autres passages « après » du lot F.

Le même passage a, plus tôt, le trou de 3,4 s du tableau « Relancé » : à 27,4 s, sous le serpent, `JS - · GL getProgramParameter 30 · fil bloqué`. C'est le seul trou « sans tâche JS relevée » de tous les passages de la session. La cause n'est pas prouvée. Hypothèse : le PC occupé ailleurs, ou le ralentisseur de Chrome, plutôt que le jeu. Autre chose, à ne pas confondre : deux fois, un pas du départ d'avance qu'on ne peut pas couper a tenu une image du film 0,48 s (f-ap-l20-4 et gr-ap8-1 ; une tâche longue, visible au relevé). À surveiller sur l'iPhone (ligne `gel` de la boîte noire pendant la boule).

### L'ordinateur ne bouge pas

`node outils/banc-demarrage/ordi-sain.cjs` (édition ordinateur, sans émulation), le même soir :

| | v1767 | v1772 |
|---|---|---|
| Verdict | SAIN | SAIN |
| Le menu (s) | 39,7 | 39,7 |
| La course | partie après 4 s | partie après 5 s |
| Pannes, erreurs, erreurs de console | aucune | aucune |

Les corrections des lots B, D et G sont au téléphone seulement (`ALLEGE`, `TEL_NATIF`, ou `PAQ.on` / `TEL_PUCE` pour `compileseul` et `cachestranches`) : l'ordinateur passe par le chemin d'avant. Deux exceptions. Celles du lot E (le résumé du lancement, le temps vu) tournent partout, ordinateur compris. Et un ordinateur jugé lent (`POSTE.allege`) prend `ALLEGE`, donc le chemin du téléphone. `ordi-sain` reste SAIN, et `garde-allege.sh` passe.

Les passages sont rangés dans `passation/mesures-fable/retour-lotF-v1771.json`.

## G. La deuxième passe de tranches, et le recomptage (v1773)

### Pourquoi

Une fois les comptes de trous corrigés, il restait en v1771 et v1772 une dizaine de trous de plus de 250 ms après la lecture du script, dont un de 1,1 à 1,3 s : la première tranche de la piste.

### La cause commune : l'échéance que le chargement ne posait pas

Les générateurs de la piste, des nuages et des pièces ont des rendez-vous « je rends la main à l'échéance » : ils regardent l'heure limite `JF.lim` et rendent la main quand elle est passée. En course, deux chemins posent cette échéance. Pendant le chargement, aucune étape ne la posait : ces rendez-vous restaient muets, et seules quelques coupures fixes découpaient le travail.

La deuxième passe (préparée par une sous-session Opus, appliquée et commitée ici) compte six corrections, un interrupteur chacune, toutes au téléphone seulement (`ALLEGE` ou `TEL_NATIF`) :

| Correction | Fichier | Interrupteur |
|---|---|---|
| La route du chargement pose l'échéance (28 ms) le temps de chaque tranche : ses rendez-vous coupent enfin la première tranche | `code/moteur/piste-prebati.js` | `?sans=pisteecheance` |
| La tuile de béton de la route est peinte en tranches, avant la route ; même tuile au bit près | `code/rendu/bitume-beton.js`, `code/moteur/depart-avance.js` | `?sans=betontranches` |
| Les nuages et les pièces du chargement posent eux aussi l'échéance, et rendent la main entre deux nuages et toutes les 32 pièces | `code/moteur/depart-avance.js`, `code/rendu/traces-pneus.js` | `?sans=decorecheance` |
| La pluie de richesse fabrique un fruit neuf par tranche, au lieu de tous d'un coup | `code/interface/richesse-2.js` | `?sans=richessefruits` |
| La chauffe des fruits laisse passer une image entre deux fruits | `code/gameplay/fruits-auras.js` | `?sans=fruitsimage` |
| Le sol de l'atelier est peint en tranches ; mêmes traits, dans le même ordre | `code/interface/garage-salle.js` | `?sans=soltranches` |

Ce à quoi la sous-session a renoncé, et pourquoi :
- **la caisse de l'étape « caisse »** (`buildCar`, 0,24 s) : la couper laisserait une caisse à moitié bâtie, lue à chaque image par beaucoup de fonctions ; la seule voie propre réécrit `buildCar` ;
- **la première vraie image du menu** : son coût est surtout la naissance de programmes du ciel du titre, et le profil ne dit pas lesquels ; rien de sûr trouvé ;
- **`garageFamilles`** (0,26 s) : le coût est surtout la mise en page faite par le navigateur, que rien d'avance ne déplace ;
- **le ciel de coton des nuages** (`buildCoton`, 0,15 s) : déjà sous 250 ms à ×5, pour un gain de 0,1 s ;
- **la ville, la jade, la grotte, les dunes au chargement** : pas de mesure qui les montre.

### Les vérifications

- Les quatre gardes passent.
- `node outils/banc-demarrage/ordi-sain.cjs` : SAIN (menu à 35,5 s, course partie).
- Aucune erreur, aucune coupure de la 3D dans les 14 passages v1773 (4 du 15/12, 10 du 16/12).

### v1772 contre v1773 (banc ralenti ×5, relancé, le 15/12)

v1772 : g-av-1, g-av-2 ; v1773 : g-ap-1, g-ap-2, g-ap-3, g-ap-prof. « Médiane · pire », après la lecture du script et jusqu'au départ du film.

| | v1772 | v1773 |
|---|---|---|
| Trous de plus de 250 ms | 9 · 10 | **5 · 6** |
| Leur somme (s) | 4,5 · 4,9 | **2,9 · 3,1** |
| Dont plus de 1 s | 1 · 1 | **0 · 0** |
| Le pire (s) | 1,1 · 1,1 | **0,9 · 0,9** |

### La série finale : v1767 contre v1773 (le 16/12)

Passages alternés, banc ralenti ×5, 60 Hz, puce simulée, profil Chrome chaud. « Médiane · pire ».

**Relancé** (`--lien 20`), 3 + 3 passages (h-av-l20-1 à 3, h-ap-l20-1 à 3) :

| | v1767 | v1773 |
|---|---|---|
| **Trous de plus de 250 ms** (après la lecture du script) | **10 · 11** | **6 · 7** |
| **Leur somme (s)** | **10,9 · 11,2** | **3,4 · 3,5** |
| Dont plus de 1 s | 4 · 4 | **0 · 0** |
| **Le pire (s)** | **3,0 · 3,1** | **0,9 · 0,9** |
| Lecture du script, non découpable (s) | 12,7 · 12,8 | 10,7 · 10,8 |
| Étapes libérées (s) | 28,4 · 28,7 | 28,5 · 29,2 |
| « Prêt » (s) | 34,3 · 34,9 | 33,0 · 33,8 |
| Le film part (s) | 36,1 · 36,4 | 34,1 · 34,9 |
| Boule prête (s) | 55,4 · 56,4 | 53,0 · 53,1 |
| Boule prête, après le départ du film (s) | 20,0 · 20,1 | 18,9 · 19,2 |
| Le menu (s) | 59,7 · 60,8 | 57,5 · 58,1 |
| Images par seconde pendant le film | 33,4 · 32,6 | 26,5 · 26,4 |
| Programmes nés au « prêt » | 110 · 110 | 91 · 91 |
| Programmes envoyés à la puce avant la boule | 36 · 36 | 36 · 37 |
| Coupures de la 3D, erreurs | 0 | 0 |
| Le film est parti à son plafond | 1 sur 3 (départ d'avance) | 3 sur 3 (tôles) |

**Premier lancement** (`--lien 350`), 5 + 7 passages (v1767 : h-av-l350-1 à 3, h2-av-l350-1 et 2 ; v1773 : h-ap-l350-1 à 3, h2-ap-l350-1 à 4 ; les `h2` ont été ajoutés pour l'anomalie décrite plus bas). Cette fois les trous se comptent : le banc garde sa propre liste.

| | v1767 | v1773 |
|---|---|---|
| **Trous de plus de 250 ms** (après la lecture du script) | **12 · 12** | **7 · 9** |
| **Leur somme (s)** | **11,9 · 14,7** | **3,7 · 4,9** |
| Dont plus de 1 s | 4 · 4 | **0 · 1** |
| **Le pire (s)** | **3,2 · 5,8** | **0,9 · 1,1** |
| Étapes libérées (s) | 29,1 · 30,3 | 29,6 · 30,3 |
| « Prêt » (s) | 44,2 · 45,6 | 45,8 · 47,1 |
| Le film part (s) | 45,6 · 47,2 | 46,8 · 48,1 |
| Boule prête (s) | 52,6 · 66,3 | 53,7 · 55,1 |
| Le menu (s) | 58,4 · 71,5 | 59,0 · 60,4 |
| Images par seconde pendant le film | 36,0 · 31,7 | 34,2 · 31,6 |
| Pire appel bloquant (ms) | 270 · 287 | 87 · 323 |
| Programmes nés au « prêt » | 109 · 111 | 98 · 100 |
| Programmes envoyés à la puce avant la boule | 35 · 35 | 44 · 45 |
| Le film est parti à son plafond | 2 sur 5 (départ d'avance) | 7 sur 7 (tôles 3, liaison 3, étapes 1) |

En premier lancement le démarrage n'est pas plus court : le film part une seconde plus tard en médiane (46,8 s contre 45,6 s), parce que le serpent attend maintenant les tôles ou la liaison jusqu'à leur plafond. Ce sont les trous qui changent, pas la durée. Le seul trou de plus d'une seconde (1,1 s) est dans le passage de l'anomalie.

### Ce qui reste au-dessus de 250 ms en v1773

En relancé, 5 à 7 trous, 3 à 3,5 s en tout :
- **la première tranche de la piste** : 0,76 à 0,91 s, dont seulement ≈ 0,2 s de calcul relevé par la sonde ; le reste n'est pas nommé ;
- **la première vraie image du menu** : 0,65 à 0,74 s, l'attente de la puce (`getProgramParameter`) ;
- **le départ du film** (`minuteur introPoll`) : 0,5 à 0,9 s, la création du son ;
- une ou deux images de 0,4 à 0,5 s juste avant la première image du menu.

La cible « aucun trou de plus de 250 ms » n'est donc toujours pas atteinte. « Aucun trou de plus d'une seconde » l'est, au banc, en relancé.

### Ce que le lot G ne change pas

- **La boule attend encore près de 20 s après le départ du film sur la grotte.** Dans la série h (relancé), elle attend près de 20 s dans 2 passages sur 3 des deux côtés, mais pas sur les mêmes cartes :
  - v1767 attend 20 s sur canyon-matin et espace-midi (h-av-l20-1 et 2) : le départ d'avance n'est pas fini quand le film part, il lui faut ≈ 35 s d'horloge ;
  - v1773 attend 19 s sur grotte-nuit et grotte-matin (h-ap-l20-1 et 3), et 7 s dans le passage sans départ d'avance relevé (h-ap-l20-2) ;
  - ailleurs en v1773 : canyon 8,0 et 11,8 s (h-ap-l350-3, g-ap-1), ville et espace 7 s, grotte 19 à 20 s (g-ap-2, g-ap-3).

  Donc : en v1767, la boule attend son plafond dès que le départ d'avance n'est pas fini au départ du film (la grotte, mais aussi le canyon et l'espace). Depuis le lot D, il ne reste que la grotte (5,5 à 5,8 s de calcul dans ces passages, champ `departAvance.cpu` ; 5,3 à 6,2 s sur toute la session, voir F), et le canyon revient à 8 à 12 s. Les deux séries de 3 passages ne se comparent pas sur cette ligne : le tirage n'a pas donné les mêmes cartes.
- **Les images par seconde du film baissent** (33 → 26), parce que le travail de fond continue pendant le film : c'est le prix du lissage, décrit en F.
- **La durée totale ne bouge presque pas** : 2 à 3 s de mieux, dans le bruit.

### Une anomalie, vue une fois

Passage h-ap-l350-1 (v1773, premier lancement) : le film est parti à son plafond de 30 s alors que les étapes du chargement n'étaient pas finies (elles l'ont été ≈ 0,5 s après). Rien n'était encore relié (8 programmes). Film à 31,2 s, boule à 38,2 s, menu à 44,1 s ; la liaison des programmes s'est faite APRÈS l'arrivée au menu (pire gel au menu 0,8 s, contre 0,25 à 0,45 s dans les autres passages ; 15,8 images par seconde au menu). À ×5, les étapes finissent entre 27 et 30 s dans toutes les versions, v1767 comprise (29,9 s dans b4-av-1) : le banc est au bord de ce plafond.

Pour savoir si c'est fréquent, six passages de plus en premier lancement (quatre en v1773, deux en v1767) : **il ne s'est pas reproduit**. Une fois sur 7 en v1773, zéro sur 5 en v1767 ; trop peu pour dire que la v1773 en est la cause, d'autant que les étapes y finissent aux mêmes instants (médiane 29,6 s contre 29,1 s, pire 30,3 s des deux côtés).

Ce passage dit aussi autre chose, à garder en tête : c'est le plus rapide de toute la série (menu à 44 s au lieu de 56 à 60 s), avec le film le plus fluide (37 images par seconde), parce que rien ne se reliait pendant le film. Le prix est un menu qui relie ses programmes sous les doigts pendant ses premières secondes. Je n'ai pas touché à ce plafond : c'est un choix de Sacha (voir « Les choix qui attendent Sacha »).

### Les mesures

Les passages sont rangés dans `passation/mesures-fable/retour-lotG-v1773.json` (24 passages). Les trous se comptent avec `node outils/banc-demarrage/trous-serpent.cjs <fichier> --detail "titre=passage,passage"`.

## H. Le film part plus tôt au premier lancement (v1774)

### D'où venaient les 48 s

Au téléphone, le film attendait que **tout** le paquet « menu » soit lié par la puce (une trentaine de programmes), avec un plafond de 47 s. Au premier lancement sur l'iPhone chaud, la puce lie à 1 à 3 s par programme : le plafond tombait à chaque fois (48 s mesurées).

Les traces de la nuit du 16/12 montrent autre chose : dans ces passages, quand le film part enfin, la puce lie encore, et **le film tourne quand même à 47 à 49 images par seconde** (60 au repos). Le film est une toile 2D, il ne passe pas par la puce 3D. Il n'a donc pas besoin d'attendre toute la liaison.

### Ce qui change

- **Le film part dès que l'indispensable est lié** : les passes de l'image et la caisse (les demandeurs `passes` et `menu` du guichet), avec deux vraies images du menu vues. Sinon, **au plus tard à 20 s de temps vu** (au lieu de 47).
- **Le reste du paquet se lie pendant le film.** Avant le menu, le guichet envoie d'abord l'indispensable à la puce ; au premier essai il passait en dernier et la boule attendait 47 s.
- **La boule attend le paquet** : elle ne s'ouvre que quand il est fini, avec un plafond à 54 s. Sous la boule, le jeu dessine une vraie image cachée par programme rendu, pour que le menu n'ait plus rien à lier en apparaissant.
- Tout est derrière `PAQ.on` (le téléphone). `?sans=filmtot` : comme avant. `?filmtotmax=NN` règle le plafond, en secondes (5 à 47, 20 par défaut).
- La boîte noire écrit une ligne `filmtot` au menu : quand le film est parti, combien de programmes étaient attendus, quand la boule a pu s'ouvrir, combien restaient au menu.

`filmfaimavant` reste éteint, comme demandé.

### Les chiffres (banc du Mac, puce simulée, ralenti ×5, profil chaud)

Film / boule / menu, en secondes. « Lien » est la durée simulée d'un programme sur la puce.

| Lien | Avant (`sans=filmtot`) | Après | À noter |
|---|---|---|---|
| 1 000 ms | 47,7 / 54,8 / 60,1 | **20,8** / 40,9 / 45,2 | film au plafond de 20 s ; pire gel sous le film 301 ms, au menu 150 ms ; 5 programmes encore attendus au menu |
| 2 500 ms | 47,8 / 54,8 / 60,2 | **20,8** / 54,1 / 59,0 | la boule tient jusqu'à son plafond de 54 s ; pire image du film 826 ms ; 18 programmes encore attendus au menu |
| 300 ms | 23,3 / 30,3 / 35,2 | 19,3 / 26,4 / 31,6 | l'indispensable prêt à 18,3 s, le paquet fini à 26,4 s |
| 20 ms (relance) | 16,2 / 23,2 / 28,3 | 16,8 / 23,7 / 29,2 | rien ne change (écart dans le bruit) |

Aucune erreur, aucune lecture forcée. Sur ce Mac, ralenti ×5, la relance fait 17 s jusqu'au film ; le PC des sessions d'avant en faisait 36.

**Le but de la consigne (« film avant 25 s, sans gel de plus d'une seconde quand le menu apparaît ») est tenu au banc** : film à 20,8 s, pire gel au menu 150 ms.

### Ce qui n'est pas vérifié, et le prix

- **Rien n'est vu sur l'iPhone.** Le banc simule la puce lente, pas le film sur un vrai téléphone qui lie.
- **Le total n'est pas plus court quand la puce est très lente.** À 2,5 s par programme, le menu arrive toujours vers 59 s : l'attente a seulement changé de place, du serpent vers le film et la boule.
- **Le film peut saccader pendant que la puce lie.** Au banc, la pire image du film fait 0,3 à 0,8 s. Sur l'iPhone, un des quatre passages de la nuit a une image de 2,2 s pendant le film.
- **Si la puce est très lente, le menu s'ouvre avec des programmes pas encore liés** (5 à 18 au banc) : ce qu'ils dessinent apparaît quelques secondes après. C'était déjà le cas quand le plafond de 47 s tombait.

Mesures : `passation/mesures-fable/retour-lotH-v1774.json`.

## I. Le filet du guichet ne fige plus le jeu (v1775)

### Le défaut

Le filet du lot 8 : un programme que la puce n'a toujours pas fini au bout de 20 s est lu de force, pour que la file derrière lui ne reste pas bloquée. Cette lecture attend la puce. Deux fois sur l'iPhone, c'est elle qui a figé le jeu :

- le 15/12, l'app cachée pendant le chargement : les 20 s comptaient le temps caché, la lecture au retour a attendu 15 s et iOS a coupé la 3D ;
- le 16/12 (`v1772-grottefaim1`), rien de caché : la puce chaude s'arrêtait par à-coups, le filet a joué à 55 s, 2 145 ms de blocage sous la boule. Le programme aurait fini seul deux secondes plus tard.

### Ce qui change

- Le filet compte le **temps vu** : le temps passé page cachée ne compte plus.
- Il ne joue qu'après **45 s vues** au lieu de 20 s d'horloge : il reste un secours pour une vraie panne, plus pour une puce lente.
- Le guichet ne demande plus rien à la puce tant que la page est cachée.
- Au téléphone seulement (le guichet n'existe que là). `?sans=filetvu` : comme avant.

### Les chiffres (banc, un programme simulé à 22 s, ×5)

| Passage | Avant (`sans=filetvu`) | Après |
|---|---|---|
| Écran allumé | 1 lecture forcée « plafond 20 s », bloquée 15 s (la coupure simulée), 17 s de gel sous le film | aucune lecture forcée, pire gel 112 ms |
| Page cachée de 12 à 37 s | 1 lecture forcée au retour, 17 s de gel | aucune ; le film part à 45,1 s d'horloge, soit 20 s vues |

Aucune erreur dans les quatre passages.

### Le prix, et ce qui n'est pas vérifié

- Un programme réellement bloqué occupe une des deux places de la puce pendant 45 s au lieu de 20. L'autre place continue de servir.
- Sur l'iPhone : rien n'est vu. On le lira dans la ligne `guichet` de la boîte noire : `forcées 0`.

Mesures : `passation/mesures-fable/retour-lotI-v1775.json`.

## J. La question « as-tu fini ? » qui bloque (v1776)

### Ce que disent les traces

`gpp.COMPLETION` est la question que le guichet pose à la puce pour savoir si un programme est lié. Elle a pris 761 ms au départ d'un Survivant, 254 puis 168 ms au menu d'une relance.

Ce n'est pas son programme qu'elle attend : pendant la liaison lente du premier lancement, 235 à 329 questions ont répondu « non » en 1 ms. Les trois fois, elle suit un gros envoi à la puce : 2 426 tampons et 556 ms de textures dans le même gel de 3,9 s (la course qui se charge), 2 119 tampons dans le gel de 2,9 s juste avant. Sur l'iPhone, un appel qui rend une valeur attend que la puce ait avalé tout ce qu'on lui a envoyé avant.

### Ce qui change

Une fois le film parti (sous le serpent rien ne change) :

- après une image longue (plus de 100 ms entre deux passages du guichet), ni question ni première lecture avant la moitié de ce temps (150 ms au moins, 1,5 s au plus) ;
- après une question qui a attendu plus de 50 ms, la suivante recule du double (250 ms au moins, 2 s au plus).

Un seul recul à la fois : tant que la question repoussée n'est pas posée, une autre image longue n'en ajoute pas. Sans cette règle, à 8 images par seconde, le guichet n'aurait plus jamais rien demandé (défaut de ma première version, trouvé à la relecture, corrigé avant le commit). Aucun recul au sortir d'un repos du guichet ou d'une page cachée.

`?sans=questiondouce` : comme avant. Compteurs : `dbgGuichet().douce`.

### Les chiffres

**Le banc ne reproduit pas ce défaut** : il ne simule pas la file d'envois de la puce. Il montre seulement que rien n'est dérangé : mêmes instants (film 20,7 s, boule 40,8 s, menu 46,8 s à 1 000 ms par programme ; 16,9 / 23,9 / 28,9 en relance), aucune erreur, aucune lecture forcée, 1 à 10 reculs par démarrage.

### Le prix, et ce qui n'est pas vérifié

- Après un gel, un programme est dit prêt jusqu'à 1,5 s plus tard : ce qu'il dessine apparaît d'autant plus tard.
- **Le gain ne se lit que sur l'iPhone** : `gpp.COMPLETION`, colonne « pire », au départ d'un Survivant. C'est une hypothèse tirée de trois traces.

Mesures : `passation/mesures-fable/retour-lotJ-v1776.json`.

## K. Les photos des bots au retour du Survivant (v1777)

### Ce que dit la trace

`v1773-multi-nuages2` : mort à 119 s, le guichet travaille jusqu'à 134 s, et à 141 s une photo de caisse est prise : 1 261 ms dans un seul appel (`carPhoto` → `photoDev` → `checkFramebufferStatus`), 2,4 s de gel. La photo suivante, à 145 s, coûte 0,3 s.

Depuis le lot 6, les photos des bots attendent que la puce soit au repos, « au plus tard à l'écran de fin ». Sur l'iPhone, la puce n'est jamais au repos avant la course : elles tombent donc toutes sur l'écran de fin, une vingtaine de secondes après la mort, souvent au moment où le joueur revient au menu.

### Ce qui change

Au téléphone (`ALLEGE`), **l'écran de fin ne prend plus de photo neuve**. Les caisses déjà photographiées s'affichent comme avant ; les autres gardent leur silhouette à la couleur de la caisse. La japonaise de la montée de classe est toujours prise. Ordinateur : rien ne change. `?sans=photofin` : comme avant.

Pourquoi ce choix plutôt que de préparer la photo plus tôt : le coût est celui du premier dessin d'une caisse neuve dans la pellicule, il se paie au moment de la photo, où qu'on la mette. Et ces photos arrivaient déjà 20 s après l'écran de fin : presque personne ne les voyait.

### Les chiffres, et ce qui n'est pas vérifié

- **Le gel ne se reproduit pas au banc** : la puce simulée ne fait pas payer ce premier dessin. Le banc prouve une seule chose, que plus aucune photo n'est prise sur l'écran de fin. Passages de l'agent (nuages, ×5, 35 s d'observation sur l'écran de fin, avec une copie du banc qui ne s'arrête pas à la fin de la course) :

| Passage | Photos du classement | Appels bloquants de plus de 60 ms | Pire image sur l'écran de fin |
|---|---|---|---|
| Avant 1 (`sans=photofin`) | 8 sur 8, en 35 s | 0 | 330 ms |
| Avant 2 | 8 sur 8, en 5 s | 0 | 440 ms |
| Après 1 | 0, 8 silhouettes | 0 | 350 ms |
| Après 2 | 0, 8 silhouettes | 0 | 2 342 ms |

  Le gel de « après 2 » ne vient pas d'une photo (aucune n'est prise, aucun appel ne bloque) ; l'agent l'attribue au bruit du processeur ralenti, sans l'avoir identifié.
- Au banc, ma propre caisse reste aussi en silhouette sur l'écran de fin, parce que le banc n'a pas la base de photos de l'appareil. Sur un téléphone qui a déjà ouvert le garage, elle est en base.
- **Les photos ne sont plus prises nulle part si la puce n'est jamais au repos avant la course** : sur l'iPhone, le classement de fin montrera surtout des silhouettes pour les bots. C'est le prix. Les écrans d'avant (JOUER, la salle) continuent de les prendre quand la puce est libre, et elles sont gardées d'un lancement à l'autre.
- Un cas reste possible : une photo demandée en salle moins de 30 s avant une mort très rapide peut encore tomber sur l'écran de fin.
- Le correctif a été préparé par un agent Opus et relu ici.

## L. Les voitures des bots plus petites que la mienne : non confirmé, rien de changé

Mesuré au banc par un agent Opus, la même voiture pour le joueur et pour un bot, en course :

| | Largeur × longueur |
|---|---|
| Ma caisse | 2,33 × 4,18 m |
| Bot, vraie voiture | 2,34 × 4,47 m |
| Bot, silhouette (loin) | 2,43 × 4,00 m |

L'échelle du monde vaut 1 partout, celle de la caisse vaut 1 en course, et c'est pareil sur `main`. **Les bots ne sont pas plus petits.**

L'impression vient de la perspective : ma caisse est à 6,6 m de la caméra, avec un champ de 105° en portrait, et occupe environ 55 % de la largeur de l'écran. Les bots sont à 20 à 230 m : 2 à 19 % de la largeur. Sur la capture de contrôle, un bot dans la même voiture, à côté de moi, a la même taille que moi.

Pas vérifié : le vrai iPhone, le mode spectateur, le podium. Pour trancher sur le téléphone : `dbgTailles()` en course. **À demander à Sacha : à quel moment l'a-t-il vu (en course, au départ, au podium, en spectateur) ?**

## La fusion avec `main` (v1778)

### Pourquoi ici

`main` (v1746) a reçu le 14 et le 15/12 trois choses que cette branche n'avait pas : le démarrage de l'ordinateur (v1744), le départ du Survivant refait (v1745) et la conformité Apple (v1745 et v1746). L'app qui part doit avoir les deux. La fusion est le **dernier commit** de la branche : le commit d'avant (`524c05ece`, v1777) reste les lots seuls.

Rien n'est poussé sur `main`. Après cette fusion, `main` est contenu dans la branche.

### Les conflits

Six morceaux de `code/` et `sw.js`. Un agent Opus les a résolus sur la branche d'avant les lots ; j'ai rejoué les lots H à K par-dessus et relu.

- **Le démarrage** (`vignette-moteur.js`, `boucle-1.js`, `intro-161.js`) : les deux chemins sont gardés et ne se croisent pas. Le téléphone passe par le guichet et les paquets, l'ordinateur par son nouveau chargement d'avant le film (`CHARGE_ORDI`, faux sur un vrai téléphone).
- **Le son de la gomme** (`graphe-audio.js`) : le téléphone garde ses boucles calculées au chargement (lot D), l'ordinateur sa note calculée sous le serpent.
- **Les noms en spectateur** (`boucle-6-hud.js`) : les deux lignes gardées.
- **Les rivaux du Survivant** (`multi-coeur.js`) : c'est le seul vrai choix. Les deux côtés avaient écrit, chacun de son côté, une « heure de l'image » pour lisser les autres voitures, sous le même nom et avec deux sens différents. Les garder toutes les deux aurait placé les rivaux n'importe où. **Celle de `main` est gardée** (c'est celle qui est en ligne depuis le 15/12), avec sa vitesse estimée sur deux intervalles. De cette branche restent la borne de vol et « pas sous la route ». L'accélération de cette branche (`botsacc`) est éteinte par défaut : elle contredit la vitesse de `main`. `?sans=vitesse2` rend la vitesse d'avant et l'accélération.

### Les contrôles (banc du Mac)

- Gardes : allègement, burn-out, charte, démarrage, texte nu : toutes passent. `assembler --verifier` : 387 morceaux d'accord.
- **`ordi-sain` : SAIN.** Menu à 33,2 s (29,7 s au passage de l'agent). C'était 14,1 s en v1777 : l'écart vient de `main`, dont le nouveau démarrage fait charger l'ordinateur avant le film. `main` seul, sur ce Mac au même moment : 26,8 s, SAIN. Les trois passages ont tourné pendant que d'autres bancs occupaient la machine.
- **Démarrage téléphone, v1777 et v1778 en alternance** (puce à 1 000 ms par programme, ×5), film / boule / menu :

| Version | Passage |
|---|---|
| v1777 | 22,1 / 42,2 / 47,3 |
| v1778 | 22,2 / 42,2 / 46,6 |
| v1777 | 20,3 / 40,4 / 45,5 |

  Aucune erreur, aucune lecture forcée. En relance (20 ms), v1778 : 15,7 / 22,6 / 27,7.
- **Un passage écarté** : le premier passage v1778 à 1 000 ms donnait le film à 28,4 s, avec 8,4 s passées dans la création du son au départ du film. Le profil montre que ce temps est dans `new AudioContext`, donc dans le navigateur, pendant que trois autres bancs tournaient sur le Mac. L'alternance ci-dessus, refaite juste après, donne 0,7 à 1,8 s pour les deux versions. Je le signale parce que c'est le seul chiffre qui ne colle pas.
- **Survivant** : le banc restait bloqué au menu sur la fusion. Cause : `main` a ajouté des règles à accepter avant d'entrer (`multi-moderation.js`), et le banc ne les acceptait pas. Les deux bancs (`banc-iphone-survivant.cjs`, `banc-bots-saccades.cjs`) les acceptent maintenant. Sur la fusion (nuages, 7 bots, relancé, ×5), avec les lots puis avec `sans=filmtot,filetvu,questiondouce,photofin` :

| | Avec les lots | Sans |
|---|---|---|
| Film / boule / menu | 13,9 / 20,9 / 25,9 s | 13,9 / 20,8 / 26,2 s |
| Entrée en salle, décompte, course | 32,0 / 34,1 / 54,2 s | 32,8 / 34,5 / 54,2 s |
| Pire gel : salle, départ, course | 1 610 / 148 / 435 ms | 1 959 / 152 / 451 ms |
| Images par seconde en course | 34,5 | 34,9 |
| Lectures forcées, erreurs | 0, 0 | 0, 0 |

  La course part avec ses 7 bots dans les deux cas. Les lots ne changent rien de mesurable au Survivant du banc (un passage de chaque : c'est un contrôle de bon fonctionnement, pas une mesure). Les lots seuls (v1777), sans `main`, n'ont pas de passage Survivant valable : mes deux essais ont échoué sur le module `ws` manquant, avant que je trouve la cause.
- Saccades des rivaux (banc de l'agent, médiane / 95e centile de l'irrégularité du pas, en m) : fusion 0,16 / 1,64 et 0,18 / 1,20 ; cette branche seule 0,33 / 4,28 et 0,16 / 0,90. Le bruit dépasse l'écart : le banc ne départage pas.

### Ce qui n'est pas vérifié

- Le vrai iPhone, comme tout le reste.
- **Les rivaux du Survivant à l'œil** : c'est le choix de fusion le plus visible. À regarder au passage 7 du contrôle ; si les autres voitures tremblent, essayer `&sans=vitesse2`.
- Le Survivant sur l'ordinateur, et le son (les bancs sont muets).
- Un ordinateur ouvert avec `?tel=1` sans émulation du toucher allume à la fois le chemin du téléphone et `CHARGE_ORDI`. C'est un mode d'essai, pas un cas de joueur ; je n'y ai pas touché.
- La fusion apporte les changements d'`app-ios/` faits sur `main` (la fiche, la page de confidentialité, `PrivacyInfo.xcprivacy`). Je n'y ai rien modifié moi-même.

## Ce qui n'est pas atteint

- **« Aucun trou de plus de 250 ms sous le serpent » : non.** En v1773, au banc ralenti, relancé, il en reste 6 (médiane, 5 à 7) après la lecture du script, pour 3,4 s. Aucun ne dépasse une seconde. Ce sont : la première tranche de la piste (0,76 à 0,91 s, dont ≈ 0,2 s de calcul relevé), la première vraie image du menu (0,65 à 0,74 s, attente de la puce), la création du son au départ du film (0,5 à 0,9 s), et une ou deux images de 0,4 à 0,5 s juste avant le menu (section G).
- **La lecture du script** (11 s au banc, dont 4,5 s propres à Chrome sous Windows) ne se coupe pas : c'est le navigateur qui lit un seul fichier. Sur l'iPhone la toile 3D existe à 4 s ; le premier grand trou y est donc probablement bien plus court qu'au banc.
- **Le démarrage n'est pas plus court.** Film, boule et menu arrivent aux mêmes instants qu'en v1767 : 2 à 3 s de mieux en relancé, 1 s de moins bien en premier lancement, les deux dans le bruit (section G).
- **La boule de la grotte attend toujours 19 à 20 s** avec les réglages par défaut. C'est la seule carte où elle attend encore autant au banc (le canyon revient à 8 à 12 s, les autres cartes à 7 s) ; en v1767, la boule attendait aussi 20 s sur le canyon et l'espace (section G, « Ce que le lot G ne change pas »).
- **Le film peut partir à son plafond avant la fin des étapes** (vu une fois en v1773, premier lancement : section G, « Une anomalie »).
- **Le trou de 9,66 s de l'iPhone n'est pas identifié.** Sa ligne était perdue ; le résumé du lot E la gardera la prochaine fois.
- **Le Survivant ralenti** (la salle et le départ gèlent 6 s à ×5, lot A) n'a pas été traité : il n'était pas dans les lots B à E.
- **Rien n'a été vu sur un iPhone.**

## À refaire sur l'iPhone (liste courte)

**(16/12) Cette liste est celle du 15/12, pour les lots A à G. Le contrôle final d'avant l'envoi est en tête du document.**

Sur l'app de mesure « CC BANC », par câble, v1767 puis la v1773 (cette branche) en alternance, en notant `th` au départ de chaque passage. Pour passer un paramètre et pour alterner les versions, voir « Comment passer un paramètre dans CC BANC », sous le tableau.

| # | Passage | Ce qu'on lit | Attendu d'après le banc |
|---|---|---|---|
| 1 | **Le lecteur d'abord, une fois** : la commande `lire-banc.sh` donnée sous le tableau, après n'importe quel lancement | le résumé s'affiche en tête, sans erreur python | il n'a jamais tourné (pas de Python sur le PC de cette session) |
| 2 | **Relancé, téléphone chaud (`th 2`)**, 3 + 3 « avant » | dans le résumé : `etapes`, `lier`, `pret`, `film`, `boule`, `menu` ; les 5 pires trous. (`nTrous` et `trousS` comptent les trous de plus de 120 ms, lecture du script comprise, et la liste est tronquée à 60 : ils ne se comparent pas aux tableaux de ce document.) | les instants ne bougent presque pas. Dans les 5 pires trous, hors le premier grand trou (la lecture du script), aucun ne devrait dépasser une seconde en v1773, contre 3 à 6 s en v1767 au banc |
| 3 | **Relancé, téléphone reposé (`th 0` ou `1`)**, 3 + 3 | les mêmes | rien ne doit être pire qu'en v1767 |
| 4 | **Premier lancement** (app de mesure supprimée puis réinstallée), **écran allumé, app au premier plan**, 3 + 3 | les mêmes, plus `cache` et la ligne « LANCÉ CACHÉ » | `cache` vide ; si la ligne apparaît, écarter le passage |
| 5 | **La ligne `programmes`** de la boîte noire, sur un passage de 2 | « nés », « envoyés à la puce », le compte par demandeur | envoyés : 36 à 45 (c'est ce chiffre-là qui se compare au banc, pas les 105 « nés ») |
| 6 | **La boule sur la grotte** : `CC_QS` = `&carte=grotte`, 2 passages, puis 2 avec `&carte=grotte&filmfaimavant=14` | `boule` − `film` ; la ligne `chargement2` (« tout prêt », « faim N ») ; le film est-il encore fluide à l'œil | sans le réglage, 20 s ; avec, 13 s au banc |
| 7 | **Un lancement volontairement caché** (lancer l'app puis verrouiller l'écran 15 s) | `cache`, `cacheS`, « LANCÉ CACHÉ » ; le film ne part pas au plafond pendant que l'écran est éteint | si `cache` reste vide, la vue web ne dit pas « caché » : le signaler, le temps vu ne sert alors à rien |
| 8 | **Le menu, le garage, la première course**, une fois, à l'œil | une caisse absente à l'accueil, des liasses qui manquent dans l'atelier, le son de la gomme en dérapant, le ciel de la première course | tout comme en v1767 (ces quatre points ont été touchés par le lot D) |
| 9 | **Survivant nuages**, 7 bots, 3 passages | comme prévu dans la note | non traité ici : au banc ralenti la salle et le départ gèlent 6 s |

**Le lecteur** (passage 1) :

```
sh outils/banc-perf/lire-banc.sh banc | head -30
```

**Comment passer un paramètre dans CC BANC.** Dans l'app, il n'y a pas de barre d'adresse : les paramètres passent par la variable `CC_QS`, donnée au lancement (build Debug, ce qu'est CC BANC). On l'écrit avec `&`, sans `?` (l'app refuse le `?`) :

```
xcrun devicectl device process launch --terminate-existing -e '{"CC_QS":"&carte=grotte&filmfaimavant=14"}' --device <id> <identifiant de l'app de mesure>
```

`<id>` est l'appareil branché ; l'identifiant de l'app de mesure est écrit dans `app-ios/outils/app-banc.sh`. Les paramètres de ce document écrits `?x=…` s'écrivent donc `&x=…` dans `CC_QS`.

**Pour alterner v1767 et v1773** : ou bien rebâtir l'app depuis chaque version (`sh app-ios/outils/app-banc.sh --installer`, lancé depuis un dossier à la bonne version) ; ou bien, plus simple, garder la v1773 et couper toutes les corrections avec la liste `&sans=…` complète ci-dessous, qui revient à v1767.

Si un passage déçoit, couper une correction à la fois : `sans=filetdoux`, `ateliertranches`, `richessetranches`, `combitranches`, `filmtranches`, `fruitstranches`, `compileseul`, `cachestranches` (lot B) ; `filmfaim`, `cieltot`, `gommeavance`, `argenttranches`, `caisseaccueil`, `menupret` (lot D) ; `resumelancement`, `tempsvu` (lot E) ; `pisteecheance`, `betontranches`, `decorecheance`, `richessefruits`, `fruitsimage`, `soltranches` (lot G). Tout couper d'un coup revient à v1767, résumé du lancement et temps vu compris ; seuls restent les compteurs sans interrupteur de la boîte noire (la ligne `programmes` du lot C). Pour revenir à v1767 en gardant le résumé, retirer `resumelancement` de la liste :

```
&sans=filetdoux,ateliertranches,richessetranches,combitranches,filmtranches,fruitstranches,compileseul,cachestranches,filmfaim,cieltot,gommeavance,argenttranches,caisseaccueil,menupret,resumelancement,tempsvu,pisteecheance,betontranches,decorecheance,richessefruits,fruitsimage,soltranches
```

Pour revenir à la v1772 seulement (sans la deuxième passe) : `&sans=pisteecheance,betontranches,decorecheance,richessefruits,fruitsimage,soltranches`.

Réglages sans refaire l'app (par `CC_QS`) : `&filmfaim=NN` (ms par image pour la boule qui attend, 14 par défaut ; 28 n'a rien changé au banc), `&filmfaimavant=NN` (éteint par défaut), `&guichet=4` (programmes en vol, de la session d'avant).

## Les choix qui attendent Sacha

1. **`?filmfaimavant` allumé par défaut ou non.** Allumé à 14 : sur la grotte la boule gagne 7 s au banc, et le film perd deux à trois images par seconde pendant qu'il s'écrit. À regarder sur le vrai téléphone (passage 6) avant de décider.
2. **Finir le travail avant le film, ou le film à l'heure.** Aujourd'hui le film part à son plafond (30 s d'horloge, ou la fin de la liaison) même si les tôles et le départ d'avance ne sont pas finis. Relever le plafond donnerait une boule à l'heure et un film plus tard ; le laisser donne un film plus tôt et parfois une boule en retard. Le passage de l'anomalie (section G) montre l'autre bout du choix : quand le film part sans rien attendre, le menu arrive 12 à 16 s plus tôt, et c'est lui qui relie ses programmes sous les doigts. Non touché.
3. **Aller chercher le temps total.** La piste la plus sérieuse vue dans cette session : faire lier les programmes du menu **pendant** les étapes du chargement, au lieu d'attendre leur fin (sur l'iPhone chaud, 17 s séparaient « etapes » de « prêt »). C'est un changement d'ordre du démarrage, donc un lot à part, avec son banc.
4. **La deuxième passe de tranches : la garder ou non.** Elle est dans la v1773, avec ses six interrupteurs (section G). Au banc, elle retire les derniers trous de plus d'une seconde. Le choix qui reste dépend de l'iPhone : si un passage y déçoit, `&sans=pisteecheance,betontranches,decorecheance,richessefruits,fruitsimage,soltranches` (dans `CC_QS`, voir « À refaire ») la coupe sans refaire l'app. Chaque tranche de plus lisse un trou et ralentit un peu le chargement de fond (voir « Le prix du lissage »).
5. **L'identifiant d'un iPhone est en clair** dans `outils/banc-perf/lire-banc.sh`, `iphone-auto.sh`, `lire-radio.sh`, `lire-vol.sh`, dans `outils/banc-chaleur/` (`essai.sh`, `essai2.sh`, `serie.sh`, `serie2.sh`, `serie3.sh`, `serie-v3.sh`, `serie-nuit.sh`), dans `app-ios/outils/app-banc.sh` et `app-prete.sh`, et dans `passation/EMBALLER-APP.md`, `passation/PUB-APP.md`, `passation/boutique-ios/RAPPORT.md`, `passation/ios-ultime/CRASH-CHARGEMENT.md`, `PASSATION-FABLE.md` et `PLAN-ULTIME.md` ; l'identifiant d'équipe Apple est aussi dans `app-ios/outils/app-banc.sh` (présent avant cette session ; le dépôt est public). Non touché : le retirer change la commande par défaut du Mac, et l'effacer de l'historique est une suppression, donc ta décision.

6. **(16/12) Mettre la branche sur `main` et envoyer.** Rien n'est poussé sur `main`. La branche contient `main` : ce sera une avance simple. À faire après le contrôle final sur l'iPhone.
7. **(16/12) Les silhouettes à l'écran de fin du Survivant** (lot K), ou les photos avec leur gel d'environ une seconde par caisse neuve. J'ai pris les silhouettes au téléphone ; `sans=photofin` rend les photos.
8. **(16/12) Les bots avec toutes les voitures** (`origin/survivant-bots-allure`) : dans cet envoi ou dans le suivant. Non fusionnée.
9. **(16/12) Les voitures des bots « plus petites »** (lot L) : je ne retrouve pas le défaut. À quel moment l'as-tu vu : en course, au départ, au podium, en spectateur ?

## Choix prudents pris en ton absence, et à savoir

- **N = 5** pour le ralentissement, parce que le pire pas de la piste tombe à 2 ms près de celui de l'iPhone (lot A).
- **Les corrections des lots B, D et G sont au téléphone seulement** (`ALLEGE`, `TEL_NATIF`, ou `PAQ.on` / `TEL_PUCE` pour `compileseul` et `cachestranches`), chacune avec son `?sans=`. Celles du lot E (le résumé du lancement, le temps vu) tournent partout, ordinateur compris. Un ordinateur jugé lent (`POSTE.allege`) prend aussi le chemin du téléphone. `ordi-sain` reste SAIN.
- **`filmfaim` à 14 ms** : 28 ms n'a rien changé sur quatre passages alternés, le plus petit des deux est resté.
- **`filmfaimavant` éteint** : il touche à l'image du film.
- **Rien d'autre n'a été changé au démarrage pour la page cachée** (la sonde du serpent ferme toujours son guet à 60 s de temps brut ; le chien de garde des 8 s compte toujours le temps caché).
- **Huit sous-sessions Opus ont travaillé** : une relecture du lot B (cinq constats intégrés), les cinq tranches du lot D, le résumé du lancement du lot E, une relecture des lots C, D et E (deux corrections intégrées), la deuxième passe de tranches (`.lot-d2/`), une vérification des chiffres de ce document (c'est elle qui a trouvé l'erreur sur les trous), la réécriture des tableaux de trous et de la section G, et une dernière vérification du reste. Leur travail a été appliqué, assemblé et mesuré ici ; aucune n'a commité.
- **L'erreur sur les trous** : mon premier outil de comptage lisait les notes de la boîte noire, où la sonde n'écrit que ses 20 premiers trous. Les versions de ce document d'avant le 16/12 annonçaient donc « deux fois moins de trous » dès le lot B, ce qui était faux. L'outil corrigé est dans le dépôt (`outils/banc-demarrage/trous-serpent.cjs`) et le banc range maintenant sa propre liste complète.
- **Une session en arbre de travail séparé a été refusée par l'app** (bouton « Trust repository » en attente) : les sous-sessions ont donc travaillé dans le même dossier, en lecture seule ou par scripts.
- **Dossiers non suivis laissés dans le dépôt local** : `.lot-d/`, `.lot-e/`, `.lot-d2/` (les scripts et les notes des sous-sessions). Rien n'en est commité.
- **Les mesures du 14/12 avaient été faites avec le profileur de V8 allumé** (lot A) ; celles de ce document, non.

### Session du 16/12 (lots H à L et fusion)

- **Tous les lots sont au téléphone seulement** (`PAQ.on`, le guichet, `ALLEGE`), chacun avec son `?sans=`. `ordi-sain` est SAIN après chaque étape.
- **Le plafond du film à 20 s** (lot H) : assez long pour qu'une relance ne le touche jamais (elle est prête vers 15 à 17 s au banc), assez court pour tenir « avant 25 s ». Réglable par `filmtotmax`.
- **Le filet à 45 s** (lot I) plutôt que supprimé : il reste un secours si un programme ne finit jamais.
- **Lot J** : ma première version pouvait empêcher le guichet de poser la moindre question sur un téléphone qui tourne à moins de 10 images par seconde. Trouvé à la relecture, corrigé avant le commit, repassé au banc.
- **Lot K** : les silhouettes plutôt que le gel (voir le choix 7).
- **Lot L** : aucun changement plutôt qu'un changement d'échelle à l'aveugle.
- **La fusion avec `main` est le dernier commit**, pour que les lots seuls restent testables au commit d'avant.
- **Les rivaux du Survivant** : dans la fusion, c'est le lissage de `main` qui est gardé (celui qui est en ligne), pas celui de cette branche.
- **`conformite-apple` et `survivant-bots-allure` ne sont pas fusionnées** : la première touche `app-ios/`, la seconde est une nouveauté.
- **Deux bancs du dépôt ont été retouchés** pour accepter les règles du Survivant venues de `main` (`outils/multi/banc-iphone-survivant.cjs`, `banc-bots-saccades.cjs`), et `lancement-froid.cjs` garde la note `filmtot`.
- **Le module `ws` du serveur de salles manque dans les copies de travail neuves** : les bancs du Survivant y échouent sans le dire (« durée dépassée : script »). Je l'ai pris ailleurs par `NODE_PATH`. Un `npm install` dans `serveur-multi/` le règle ; je ne l'ai pas fait (il télécharge).
- **Quatre agents Opus ont travaillé comme sous-agents de cette session**, pas comme sessions séparées : l'audit du git, le lot K, le lot L, la résolution des conflits de fusion. Aucun n'a commité ; leur travail a été relu, appliqué et mesuré ici. Les lots H, I et J sont de moi.
- **Les passages de banc ont tourné à plusieurs en même temps sur le Mac** (les miens et ceux des agents). Les instants en sont un peu bruités ; les comparaisons avant / après sont faites en alternance.
