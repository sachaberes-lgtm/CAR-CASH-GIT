# Passation — le Survivant fluide au téléphone (13/12/2026)

Sacha : « j'étais en train de tester le mode multijoueur, le jeu a crash […] il y a eu plein de freeze, il est très chaud […] trouve des moyens
d'optimiser ça aussi bien que le mode solo », puis : « optimise la version mobile seulement ».
Worktree `~/cash-car/multi-tel-fluide`, branche `multi-tel-fluide` (partie d'`origin/main` v1732, main fusionné dedans à v1733 : bots réalistes).
Cache v1734. **Rien n'est sur main** (à pousser avec l'accord de Sacha).

## Ce que disait la boîte noire de l'iPhone (cashcarErr, session 19:27–19:42, v1732)
- **Pas de vrai crash** : aucun rapport Jetsam ni plantage depuis 19:00, l'app tournait encore. Le « crash » est très probablement le gel de **7,8 s**
  au portail de la grotte (214 tranches + 2,2 s de creusement du travailleur ; marquée « piste refaite sans portail », le jeton de 5 s avait expiré).
- Les portails du multi bâtissaient TOUTE la map suivante sous le voile : 952, 538, **4899**, 760, 1725, **7843** ms. En solo, la piste d'en face est
  bâtie d'avance pendant la course (PREB) et le portail ne fait que la prendre. En multi, PREB était coupé depuis le « jalon 2 » (b7b871a96, 10/12) :
  sa graine était tirée au hasard, alors que celle du multi vient de la salle.
- 2e course : pilote au rouge (K5 → K10, DPR 1,25 → 1,13), « 155 s de gels » sur 183 s, trous hors de la boucle jusqu'à 197 ms (boucle à 14–26 ms).
  Téléphone chaud (th 2), mode économie d'énergie, batterie 35 %. Mémoire : 1359 → 1477 géométries après les courses multi (554–773 en solo).

## Ce qui est fait (tout sous ALLEGE : le PC ne change pas ; chaque morceau a son interrupteur)
1. **La piste d'en face bâtie d'avance en multi** (`PREB.mu`, `moteur/piste-prebati.js`, `multi/multi-coeur.js`, `moteur/boucle-6-hud.js`) :
   PREB.on reste faux (rien d'autre du pré-bâti ne tourne : ni le départ d'avance, ni les pistes du menu), mais pendant la course la piste de la zone
   suivante se bâtit en tranches à la **graine et au palier de la salle** (`MULTI.graineDePiste(z)`, `MULTI.palierDePiste(z)`), exactement ce que
   newTrack0G lui donnera au passage → `prebPrend` la prend. Coupé par `MULTI.arreter` (le travail en cours est jeté). `?prebmulti=0` = avant ;
   `?prebmulti=1` l'essaie au PC. `dbgPrebati().mu`.
   La vérification `?routeverif=1` reconstruit maintenant sa référence au palier de la salle (avant : au palier local, elle criait à tort).
2. **HUD du Survivant léger** (`html.muLeger`, posé par `multi/multi-ecrans.js`) : le bord rouge du couperet (#muVign) n'anime plus un box-shadow
   plein écran (repeint à chaque pas, ×9 pixels sur iPhone) mais l'opacité d'une couche peinte une fois ; étiquettes et bombe du dernier sur leur
   couche (`will-change:transform`) ; la bombe n'écrit son style que si elle bouge ; la boîte de la colonne (calerCarte, mise en page forcée) relue
   quand la colonne change ou 1×/s au lieu de 4×/s. `?sans=mulegere` = avant.
3. **Les mètres des étiquettes 5×/s** (au lieu de chaque image : 7 textes refaits par image à 100 km/h). `?sans=metreslents`.
4. **La grille précompilée sous l'écran de chargement** (`D.prepare`, `renderer.compile(scene,camera)`) : les caisses des autres posées cachées et
   la fumée du départ (SpriteMaterial sans texture) ne se compilaient qu'à leur 1re apparition, la fumée au 3e feu. `dbgDepart().compileMs`.
   `?sans=grillecompile`.
5. **Les caisses des autres, au loin, sans leurs miettes** (`multi/multi-depart.js`, LOD) : au-delà de 72 m de la caméra (retour en deçà de 62 m),
   les petites pièces d'une caisse (rayon < 0,3 m, plaques, lueur au sol, additifs) sortent du dessin par `layers.mask = 0` (ni couleur ni ombre ;
   `visible` reste aux autres modules). `?lodautres=0` = avant ; `dbgLodAutres()`, `dbgLodAutres('pieces')`.

