@echo off
rem ===== CASH CAR : le serveur du mode SURVIVANT (double-clic) =====
rem Demarre le serveur de salles sur ce PC, port 8787. Il sert aussi le jeu : http://localhost:8787
rem Laisser cette fenetre ouverte tant qu'on joue. La fermer arrete le serveur (les salles en cours sont perdues).
rem Pour l'ouvrir a Internet : LANCER-TUNNEL.cmd, dans une 2e fenetre.
chcp 65001 >nul
title CASH CAR - serveur SURVIVANT (port 8787)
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
echo.
echo   Sur ce PC      : http://localhost:8787
echo   Par Internet   : lance LANCER-TUNNEL.cmd et partage l'adresse qu'il affiche
echo.
:boucle
node serveur.cjs
echo.
echo Le serveur s'est arrete. Il repart dans 3 secondes (Ctrl+C pour l'en empecher).
timeout /t 3 >nul
goto boucle
