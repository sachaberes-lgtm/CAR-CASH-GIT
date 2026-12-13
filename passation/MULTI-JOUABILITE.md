# Passation — la JOUABILITÉ du SURVIVANT (13/12/2026 au soir)

Branche : `multi-jouabilite`, partie de `survivant-finitions-tel` 06f5638f2 (v1732, 9 commits devant `main` 95bb09ad5 ce soir-là).
**Rien n'est poussé ni fusionné sur `main`**, rien sur `serveur-public`, `app-ios/www` n'est PAS refait (à faire à la fusion : `cd app-ios && npm run sync`).
Demande de Sacha : « occupe-toi de tout l'aspect gameplay du mode multijoueur […] fluide, simple, professionnel […] sans faire des changements radicaux, plein
de petits détails […] cool sur mobile, sur PC, horizontal, vertical », puis : « quand on passe un portail […] le même écran de chargement pour tout le monde,
avec le serpent, 3 feux, 3 secondes, 3 notes de plus en plus aiguës ».

## Ce qui a changé (v1733)
- **LE PORTAIL À TROIS FEUX** (`code/multi/multi-portail.js`, NOUVEAU : `MULTI.PF`). En course à plusieurs seulement : au portail, le voile blanc du serpent
  est posé tout de suite, trois feux en pixels sous le serpent (rouge 0 s, or 1 s, vert 2 s, chacun clignote en s'allumant), trois notes de `ui.bip`
  (0, +5, +12 demi-tons) écrites sur l'horloge audio ; la caisse reste tenue et la boucle gelée jusqu'à 3 s (`pveTick`, phase 4, `piste-prebati.js`), puis
  `pveSort` lève le voile. Accroches : `portPasseNiveau` (`portail-passage.js`), `pveTick` / `pveSort`. Style : fin de `css/multi.css` (`#voileSerpent .muPFx`).
  `?sans=portfeu` : comme avant. `dbgMuPortail()` joue les feux sans portail. Le solo ne change pas (`solo-identique.cjs` : identique).
- **MA PLACE dans la tête du HUD** : « 0:33  3e / 7 EN VIE » (`#muRang` ; or en tête, rouge avec la bombe). Le classement étant caché hors du danger, on ne
  savait plus où l'on était. Éliminé : « 6 / 8 EN VIE » comme avant.
- **Mon lien coupé** : « CONNEXION... » violet dans la tête + deux annonces (`MULTI.sur.lien`, que personne n'écoutait).
- **Les petits points** des pilotes (`.mdPt`) : 8 + 2 px de liseré → 5 + 1 ; au loin 6 → 4.
- **L'ordinateur** : ENTRÉE = la touche d'or (JOUER, REJOUER, CONTINUER, OK), ÉCHAP = l'accueil depuis la fin ; jamais ESPACE (le nitro), 0,5 s de garde.
  Les écrans d'avant et d'après la course grossissent d'un bloc sur grand écran (`zoom` 1,25 dès 1250 × 780, 1,5 dès 1560 × 960).
  « VICTOIRE ! » : espace insécable + corps réduit sur l'ordinateur (le « ! » partait à la ligne ou sortait de la carte).
- **L'entrée allégée** : la table « +28 +20 +14 +8 +2 −4 −8 −12 » devient « TOP 5 : TU GAGNES DES POINTS » ; la « meilleure place de la classe » est partie.
- **Debout** : « 1 234 EN LIGNE » se posait sur le titre SURVIVANT ; il descend sous le titre, à droite.
- Banc : `outils/multi/ecrans-banc.cjs` gagne l'écran `portail` et `--course=1 --portail=1` (la caisse lâchée dans le portail en vraie course, durée du voile mesurée).

## Vérifié
- Banc des écrans (844×390, 390×844, 1280×800, 1600×1000) : rien ne défile, rien ne sort, 0 erreur.
- Trois vraies parties classées contre les bots (serveur local), dont deux avec le portail : construction finie en ~0,9 s, voile levé à **2,95 s et 2,98 s**
  (paysage, portrait), la caisse repart sur la map d'en face, 0 erreur de page.
- Gardes : assembleur, charte, allègement, burn-out, texte nu, démarrage : OK. `solo-identique.cjs` (graine 11) : identique.

## Pas vérifié / à savoir
- **Les bots du serveur** rejouent des courses enregistrées : leur attente au portail est celle de l'enregistrement (courte). Avec les 3 s fixes, un humain
  perd donc un peu de temps sur un bot à chaque portail. Pour être juste jusqu'au bout, le serveur devrait tenir ses bots 3 s au changement de zone
  (`serveur-multi/bots.cjs`, « LE BOND DU PORTAIL ») : pas touché ici (le serveur appartient aux sessions de débogage, et se publie à part sur un oui de Sacha).
- Une machine qui bâtit en plus de 3 s attend la fin de sa construction : les feux restent allumés, le serpent tourne.
- Pas vu sur un vrai iPhone ni au simulateur ; les trois notes n'ont pas été écoutées (banc muet, règle « jamais de son »).
- Les tests `ml/reel` (regles, clients-reels…) n'ont pas été relancés (Mac chargé à 27).
