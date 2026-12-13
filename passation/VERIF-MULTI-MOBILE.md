# VÉRIFICATION : TÉLÉPHONE + SURVIVANT + LES DEUX ENSEMBLE (13/12/2026, session VERIF MULTI MOBILE)

Demande : « Vérifie en profondeur que CASH CAR marche bien : en version téléphone ; en multijoueur, le SURVIVANT ; avec les deux bien
intégrés : le multi au téléphone, dans le jeu web en cadre téléphone ET dans la vraie app iOS. Corrige ce qui ne va pas. Ensuite seulement,
fais un build de l'app iOS et installe-le sur l'iPhone de Sacha. »

Branche `verif-multi-mobile`, partie d'`origin/main` 5bce81f6d (v1724). **Rien n'est poussé ni fusionné sur `main`**, rien n'est poussé sur
`serveur-public`, rien n'est envoyé à Apple, `MARKETING_VERSION` (1.1.0) et le numéro de build (134) sont inchangés.
⚠ Le build installé = `main` + ces correctifs, **sans** la branche `pistes-design-survivant` (18 commits non fusionnés, pas touchée).

## DEUX NITRO, BOTS « TOUT PETITS », ÉCRAN ÉPURÉ (13/12 au soir, branche `survivant-finitions-tel`, fusionnée dans `main` en v1739)

Sacha : « Oui, fusionne » (pour CE push sur `main`). La branche a été fusionnée avec `main` deux fois, car `main` avançait pendant les vérifications :
d'abord `bots-realistes` (v1733, sw.js → v1734), puis `debug-multi-3`, `optimisation-multi-3` et `multi-tel-fluide` (v1736, sw.js → v1737), enfin
`multi-jouabilite` (portail à trois feux, ma place dans le HUD, le grand écran, v1737 ; sw.js → v1738), et `podium-fierte` (une cérémonie
par place, TES GAINS animés, v1738 ; sw.js → v1739 ; chaque caisse du podium reste posée à la même longueur pour tous : 2,8 m la place fêtée,
2,5 m les autres). Le fil reste épuré, mais l'annonce de MA
coupure réseau (« CONNEXION PERDUE · ON TE RECONNECTE », `MULTI.sur.lien`, jouabilité) est gardée : celle des AUTRES pilotes reste retirée.
Conflits réglés en gardant les deux côtés : les mètres des étiquettes (ralentis au téléphone ET sans « 0 M »), mon cadre de voiture avec `MT_LENT`,
`E.voitureJ` de DEBUG MULTI 3 (il fait ce que faisait le mien, plus la voiture des bots à la fin), le banc téléphone (doigt tenu sur NITRO ET relevés
autour du GO). `index.html` de `main` vérifié contre ses morceaux avant d'être refait. VU au simulateur iPhone (build Debug sur Render) : la
recherche sans cases ni ping, une voiture par bot identique de la recherche au classement, un seul bouton NITRO, la fin sans blasons.
⚠ `chocs-reels` (serveur-multi/tests) INTERMITTENT depuis `multi-jouabilite` : « chacun sur sa ligne, écartés de plus de 2,9 m : aucun choc »
rate (2 chocs pendant l'écartement, une caisse poussée à ±3,8 m). 5/9, 8/9, 9/9 sur la fusion ; 8/9 sur `main` SEUL (8aee48e88, son index.html,
même serveur) ; 9/9 à chaque passage avant cette arrivée. Cause probable : le gel de 3 s au portail (`multi-portail.js`, PVE.ph 4) tombe pendant
la phase où les deux voitures s'écartent. À revoir par la session de la jouabilité (le test à adapter, ou de faux chocs au portail).
  → **TRANCHÉ le 13/12 au soir (Ryzen, tâche 13, branche `test-chocs-reels`) : c'est le TEST, pas un faux choc au portail.**
  MESURÉ (relevé image par image de `lat`, `runStats.zones`, `PVE.ph`, `MULTI.PF.on`) : pendant tout le test aucun portail n'est franchi (zone 0,
  `PVE.ph` 0, `PF.on` faux, 262 m parcourus en 9 s) ; le gel des trois feux n'y est pour rien. La vraie cause : depuis `multi-jouabilite` les deux
  caisses partent de deux cases de la grille, dans un ordre TIRÉ AU SORT par le serveur (`S.ordre` mélangé). 2 s après le départ elles se sont
  rejointes au milieu (le pilote vise 0) mais pas exactement : quand GAUCHE est un peu à DROITE de l'autre, aller à −2,2 m pendant que l'autre va à
  +2,2 m les fait se TRAVERSER, et ils se touchent VRAIMENT (vu : GAUCHE fini à +2,89 m, DROITE à −2,53 m, 2 chocs ; +2,94 / −3,04 au 2e raté).
  Corrigé dans le test (`serveur-multi/tests/chocs-reels.cjs`) : chacun prend la ligne de SON côté (signe tiré de leurs places 2 s après le départ),
  le jeu n'est pas touché. Cette étape : verte 6 fois sur 6 après correctif (3 essais en même temps, PC saturé par l'évolution des bots : i/s bruités).
  ⚠ RESTE OUVERT, autre étape, déjà vue AVANT le correctif : « en revenant au milieu ils se touchent » rate parfois avec 0 choc (6/9 : 1 essai sur 3
  dans la 1re série de 3 en parallèle, 2 sur 3 dans la 2e : 3 ratés sur 6 essais ; dans 2 ratés aucun des deux ne SIGNALE de contact, dans le 3e GAUCHE le
  signale et le SERVEUR le refuse — `chocsRefuses` 1). Pas eu le temps de le trancher : piste à suivre, l'écart EN LONG entre les deux caisses au rapprochement
  (cases de grille décalées ?) ou le corps solide qui les sépare sans « choc » dit. À relancer seul, PC calme : `node serveur-multi/tests/chocs-reels.cjs`.
