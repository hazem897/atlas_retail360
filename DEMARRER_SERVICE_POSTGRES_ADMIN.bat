@echo off
setlocal
title Demarrage PostgreSQL 18 - Atlas Retail
call "%~dp0lancer_base_de_donne.bat"
set "START_RESULT=%ERRORLEVEL%"
if not "%START_RESULT%"=="0" echo [ERREUR] Consultez les messages ci-dessus avant de fermer cette fenetre.
pause
exit /b %START_RESULT%
