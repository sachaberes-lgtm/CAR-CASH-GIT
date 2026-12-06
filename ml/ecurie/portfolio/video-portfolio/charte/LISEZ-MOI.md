# La charte de la vidéo portfolio (charte-son, 6/12/2026)

« On leur vend de l'art et de la beauté. On veut juste leur couper le souffle. » (Sacha) → peu de texte, très beau, toujours net.

## S'en servir

```html
<script src="/depot/ml/ecurie/portfolio/video-portfolio/charte/police.js"></script>
<script src="/depot/ml/ecurie/portfolio/video-portfolio/charte/charte.js"></script>
```

Chaque composant est une **fonction pure de l'image** : `CHARTE.titreChapitre(g, f, {…})` dessine l'image `f` du composant (0 = sa première
image, 60 i/s) dans le contexte 2D `g` de 1920 × 1080. Une même image donne toujours les mêmes pixels : pas d'horloge, et le hasard est semé.
Ce contexte est l'**habillage** de l'encodeur commun (`enc.image({film, habillage})`), posé après l'étalonnage.

Démonstration de tout : `planche.html`.
- `?mode=contact` : planche contact PNG des images choisies (`&images=0,30,…`), plus une image pleine (`&pleine=N`).
- `?mode=video` : la vidéo, par l'encodeur commun.

## La palette (celle du jeu : `code/css/etalonnage.css`)

| rôle | nom (`CHARTE.C`) | valeur |
|---|---|---|
| la marque | `magenta` | `#ff3ec8` |
| néon froid | `cyan` / `cyanClair` / `cyanDoux` | `#00eaff` / `#9fe8ff` / `#5ee6ff` |
| or | `or`, de `or0` à `orFonce` | `#ffd75e`, `#fff8d6` → `#7a4400` |
| violet | `violet` | `#b58cff` |
| encre (fonds) | `encre0` … `encre4` | `#07050f` … `#272046` |
| rouge, vert, nitro | `rougeNeon`, `vert`, `nitro` | `#ff4a64`, `#5ee37a`, `#ff8d2e` |
| texte | `texte` / `lavande` | `#fff7ee` / `#c9bdf0` |

La **livrée** (les trois traits sous les titres du jeu) : magenta · cyan · or.
⚠ Les palettes provisoires des chapitres (`#ff3ea5`, `#8a3bff`, `#b07bff`) ne sont pas celles du jeu.

## La police

`police.js` contient Press Start 2P (la police du jeu), relevée en matrices 8 × 8 (`outils/relever-police.html`, 0 écart contre la police).
- Chaque pixel de la police devient un bloc plein, de taille paire, posé sur une coordonnée paire. Le texte reste donc net au pixel près, même
  après le 4:2:0 de la vidéo, et chaque bloc peut s'animer seul.
- La police du jeu dessine ses capitales accentuées comme des minuscules écrasées. É È Ê Ë À Â Î Ô Û Ù Ï Ü Ç sont donc redessinées à la main,
  accent au-dessus de la capitale.
- La pente de la vitesse du jeu (−11°) se fait en escalier : un décalage pair par ligne (`{penche: true}`).

## La grille (`CHARTE.G`)

- **Marges.** 96 px tout autour : la zone sûre va de x 96 à 1824 et de y 96 à 984.
- **Lignes de base** (le bas des capitales) :
  - 984 : bas, le nom de la map, les mentions, le texte tapé ;
  - 920 : second bas ;
  - 152 : haut.
- **Taille d'un pixel de police `p`** (la capitale fait 7p de haut) :

| nom | p | hauteur de la capitale |
|---|---|---|
| mention, texte, mot, étiquettes | 6 | 42 px |
| titre | 8 | 56 px |
| grand | 12 | 84 px |
| carton | 16 | 112 px |
| écran | 24 | 168 px |

  Rien d'autre. Aucun texte à lire sous 42 px (verdict de la chef : 36 px au moins pour une phrase, 48 pour une phrase-clé ; les tailles sont paires, donc 6 et 8).
- **Le titre de chapitre a UNE place**, la même dans les sept chapitres (`G.titreChapitre`) : « 2 · LE JEU » sur une ligne, en haut à gauche
  (x 96, haut des capitales à y 96), p12 penché, « 2 · » en or. Il dure 1 s, est lisible dès l'image 6 et sort par ses lignes qui filent à droite.
  Ne passer que `numero` et `titre` (au plus 18 signes en tout).
- **Tout ce qui est en bas** part du même coin : x 96, ligne de base 984 (nom de map, texte tapé, compteur, barre).

## La lisibilité sur le jeu (« le jeu d'abord », 6/12)

