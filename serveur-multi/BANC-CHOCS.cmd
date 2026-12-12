@echo off
rem ===== CASH CAR : le BANC DES CHOCS du mode SURVIVANT (double-clic) =====
rem Demarre le serveur (port 8790, pour ne pas gener un serveur deja lance sur 8787) et ouvre le jeu avec le banc :
rem JOUER, SURVIVANT, CREER UNE SALLE, puis LANCER LA COURSE : le SPARRING entre tout seul et vient te pousser.
rem Le panneau en haut a gauche regle la force, qui gagne, le reseau simule et l affichage. Fermer la fenetre arrete le banc.
chcp 65001 >nul
title CASH CAR - banc des chocs (port 8790)
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installe-le depuis nodejs.org puis relance.
  pause
  exit /b 1
)
if not exist "node_modules\ws" (
  echo Premiere fois : installation de la bibliotheque reseau...
  call npm install --omit=dev
)
set PORT=8790
set JOURNAL=0
start "" "http://localhost:8790/?banc=chocs&dev=1&lecon=non"
echo.
echo   Le banc : http://localhost:8790/?banc=chocs^&dev=1^&lecon=non
echo   JOUER, SURVIVANT, CREER UNE SALLE, LANCER LA COURSE. Sur ordinateur, tenir la fleche du haut.
echo.
node serveur.cjs
pause
