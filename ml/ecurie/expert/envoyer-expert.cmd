@echo off
REM ===== ENVOYER-EXPERT.CMD : ENVOIE L'ETAT DE LA SELECTION DE L'EXPERT SUR GITHUB (30/11/2026) =====
REM A lancer a la main (double-clic), quand tu veux, meme pendant que la selection tourne. Il ENVOIE sur Internet, vers le depot GitHub,
REM sur la branche de CE dossier (evolution-ryzen sur le Ryzen). Jamais vers main (il refuse), jamais de force.
REM Il n'envoie que ce qui est leger : population.json, generations.jsonl, validations.jsonl, coffre.jsonl, resume.txt et champions\.
REM Les epreuves elles-memes (courses.jsonl), les textes des pilotes et le journal restent sur ce PC (etat\.gitignore).
REM C'est par cet envoi qu'une session Claude, plus tard, pourra lire ou en est l'expert.
setlocal EnableExtensions
cd /d "%~dp0..\..\.."
where git >nul 2>&1
if errorlevel 1 ( echo   git est introuvable sur ce PC : rien n'est envoye. & goto fin )
set "BRANCHE="
for /f "delims=" %%b in ('git rev-parse --abbrev-ref HEAD 2^>nul') do set "BRANCHE=%%b"
if not defined BRANCHE ( echo   Ce dossier n'est pas un depot git : rien n'est envoye. & goto fin )
if /i "%BRANCHE%"=="main" ( echo   REFUSE : ce dossier est sur la branche main. Rien n'est envoye. & goto fin )
if /i "%BRANCHE%"=="HEAD" ( echo   REFUSE : pas de branche courante. Rien n'est envoye. & goto fin )
if not exist "ml\ecurie\expert\etat\population.json" if not exist "ml\ecurie\expert\etat-mine\population.json" ( echo   Ni la selection de l'expert ni la pepiniere n'ont tourne ici : rien a envoyer. & goto fin )
set "QUOI=ml/ecurie/expert/etat"
if exist "ml\ecurie\expert\etat-mine\population.json" set "QUOI=ml/ecurie/expert/etat ml/ecurie/expert/etat-mine"
git add -- %QUOI%
git diff --cached --quiet -- %QUOI%
if not errorlevel 1 ( echo   Rien de nouveau depuis le dernier envoi. & goto pousser )
git commit --only -m "BOTS-ML expert : etat de la selection de l'expert" -- %QUOI%
if errorlevel 1 ( echo   Le commit a echoue : rien n'est envoye. & goto fin )
:pousser
git -c http.lowSpeedLimit=1 -c http.lowSpeedTime=120 push origin HEAD:refs/heads/%BRANCHE%
if errorlevel 1 ( echo   Envoi rate ^(pas de reseau ?^) : le commit local est fait, relance ce fichier plus tard. ) else ( echo   Envoye sur la branche %BRANCHE%. )
:fin
echo.
pause
exit /b 0
