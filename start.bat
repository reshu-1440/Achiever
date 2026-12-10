@echo off
setlocal EnableDelayedExpansion
cd /d "%~dp0"

echo ============================================
echo   Achiever - Preflight Check ^& Launcher
echo ============================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not available in PATH.
    pause
    exit /b 1
)

if not exist ".env" (
    if exist ".env.example" (
        echo [SETUP] .env missing - copying from .env.example...
        copy /y ".env.example" ".env" >nul
    ) else (
        echo [SETUP] .env missing - creating default .env...
        > ".env" echo DATABASE_URL="file:./dev.db"
    )
)

if not exist "node_modules" (
    echo [SETUP] node_modules missing - running npm install...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else if not exist "node_modules\@tailwindcss\postcss" (
    echo [SETUP] Missing frontend CSS plugin - running npm install...
    call npm install
    if errorlevel 1 (
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
)

if not exist "node_modules\.prisma\client" (
    echo [SETUP] Prisma client missing - running prisma generate...
    call npx prisma generate
    if errorlevel 1 (
        echo [ERROR] prisma generate failed.
        pause
        exit /b 1
    )
)

if not exist "prisma\dev.db" (
    echo [SETUP] SQLite database missing - pushing schema ^& seeding...
    call npx prisma db push
    if errorlevel 1 (
        echo [ERROR] prisma db push failed.
        pause
        exit /b 1
    )
    call npm run db:seed
    if errorlevel 1 (
        echo [ERROR] Database seed failed.
        pause
        exit /b 1
    )
)

echo [OK] All prerequisites verified.
echo.
echo   PC URL:    http://localhost:3000
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set "IP=%%a"
    set "IP=!IP: =!"
    echo   Phone URL: http://!IP!:3000  ^(same Wi-Fi^)
)
echo.
echo Starting Achiever server ^(press Ctrl+C to stop^)...
echo.

call npm run dev
if errorlevel 1 (
    echo.
    echo [ERROR] Server exited with an error.
    pause
    exit /b 1
)
exit /b 0
