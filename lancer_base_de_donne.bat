@echo off
setlocal
title PostgreSQL Server 18 - Altas Retail
echo ===================================================================
echo     SERVEUR BASE DE DONNEES POSTGRESQL 18 - ATLAS RETAIL 360
echo ===================================================================
echo.
set "PG_CTL=C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe"
set "PG_ISREADY=C:\Program Files\PostgreSQL\18\bin\pg_isready.exe"
set "PG_DATA=C:\Program Files\PostgreSQL\18\data"
set "PG_LOG=%PG_DATA%\logfile.log"

if not exist "%PG_CTL%" (
    echo [ERREUR] pg_ctl.exe introuvable : "%PG_CTL%"
    exit /b 1
)

if not exist "%PG_DATA%" (
    echo [ERREUR] Dossier de donnees introuvable : "%PG_DATA%"
    exit /b 1
)

if not exist "%PG_ISREADY%" (
    echo [ERREUR] pg_isready.exe introuvable : "%PG_ISREADY%"
    exit /b 1
)

"%PG_CTL%" status -D "%PG_DATA%" >nul 2>&1
if not errorlevel 1 (
    echo PostgreSQL fonctionne deja. Verification des connexions...
) else (
    echo Demarrage de PostgreSQL en cours...
    echo.
    "%PG_CTL%" start -D "%PG_DATA%" -l "%PG_LOG%" -w
    if errorlevel 1 (
        echo [ERREUR] PostgreSQL n'a pas pu demarrer. Consultez "%PG_LOG%".
        exit /b 1
    )
)

set /a PG_ATTEMPTS=0
:WAIT_FOR_POSTGRES
"%PG_ISREADY%" -h 127.0.0.1 -p 5432 -d Altas_Retail -t 2 >nul 2>&1
if not errorlevel 1 goto POSTGRES_READY
set /a PG_ATTEMPTS+=1
if %PG_ATTEMPTS% GEQ 20 (
    echo [ERREUR] PostgreSQL tourne peut-etre, mais n'accepte pas les connexions sur 127.0.0.1:5432.
    echo Consultez le journal : "%PG_LOG%"
    exit /b 1
)
timeout /t 1 /nobreak >nul
goto WAIT_FOR_POSTGRES

:POSTGRES_READY
echo PostgreSQL est demarre et accepte les connexions.
exit /b 0
