@echo off
rem ===== CASH CAR : le mode SURVIVANT directement (double-clic) =====
rem Demarre le serveur de salles s'il ne tourne pas, puis ouvre http://localhost:8787/survivant :
rem le jeu sans film ni auto-ecole, ouvert sur l ecran SURVIVANT.
chcp 65001 >nul
cd /d "%~dp0"
powershell -NoProfile -Command "try{ $null=Invoke-WebRequest -UseBasicParsing http://localhost:8787/sante -TimeoutSec 2; exit 0 }catch{ exit 1 }"
if errorlevel 1 (
  echo Je demarre le serveur dans une autre fenetre...
  start "CASH CAR - serveur SURVIVANT" cmd /c LANCER-SERVEUR.cmd
  timeout /t 4 >nul
)
start "" http://localhost:8787/survivant
