# Les écrans sur ordinateur — compte rendu (25/12/2026)

Branche `claude/ecrans-pc-f1aa07`, partie de `finale-ordinateur` (v1812, `ca7a163b3`). Rien n'est poussé, `sw.js` n'est pas touché.
Tout a été regardé dans un Chrome de banc, sans son, sur la vraie page de l'ordinateur (`/jouer/`), pas sur un vrai écran.

## Ce qui a changé

1. **Le filet noir au bord** : à presque toutes les tailles, 1 ou 2 pixels noirs restaient à gauche ou en bas. Le jeu couvre maintenant toute la fenêtre. Une fenêtre de navigateur sur un écran 21:9 n'a plus de bandes sur les côtés.
2. **Boutique, les mots des rayons** : PEINTURES, AILES, FIGURES et ACHAT avaient le haut des lettres coupé dans une fenêtre large. Ils sont entiers. Ajouté à 8 h 53, sur la version réunie (`7982a63da`) : même défaut sur les NOMS DES VOITURES (« LE TAXI JAUNE »), corrigé dans `code/css/ecrans-pc.css`.
3. **RÉGLAGES** : toutes les lignes tiennent en une vue sur un écran 16:9. Seul EFFACER MA PROGRESSION reste plus bas, exprès.
4. **ACHAT en 16:9** : l'offre était tassée en haut à gauche au-dessus d'un vide. La vitrine prend la largeur de sa colonne, le nom et le prix sont dessous.
5. **« La suite est plus bas »** : ACHAT cachait quatre voitures sous le bandeau RETOUR sans le dire. Une petite flèche apparaît au milieu du bandeau (ACHAT et RÉGLAGES) et s'éteint en bas de page. Un navigateur trop ancien ne montre rien, comme avant.
6. **Survol** : les cartes de MISSIONS, les gestes des FIGURES, JOUER à l'accueil et les deux RETOUR (inventaire, boutique) ne réagissaient pas à la souris. Ils réagissent.
7. **Les flèches du clavier** passent d'une touche à l'autre : accueil, choix SOLO / SURVIVANT, RÉGLAGES, ACHAT, PAUSE. Entrée valide, Échap revient, comme avant. La touche choisie se voit, y compris sur JOUER, SOLO et SURVIVANT.

Chaque retouche a son interrupteur : `?sans=pconglet`, `pcretour`, `pcregl`, `pcachat`, `pcsurvol`, `pcfleches`, `pcdefile` (ou `?sans=ecrans` pour tout couper). Le filet noir (point 1) n'en a pas.

## Fichiers

- Nouveaux : `code/css/ecrans-pc.css`, `code/interface/clavier-menus.js`, `outils/banc-ecrans/ordi-tenu.cjs` (le banc qui a pris les photos).
- Modifiés : `code/page/tete.html` (la taille du cadre), `code/interface/icones-fenetre.js` (la liste des interrupteurs), `code/ORDRE.txt`, et `index.html` recollé.
- Hors de mes trois dossiers : `ORDRE.txt` (obligatoire pour un nouveau morceau) et le banc.

## Ce qui a été vu, et à quelles tailles

| Écran | Version finale ou presque (après 7 h 40) | Après les premières corrections (`891f4fadb`) | Avant corrections seulement |
|---|---|---|---|
| Menu | 1920×1080, 3840×2160 | 3440×1300, 1536×730 | 3440×1440 |
| Réglages | 1366×768, 1920×1080, 3840×2160 | 3440×1300, 1536×730 | 3440×1440 |
| Achat | 1920×1080, 2560×1440 | 3440×1300, 1536×730 | 3440×1440, 3840×2160 (détail) |
| Garage | 1366×768, 1920×1080, 2560×1440 | | 3440×1440, 1536×730, 3840×2160 (détail) |
| Boutique | 1366×768, 1920×1080, 3840×2160 (version réunie) | 3440×1300, 1536×730 | 3440×1440, 1366×768 et 3840×2160 (détail) |
| Missions | | 1920×1080, 3440×1300, 1536×730 | 3440×1440 |
| Choix SOLO / SURVIVANT | 1920×1080 | | |
| Course | 1920×1080 | | 3440×1440, 1536×730 |
| Pause | 1920×1080 | | 3440×1440, 1536×730 |
| Inventaire, écran de mort | | | 1920×1080, 3440×1440, 1536×730 |
| Profil | | | 1920×1080 |

« Presque » : les photos ont été prises au fil des dernières retouches, et les suivantes ne touchaient que des contours et des survols.

- La place du cadre a été mesurée à 1366×768, 1366×633, 1536×730, 1920×1080, 1920×945, 2560×1440, 3440×1440, 3440×1300 et 3840×2160 : il couvre la fenêtre exactement.
- La toute dernière version (`6ba0d5877`) a été chargée à 1920×1080 : le menu s'ouvre sans erreur et JOUER réagit au survol. Les autres écrans ont été ouverts sur les versions juste avant, sans erreur non plus.
- `node code/assembler.cjs --verifier` passe.

**Noms des voitures** : les 39 cartes ont été mesurées avec et sans la correction à 1366×768, 1920×1080 et 3840×2160. Aucune ne bouge, aucun nom n'est coupé en largeur. Seul le rayon VOITURES était concerné par cette correction. Au téléphone, 0 différence sur le garage et la boutique.

**Téléphone** (844×390, `?tel=1`) : avec et sans ma feuille de style, 0 différence sur le menu, les réglages, l'achat, le garage et la boutique (position, taille, marges et texte de chaque élément). Les flèches n'y font rien. MISSIONS et INVENTAIRE n'ont pas été comparés au téléphone ; mes règles y sont toutes réservées à l'ordinateur.

## Ce qui reste

- **Première ouverture de la boutique** : le jeu se fige environ 1,5 s en tout (828 + 521 + 175 ms), le garage et ACHAT environ 0,3 s. C'est du chargement, hors de mes fichiers.
- **4K** : les images des vitrines d'ACHAT font 720×440, elles sont un peu douces en grand. Les trois chevrons de JOUER au garage sont légèrement flous.
- **Écran 32:9 (5120×1440)** : il garde des bandes noires sur les côtés (566 px chacune).

## Pas vérifié

- Les flèches sur l'écran de mort : pendant l'essai, le COFFRE SURPRISE s'est ouvert avant (il a son propre clavier, qui répond bien).
- Les flèches dans les petites fenêtres de confirmation, et ▲ ▼ dans MISSIONS.
- Les écrans carrés (1280×1024), le 16:10, les textes en anglais, Firefox et Safari.
- Le SURVIVANT : jamais ouvert, il part en ligne.
