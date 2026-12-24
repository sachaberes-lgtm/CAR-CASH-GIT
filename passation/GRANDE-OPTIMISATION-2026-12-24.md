# GRANDE OPTIMISATION (branche `grande-optimisation-multi`, 24/12/2026) — où en est-on

RIEN N'EST POUSSÉ : ni `main`, ni le serveur Render, ni Apple. Sacha doit dire oui avant.
Worktree : `~/cash-car/grande-optimisation-multi`. Mesures iPhone : app **CC BANC** seulement (`com.sachaberes.carcash.banc`), jamais la vraie app.

## Fait et commité
- v1782 / v1783 : le SURVIVANT (bots, écrans, récompenses), boutique, ICEBERG, départ.
- v1784 : LES TROIS COFFRES à la place de la machine à sous ; passe de tous les sons.
- v1785 : le SURVIVANT en anglais (`multi/multi-langue.js`, `?sans=mulangue` = avant), petits écrans ; connexion plus tenace.
- Bancs : `outils/nav.cjs` (dont `neuf`, `relais`, `gele`), `outils/multi/banc-coupures.cjs`, `outils/banc-pause/fond-solo.cjs`,
  `outils/banc-coffres/`, `outils/banc-son/{parcours,sonde-jeu,telephone}.cjs`.