⚠ Reste : les photos de la recherche et du classement final montrent les bots en peinture d'usine (`carPhoto`), alors qu'en course ils portent
leur habit (`bots-realistes`) ; la voiture est la bonne, pas la peinture.
- **Deux boutons NITRO au départ** (« le bouton nitro pour faire une figure par-dessus un autre bouton nitro ») : MESURÉ au banc (au 4e feu,
  `#mdGaz` du départ et `#tNitro` de la course visibles ensemble, décalés de 8 px). La règle `body.mdAvant #touchCtl{opacity:0}` perdait contre
  `body.touch.play #touchCtl{opacity:1}`. Corrigé (`css/multi.css`) : celui du départ jusqu'au GO, celui de la course après, échangés dans la
  même image sans fondu (`body.mdSwap`, `multi-depart.js`). Banc : un seul bouton à chaque relevé, 17 relevés sur 100 ms autour du GO, aucun vide.
- **Bots « tout petits »** : MESURÉ (`dbgTailles()`, la boîte de chaque caisse dans son propre repère) : toutes les caisses ont la longueur de
  leur fiche, la mienne comme celles des bots (aucune échelle dans le multi). Ce qui les rapetissait : la CAMÉRA. En course, ma caisse est à
  ~6,5 m de la caméra et prend ~50 % de la largeur (portrait, champ 106-120°) ; les bots sont 25 à 300 m devant (1 à 6 %). En spectateur, la
  voiture regardée était filmée de 11 m derrière + 4,2 m au-dessus (jamais moins de 9 m) : deux à trois fois plus petite que la mienne en course.
  Corrigé (`multi-coeur.js`, `MULTI.camSpect`) : le spectateur prend le cadrage de la course, calculé sur la longueur et la hauteur de la voiture
  suivie ; elle n'est plus jamais cachée par `MULTI.PRES` (caisse à moins de 5 m de la caméra), et une AUTRE caisse plus près de la caméra
  qu'elle l'est (VU au banc : « TU REGARDES LEA_974 » quand celle qui la suivait de près passait entre la caméra et elle) ; le point visé
  remonte la voiture au-dessus des boutons du spectateur. Banc à deux : la suivie à 5,6-7,3 m, 42 à 90 % de la largeur, toujours la plus
  proche (10 relevés sur 5 s). En course, rien n'est grossi : ce serait mentir sur leur taille. Au podium, chaque caisse est posée à 2,5 m
  (2,8 m le 1er), même règle pour tous.
- **« INVITE EST TROP LOIN DEVANT » pour le 7e** : « devant » seulement pour le 1er ; les autres « EST HORS DE VUE ».
- **Voitures des bots à la recherche** (VU au simulateur : ANAISGTR en voiture orange à la recherche, en combi au classement) : pendant la
  recherche, `D.voitureBot` retombait sur le tirage de secours. `E.voitureJ` tire maintenant par classe + `alea`, comme la course et le podium.
