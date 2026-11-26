@echo off
title Demarrage PostgreSQL Altas Retail
if exist "C:\Program Files\PostgreSQL\18\data\postmaster.pid" (
    del /f /q "C:\Program Files\PostgreSQL\18\data\postmaster.pid"
)
wscript.exe "%~dp0run_postgres_silent.vbs"
echo [OK] PostgreSQL est demarre en arriere-plan pour pgAdmin et le site.
timeout /t 3