## Vérifié
- Coupures du SURVIVANT (connexion, recherche, grille, course, mort ; fermé net, muet, arrière-plan 6 à 40 s) : retour en course ou message clair.
- Arrière-plan en solo (menu, garage, course, coffres) : 7 contrôles sur 7.
- Nouveau joueur, pause, mort, podium et coffres en anglais, 667×375 et 375×667.
- iPhone 13 Pro (mesures d'avant ce lot) : 60 i/s de médiane, 2,4 à 2,6 ms de JavaScript par image, N1 en 585×1266.

## Reste
1. Graphismes au maximum à performances égales (avant / après sur l'iPhone).
2. Dernier tour sur la chauffe (passages longs, CC BANC).
3. Équilibrage, sauvegarde, premier écran de mort d'un nouveau joueur.
4. Points Apple (jeu d'argent simulé, « d'où viennent les codes ? », note au testeur).
5. App d'essai refaite et vérifiée sur l'iPhone, tous les contrôles, puis l'accord de Sacha.

## Jamais écouté à l'oreille
Tous les sons ont été vérifiés par mesure seulement.

## v1786 — les points Apple et la passe de sortie (24/12, après-midi)

**Fait et vérifié**
- App iPhone : ENTRER UN CODE est devenu RESTAURER MA SAUVEGARDE. Les codes cousin, test, classe et uhd sont tous refusés, une vraie sauvegarde revient bien (essayé sur la page de l'app, français et anglais).
- Plus de carreau, cœur ni trèfle au logo et à l'intro.
- « N PILOTES EN LIGNE » était un nombre inventé par le serveur. Il compte maintenant les vrais humains, et le jeu ne l'affiche qu'à partir de 20. Les règles en ligne disent que l'ordinateur prend les places vides. Test du serveur : 22 sur 22.
- Fiche App Store, questionnaire d'âge, note au testeur et brouillon de réponse au refus réécrits (`app-ios/fiche/FICHE-APP-STORE.md`, § 5, 6 et 8). RIEN n'est envoyé.
- Fenêtres du jeu : jamais plus hautes que l'écran (les règles sortaient par le bas en 667×375).
- Sauvegarde : `node outils/banc-sauvegarde/sortie.cjs`, 13 sur 13 (récompense versée une fois, effacement, sauvegardes abîmées).
- Équilibrage : les coffres ont les taux et montants de l'ancienne machine, l'économie ne bouge pas.

**Bancs périmés (pas le jeu)** : `jour-test.cjs` (ancien barème de série), `banc-sauvegarde/efface.cjs` (cas « onglet seul ») et `missions-recompense.cjs` (mission tr5 disparue).

**Reste à faire, demande le Mac et l'iPhone branchés** : pousser les graphismes à performances égales, le tour sur la chauffe, puis les contrôles finaux et l'app d'essai sur l'iPhone.

## v1787 — LE CANYON : la génération des parois (24/12, soir)

Demande de Sacha : « il y a toujours plusieurs bugs dans la map canyon […] sur la génération des parois et tout ». L'audit du 17/11 ne regardait que le couloir de conduite ;
`balaye.mjs` photographie toute la route à l'œil du joueur, c'est là que les défauts se voient. Sept corrigés, sans un triangle ni un appel de plus :

| défaut vu | cause | correction | avant |
|---|---|---|---|
| fentes claires dans les falaises, le ciel à travers | bords de deux morceaux de relief de finesse différente qui ne coïncident pas | les deux bords calculent les mêmes points (BORDS SOUDÉS) | `?sans=cysoude` |
| station et mesa du motel dans la falaise (toutes les graines) | la droite du départ est passée à 287 m, la station restait à 330-570 m | la place suit la droite, et vérifie que la roche est dégagée | `?sans=cysol` |
| cheminées de fées plantées dans des murs verticaux | posées au hasard sur le flanc | pied plat exigé, 7 sur 10 au fond de la vallée | `?sans=cysol` |
| parois en camouflage vert | la végétation des berges montait sur tout le mur | éteinte au-delà de 45° | `?sans=cysol` |
| plaques rouge-orange sans strates | la couleur du sable du sol sur des murs | un mur montre toujours ses strates | `?sans=cysol` |
| dalles bleues au bord du vide | la rivière du haut tranchée par la vallée du dessous | elle s'arrête avant le bord | `?sans=cysol` |
| rectangles pâles sur l'horizon | mesas peintes plus claires que le ciel | teinte tirée du ciel, flancs évasés | `?sans=cyhoriz` |

Mesuré : fentes par balayage 417 → 0 (g3, téléphone), 366 → 0 (g5), 354 → 0 (g11), 232 → 0 (g5, ordinateur) ; lames 0 → 0 ; triangles identiques.
Génération : `lot.mjs` 15 graines (1-15) sans défaut de géométrie. Pas encore mesuré sur l'iPhone.
Sauvegarde : `integrite.cjs`, 20 cas verts (le 20e avait échoué parce que deux bancs partageaient un port ; relancé seul, il passe).

## v1788 — les autres cartes, relues en vraie course

Méthode : `outils/banc-graphismes/banc.cjs --course=pas:500[:75]` (le pilote roule, une photo tous les 500 m) sur nuages, ville, jade, canyon, grotte, espace,
plusieurs météos et graines. `--jsfin=<fichier> --arret=<m>` évalue une expression à un endroit précis (qui dessine quoi, audits).

| Défaut vu | Cause | Correction | L'avant |
|---|---|---|---|
| Nuages : ligne en escalier à l'horizon, trait sombre la nuit | la mer et la photo du ciel ne se rejoignaient pas ; brume de mer sur un ciel replié | l'air de la photo est lu avant toute branche ; plus de brume sur un ciel replié | `?sans=cihoriz` |
| Jade : bandes dorées coupées net dans le dos du départ | motif lu sur l'azimut, non périodique | motif lu sur le cercle | `?sans=cihoriz` |
| Canyon, pluie et orage : stries au ras des mesas | plafond de nuages vu en rasant | il se fond avant l'horizon | `?sans=cihoriz` |
| Ville : blocs unis pendus au-dessus de la route | 3 à 9 tours par ville au pied relevé au-dessus d'une route basse | bâties (mêmes tirages) puis retirées ; 45 à 63 tours voisines prolongées vers le bas | `?sans=vilpied` |
| Voiture noire quand la route se retourne | la lampe de carrosserie, posée « plus haut dans le monde », passait sous la dalle | elle suit le toit sur la route, revient à la verticale en l'air | `?sans=lampetoit` |

`dbgVilleAudit()` rend en plus `pendus` (tours dont on voit le pied), `retirees`, `descend`. Graines 3, 7, 11, 21 : aucune tour pendue, 0 volume dans la route, 0 frôlement.
Reste au plus un plancher de hall (4 m d'épaisseur) sous la route, voulu.

## v1789 — le départ du Survivant, sans le gros gel

Mesure iPhone (13 Pro, app d'essai) : en course, 60 i/s et 3 à 6 images longues, presque toutes dans les deux premières secondes (413 ms au départ du Survivant). Le profil
(`banc-iphone-survivant.cjs --cpuprofil menu:course --brut f`, lu par `outils/multi/gel-profil.py`) : les 7 rivales, les billets et la piste bâtis d'un seul bloc.
Les rivales et les billets se bâtissent maintenant une tâche par image sous l'écran de chargement (`D.avantPiste`), la piste ensuite, d'un trait (sa route doit rester la même
au bit près chez tous). `?sans=rivalesetalees` = l'avant.

| (Mac) | avant | après |
|---|---|---|
| plus long blocage au départ | 856 ms | 140 ms |
| processeur ralenti ×3, nuages / ville | 1 056 / 1 095 ms | 707 / 743 ms |

Contrôles : `banc-rivales-etalees.cjs` (même graine, même route, 7 rivales, ma caisse visible ; quitter en plein milieu rend ma caisse), `verif-route-vierge` 5/5,
`banc-coupures` grille et recherche : reprises sans erreur. À refaire sur l'iPhone.

## v1790 — la page CONFIDENTIALITÉ de l'app dit la vérité sur le mode en ligne

La politique publique (`pages-app/confidentialite.html`) et le manifeste Apple décrivaient le SURVIVANT (pseudo, serveur, signalements gardés 90 jours au plus). La page DANS l'app
affirmait encore « aucune donnée sur un serveur » : règle 5.1.1. Section « MODE EN LIGNE (SURVIVANT) » ajoutée, en français et en anglais, mêmes faits que la page publique.
`banc-memoire-multi.cjs` remis en marche (il restait devant les règles) : trois SURVIVANT de suite, 760 → 818 → 772 géométries, 93 → 110 → 112 textures, aucune fuite.

## Contrôles de sortie (24/12 au soir, v1790, build iOS 1.1.0 (151))

- **Endurance** (`outils/banc-endurance-solo.cjs`, nouveau) : 10 parties de suite sur tous les décors, tas JS 52 → 61 Mo sans dérive ; comme un vrai joueur (attente sous le volet), aucune image > 70 ms à partir de la 3e partie.
- **Sauvegarde** : `integrite.cjs` 20/20, `sortie.cjs` OK.
- **Serveur** : charge 11/11 (seul), chocs 21/21, contrat 22/22, couperet 7/7, durcir 10/10, lien-muet 5/5, matchmaking 21/21, moderation 15/15, portail-bots 14/14, pouvoirs 29/29, publiques 27/27, regles 9/9, relais 4/4, reprise 10/10.
- **Départ à la nitro** : `serveur-multi/tests/depart-nitro.cjs` contrôlait les règles du 12/12, refaites le 15/12 → `outils/multi/banc-depart-nitro.cjs` (nouveau), 5/5 dans le vrai jeu.
- **Nouvelle app + serveur en ligne d'aujourd'hui** (branche `serveur-public`, v1746) : recherche, course, classement, REJOUER, aucune erreur. L'app peut partir avant le serveur.
- **Mise à jour en direct** : `app-maj` porte encore le jeu du 13/12 (avec la machine à sous) pour les apps ≥ 1.1.0 ; natif.js ignore une mise à jour plus vieille que l'app, donc ce binaire garde son jeu.
- **Chauffe** (`outils/banc-chaleur/ecrans.cjs`, nouveau ; même hasard, même décor, avant = v1780) : course 125 → 123 dessins par image en moyenne sur six décors, processeur 15,8 → 16,6 % (dans le bruit) ;
  écrans au repos inchangés (accueil et garage 15 images/s, boutique, réglages et pause 2, écran de mort 7,5). La chauffe elle-même ne se juge que sur l'iPhone : à refaire dès qu'il est branché.
