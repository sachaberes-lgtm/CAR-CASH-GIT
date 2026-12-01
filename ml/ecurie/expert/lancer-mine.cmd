@echo off
REM ===== LANCER-MINE.CMD : LANCE LA PEPINIERE DE LA MINE (1/12/2026) =====
REM La meme selection que lancer-expert.cmd, mais qui ne joue QUE des grottes au palier 30 (config-mine.json), dans son propre dossier d'etat
REM (etat-mine\). Les pilotes y essaient seuls differentes facons de prendre le S : ou freiner, a quelle vitesse, quelle ligne.
REM Usage :   lancer-mine.cmd 10        (10 = le nombre d'epreuves a la fois ; sans nombre : 3)
REM Elle refuse de partir si la selection des bots (ml\evolution) tourne : ajouter --avec-la-selection pour passer outre.
REM ATTENTION : la selection generale de l'expert et la pepiniere ne se voient pas l'une l'autre. Si les deux tournent sur le meme PC,
REM partager les epreuves a la fois (par exemple 5 et 5).
REM Pour arreter : arreter-mine.cmd. Pour suivre : ml\ecurie\expert\etat-mine\resume.txt
set "EXPERT_ETAT=%~dp0etat-mine"
set EXPERT_CONFIG=--config "%~dp0config-mine.json"
call "%~dp0lancer-expert.cmd" %*
