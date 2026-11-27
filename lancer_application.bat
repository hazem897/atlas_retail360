@echo off
setlocal
title Lancement Atlas Retail 360
echo ===================================================
echo     Demarrage automatique d'Atlas Retail 360
echo ===================================================

echo [1/4] Verification et demarrage de PostgreSQL...
call "%~dp0lancer_base_de_donne.bat"
if errorlevel 1 (
    echo [ERREUR] Impossible de demarrer PostgreSQL. L'application ne sera pas lancee.
    exit /b 1
)

echo [2/4] Demarrage du backend Express...
pushd "%~dp0backend"
if not exist "node_modules\.bin\tsx.cmd" (
    echo [INFO] Dependances backend manquantes, installation en cours...
    call pnpm install
    if errorlevel 1 (
        popd
        echo [ERREUR] Installation des dependances backend echouee.
        exit /b 1
    )
)
popd

powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 5000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo Demarrage du backend Express...
    start "Atlas Retail Backend" /D "%~dp0backend" cmd /k "pnpm run dev"
    echo Attente de la disponibilite de l'API backend...
    powershell -NoProfile -Command "$deadline = (Get-Date).AddSeconds(60); while ((Get-Date) -lt $deadline) { try { $response = Invoke-WebRequest -Uri 'http://127.0.0.1:5000/api/health' -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Seconds 1 }; exit 1"
    if errorlevel 1 (
        echo [ERREUR] Le backend n'a pas repondu correctement dans le delai prevu.
        echo Consultez la fenetre "Atlas Retail Backend" pour lire l'erreur exacte.
        exit /b 1
    )
) else (
    echo Backend deja lance. Verification de sa sante...
    powershell -NoProfile -Command "$deadline = (Get-Date).AddSeconds(15); while ((Get-Date) -lt $deadline) { try { $response = Invoke-WebRequest -Uri 'http://127.0.0.1:5000/api/health' -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Seconds 1 }; exit 1"
    if errorlevel 1 (
        echo [ERREUR] Le port 5000 est occupe, mais l'API ne passe pas le controle de sante.
        echo Ne demarrez pas une seconde copie. Verifiez la fenetre du backend et backend\.env.
        exit /b 1
    )
    echo Backend Express deja disponible.
)

echo [3/4] Verification des dependances frontend...
cd /d "%~dp0frontend"
if not exist "node_modules\next\dist\bin\next" (
    echo [INFO] Dependances manquantes, installation automatique en cours...
    call pnpm install
    if errorlevel 1 (
        echo [ERREUR] Installation des dependances frontend echouee.
        exit /b 1
    )
)

echo Verification du frontend deja lance...
powershell -NoProfile -Command "try { $response = Invoke-WebRequest -Uri 'http://127.0.0.1:3000/login' -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { exit 0 } } catch {}; exit 1"
if errorlevel 1 (
    powershell -NoProfile -Command "if (Get-NetTCPConnection -LocalPort 3000 -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
    if not errorlevel 1 (
        echo [ERREUR] Le port 3000 est occupe, mais le frontend ne repond pas correctement.
        echo Fermez la fenetre du processus qui occupe le port 3000 puis relancez ce script.
        exit /b 1
    )

    echo Demarrage de l'application Next.js sur le port 3000...
    start "Atlas Retail Frontend" /D "%~dp0frontend" cmd /k "pnpm run dev"
    powershell -NoProfile -Command "$deadline = (Get-Date).AddSeconds(60); while ((Get-Date) -lt $deadline) { try { $response = Invoke-WebRequest -Uri 'http://127.0.0.1:3000/login' -UseBasicParsing -TimeoutSec 2; if ($response.StatusCode -eq 200) { exit 0 } } catch {}; Start-Sleep -Seconds 1 }; exit 1"
    if errorlevel 1 (
        echo [ERREUR] Le frontend n'a pas repondu sur le port 3000.
        echo Consultez la fenetre "Atlas Retail Frontend" pour lire l'erreur exacte.
        exit /b 1
    )
) else (
    echo Frontend deja disponible sur le port 3000.
)

start "" "http://localhost:3000"
echo.
echo Atlas Retail 360 est disponible sur http://localhost:3000
exit /b 0
