@echo off
rem ===== CASH CAR : le bilan mesure de la repetition (double-clic, apres les courses) =====
rem Relit le journal que le serveur ecrit a la fin de chaque course (journal\AAAA-MM-JJ.jsonl) et dit ce qui est bon ou non.
chcp 65001 >nul
title CASH CAR - bilan de la repetition
cd /d "%~dp0"
node bilan.cjs %*
echo.
pause
