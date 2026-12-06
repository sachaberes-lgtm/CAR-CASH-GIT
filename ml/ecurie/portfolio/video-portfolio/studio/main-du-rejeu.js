/* ===== LA MAIN D'UN REJEU (6/12/2026, studio de la video portfolio ; trouve par ch2 : « les courses a main de robot ne passent pas le controle ») =====
   Une course faite avec --robot D,A (faire-rejeu.js, outils/course.js des chapitres) regarde le jeu toutes les D images (HUMAIN.decision), au
   lieu de 6. Le rejeu doit regarder AUX MEMES IMAGES : les yeux lisent l'etat du jeu a chaque decision, l'empreinte et la serie du controle
   sont faites a ces images, et la fin de course se voit a une image de decision. Rejouee a 6, une course a main de robot 3,2 sort DIFFERENTE
   (empreinte) ; a 3, EXACTE (tr-g6000481 de ch2, 6/12, 5 h 20). Le rejeu ne garde pas la main dans un champ : elle est lue dans son
   « pourquoi » (« main de robot 3,2 »), ou dans un champ `main` {decision, appui, repos} s'il existe. Sans rien : la main humaine (null). */
'use strict';
function mainDe(R){
  if(R&&R.main&&R.main.decision>0)return {decision:R.main.decision|0,appui:(R.main.appui||R.main.decision)|0,repos:(R.main.repos||R.main.appui||R.main.decision)|0};
  const p=((R&&R.pourquoi)||[]).join(' '),m=/main de robot\s*(\d)\s*,\s*(\d)/i.exec(p);
  return m?{decision:+m[1],appui:+m[2],repos:+m[2]}:null;
}
/* pose la main du rejeu dans HUMAIN (le module partage de ml/bot/doigts.js, dans CE processus) ; rend la main posee ou null */
function poserMain(HUMAIN,R){const m=mainDe(R);if(m){HUMAIN.decision=m.decision;HUMAIN.appui=m.appui;HUMAIN.repos=m.repos;}return m;}
module.exports={mainDe,poserMain};
