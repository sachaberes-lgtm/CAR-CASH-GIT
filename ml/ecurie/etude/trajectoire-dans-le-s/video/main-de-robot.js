/* (5/12/2026) Prechargement : pose la MAIN DE ROBOT de l'expert (une decision toutes les 3 images, touches de 2 images au moins) dans ce processus,
   sans toucher a aucun fichier de ml/bot. Sert a rejouer une course de l'expert avec un outil qui ne connait pas --robot, par exemple le panneau
   des reseaux de la video :
   node -r ./ml/ecurie/etude/trajectoire-dans-le-s/video/main-de-robot.js ml/ecurie/portfolio/outils/video-neurones/course-pilote.js --graine <g> --pilote <pilote.js> --genome <champion.json> --tmax 900 --sortie <course.json>
   La course rejouee doit redonner le palier, la duree et les figures du rejeu garde par faire-rejeu-robot.js : sinon la main n'est pas la meme. */
'use strict';
const H=require('../../../../bot/doigts').HUMAIN;
H.decision=3;H.appui=2;H.repos=2;
