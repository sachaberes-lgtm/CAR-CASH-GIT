/* ===== CHAPITRE 6 : LA MAIN DE ROBOT POUR UNE EPREUVE (6/12/2026, session ch6) =====
   Prechargement (node -r) : pose la main de robot (MAIN_ROBOT="3,2" : une decision toutes les 3 images, touches de 2 images) dans CE processus,
   comme le fait faire-rejeu.js --robot (studio) ; ml/bot n'est pas touche. Sans MAIN_ROBOT, rien ne change (main humaine). */
'use strict';
const path=require('path');
if(process.env.MAIN_ROBOT){const q=process.env.MAIN_ROBOT.split(',').map(Number);
  const H=require(path.resolve(__dirname,'..','..','..','..','..','..','bot','doigts')).HUMAIN;H.decision=q[0];H.appui=q[1];H.repos=q[1];}
