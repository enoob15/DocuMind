@echo off
echo ================================================
echo    DocuMind Backend Setup and Start
echo ================================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    echo Download the LTS version and run this script again.
    echo.
    pause
    exit /b 1
)

echo Node.js is installed: 
node --version
echo.

REM Navigate to backend directory
cd /d "%~dp0"
echo Current directory: %CD%
echo.

REM Check if package.json exists
if not exist "package.json" (
    echo ERROR: package.json not found!
    echo Make sure this script is in the backend folder.
    echo.
    pause
    exit /b 1
)

REM Install dependencies if node_modules doesn't exist
if not exist "node_modules" (
    echo Installing dependencies...
    echo This may take a few minutes on first run...
    echo.
    call npm install
    if %errorlevel% neq 0 (
        echo.
        echo ERROR: Failed to install dependencies!
        echo.
        pause
        exit /b 1
    )
    echo.
    echo Dependencies installed successfully!
    echo.
) else (
    echo Dependencies already installed.
    echo.
)

echo ================================================
echo    Starting DocuMind Backend Server
echo ================================================
echo.
echo Backend server will start on http://localhost:3000
echo.
echo IMPORTANT: Keep this window open!
echo The backend must run for the app to work.
echo.
echo To stop the server, press Ctrl+C
echo ================================================
echo.

REM Start the server
node server.js
