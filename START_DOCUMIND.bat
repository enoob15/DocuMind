@echo off
echo ================================================
echo    DocuMind - Complete Startup Script
echo ================================================
echo.

REM Get the script directory
set SCRIPT_DIR=%~dp0

REM Check if Node.js is installed
echo Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo.
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from: https://nodejs.org/
    echo Download the LTS version, install it, then run this script again.
    echo.
    pause
    exit /b 1
)
echo Node.js: OK
node --version

REM Check if Python is installed
echo Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    py --version >nul 2>&1
    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Python is not installed!
        echo Please install Python from: https://www.python.org/downloads/
        echo IMPORTANT: Check "Add Python to PATH" during installation!
        echo.
        pause
        exit /b 1
    )
)
echo Python: OK

echo.
echo ================================================
echo    Installing Dependencies (First Time Only)
echo ================================================
echo.

REM Install backend dependencies
if not exist "%SCRIPT_DIR%backend\node_modules" (
    echo Installing backend dependencies...
    cd /d "%SCRIPT_DIR%backend"
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Failed to install backend dependencies!
        pause
        exit /b 1
    )
    echo Backend dependencies installed!
    echo.
) else (
    echo Backend dependencies already installed.
)

echo.
echo ================================================
echo    Starting DocuMind Servers
echo ================================================
echo.
echo Starting backend server...
echo Starting frontend server...
echo.
echo WAIT 5 SECONDS for servers to start...
echo Then Chrome will open automatically!
echo.

REM Start backend in a new window
start "DocuMind Backend" cmd /k "cd /d "%SCRIPT_DIR%backend" && node server.js"

REM Wait 2 seconds for backend to start
timeout /t 2 /nobreak >nul

REM Start frontend in a new window
start "DocuMind Frontend" cmd /k "cd /d "%SCRIPT_DIR%frontend" && python -m http.server 8080 2>nul || py -m http.server 8080"

REM Wait 3 seconds for frontend to start
timeout /t 3 /nobreak >nul

REM Open browser
echo Opening Chrome...
start chrome http://localhost:8080

echo.
echo ================================================
echo    DocuMind is Now Running!
echo ================================================
echo.
echo Two windows have opened:
echo   1. Backend Server (port 3000)
echo   2. Frontend Server (port 8080)
echo.
echo Chrome should open automatically to:
echo   http://localhost:8080
echo.
echo IMPORTANT: Do NOT close the server windows!
echo.
echo To stop DocuMind:
echo   1. Close Chrome
echo   2. Close both server windows
echo   (Or press Ctrl+C in each window)
echo.
echo Next time, just double-click this script again!
echo.
echo ================================================

pause
