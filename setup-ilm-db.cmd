@echo off
setlocal EnableExtensions EnableDelayedExpansion

title ILM - Docker PostgreSQL Setup and Verification

set "PROJECT_DIR=F:\AI Project\ILM"
set "SHADOW_DB=ilm_shadow"

echo.
echo ============================================
echo       ILM DATABASE SETUP AND VERIFY
echo ============================================
echo.

cd /d "%PROJECT_DIR%"
if errorlevel 1 (
    echo [ERROR] Project directory not found:
    echo %PROJECT_DIR%
    exit /b 1
)

if not exist ".env" (
    echo [ERROR] Local .env file is missing.
    echo Configure your local environment before continuing.
    exit /b 1
)

echo [1/6] Checking Docker CLI...
docker --version
if errorlevel 1 (
    echo [ERROR] Docker is not installed or not on PATH.
    echo Install Docker Desktop and restart Windows if required.
    exit /b 1
)

echo.
echo [2/6] Checking Docker Engine...
docker info >nul 2>&1
if errorlevel 1 (
    echo Docker Engine is not running.
    echo Attempting to start Docker Desktop...

    if exist "C:\Program Files\Docker\Docker\Docker Desktop.exe" (
        start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    ) else (
        echo [ERROR] Docker Desktop executable not found.
        exit /b 1
    )

    echo Waiting for Docker Engine...
    set "DOCKER_READY=0"

    for /L %%i in (1,1,60) do (
        docker info >nul 2>&1
        if not errorlevel 1 (
            set "DOCKER_READY=1"
            goto DockerReady
        )
        timeout /t 5 /nobreak >nul
    )

    if "!DOCKER_READY!"=="0" (
        echo [ERROR] Docker Engine did not become ready.
        exit /b 1
    )
)

:DockerReady
echo Docker Engine is available.

echo.
echo [3/6] Starting ILM PostgreSQL...
docker compose up -d postgres
if errorlevel 1 (
    echo [ERROR] Could not start PostgreSQL.
    echo Check: docker compose logs postgres
    exit /b 1
)

echo.
echo [4/6] Waiting for PostgreSQL health...

set "DB_READY=0"

for /L %%i in (1,1,36) do (
    docker compose exec -T postgres pg_isready -U ilm -d ilm >nul 2>&1
    if not errorlevel 1 (
        set "DB_READY=1"
        goto DatabaseReady
    )
    timeout /t 5 /nobreak >nul
)

if "!DB_READY!"=="0" (
    echo [ERROR] PostgreSQL did not become ready.
    echo Check: docker compose logs postgres
    exit /b 1
)

:DatabaseReady
echo PostgreSQL is accepting connections.

echo.
echo [5/6] Checking shadow database...

docker compose exec -T postgres psql -U ilm -d ilm -tAc "SELECT 1 FROM pg_database WHERE datname='%SHADOW_DB%'" > "%TEMP%\ilm_shadow_check.txt"
if errorlevel 1 (
    echo [ERROR] Could not inspect shadow database.
    exit /b 1
)

set "SHADOW_EXISTS="
set /p SHADOW_EXISTS=<"%TEMP%\ilm_shadow_check.txt"
del "%TEMP%\ilm_shadow_check.txt" >nul 2>&1

if not "%SHADOW_EXISTS%"=="1" (
    echo Shadow database is missing. Creating %SHADOW_DB%...
    docker compose exec -T postgres psql -U ilm -d ilm -c "CREATE DATABASE %SHADOW_DB%;"
    if errorlevel 1 (
        echo [ERROR] Shadow database creation failed.
        exit /b 1
    )
) else (
    echo Shadow database already exists. Leaving it unchanged.
)

echo.
echo [6/6] Running Prisma database verification...
call npm run db:verify
if errorlevel 1 (
    echo.
    echo [FAILED] Database verification did not pass.
    exit /b 1
)

echo.
echo Running project tests...
call npm run test
if errorlevel 1 (
    echo.
    echo [FAILED] Tests did not pass.
    exit /b 1
)

echo.
echo ============================================
echo ILM DATABASE VERIFICATION AND TESTS PASSED
echo ============================================
exit /b 0
