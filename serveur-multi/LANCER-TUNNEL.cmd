@echo off
rem ===== CASH CAR : ouvrir le serveur SURVIVANT a Internet (double-clic, APRES LANCER-SERVEUR.cmd) =====
rem Tunnel rapide Cloudflare : aucun compte. tunnel.cjs trouve cloudflared, affiche l'adresse https://....trycloudflare.com
rem (celle a donner aux joueurs), la copie dans le presse-papiers et ouvre son QR code dans le navigateur.
rem ATTENTION : l'adresse CHANGE a chaque lancement, et Cloudflare ne garantit pas ce service (prevu pour les essais).
rem Pour le lancement public : un tunnel nomme (compte Cloudflare + nom de domaine) ou un petit hebergeur. Voir LISEZ-MOI.md.
rem Le serveur ET le tunnel d'un seul double-clic : LANCER-REPETITION.cmd.
chcp 65001 >nul
title CASH CAR - tunnel Internet
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js est introuvable. Installe-le depuis nodejs.org puis relance.
  pause
  exit /b 1
)
node tunnel.cjs %*
echo.
pause
