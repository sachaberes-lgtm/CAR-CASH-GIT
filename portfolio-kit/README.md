# Kit portfolio — Cash Car

Des assets prêts à poser sur deux pages : **le jeu** et **le machine learning**.

- Tout vient de **vraies courses du jeu**, rendues par le moteur du jeu et rejouées à l'identique. Aucune image n'est fabriquée.
- Les graphiques sont tirés des vraies données de course.
- Choix : quatre extracteurs ont proposé 35 fichiers, puis un directeur artistique a trié. Il n'en reste que les meilleurs.

Formats :
- images : 1920×1080, en JPG (qualité 90) et en WebP (qualité 85, à servir en premier) ;
- clips : 3 à 8 s, H.264, sans son, ≤ 8 Mo, chacun avec son image d'affiche `-affiche.jpg`.

## Page « le jeu », dans l'ordre

| rôle | fichier | légende | usage conseillé |
|---|---|---|---|
| **Héros** | `jeu/jeu-monde-crypto-city.webp` | Crypto City : néons, pluie et pièces d'or. | Plein écran, `object-fit: cover`, point focal en bas au centre, sur la caisse. Titre en haut, sur le ciel violet, avec un dégradé sombre de 30 %. |
| Le monde | `jeu/jeu-monde-heros-routes-en-boucle.webp` | Des routes en boucle, suspendues dans le vide. | Fond de section, texte dans le tiers droit sur un voile sombre. Ne pas recadrer serré : la meute est en bas à droite. |
| Vitesse | `jeu/jeu-monde-vitesse-nuages-crypto-city.mp4` | Des nuages aux néons, sans lever le pied. | Boucle muette pleine largeur, lancée à l'entrée dans l'écran. La coupe franche de la boucle est voulue. |
| Les pièces | `jeu/jeu-monde-profil-pieces-geantes.webp` | Chaque pièce ramassée compte. | Pleine largeur, titre en bas à droite sur l'asphalte sombre. |
| **Moment signature** | `jeu/jeu-action-temps-fige-boucle.mp4` | Le temps figé : la caméra tourne autour de la meute suspendue. | Boucle muette parfaite, avec du texte sur le ciel vide à gauche. |
| Clôture | `jeu/jeu-action-caisse-grotte-verte.webp` | 1 541 km/h au compteur du jeu, en sortant de la mine (cette course). | Dernière image avant l'appel à l'action, texte en haut à gauche. |

## Page « machine learning », dans l'ordre

| rôle | fichier | légende | usage conseillé |
|---|---|---|---|
| **Héros** | `ml/ml-pilotes-29-courses-envol.webp` | 29 courses sur la même route : chaque comète suit une vraie trajectoire enregistrée par le jeu. | Plein écran, titre en haut à gauche dans le ciel vide. C'est aussi l'image du mode « mouvement réduit ». |
| Héros animé | `ml/ml-pilotes-29-courses-en-cometes.mp4` | Les mêmes 29 courses, en pose longue. | Même place que le héros. Se joue une fois, sans boucle, et s'arrête sur sa dernière image, presque identique au héros. |
| Graphique 1 | `ml/graphiques/evolution-1re-mort.svg` | La 1re mort, génération par génération (médiane, 12 graines) : 98,08 · 68,88 · 148,17 · 159,55 · 193,48 s. La gén. 10 fait moins bien que la gén. 1. | SVG en ligne sur fond `#1b1035`. Le repli `.png` existe, sur fond nuit et transparent. Données : `ml/donnees/evolution-1re-mort-resume.csv`. |
| **Pièce maîtresse** | `ml/ml-pilotes-ecran-partage-mains.webp` | Même virage, deux IA : main humaine (10 décisions/s) contre main de robot (20 décisions/s), ralenti × 0,25. | Pleine largeur, **jamais recadrée** : le titrage fait partie de l'image. |
| L'expert en action | `ml/ml-pilotes-expert-double-les-bots.mp4` | L'expert, l'IA championne de l'évolution, double les bots partis avant lui. Course rejouée à l'identique : 1 400 décisions sur 1 400. | Boucle muette. Son affiche `-affiche.jpg` est l'image nette `ml-pilotes-expert-pleine-vitesse`. |
| Graphique 2 | `ml/graphiques/expert-contre-g215.svg` | 1re mort, graine par graine : l'expert meurt plus tard sur 10 graines sur 12 (médiane, 12 graines : 316,23 s contre 193,48 s). | Juste après le clip de l'expert. Données : `ml/donnees/expert-contre-g215.csv`. |
| Chiffres | `ml/donnees/chiffres-cles.json` | Tous les chiffres de la page, chacun avec sa définition et sa règle d'usage. | Source unique du texte de la page. |

`reserve/` contient deux bonnes images qui font redite sur les pages : le temps figé à l'horizon, à utiliser comme vignette de partage, et
l'expert en chasse.

## Règles d'honnêteté (à garder dans le texte de la page)
- **Médianes** : toujours écrire « médiane, 12 graines ». Une valeur d'une seule course porte « cette course ».
- **Comparer la 1re mort**, jamais le temps total : la seconde chance n'est pas prise le même nombre de fois.
- **L'expert et la génération 215 sont deux pilotes différents** : autre cerveau, autre main, autre élevage. Ne jamais écrire que
  l'écart vient de la main seule, ni « ×4,6 grâce à la main ».
- **La courbe ne monte pas à chaque génération** : la gén. 10 est plus basse que la gén. 1. On le montre, on ne lisse pas.
- Les 302 h d'évolution sont des heures de calcul cumulées de l'élevage de l'expert, pas des heures d'horloge. Formule validée :
  « une autre main + 302 h d'évolution ».

## Pour intégrer
```html
<video src="jeu/jeu-action-temps-fige-boucle.mp4" poster="jeu/jeu-action-temps-fige-boucle-affiche.jpg"
       autoplay muted loop playsinline preload="none"></video>
<picture><source srcset="jeu/jeu-monde-crypto-city.webp" type="image/webp"><img src="jeu/jeu-monde-crypto-city.jpg" alt="Crypto City sous la pluie néon"></picture>
```
Avec `prefers-reduced-motion`, affiche l'image d'affiche à la place du clip.

## Palette et police
- Néon : magenta `#ff2bd6`, cyan `#22e5ff`, or `#ffc83d`, violet nuit `#1b1035`, texte `#f3eefe`, texte secondaire `#c9bfe6`.
- Police pixel : **Press Start 2P** (SIL Open Font License 1.1, licence dans `ml/graphiques/OFL-press-start-2p.txt`). Elle est déjà
  dans le dépôt : `assets/fonts/pressstart2p.woff2`. Les SVG l'embarquent.
- `ml/graphiques/src/fabrique.py` régénère les deux graphiques depuis les données de course.

## Défauts connus (mineurs)
- Graphique 1 : quelques points passent sous les barres de médiane (gén. 1 vers 100 s, gén. 10 vers 70 s).
- Graphique 2 : l'annotation de la graine 6000925 croise la ligne de la médiane or.
