@echo off
REM ===== ARRETER-MINE.CMD : ARRETE PROPREMENT LA PEPINIERE DE LA MINE (1/12/2026) : arreter-expert.cmd sur le dossier etat-mine\ =====
set "EXPERT_ETAT=%~dp0etat-mine"
call "%~dp0arreter-expert.cmd"