- **Écran épuré**, écran par écran (rien d'ajouté) :
  · RECHERCHE : le ping de chaque carte ne s'écrit plus que s'il gêne (150 ms et plus, rouge) ; les 8 cases à côté du chrono retirées (« 7 / 8 »).
  · GRILLE : plus de « 0 M » à côté des pseudos (le compteur paraît au premier mètre).
  · COURSE : au fil, plus que l'essentiel (TU ES DERNIER, NITRO DE SURVIE, X EXPLOSE, X SORTI PAR TOI, SECONDE CHANCE, les pouvoirs) ; retirés :
    « +1 PLACE · 3e » (le petit son reste), DERNIÈRE EXPLOSION (DUEL FINAL le dit), les chocs (COUP D'ÉPAULE, T'A PERCUTÉ…), ASPIRATION,
    CONNEXION PERDUE / EST REVENU, TOMBE / ABANDONNE / A QUITTÉ des autres ; « TU N'ES PLUS DERNIER » seulement dans les 12 s avant une
    explosion ; plus de « ▼ NOM · 26 M » sous ma caisse (`E.POURSUIVANT=true` le remet) ; plus d'étiquette ni de point de couleur posés SUR
    ma voiture (une caisse cachée derrière elle).
  · ÉLIMINÉ : seul à l'écran (la jauge de nitro, l'argent, le bouton de pouvoir et le ⏸ partent).
  · FIN : plus de blason sur chaque ligne du classement (ta classe reste en tête et sur ta jauge), plus de « 8 PILOTES ».
  · Gardés : feux, compte à rebours, « n / 8 EN VIE », classement en danger, étiquettes des autres (pseudo + mètres, demande de Sacha du 12/12).

## FINITIONS DU SURVIVANT AU TÉLÉPHONE (13/12 au soir, branche `survivant-finitions-tel`, v1732)

