@echo off
rem ===== CASH CAR : LA REPETITION (double-clic) : le serveur SURVIVANT + son adresse Internet =====
rem 1. demarre le serveur dans sa propre fenetre, s'il ne tourne pas deja (LANCER-SERVEUR.cmd) ;
rem 2. ouvre le tunnel Cloudflare et affiche l'adresse du jeu ; son QR code s'ouvre dans le navigateur (a viser avec le telephone).
rem Fermer CETTE fenetre ferme l'acces par Internet ; le serveur reste dans la sienne.
rem La checklist : REPETITION.md. Apres les courses : BILAN-REPETITION.cmd.
chcp 65001 >nul
title CASH CAR - repetition (adresse Internet)
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installe-le depuis nodejs.org puis relance.
  pause
  exit /b 1
)
node -e "require('http').get('http://127.0.0.1:8787/sante',function(r){process.exit(r.statusCode===200?0:1)}).on('error',function(){process.exit(1)})" >nul 2>nul
if errorlevel 1 (
  echo Je demarre le serveur dans une autre fenetre...
  start "CASH CAR - serveur SURVIVANT (port 8787)" cmd /c call "%~dp0LANCER-SERVEUR.cmd"
)
node tunnel.cjs %*
echo.
pause
