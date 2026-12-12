@echo off
REM ===== LANCER-EXPERT.CMD : LANCE LA SELECTION DE L'EXPERT (30/11/2026) =====
REM L'expert : le pilote a main de machine qui ne doit presque jamais mourir au palier 30. Ce fichier lance ml\ecurie\expert\expert.js.
REM A la main : double-clic, ou dans une fenetre de commande :   lancer-expert.cmd 10      (10 = le nombre d'epreuves jouees a la fois)
REM Sans nombre : 3 a la fois (la valeur de config.json), ce qui est peu pour le Ryzen.
REM Par la tache planifiee (installer-tache-expert.cmd) : "lancer-expert.cmd auto 10". Si arreter-expert.cmd a ete utilise (fichier etat\ARRETE),
REM   le mode auto ne lance RIEN : un arret voulu par Sacha tient jusqu'au prochain lancement a la main.
REM Il REFUSE de partir si la selection des bots (ml\evolution) tourne sur ce PC : deux selections a la fois se volent le processeur.
REM   -> arreter d'abord ml\evolution\arreter.cmd. Pour faire tourner les deux quand meme :   lancer-expert.cmd 5 --avec-la-selection
REM Pour arreter proprement : double-clic sur arreter-expert.cmd. Rien n'est perdu, la generation en cours reprend au lancement suivant.
REM Pour suivre : ouvrir ml\ecurie\expert\etat\resume.txt, ou taper   node ml\ecurie\expert\expert.js etat
REM La fenetre n'affiche presque rien, expres : sous Windows, un clic dans une fenetre qui defile FIGE le programme. Tout est dans etat\sortie.log.
REM IL SE RELANCE SEUL : apres une erreur (code 1) il attend 5 minutes et repart, 20 fois au plus ; si le jeu ou un fichier du bot a change en
REM   route (code 3), il repart tout de suite et ouvre une nouvelle epoque.
REM Le Node utilise est celui de la selection des bots (ml\evolution\etat\node.txt) s'il existe. Un node.txt qui pointe sur un fichier disparu :
REM   RIEN n'est lance (un autre Node ouvrirait une nouvelle epoque : les epreuves deja jouees ne compteraient plus). Sans node.txt : "node" du PATH.
setlocal EnableExtensions
set "ICI=%~dp0"
REM (1/12) lancer-mine.cmd pose EXPERT_ETAT (le dossier d'etat) et EXPERT_CONFIG (--config ...) puis appelle ce fichier : la pepiniere de la mine
REM a ainsi son propre etat, son propre ARRETE et son propre journal d'erreurs. Sans ces variables : la selection generale (etat\, config.json).
if not defined EXPERT_ETAT set "EXPERT_ETAT=%ICI%etat"
set "ETAT=%EXPERT_ETAT%"
if not exist "%ETAT%" mkdir "%ETAT%"
set "MODE=main"
if /i "%~1"=="auto" (
  set "MODE=auto"
  shift
)
if "%MODE%"=="auto" if exist "%ETAT%\ARRETE" exit /b 0
if "%MODE%"=="main" if exist "%ETAT%\ARRETE" del /q "%ETAT%\ARRETE"

set "NODETXT=%ICI%..\..\evolution\etat\node.txt"
set "NODE="
if exist "%NODETXT%" for /f "usebackq delims=" %%n in ("%NODETXT%") do if not defined NODE set "NODE=%%~n"
if defined NODE if not exist "%NODE%" goto node_absent
if not defined NODE set "NODE=node"

set "ARGS="
set "N=%~1"
if "%N%"=="" goto pret
echo %N%| findstr /r "^[0-9][0-9]*$" >nul
if errorlevel 1 goto options
set "ARGS=--n %N%"
shift
:options
if [%1]==[] goto pret
set ARGS=%ARGS% %1
shift
goto options

:pret
title CASH CAR - selection de l'expert - ne pas fermer, arreter-expert.cmd pour arreter
cd /d "%ICI%..\..\.."
echo.
echo   La selection de l'expert demarre (%ARGS% ).
echo   Laisse cette fenetre ouverte : elle ne montre rien, tout va dans sortie.log du dossier d'etat :
echo     %ETAT%
echo   Pour suivre : resume.txt dans ce dossier.
echo   Pour arreter proprement : arreter-expert.cmd ^(ou arreter-mine.cmd pour la pepiniere de la mine^)
echo.
set /a ESSAIS=0
:boucle
"%NODE%" "%ICI%expert.js" lancer %ARGS% --etat "%ETAT%" %EXPERT_CONFIG% >nul 2>>"%ETAT%\node-erreurs.log"
set "CODE=%ERRORLEVEL%"
if "%CODE%"=="3" (
  echo   [%date% %time%] le jeu ou un fichier du bot a change : je relance, une nouvelle epoque s'ouvre.
  goto boucle
)
if not "%CODE%"=="1" goto fin
if exist "%ETAT%\ARRETE" goto fin
set /a ESSAIS+=1
if %ESSAIS% GEQ 20 (
  echo   [%date% %time%] 20 erreurs de suite : j'abandonne. Regarde la fin de ml\ecurie\expert\etat\sortie.log
  goto fin
)
echo   [%date% %time%] arrete sur une erreur ^(essai %ESSAIS% sur 20^) : je relance dans 5 minutes. Le detail est a la fin de etat\sortie.log
ping -n 301 127.0.0.1 >nul
if exist "%ETAT%\ARRETE" goto fin
goto boucle

:fin
echo.
if "%CODE%"=="0" echo   Arrete proprement.
if "%CODE%"=="1" echo   Arrete sur une erreur : regarde la fin de ml\ecurie\expert\etat\sortie.log
if "%CODE%"=="2" echo   Pas lance : il tourne deja, ou la selection des bots tourne sur ce PC. Tape  node ml\ecurie\expert\expert.js lancer  pour lire le message.
if not "%CODE%"=="0" if not "%CODE%"=="1" if not "%CODE%"=="2" echo   Arrete avec le code %CODE% : regarde ml\ecurie\expert\etat\node-erreurs.log et la fin de etat\sortie.log
if "%MODE%"=="main" pause
exit /b %CODE%

:node_absent
echo.
echo   ml\evolution\etat\node.txt designe un Node qui n'existe plus :
echo     %NODE%
echo   Rien n'est lance. Corrige ce fichier (une ligne : le chemin complet de node.exe), puis relance.
if "%MODE%"=="main" pause
exit /b 2
