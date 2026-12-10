@echo off
rem ===== CASH CAR : ouvrir le serveur SURVIVANT a Internet (double-clic, APRES LANCER-SERVEUR.cmd) =====
rem Tunnel rapide Cloudflare : aucun compte. Il affiche une adresse https://....trycloudflare.com : c'est celle a donner aux joueurs.
rem ATTENTION : l'adresse CHANGE a chaque lancement, et Cloudflare ne garantit pas ce service (prevu pour les essais).
rem Pour le lancement public : un tunnel nomme (compte Cloudflare + nom de domaine) ou un petit hebergeur. Voir LISEZ-MOI.md.
chcp 65001 >nul
title CASH CAR - tunnel Internet
where cloudflared >nul 2>nul
if errorlevel 1 (
  echo cloudflared n'est pas installe. Dans une fenetre PowerShell :
  echo     winget install --id Cloudflare.cloudflared
  echo puis ferme et relance ce fichier.
  pause
  exit /b 1
)
echo.
echo   Cherche ci-dessous la ligne  https://....trycloudflare.com  : c'est l'adresse du jeu pour tout le monde.
echo.
cloudflared tunnel --url http://localhost:8787
pause
