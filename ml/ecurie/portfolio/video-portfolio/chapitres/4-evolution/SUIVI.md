# Chapitre 4 — L'évolution : le suivi

Session `ch4`, branche `claude/video-ch4-evolution-41d010` (partie de `video-portfolio`). Labo : `$VIDEO_LABO/ch4/`. Découpage : `DECOUPAGE.md`.

## Où on en est (6/12)

| étape | état |
|---|---|
| vraies données extraites | fait : `donnees/extraire.js` → `donnees/chiffres.json` (dépôt) et `$VIDEO_LABO/ch4/donnees/donnees.json` (labo, ~640 Ko) |
| découpage à l'image près | fait : `DECOUPAGE.md`, 14 plans sur 22 mesures d'apesanteur ; sans plan réel (décision de Sacha du 6/12) ; route 0 seule commune (casting) |
| schémas animés (titre, ADN, grille de sélection, compteur, textes) | fait en première version : `schemas/ch4.js`, données `schemas/donnees-anim.js` |
| animatique | fait : `$VIDEO_LABO/ch4/animatique/ch4-animatique.mp4` (1280×720, 60 i/s, 3 300 images, 55,000 s), page `animatique.html`, planche `planche/planche-animatique.jpg` |
| demandes aux autres | posées : `$VIDEO_LABO/demandes/ch4-pour-{studio,casting,charte-son,ch3}.md` ; aucune réponse encore |
| plans du studio | attend `STUDIO-PRET` et les courses du casting |
| charte définitive | attend `CHARTE-PRETE` (palette provisoire en un seul endroit : `C` en tête de `ch4.js`) |
| essai de 10 s, chapitre complet, planche | à faire |
| accord de Sacha | attend : les familles de gènes, les cinq voitures, puis l'animatique |

## Refaire

```
git fetch origin evolution-ryzen
VIDEO_LABO=… node chapitres/4-evolution/donnees/extraire.js            # commit figé e7c4db25e (--ref pour un autre)
VIDEO_LABO=… node chapitres/4-evolution/schemas/faire-donnees-anim.js
VIDEO_LABO=… node chapitres/4-evolution/schemas/faire-animatique.js     # → $VIDEO_LABO/ch4/animatique/animatique.html
# sous les verrous (verrou-banc.sh et $VIDEO_LABO/verrou-tournage) :
node chapitres/4-evolution/schemas/rendre.cjs $VIDEO_LABO/ch4/animatique/animatique.html $VIDEO_LABO/ch4/animatique/ch4-animatique.mp4 --largeur 1280
```

`animatique.html` : barre de temps, boutons par plan, espace = lecture, flèches = image par image. `?rendu=1` : sans interface ;
`?couches=1` : seulement les schémas sur fond transparent (pour les poser sur les films du studio). Rendu de l'animatique : 312 s.

## Les chiffres affichés et leur source

Tous viennent de `origin/evolution-ryzen` au commit `e7c4db25e` (6/12, 2 h 00), lus par `donnees/extraire.js`.

| à l'écran | valeur | source |
|---|---|---|
| 441 NOMBRES | 129 gènes + 222 + 90 poids | `ml/evolution/genome.js` `BORNES`, génome du champion dans `population.json` |
| SE PLACER / NITRO / VOLER | 23 / 29 / 76 gènes | classement de cette session (`extraire.js`, listes `SOL` et `NITRO`) |
| les nombres de l'hélice | le génome de `a87c5c961f95` (champion depuis la gén. 179) | `population.json` `vivants[].genome` |
| la mutation (P6b) | `figHaut` 15 → 8,48 | `population.json`, `mutes` du champion (sa naissance, gén. 175) |
| GÉNÉRATION 1 · 26 BOTS | 20 + 6 | `config.json` `mu`, `lambda` ; `generations.jsonl` |
| la grille (rangs, renvoyés, naissances) | générations 1 à 7 | `generations.jsonl` (classement, naissances, parents) + `morts.jsonl` (notes des renvoyés) |
| GÉNÉRATION 215 | dernière finie | `generations.jsonl` |
| 8 JOURS | 191,6 h, du 28/11 0 h 26 au 6/12 1 h 04 (Paris), aucun trou > 2,5 h | dates de `generations.jsonl` |
| ~300 COURSES / HEURE | 303 / h sur les 24 dernières heures | `generations.jsonl` (`courses.jouees`, `duree_s`) |
| 216 GÉNÉRATIONS · 70 815 COURSES | générations 0 à 215 ; somme des courses jouées | `generations.jsonl` |
| GÉN. 0 · 23 · 100 · 179 · 215 | témoin, sacre, meneur, sacre, meneur | `generations.jsonl` (`champion`, `meneur`) |

## Remarques pour la charte

- Press Start 2P (celle du jeu, `VERSION PRINCIPALE/assets/fonts/pressstart2p.woff2`) dessine **É en petite capitale** : « GéNéRATION ». À trancher
  par `charte-son` (une autre glyphe, ou accepter).

## Journal

| quand | quoi |
|---|---|
| 6/12 2 h 40 | données extraites, découpage, commit `dab6a4194` |
| 6/12 2 h 50 | Sacha : aucun plan réel → fin refaite (évolution en un plan + pose longue avec compteur) ; disque plein pendant ~10 min (journal du studio) |
| 6/12 2 h 57 | schémas animés, animatique rendue (3 300 images), commit `46159ada2` |
