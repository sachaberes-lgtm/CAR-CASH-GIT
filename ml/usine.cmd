@echo off
REM ===== USINE.CMD : LE SEUL POINT D'ENTREE DU MACHINE LEARNING (10/12/2026) =====
REM Mode d'emploi : ml\LANCER-ML.md. Depuis n'importe quel dossier :
REM   ml\usine.cmd expert      lance ou reprend l'entrainement de l'expert
REM   ml\usine.cmd public      lance ou reprend l'entrainement des bots tout public
REM   ml\usine.cmd tableau     ou tout en est
REM   ml\usine.cmd arreter     arrete proprement
REM Double-clic : le tableau, puis la fenetre attend une touche.
REM Le Node est celui de la selection des bots (ml\evolution\etat\node.txt) s'il existe, sinon "node" du PATH. Un node.txt qui pointe sur un
REM fichier disparu : RIEN n'est lance (un autre Node ouvrirait une epoque neuve dans les selections : leurs courses ne compteraient plus).
setlocal EnableExtensions
set "ICI=%~dp0"
set "NODETXT=%ICI%evolution\etat\node.txt"
set "NODE="
if exist "%NODETXT%" for /f "usebackq delims=" %%n in ("%NODETXT%") do if not defined NODE set "NODE=%%~n"
if defined NODE if not exist "%NODE%" goto node_absent
if not defined NODE set "NODE=node"
cd /d "%ICI%.."
if "%~1"=="" goto double_clic
if /i "%~1"=="expert" title CASH CAR - usine - expert - ne pas fermer : ml\usine.cmd arreter
if /i "%~1"=="public" title CASH CAR - usine - tout public - ne pas fermer : ml\usine.cmd arreter
"%NODE%" "%ICI%usine\usine.js" %*
exit /b %ERRORLEVEL%

:double_clic
"%NODE%" "%ICI%usine\usine.js" tableau
echo.
pause
exit /b 0

:node_absent
echo.
echo   Rien n'est lance : ml\evolution\etat\node.txt montre un Node qui n'existe plus :
echo     %NODE%
echo   Ecrire dans ce fichier, sur une seule ligne, le chemin complet du bon node.exe, puis relancer.
exit /b 2
