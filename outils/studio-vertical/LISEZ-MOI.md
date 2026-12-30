# Studio vertical : une vidéo solo de plus d'une minute, graphismes au maximum

Il faut : Node, Python 3, ffmpeg, Google Chrome, bash (Git Bash sur Windows), 8 Go libres. Tout se lance depuis ce dossier.

**Tout en une commande, avec n'importe quel bot du simulateur** : `./filmer.sh ../simulateur-bots/bots/<bot>.js 83` (voiture, puis graine et durée si besoin). Elle fait les étapes 1 à 6, 8 et 9, avec la main robot de la fiche du bot, et ne filme pas une course qui ne se rejoue pas à l'identique. « CADRE EN ECHEC » : regarder les secondes citées avant de garder le film. Sinon, étape par étape :

1. **Courir** (sans image, 5 à 20 min) : `node courir.js pilotes/virtuose-2d912712.js virtuose 3,2 72 - - 7100001`
   Dans l'ordre : pilote, nom sans chiffre ni accent, main du robot, numéro de voiture, carte et météo (`-` = au hasard), graine.
   UNE graine par lancement : la deuxième course d'affilée garde l'argent de la première et ne se rejoue pas. Voitures : `node noms.js` (jamais une « retiree »).
2. **Vérifier que la course se rejoue** : `LABO_DIR="$PWD/labo" node ../../ml/ecurie/portfolio/video-portfolio/studio/rejouer-main.js labo/rejeux/<nom>-g<graine>.json --serie labo/tampon/serie-<nom>-g<graine>.json` doit dire EXACT (créer `labo/tampon` avant).
3. **Choisir le passage** : `python3 plans/choisir.py 72 <nom>-g<graine>` (72 s : de quoi couper et rester au-dessus d'une minute). Finir au moins 3 s avant une mort.
4. **La caméra** : `python3 plans/camera.py <nom>-g<graine> <début> 72 <film>` écrit `plans/<film>.json`.
5. **Filmer** (30 à 60 min) : `./tourner.sh "$PWD/plans/<film>.json"` -> `studio/films/<film>/<film>.mp4`. « PLAN EN ÉCHEC (camera) » : le film existe, il faut couper les images ratées. « pas exacte » ou « -refuse » : changer de graine.
6. **Le son** : `./son.sh <film> 25`
7. **Regarder** : `studio/films/<film>/planche.jpg`, et `python3 plans/parasites.py studio/films/<film>/<film>.mp4` (images isolées, caméra dans un mur).
8. **Monter** : `DEBUT=318 RETIRER="1301,1302" ./monter.sh <film>` -> `videos/<film>.mp4` (DEBUT et RETIRER seulement si besoin). Aux portails, 1 à 4 images montrent un monde pas encore prêt : monter.sh tient l'image d'avant à leur place, tout seul.
9. **Contrôler** : `./controler.sh <film> "$PWD/videos/<film>.mp4"` : ni noir ni image figée.
10. **Regarder les portails** : `./portails.sh <film> <DEBUT ou 0> "$PWD/videos/<film>.mp4"` -> `travail/portails-<film>.jpg` : aucune image d'un autre monde.
