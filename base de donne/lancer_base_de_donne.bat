@echo off
title PostgreSQL Server 18 - Altas Retail
echo ===================================================================
echo     SERVEUR BASE DE DONNEES POSTGRESQL 18 - ATLAS RETAIL 360
echo ===================================================================
echo.
if exist "C:\Program Files\PostgreSQL\18\data\postmaster.pid" (
    del /f /q "C:\Program Files\PostgreSQL\18\data\postmaster.pid"
)
echo Demarrage de PostgreSQL en cours...
echo Ne fermez pas cette fenetre pendant l'utilisation de pgAdmin ou du site.
echo.
"C:\Program Files\PostgreSQL\18\bin\postgres.exe" -D "C:\Program Files\PostgreSQL\18\data"
pause