## Le banc
`outils/multi/banc-tel-fluide.cjs` : serveur de salles sur un port à part, Chrome sans fenêtre et muet au format iPhone (`?tel=1` = ALLEGE), 7 bots,
pilote automatique ; `--verif=1` (routeverif), `--eval='expr@t|…'` (ex. `window.dbgImmortel(true)@2|window.dbgPortail(260)@31` pour franchir des
portails sans être éliminé), `--evalf=fichier.js@t`, `--plus=prebmulti=0`. Rend la frise (étape, zone, état du pré-bâti), les constructions de
portail (dbgPortv), la pire tranche de pré-bâti, les gels > 80 ms vus par rAF, la vérification des routes. Sous le verrou du Mac.

## Mesuré au banc (Mac chargé, Chrome sans fenêtre au format iPhone, ALLEGE ; mêmes graines d'une course à l'autre : la salle d'essai)
| portail (temps sous le voile) | avant, sur l'iPhone (boîte noire) | `?prebmulti=0` au banc | pré-bâti au banc |
|---|---|---|---|
| nuages → grotte | 4 899 / 7 843 ms | 3 344 ms | **22–38 ms** |
| grotte → jade | 760–1 725 ms | 1 095 ms | **47–50 ms** |
| jade → canyon | — | 1 071 ms | **182–430 ms** |
- Le pré-bâti est PRIS à chaque portail (`dbgPrebati().pris` = 3 / 3), aucun échec, aucune erreur de page.
- **La route est la même au bit près** qu'au passage : empreintes installées identiques avec et sans pré-bâti (grotte `pdbsa7/p0zpze`, jade
  `ku6738/1t680v9`, canyon `1024pft/13aef8v`). Donc la même piste pour tous les joueurs de la salle, téléphone ou PC.
  ⚠ `?routeverif=1` dit « différente » pour la JADE dans les DEUX modes (sa référence d'un trait diffère, bâtie au passage comme d'avance) :
  un défaut de la référence pour la jade, d'avant cette session, pas de la route.
- Pire tranche de pré-bâti en course : 42,5 ms sur le Mac (les mêmes pas qu'en solo). Les pointes de 400–670 ms vues avec `?routeverif=1` sont
  la référence elle-même (rvRef, une route d'un trait) : banc seulement.
- Grille précompilée : 23–39 ms de plus sous l'écran de chargement.
- Caisses au loin : avec la 1re règle (lueurs comprises) une caisse au-delà de 72 m passait de 10–13 appels de dessin à 5–6. Règle GARDÉE, plus
  prudente : les lueurs (au sol, halos, flammes) restent, seules 6–10 petites pièces opaques par caisse sortent ; gain modeste (~1–3 appels par caisse
  au loin, ~220 appels par image en tout). Personne d'autre ne touche aux `layers` des caisses (vérifié).
- **Banc final** (fusionné, v1734, sans routeverif, 3 portails) : constructions au portail 18 / 39 / 109 ms, pré-bâti pris 3 / 3, **2 gels > 80 ms
  en ~2 min de course** (5 au banc `?prebmulti=0`, dont les portails), aucune erreur de page. Une tranche de pré-bâti à 96 ms : le banc TÉLÉPORTE
  la caisse à 260 m du portail (dbgPortail), le pré-bâti passe alors en urgence (tranches plus grosses) ; en vraie course il part bien plus tôt.
- Vu une fois au banc (Chrome sans fenêtre, rendu logiciel) : un gel de ~430 ms juste après la fin du pré-bâti d'une grotte, hors des tranches
  (liaison des programmes d'avance, prebLie ? creusement rendu par le travailleur ?). Le solo fait la même chose : à regarder sur l'iPhone.

## Pas fait / à reprendre
- **Rien n'est vérifié sur le vrai iPhone** : faire une course Survivant sur un build (`cd app-ios && npm run sync`) et relire `cashcarErr`
  (lignes portail : la construction doit tomber à quelques dizaines de ms).
- La grotte en pré-bâti a des pas de 30–66 ms sur le Mac (les mêmes qu'en solo) : à surveiller sur l'iPhone chaud.
- Réseau (protocole v2) : demande de redéployer le serveur Render, à décider avec Sacha.
- Mémoire : chaque bot a maintenant son habit (main, v1733) → un modèle par bot (VRAIES par voiture + habit), plus de géométries et de programmes.
  À mesurer sur l'iPhone (dbgMem / la boîte noire).
