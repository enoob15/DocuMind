@echo off
echo ================================================
echo    DocuMind Frontend Server Start
echo ================================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python 'python' command not found, trying 'py'...
    py --version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ERROR: Python is not installed or not in PATH!
        echo.
        echo Please install Python from https://www.python.org/downloads/
        echo Make sure to check "Add Python to PATH" during installation!
        echo.
        pause
        exit /b 1
    )
    set PYTHON_CMD=py
) else (
    set PYTHON_CMD=python
)

echo Python is installed: 
%PYTHON_CMD% --version
echo.

REM Navigate to frontend directory
cd /d "%~dp0"
echo Current directory: %CD%
echo.

REM Check if index.html exists
if not exist "index.html" (
    echo ERROR: index.html not found!
    echo Make sure this script is in the frontend folder.
    echo.
    pause
    exit /b 1
)

echo ================================================
echo    Starting DocuMind Frontend Server
echo ================================================
echo.
echo Frontend will be available at:
echo.
echo    http://localhost:8080
echo.
echo IMPORTANT: 
echo 1. Keep this window open!
echo 2. Make sure the backend is running first!
echo 3. Open Chrome and go to http://localhost:8080
echo.
echo To stop the server, press Ctrl+C
echo ================================================
echo.

REM Start the HTTP server
%PYTHON_CMD% -m http.server 8080
