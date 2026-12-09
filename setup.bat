@echo off
setlocal
cd /d "%~dp0"

echo ============================================
echo   Achiever - First-Time Project Setup
echo ============================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and re-run setup.bat.
    pause
    exit /b 1
)

where npm >nul 2>&1
if errorlevel 1 (
    echo [ERROR] npm is not available in PATH.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VER=%%v
echo [OK] Found Node.js %NODE_VER%

if not exist ".env" (
    if exist ".env.example" (
        echo [1/5] Creating .env from .env.example...
        copy /y ".env.example" ".env" >nul
    ) else (
        echo [1/5] Creating default .env...
        > ".env" echo DATABASE_URL="file:./dev.db"
    )
) else (
    echo [1/5] .env already exists.
)

echo [2/5] Installing npm dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
)

echo [3/5] Generating Prisma client...
call npx prisma generate
if errorlevel 1 (
    echo [ERROR] prisma generate failed.
    pause
    exit /b 1
)

echo [4/5] Creating/updating SQLite database schema...
call npx prisma db push
if errorlevel 1 (
    echo [ERROR] prisma db push failed.
    pause
    exit /b 1
)

echo [5/5] Seeding roadmap and starter data...
call npm run db:seed
if errorlevel 1 (
    echo [ERROR] Database seed failed.
    pause
    exit /b 1
)

echo.
echo ============================================
echo   Setup complete! Run start.bat to launch.
echo ============================================
pause
exit /b 0
