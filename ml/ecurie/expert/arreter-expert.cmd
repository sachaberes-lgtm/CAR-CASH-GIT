@echo off
REM ===== ARRETER-EXPERT.CMD : ARRETE PROPREMENT LA SELECTION DE L'EXPERT (30/11/2026) =====
REM Cree etat\STOP : expert.js ne lance plus aucune epreuve, attend celles en cours (le plus souvent quelques minutes ; une epreuve d'un tres bon
REM pilote peut durer plus de 20 minutes), ecrit son resume, retire son verrou et efface STOP.
REM Cree aussi etat\ARRETE : ni la tache planifiee ni la relance apres erreur ne le relanceront (seul lancer-expert.cmd a la main l'efface).
REM Rien n'est perdu : au prochain lancement, la generation interrompue reprend la ou elle en etait.
setlocal EnableExtensions
set "ICI=%~dp0"
if not defined EXPERT_ETAT set "EXPERT_ETAT=%ICI%etat"
set "ETAT=%EXPERT_ETAT%"
if not exist "%ETAT%" mkdir "%ETAT%"
type nul >"%ETAT%\ARRETE"
if not exist "%ETAT%\verrou.json" goto rien
type nul >"%ETAT%\STOP"
echo.
echo   Arret demande. Il finit les epreuves en cours. Tu peux fermer cette fenetre : l'arret se fera quand meme.
set /a N=0
:attendre
if not exist "%ETAT%\verrou.json" goto fini
if %N% GEQ 360 goto long
ping -n 6 127.0.0.1 >nul
set /a N+=1
goto attendre

:fini
if exist "%ETAT%\STOP" del /q "%ETAT%\STOP"
echo   C'est arrete. Pour relancer : lancer-expert.cmd
goto fin

:rien
echo.
echo   Rien ne tournait (pas de verrou dans ml\ecurie\expert\etat). Les relances automatiques sont suspendues.
echo   Pour relancer : lancer-expert.cmd
goto fin

:long
echo   Toujours pas fini apres 30 minutes. Regarde la fin de ml\ecurie\expert\etat\sortie.log.
echo   L'arret reste demande : il se fera a la fin des epreuves en cours. Si le PC a ete coupe entre-temps, rien ne tourne :
echo   le verrou reste, le prochain lancer-expert.cmd le retirera tout seul.

:fin
echo.
pause
exit /b 0
