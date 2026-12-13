@echo off
REM ===== INSTALLER-TACHE-EXPERT.CMD : RELANCE LA SELECTION DE L'EXPERT A CHAQUE OUVERTURE DE SESSION (30/11/2026) =====
REM FACULTATIF. A lancer une fois, a la main :   installer-tache-expert.cmd 10      (10 = le nombre d'epreuves a la fois ; 10 par defaut)
REM Il cree une tache planifiee Windows, "CASH CAR expert", qui lance "lancer-expert.cmd auto 10" a l'ouverture de ta session Windows.
REM Ainsi, apres une coupure de courant ou une mise a jour de Windows, la selection repart des que la session est ouverte.
REM Elle ne repart PAS si tu l'as arretee par arreter-expert.cmd (fichier etat\ARRETE) : il faut alors lancer-expert.cmd a la main.
REM Pour retirer la tache :   installer-tache-expert.cmd retirer
REM Ce fichier change un reglage de Windows (une tache planifiee de ton compte) : c'est a toi de le lancer.
setlocal EnableExtensions
set "ICI=%~dp0"
if /i "%~1"=="retirer" (
  schtasks /delete /tn "CASH CAR expert" /f
  goto fin
)
set "N=%~1"
if "%N%"=="" set "N=10"
schtasks /create /tn "CASH CAR expert" /tr "cmd /c \"\"%ICI%lancer-expert.cmd\" auto %N%\"" /sc onlogon /f
if errorlevel 1 (
  echo   La tache n'a pas pu etre creee.
) else (
  echo   Tache "CASH CAR expert" creee : a chaque ouverture de session, lancer-expert.cmd auto %N%
)
:fin
echo.
pause
exit /b 0