Retour de Sacha sur l'iPhone (v1731) : feu « jaune » visible trop tôt, classement en course trop gros, « plein de petits bugs », puis
« enlève le truc des emote c'est nul », puis « finis ce que tu es en train de faire et push sur main » (le oui pour CE push).
- **Feux** : les 5 feux s'allument en rouge un par un ; le 3e reste sombre comme les autres et ne se découvre qu'en s'allumant en or
  (tant que le joueur n'a jamais réussi de bon départ). Avant, il était cerclé d'or dès l'apparition des feux (`css/multi.css`, `.mdGuide`).
- **Classement en course** (`#muLignes`) : caché ; on ne voit que la tête (bombe, compte à rebours, « n / 8 EN VIE »). Les lignes apparaissent
  petites et translucides (8 px, opacité 0,86) dans les 10 dernières secondes avant une explosion et 2,5 s après (`E.hud`, classe `muListe`).
  Banc : `banc-tel-survivant.cjs` (rubrique danger, `--danger=0` pour la couper), portrait et paysage : 6-8 lignes ~12 s, puis la tête seule.
- **Emotes retirées** (`EM.on` faux, `?emotes=1` pour un essai ; la bombe au-dessus du dernier reste). Elles étaient d'ailleurs VIDES partout :
  la police unique (`*{font-family:var(--pix)!important}`) envoie tout émoji sans dessin sur un glyphe vide de CC Symboles. Le serveur diffuse
  encore celles des bots : le client les ignore (`multi-coeur.js`). À retirer du serveur au prochain `serveur-public` (sur un oui de Sacha).
- **Petits bugs corrigés** : étiquette SPECTATEUR sur la 3e ligne du classement (portrait) ; « EN TE… » coupé (fin, 1er) ; « Éliminé : tour. »
  devient une phrase (« Contre une tour. »…) ; pseudo coupé dans le classement réduit ; curseur de la jauge sur le « 0 » de « 0 / 100 »
  (entrée couchée) ; ping écrit sur TOI / REVANCHE ! / PRÊT et caché par la photo (recherche) ; « NOUVELLE PARTIE » qui sortait de son bouton
  (spectateur debout, 187 px de texte pour 181) ; bombe de la vitrine SURVIVANT sous le badge EN LIGNE (écran JOUER).
- Vu au simulateur iPhone 17 Pro (WebKit, vrai serveur Render) et au banc Chrome `?tel=1` portrait/paysage, 0 erreur de page.
- Non corrigé, local seulement : le petit serveur `serveur-multi` ne sert pas `sw.js` (404 en local ; Vercel le sert).

## FUSIONNÉ DANS `main` (13/12, sur le oui de Sacha : « Oui, fusionne »)

Fusion 87a30f608 de `main` 1ea63cf17 (intégration multi du 13/12, v1729), puis 3ae7803a1 de `main` 28b8941bf (multi-esthétique, v1730,
arrivée pendant les contrôles ; seul conflit : la ligne de sw.js). Poussée sur `main` en avance rapide : **95bb09ad5, v1731**, publiée par Vercel
(sw.js v1731 et le jeu publié contiennent les deux correctifs). Banc téléphone portrait et paysage refait sur la fusion : multi, solo, garage, 0 erreur.
Revérifié sur `main` 95bb09ad5 (opti-dessin-multi compris : caisses des autres soudées + ombres `MOBA_MODS`) : banc à deux joueurs vert, regles 9/9, clients-reels 13/13, reprise 10/10, lien-muet 5/5, depart-nitro 11/11, chocs-reels 9/9.
Deux de mes correctifs avaient été faits en parallèle par la session REPARER LE BANC, la version de `main` est gardée :
- le JSON des ombres des rivaux : `MOBA_MODS` (une table à part) au lieu de mon `userData.mobaModele` non énumérable (bd0942d2a) ;
- le banc sans écran : l'option `tempsReel` au lieu de mes minuteries allumées par défaut (13d200ae9).
Restent de cette branche : la pause du solo au téléphone (`moteur/mobile-tactile.js`), le guetteur de la série (`missions/aujourdhui.js`,
combiné à la règle de `main` : pas de série pour une partie du Survivant), `outils/multi/banc-tel-survivant.cjs` et `banc-deux-joueurs.cjs`.

## ⚠ `main` a avancé pendant la vérification (constaté à 17 h)

`origin/main` = `origin/serveur-public` = **33b5214f9** (19 commits : `pistes-design-survivant` fusionnée, serveur durci et relais, sw.js v1725 —
le même numéro que mon v1725 : à la fusion, passer à **v1728**). Render tourne ce nouveau serveur depuis 16 h 28 (`/sante` ne rend plus que
`ok, salles, publiques, depuisS`) ; le protocole reste 1 (« un vieux jeu ignore ce qu'il ne connaît pas ») : l'app installée y a joué
deux parties classées au simulateur (16 h 30 et 17 h 03).
Fusion d'essai (`git merge-tree`, rien d'écrit) : **un seul conflit, `VERSION PRINCIPALE/sw.js`** (la ligne de version). `main` a corrigé de
son côté la série par-dessus le spectateur (`mvwOuvre` / `serieWOuvre` : en course à plusieurs, la série est tenue pour vue sans s'ouvrir) ;
avec mon guetteur les deux se combinent (c'est la règle de `main` qui l'emporte : pas de série pour une partie du Survivant). `main` n'a
corrigé ni la pause du solo au téléphone (82fc16476), ni le JSON des copies de caisses (bd0942d2a), ni les minuteries du banc (13d200ae9).
Après fusion : `node code/assembler.cjs --verifier`, `--depuis-morceaux` si besoin, les gardes, puis refaire `app-ios/www` (`npm run sync`).

## Ce qui était cassé, et corrigé

| Commit | Version | Quoi |
|---|---|---|
| 82fc16476 | v1725 | **La feuille PAUSE du solo s'ouvrait sur la course SURVIVANT au téléphone.** Les pauses automatiques de `moteur/mobile-tactile.js` (retour d'arrière-plan, `pause` de l'app Capacitor, appel entrant / audio interrompu) ignoraient la décision du 12/12 « plus de pause automatique à plusieurs » (appliquée seulement dans `init.js`). Revenir dans l'app en pleine course montrait AURA/MOTEUR/…/REPRENDRE par-dessus la course qui continuait (vu au banc : le joueur passait 8e avec la bombe). Gardées par `!MULTI.on` ; en course à plusieurs, l'arrière-plan relâche seulement les touches. Le solo garde ses pauses (vérifié). |
| 13d200ae9 | — (tests) | **Le banc sans écran `ml/reel` cassait `regles` et `clients-reels`** : depuis le 22/11 son horloge est virtuelle, les minuteries du jeu ne partaient plus (ni ping, ni « libéré »). `serveur-multi/tests/client-reel.cjs` les fait partir par défaut (`minuteries:false` pour l'ancien comportement). |
| bd0942d2a | v1726 | **Chaque copie d'une caisse adverse sérialisait ses ombres en JSON.** three r128 copie le `userData` des clones par `JSON.parse(JSON.stringify())` ; `userData.mobaModele` (`voitures/moba-ombre.js`) pointait vers les pièces, matières et toiles de la caisse. Au départ d'une course à 7 adversaires : **1,2 s de calcul et 106 Mo de texte** (Chrome du Mac), bien pire sur iPhone. La liste est maintenant non énumérable : 0 JSON lourd, 27 mandataires d'ombre toujours copiés, 0 cassé. L'avertissement « THREE.Texture: Unable to serialize Texture » de `clients-reels` venait de là (13/13 maintenant). |
| 298a97e50 | v1727 | **L'écran « SÉRIE DE CONNEXION » (J1…J7) s'ouvrait par-dessus la vue spectateur** à la 1re partie du jour, 0,9 s après l'élimination : la course regardée et le classement en direct mêlés aux sept cases. Vu au simulateur iPhone sur Render et au banc à deux joueurs. Le guetteur (`missions/aujourdhui.js`) attend maintenant l'écran de fin du Survivant (dessous, décision du 12/12) ou le menu, où la série s'affiche avec CONTINUER. |
| 6818968d1, d3af242fb | — | `app-ios/www/` refait par `npm run sync` (jeu 298a97e50). `Package.swift` remis à `.iOS("16.4")` après la synchro. |
| (ce commit) | — | Les deux bancs rangés dans `outils/multi/` : `banc-tel-survivant.cjs` (un joueur, portrait/paysage) et `banc-deux-joueurs.cjs`. |

## Ce qui est vérifié, et comment

**Tests du serveur** (`serveur-multi/tests/`, faux clients) : durcir 10/10, publiques 27/27, couperet 7/7, chocs 21/21, pouvoirs 29/29, charge 11/11, qr 23/23.
**Tests avec le vrai jeu** (`ml/reel`) : reprise 10/10, regles 9/9, lien-muet 5/5 (témoin `--sans` 2/5 comme prévu), depart-nitro 11/11, clients-reels 13/13.
Toujours rouges, déjà rouges avant (DEBUG-MULTI.md) : `bots-traces` 16/17 (p95 caisse ↔ tracé), `pouvoirs-reels` 11/12 (grenade ; pouvoirs éteints en production),
`chocs-reels` 6/9, deux fois (la 2e sans banc Chrome, mais le Mac était à une charge moyenne de 20 à 40 à cause d'autres sessions) : les deux
caisses ne se touchent plus en revenant au milieu. **Non tranché** : à relancer sur un Mac calme. Les chocs sont ALLUMÉS en production
(`CHOCS` par défaut). Sans les minuteries de 13d200ae9, ce test ne démarre même pas (« pas de libéré ») : ce n'est pas ce correctif.
**Gardes** : `assembler --verifier`, `garde-allege.sh`, `garde-charte.sh`, `garde-burnout`, `garde-texte-nu`, `outils/garde-demarrage.cjs` : OK.

**Le téléphone dans le navigateur** (`outils/multi/banc-tel-survivant.cjs` : Chrome du Mac sans fenêtre et muet, son coupé dans la sauvegarde,
format iPhone tactile, `?tel=1`, vraies tapes au doigt après contrôle que rien ne couvre le bouton ; serveur local `serveur-multi/serveur.cjs`),
en **portrait 390×844 et paysage 844×390** : accueil → JOUER → choix → SURVIVANT → partie classée → recherche → PARTIE TROUVÉE → grille et feux →
course contre 7 bots → app cachée pendant le décompte et en course → `pause` Capacitor → ⏸ = « ABANDONNER ? » → NON → mort → ÉLIMINÉ → fin
et récompenses → menu → solo (course, pause du solo qui marche toujours, mort) → boutique. HUD et boutons : rien ne se chevauche, NITRO reçoit
son doigt (portrait : NITRO [277,670]–[376,828], ⏸ [324,8]) ; 60 images d'écran / 30 calculées par seconde en course ; 0 erreur de page, 0 erreur console.

**Une vraie partie réseau à deux** (`outils/multi/banc-deux-joueurs.cjs` : deux profils séparés, l'un en portrait, l'autre en paysage) :
les deux lancent une partie classée, tombent dans la même course (j1, j2 + 6 bots), se voient rouler ; l'invité perd le réseau 7 s :
coupure repérée en ~4 s (veille « lien muet »), reprise de sa place 1 s après le retour du réseau, l'hôte le revoit rouler ; l'hôte meurt →
vue spectateur nette (après correctif) → fin pour les deux → menu. ⚠ La salle privée (CRÉER / code) n'existe qu'en `?prive=1` sur localhost :
les joueurs n'ont que la partie classée.

**Le serveur public (Render)** : `GET https://cashcar-survivant.onrender.com/sante` répond 200 en 0,26 s, avec les champs de debug-multi-2
(`distBornees`, `ipRefusees`) ; `origin/serveur-public` = `origin/main` = 5bce81f6d, rien de différent dans `serveur-multi/` : **à jour avec main**.

**L'app iOS au simulateur** (iPhone 17 Pro, iOS 26.5, build Debug de ce `www/`) : RÉGLAGES affiche « VERSION bd0942d » (le build
d'essai d'avant le dernier correctif) ; la carte SURVIVANT dit « EN LIGNE » (la sonde `/sante` passe depuis `capacitor://localhost`) ;
partie classée **jouée sur Render** : recherche 1/8, bots, grille, course ; app passée derrière (HOME) pendant le décompte puis en
pleine course : au retour, la course tourne, **pas de feuille PAUSE** ; mort, vue spectateur, fin (8e, −2 points), classement.
La mise à jour en direct ne remplacera pas ce build par l'ancienne version publiée (natif.js compare les dates : « jamais en arrière »).
`preparer-www.js` : 482 fichiers, 0 adresse réseau hors la lecture des mises à jour (l'adresse `wss://` du Survivant n'est pas comptée, voulu).

## L'iPhone de Sacha

**RÉINSTALLÉE le 13/12 à 18 h 28 avec `main` 95bb09ad5 (v1731, jeu `3ae7803a1`)**, même build Release, même signature, 1.1.0 (134) ;
l'app tourne (processus lancé, téléphone verrouillé à ce moment). `latest.json` des mises à jour en direct date du 3/11 : l'app garde sa version.
RÉGLAGES doit afficher « VERSION 3ae7803 ». Le paragraphe suivant décrit la 1re installation, de l'après-midi.

**Installée le 13/12 à 16 h 55** sur l'iPhone 13 Pro (`FE6F8B40-DCFF-5E04-B578-871A79EDCF17`) par `xcrun devicectl device install app`, puis
lancée une fois (`devicectl device process launch`) : le processus tourne toujours 25 s après. Build `xcodebuild -configuration Release
-destination generic/platform=iOS -allowProvisioningUpdates`, équipe M532TDYCH2, signature automatique (« Apple Development: Sacha Beres »),
version 1.1.0 (134) inchangée, jeu `298a97e50` (`maj.json` dans l'app), pubs de TEST de Google (`app-ios/admob.json` : `test: true`).
Copie de l'app : `.banc-verif/build/App.app` (non suivi). Le WebView d'une build Release ne s'inspecte pas : RÉGLAGES n'a pas été lu à
distance ; il doit afficher « VERSION 298a97e » (le même mécanisme a affiché « VERSION bd0942d » au simulateur).

## Doutes, non vérifié

- **`ORIGINES` n'est pas appliqué sur Render** : une prise WebSocket avec l'origine `https://exemple.invalid` est acceptée (sonde du 13/12).
  `render.yaml` ne s'applique qu'à une synchronisation Blueprint : la variable est à poser dans le tableau de bord Render (sans gravité pour
  l'app : `capacitor://localhost` est dans la liste ; attention, les aperçus Vercel `car-cash-git-*.vercel.app` seraient refusés).
- **Confidentialité** : `app-ios/fiche/confidentialite.html` et la fiche App Store disent « hors ligne, en mode solo, ni compte ni serveur ».
  Avec le Survivant, l'app envoie au serveur Render le pseudo, la voiture et les positions (et le serveur voit l'adresse IP). À revoir
  avant tout envoi à Apple ou toute mise à jour en direct qui apporte le Survivant aux joueurs.
- **Rien à l'écran pendant une coupure réseau** : personne n'écoute `MULTI.sur.lien` ; la course continue (les autres se figent puis
  reprennent). Une petite pastille « CONNEXION… » serait une amélioration, pas une panne.
- `chocs-reels` (voir plus haut) : peut-être la charge du Mac, peut-être un vrai défaut des chocs.
- Pas de mesure de cadence ni de chauffe du Survivant sur le vrai iPhone (seulement Chrome du Mac et le simulateur).
- Au simulateur, la caisse roulait sans pilote : ⏸ → ABANDONNER n'y est pas essayé (essayé au navigateur).
- Le garage du solo n'a pas été photographié proprement (le FINAL SPIN couvrait le menu) ; la boutique, oui.
- Simulateur iPhone 17 Pro : sa sauvegarde d'essai (du 10/12) a eu le son coupé, l'auto-école marquée faite et la date de visite remise (règle « jamais de son »).
- Le serveur local ne sert pas `sw.js` (404 dans la console du banc) : sans effet en production (Vercel le sert, Render ne sert pas le jeu).

## À tester à la main sur l'iPhone (surtout le Survivant)

1. JOUER → la carte SURVIVANT dit « EN LIGNE » ; SURVIVANT → JOUER : la recherche se remplit, la grille, les feux, le GO.
2. En pleine course : passer l'app derrière (balayer vers le haut) puis revenir → la course continue, pas de feuille PAUSE.
3. Pareil pendant le décompte des feux. Puis un appel ou une alarme pendant une course, si possible.
4. ⏸ en course → « ABANDONNER ? » ; NON reprend ; OUI = éliminé (points perdus en partie classée).
5. Se faire éliminer à la 1re partie du jour → la vue spectateur est nette (pas de « SÉRIE DE CONNEXION » dessus) ; ◀ ▶ changent de pilote ;
   la fin, puis le menu : la série s'affiche là, CONTINUER la ferme.
6. Mode avion 5-10 s en pleine course, puis le réseau revient → on reprend sa place (au-delà de ~12 s, la place est perdue).
7. REJOUER après une fin → nouvelle recherche ; puis une course solo normale, le garage, la boutique.
8. RÉGLAGES (en bas) : « VERSION 298a97e ».
9. Si un ami a l'app à jour : lancer JOUER à quelques secondes d'écart → même course.

## Choix toujours en attente (DEBUG-MULTI-2.md)

Quitter une course publique (ou perdre le réseau plus de ~12 s) = perdre ses points de pilote : **toujours à valider par Sacha**.

## Tâche 14 — les photos des bots dans leur habit (2026-12-13, Ryzen, branche `bots-photos-habit`)
- FAIT (commit 614ef6d17) : `carPhoto(i,cb,aile,az9,hab)` (interface/photos-films.js) bâtit la caisse dans l'habit `hab` (COSM_IMPOSE) et la range sous
  `hb<caisse>_<peinture>_<aile>` ; la photo d'usine (clé i) ne change pas. multi-ecrans.js : `E.habitJ` / `E.habitId` (MULTI.habitDe, sinon classe de la salle + alea),
  `E.phHtml(i,c,cls,h)`, la file des photos prend des clés. Recherche (E.place) et classement final (E.ligne) passent l'habit. `?sans=photohabit` = comme avant.
- VU au banc Chrome (390x844, `?tel=1`, sans son, écran de fin factice avec 7 bots de classe S/A/B) : 9 photos sur 9 prises, les bots sous leur clé d'habit ;
  captures `passation/captures-photos-bots/avant-classement-usine.png` / `apres-classement-habit.png` (PILOTE2 vert → rouge, PILOTE5 blanc → bleu, PILOTE8 rouge → bleu).
  Recherche : pas de capture probante (la salle factice pleine = « trouvée », on ne photographie plus) ; le chemin est le même code (E.phDemande(clé)).
- ⚠ GRILLE DU DÉPART (multi-depart.js:439, non touché) : elle appelle `E.phHtml(v,couleur,'mdPh')` sans dire qui. Pansement côté multi-ecrans : si un seul bot de
  la salle conduit cette caisse, sa photo d'habit est prise. LE VRAI REMÈDE (à faire par la session du Mac) : passer `MULTI.E.habitId(id)` en 4e argument.
- Pas vérifié : une vraie partie sur serveur (le PC est saturé), le podium 3D (déjà dans l'habit, non touché). Gardes : assembleur, démarrage, allègement, charte OK.
