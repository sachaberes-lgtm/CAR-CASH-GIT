@echo off
rem ===== CASH CAR : le serveur SURVIVANT ouvert au PUBLIC, a son adresse fixe (double-clic) =====
rem Demarre le serveur de salles (s'il ne tourne pas deja) puis le gardien du tunnel fixe (tunnel-fixe.cjs) :
rem l'adresse https://<ce-pc>.<reseau>.ts.net (Tailscale Funnel, gratuit) est celle que le jeu publie connait.
rem LAISSER LES DEUX FENETRES OUVERTES tant que le mode doit marcher pour les joueurs.
rem Pour fermer l'acces public : fermer les fenetres, puis   tailscale funnel --https=443 off
chcp 65001 >nul
title CASH CAR - tunnel fixe (adresse publique du serveur)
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
:boucle
node tunnel-fixe.cjs %*
echo.
echo Le gardien du tunnel s'est arrete. Il repart dans 5 secondes (Ctrl+C pour l'en empecher).
timeout /t 5 >nul
goto boucle
