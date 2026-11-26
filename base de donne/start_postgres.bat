@echo off
echo ===================================================
echo Demarrage de PostgreSQL Server 18 (Altas_Retail)...
echo ===================================================
"C:\Program Files\PostgreSQL\18\bin\pg_ctl.exe" start -D "C:\Program Files\PostgreSQL\18\data" -l "C:\Program Files\PostgreSQL\18\data\logfile.log"
if %errorlevel% neq 0 (
    echo Serveur deja en cours d'execution ou demarrage automatique effectue.
) else (
    echo Serveur PostgreSQL demarre avec succes !
)
pause
