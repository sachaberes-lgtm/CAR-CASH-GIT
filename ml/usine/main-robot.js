/* ===== LA MAIN DE ROBOT, EN PRELUDE (12/12/2026) =====
   `node --require ml/usine/main-robot.js ml/bot/noter.js ...` avec CASHCAR_MAIN_ROBOT=3,2 : chaque processus de course (noter.js en ouvre un
   par course, avec le meme prelude) pose la main de l'expert avant de jouer, exactement comme ml/ecurie/expert/epreuve.js --robot :
   une decision toutes les D images, une touche tenue ou relachee A images au moins. Aucun fichier de ml/bot n'est touche. Sans la variable,
   ce prelude ne fait rien. */
'use strict';
(function(){
  const q=String(process.env.CASHCAR_MAIN_ROBOT||'').split(',').map(Number);
  if(!(q.length===2&&Number.isInteger(q[0])&&Number.isInteger(q[1])&&q[0]>=1&&q[0]<=6&&q[1]>=1&&q[1]<=4))return;
  const H=require(require('path').join(__dirname,'..','bot','doigts')).HUMAIN;H.decision=q[0];H.appui=q[1];H.repos=q[1];
})();
