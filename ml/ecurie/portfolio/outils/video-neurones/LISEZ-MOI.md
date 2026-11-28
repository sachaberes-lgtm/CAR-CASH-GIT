# La vidéo « le champion et ses neurones » (28/11/2026)

Sacha a demandé une vidéo à télécharger où l'on voit le bot conduire, avec son réseau de neurones animé à côté. Ce dossier garde les trois outils
qui l'ont fabriquée. La vidéo elle-même (25 Mo) n'est pas dans le dépôt : elle est dans le dossier Vidéos du Xeon.

| fichier | ce qu'il fait |
|---|---|
| `course-neurones.js` | rejoue UNE course d'un pilote en gardant, à chaque décision, les entrées, les 6 neurones et les sorties de ses deux réseaux. Le texte du pilote est une copie instrumentée ; rien n'est écrit dans le dépôt, et la course rend le même résultat que l'originale. |
| `scene.html` | dessine la scène (1280 × 720) : la course vue du dessus à gauche, les deux réseaux à droite, puis encode la vidéo en H.264 dans le navigateur et l'envoie au serveur local. |
| `serveur.js` | un serveur local (127.0.0.1) qui sert la scène et reçoit le fichier MP4. |

## Refaire la vidéo

    node ml/ecurie/portfolio/outils/video-neurones/course-neurones.js --graine 6000037 --sortie <dossier>/course.json
    (ajouter au fichier la liste « seuils » de ml/bot/mesures.js, SEUILS)
    node <dossier>/serveur.js          puis ouvrir http://127.0.0.1:8766/scene.html?encoder=1 dans un navigateur

`scene.html?t=95` dessine une seule image, pour vérifier. `--id <génome>` joue un pilote de la population du Ryzen (fichier `pop-ryzen.json` à côté).

## Ce que la vidéo montre, et ce qu'elle ne montre pas

- La course du champion c0025 sur la graine 6000037 : palier 10, 775 pièces, 192,6 s, tombé dans le vide. La même que celle de l'essai du handicap.
- Les valeurs des réseaux sont les vraies, lues dans le pilote à chacune de ses 1 927 décisions.
- Les liaisons de sortie du champion valent zéro : ses neurones calculent, mais ne changent pas sa conduite. La vidéo le dit à l'écran.
- La vue est un schéma vu du dessus, pas l'image du jeu : le simulateur n'a pas d'écran.
