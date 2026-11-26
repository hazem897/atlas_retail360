@echo off
title Lancement Atlas Retail 360
echo ===================================================
echo     Demarrage automatique d'Atlas Retail 360
echo ===================================================

echo [1/3] Verification et demarrage de PostgreSQL...
powershell -NoProfile -Command "if (!(Test-NetConnection -ComputerName 127.0.0.1 -Port 5432 -InformationLevel Quiet)) { Remove-Item 'C:\Program Files\PostgreSQL\18\data\postmaster.pid' -Force -ErrorAction SilentlyContinue; Start-Process -FilePath 'C:\Program Files\PostgreSQL\18\bin\postgres.exe' -ArgumentList '-D', '\"C:\Program Files\PostgreSQL\18\data\"', '-c', 'logging_collector=off' -WindowStyle Hidden; Start-Sleep -Seconds 3 }"

echo [2/3] Verification de l'acces a la base de donnees...
powershell -NoProfile -Command "if (Test-NetConnection -ComputerName 127.0.0.1 -Port 5432 -InformationLevel Quiet) { Write-Host '>> PostgreSQL connecte avec succes sur le port 5432.' -ForegroundColor Green } else { Write-Host '>> Erreur de connexion a PostgreSQL.' -ForegroundColor Red }"

echo [3/3] Lancement de l'application Next.js (port 3000)...
cd /d "%~dp0frontend"
npm run dev