Les textes se posent sur des images du jeu, souvent très claires (nuages à midi, banquise). Chaque composant porte lui-même sa lisibilité, sans bande ni cadre :
- une **ombre portée dure** : chaque bloc répété en encre (`#07050f`, 92 %), décalé de p/2 en bas à droite (au moins 2 px). C'est le relief des jeux pixel ;
- une **ombre douce** : la forme en encre, réduite ×8 et ×24 puis agrandie, à 62 % : un halo sombre qui détache le texte d'un ciel blanc sans se voir sur un fond sombre.
`CHARTE.peindreLisible(g, blocs, style, force)` fait les deux ; `CHARTE.ombreDouce(g, dessin, force)` pour une forme quelconque ; réglage commun `CHARTE.OMBRE`.
`planche.html` montre tout sur les images les plus claires du jeu (`repertoire-maps/img/` : nuages-midi, banquise-midi, dunes-matin…).

## Les courbes (`CHARTE.E`)

| courbe | équivalent CSS | usage |
|---|---|---|
| `sortie` | `cubic-bezier(.16,1,.3,1)` | les entrées : ça arrive vite et se pose longtemps |
| `entree` | `cubic-bezier(.7,0,.84,0)` | les sorties : ça part doucement puis file |
| `glisse` | `cubic-bezier(.65,0,.35,1)` | les va-et-vient |
| `ressort` | — | dépasse un peu, puis revient |
| `expo` | — | — |

## Les composants

| composant | réglages principaux | ce qu'il fait |
|---|---|---|
| `titreChapitre` | `numero`, `titre` (place et taille FIXES), `duree:60` | « 2 · LE JEU », penché, le numéro sans zéro devant. Un balayage de 5 images allume les blocs : chacun naît blanc, puis prend sa couleur. La livrée file dessous. Sortie : les lignes partent à droite. |
| `carton` | `mot`, `chiffre`, `duree:72`, `fond:'jeu'\|'plat'\|false`, `assombrir:0.5`, `sortie:'coupe'\|'fondu'` | GALÈRE 1 : par défaut SUR le jeu assombri de moitié (`fond:'plat'` = l'encre pleine). Glitch de 7 images, puis le chiffre frappe en rouge avec un dépassement |
| `texteQuiSEcrit` | `texte`, `cle`, `cadence:2`, `debutSortie` | la phrase s'écrit en 0,5 s au plus (la cadence se resserre seule), curseur magenta ; elle tient ensuite au moins 1,5 s (`debutSortie` ≥ 120) et s'efface à l'envers. `cle: true` = phrase-clé, 56 px |
| `compteur` | `valeur: f => n`, `chiffres`, `etiquette` (p12, étiquette p6), `but` (« → 30 » en petit), `seuils:[[30,C.or]]`, `format` | sur des DONNÉES image par image : un chiffre qui change passe en deux temps (l'ancien monte, le nouveau arrive) et éclate ; trop rapide, il saute. `format` pour un chrono : il ne roule pas (ses chiffres changent net), les séparateurs ne bougent jamais, la chasse est fixe. |
| `lieu` | `nom`, `duree:60` | le nom de la map en bas à gauche : un trait cyan pousse, le nom se découvre |
| `mention` | `texte`, `coin:'bd'\|'bg'\|'hd'\|'hg'` | petit texte discret en coin (PALIER 30) |
| `flash` | `duree:24`, `couleur`, `force` | blanc chaud : monte en 2 images, retombe en exponentielle |
| `logo` / `blocsLogo` | `p:24`, `cx`, `cy`, `sousTitre`, `apparition(bloc, f)` | le logo du jeu, CASH CAR en or extrudé et penché, livrée dessous. Entrée « chaleur » : le métal naît blanc et refroidit, puis un reflet passe. `blocsLogo()` donne la grille de blocs, pour les allumer un par un (ch7). |
| `mot` | `texte`, `centre`, `p:12`, `assombrir` | un mot qui claque (NON.) : glitch bref, frappe grand et blanc, se pose ; `assombrir: 0.35` fonce le jeu derrière |
| `etiquette` | `texte`, `x`, `y` (le point visé) | un cartouche au-dessus d'une voiture, avec une pointe ; suit `images.json` → `ecran` du studio |
| `barre` | `valeur: f => 0..1`, `segments`, `etiquette`, `hauteur:24` | une barre de vie en segments : la part perdue reste blanche un instant, la barre rougit sous 25 % |

**Les chiffres montrés viennent toujours de vraies données**, image par image : celles du studio (`images.json`, `sons.json`) ou du casting.
Les valeurs de `planche.html` ne sont là que pour la démonstration.

## Pièges

- `shadowBlur` en `lighter` casse la toile dans Chrome sans fenêtre. La lueur est donc faite à la main : réduction, agrandissement, `lighter`.
- Ne jamais poser un bloc sur une coordonnée impaire : la chroma 4:2:0 baverait.
- `melange()` rend `rgb(…)` : `rvb()` le relit (avant le 6/12, le logo naissait brun parce qu'une couleur `rgb(…)` re-mélangée était refusée par la toile).
