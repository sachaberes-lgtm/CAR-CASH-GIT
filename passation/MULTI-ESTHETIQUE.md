# Passation — le mode multi (SURVIVANT) à la hauteur du jeu (13/12/2026)

Branche : `multi-esthetique`, **sur main depuis v1730** (13/12, accord de Sacha : « Oui, pousse sur main »). Base : `origin/main` v1725 fusionné, puis l'intégration multi du 13/12 (v1729).
Demande de Sacha : « le mode multi est largement en dessous du reste du jeu en termes d'esthétique, de design, d'expérience utilisateur…
il faut que ça soit à la même hauteur que le reste du jeu ».

## Reprendre
```
git fetch origin
git switch multi-esthetique
```
Puis dans Claude Code : « lis `passation/MULTI-ESTHETIQUE.md` et reprends ».

## Le principe
Les écrans du multi parlent maintenant la langue de **l'écran de mort v6** (validé par Sacha) : des CARTES droites à coins coupés
(`.muCarte`, en-tête icône + titre à la couleur de la bande, une grosse valeur, un visuel), des touches penchées (`.pbtn`), UN lingot d'or par écran,
les entrées k6Monte / k6Carte / k6Surgit de `charte-7-details.css`. Et surtout : **les vraies caisses**, photographiées par le studio du garage
(`carPhoto`, une à la fois, jamais pendant une course ; la silhouette pixel à la couleur de la caisse en attendant).

## Écran par écran
- **JOUER** (`#muChoix`) : deux vitrines. SOLO = ta caisse sur son socle de lumière cyan, son nom en étiquette. SURVIVANT = trois japonaises
  de ta classe en file, la plus loin porte la bombe, étiquette « EN LIGNE » (point vert).
- **SURVIVANT** (`#muEntree`) : deux cartes. TON PILOTE (la plaque EST le champ du pseudo, ta jauge, tes compteurs) et LES CLASSES
  (l'échelle des blasons, la fiche de la caisse à gagner avec sa photo, le 1er prix en or). Les défis du jour à gauche de JOUER.
  Là où ils ne tiennent pas (couché 667 × 375, debout jusqu'à 960 px de haut) : une touche **DÉFIS** et ses trois pastilles à côté de JOUER ;
  la toucher pose les défis en carte au-dessus (`#muDefMini`, se referme au moindre autre toucher).
- **RECHERCHE / PARTIE TROUVÉE** (`#muRecherche`) : 8 cartes de place (4 × 2 couché, 2 × 4 debout) : n°, photo de la caisse, pseudo, blason,
  ping dans le coin ; moi en cadre rose avec « TOI » ; les places vides « RECHERCHE » avec trois points. Une carte qui arrive claque (`.muArrive`).
  Mise à jour place par place (pas de clignotement).
- **CHARGEMENT** (`#muCharge`, `multi-depart.js : D.charge`) : la grille garde son habillage pixel et gagne la photo de chaque caisse.
- **ÉLIMINÉ** (`#muVerdict`) : une bande de cinéma rouge, ÉLIMINÉ en grandes lettres, « 5e SUR 8 », la cause.
- **SPECTATEUR** (`#muSpect`) : une barre basse (◀ TU REGARDES … ▶, NOUVELLE PARTIE, QUITTER) ; ta place est montée dans l'étiquette
  SPECTATEUR en haut (elle passait sous la flèche).
- **FIN** (`#muFin`) : carte RÉSULTAT (la place en grand à la couleur du podium, VICTOIRE ! / PODIUM ! / COURSE TERMINÉE, la phrase,
  TA caisse en vitrine, la jauge, les gains) + carte CLASSEMENT (rang, photo, pseudo, comment il a fini, blason).
- HUD de course : ma ligne lisible (fond sombre, liseré rose). Touches d'émotes : carrés pixel 44 px.
- Accents : la police n'a pas de capitales accentuées → tout passe par `sansAcc` (« EXPLOSÉ » s'affichait « EXPLOS£ », « BéLIER »).

## Fichiers
- `code/css/multi-ecrans.css` (NOUVEAU, inscrit dans ORDRE.txt après multi-pouvoirs.css) : tous les écrans d'avant et d'après la course.
- `code/css/multi.css` : allégé (l'ancien style des écrans est parti) ; garde le HUD, le verdict, le départ.
- `code/page/ecrans-multi.html` : réécrit (mêmes ids).
- `code/multi/multi-ecrans.js` : photos (`E.phHtml`, `E.phDemande`, la file `E.phTour`), vitrines (`E.scenes`), cartes de place
  (`E.place`, `E.poserPlaces`), fin (`E.finPose`, `E.finPhrase`), classement (`E.ligne`), touche DÉFIS.
- `code/multi/multi-depart.js` : la photo dans la grille du chargement.
- `outils/multi/ecrans-banc.cjs` (NOUVEAU) : le banc. Chrome sans écran et sans son, chaque écran à chaque taille, images + mesures.
  `--course=40` joue une vraie partie classée et prend une image toutes les 3 s.

## Vérifié (13/12)
- Banc : 11 écrans × 6 tailles (844×390, 667×375, 390×844, 375×667, 844×528, 1280×800) : rien ne défile, rien ne sort, aucun texte coupé.
- Vraies parties classées contre les bots (couché et debout) : recherche → trouvée → départ → course → ÉLIMINÉ → spectateur → fin,
  aucune erreur JS ; toutes les photos du classement arrivent.
- Gardes : charte, burn-out, allègement OK.

## La fusion avec l'intégration multi du 13/12 (v1729 → v1730)
- La session du spectateur avait mis « TA PLACE » sur une plaque sombre (`.muSpectS>.muPl`, `<span class="muPl">` dans `E.spectTexte`) :
  NON reprise. Ici « TA PLACE » est dans l'étiquette du haut (`.muOeil`, fond opaque `#04222a`), lisible sur le ciel clair ; et `.muPl`
  est la classe des cartes de pilotes de la recherche : la plaque aurait pris le style d'une carte. Vérifié à l'image (844×390).
- Après fusion : banc 844×390, 390×844, 375×667 (39 mesures, rien) ; une vraie partie classée jusqu'à la fin, zéro erreur ; gardes OK.

## Pas vérifié
- Sur un vrai iPhone (le toucher, la fluidité pendant les photos sur l'écran de fin — elles attendent 1,2 s après l'entrée).
- La salle privée (`?prive=1`) en vraie partie à plusieurs humains.
- `outils/multi/telephone-mesures.cjs` injecte encore l'ANCIEN balisage du classement (`.muLg` dans `#muPlaces`) : ses mesures de cet
  écran ne valent plus ; `ecrans-banc.cjs` le remplace pour les écrans.
- Le bouton d'émotes affiche un emoji (😀) : rien dans un Chrome sans police emoji ; sur iPhone il s'affiche.
