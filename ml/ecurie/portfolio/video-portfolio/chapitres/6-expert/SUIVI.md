# Chapitre 6 — L'expert : le suivi

Session `ch6`, branche `claude/video-ch6-expert-a5a8d5` (partie de `video-portfolio`, fusionnée jusqu'à 08ae8f799). Labo : `$VIDEO_LABO/ch6/`.

## Où on en est (6/12)

- Fait : lecture des sources, chiffres vérifiés (tableau ci-dessous), `DECOUPAGE.md` (3 000 images, grille provisoire hypervitesse 174 BPM),
  deux courses sans écran pour les **vraies touches** des deux mains (même cerveau, même graine), extraites dans `animatique/touches-11300301.js`.
- En cours : l'animatique (`animatique/index.html`, canvas 1920 × 1080 piloté par numéro d'image).
- Attend : le génome `d1760aa670de` (par git, `donnees-xeon/`), `STUDIO-PRET`, `REGLAGES-PRETS`, `CHARTE-PRETE` + carte des temps, la scène
  « l'expert contre la meute » de `casting`, `ECHELLE-PRETE` de `ch3`.
- Décision de Sacha (6/12) : aucun plan réel ; « On leur vend de l'art et de la beauté. » Entre expliquer et éblouir, on éblouit.
- 6/12 vers 2 h 45 : le disque du Mac s'est rempli (ENOSPC) ; libéré par Sacha (4,1 Go libres à la reprise).

## Les chiffres à l'écran et leurs sources

| à l'écran | vérifié | source |
|---|---|---|
| MAIN HUMAINE 10 / s | oui : une décision toutes les 6 images à 60 i/s ; mesuré sur la course humaine : 53 écarts de 6 images sur 54 | `ml/bot/doigts.js` l. 14 (`HUMAIN.decision:6`) ; trace `$VIDEO_LABO/ch6/touches/trace-humaine-11300301.json` |
| MAIN DE ROBOT 20 / s | oui : une décision toutes les 3 images ; mesuré : 993 écarts de 3 images sur 1 000 (les autres sont plus longs) | `expert/config*.json` `"main": {"decision": 3, "appui": 2}` ; trace `trace-robot-11300301.json` |
| (appui le plus court) | humaine 4 images (67 ms), robot 2 images (33 ms), mesurés | les mêmes traces |
| 30 s → 2 min 24 | oui : 30 s = le champion à main humaine de la pépinière de la mine (vie moyenne dans la grotte au palier 30, 210 épreuves) ; 144 s = le champion `d1760aa670de` à main de robot (447 épreuves). **Pas seulement la main** : deux pilotes (le meilleur de chaque main), d'où les libellés `LE MEILLEUR` / `L'EXPERT` | `ml/ecurie/PASSATION.md` § 2 (« La pépinière à main de robot ») |
| 291 h DE CALCUL | oui, tel qu'écrit : la pépinière à main de robot, 27 générations, 3 739 épreuves, au 5/12 17 h 44 (le champion est sacré à la génération 8) | `ml/ecurie/PASSATION.md` § 2 |
| 11 min 40 | 699,6 s = 11 min 39,6 s, arrondi. **À vérifier** : le film du 5/12 fait 42 601 images = 710,0 s ; les 10,4 s d'écart sont peut-être une seconde chance | `video-neurones/LISEZ-MOI.md`, « L'expert à main de robot » |
| 33 FIGURES · 18 RACCOURCIS | oui (figures payées ; raccourci = 60 m gagnés au moins, `ml/bot/mesures.js`) | idem ; à recompter dans le rejeu |
| MAIN HUMAINE : NIVEAUX 1 À 6 | oui : avec une main aux délais humains, des bots qui tiennent les paliers 1 à 6, rien de 7 à 30 | `ml/ecurie/PASSATION.md` § 2, l'échelle version 1 |

## Les deux courses des touches (6/12, sans écran)

`node ml/ecurie/etude/trajectoire-dans-le-s/epreuve-trace.js --graine 11300301 --palier 30 --carte grotte --pilote ml/ecurie/etude/trajectoire-dans-le-s/pilotes/champion.js --tmax 360 --apres 300 --traceS 60000 --sortie … --trace …` (+ `--robot 3,2`).

- Main humaine : refait au bit près la trace de l'étude (`traces/champion-11300301.json`, 0 image différente) ; 4,26 s tenues dans la grotte, morte « roche ».
- Main de robot : 49,69 s tenues dans la grotte, 1 001 décisions, morte « roche ».
- La trace ne garde pas la flèche haut (← → ↓ ESPACE seulement) ; le vrai tournage lira le journal `touches` des rejeux, qui a les cinq.
- Ce sont des données pour l'animatique (même cerveau, deux mains). Au tournage, les touches viennent des rejeux de la scène filmée.

## Ce qui reste à décider ou à demander

- `charte-son` : la carte des temps d'hypervitesse (où tombe son premier temps fort dans la vidéo), la charte (titre de chapitre, compteurs).
- `casting` / `studio` : deux mains différentes ne partagent sûrement que la première map de la graine (le tirage dépend de la course) : où tourner
  les dépassements ? Et la position à l'écran de chaque voiture, image par image, pour poser les touches en direct au-dessus.
- `ch5` : sa dernière image (pour la transition). `ch7` : il repart de ma dernière image (l'échelle avec son trou).
