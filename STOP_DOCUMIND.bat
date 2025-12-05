@echo off
echo ================================================
echo    Stopping DocuMind Servers
echo ================================================
echo.

REM Kill Node.js processes (backend)
echo Stopping backend server...
taskkill /F /FI "WINDOWTITLE eq DocuMind Backend*" >nul 2>&1
taskkill /F /IM node.exe /FI "MEMUSAGE gt 1000" >nul 2>&1

REM Kill Python HTTP server processes (frontend)
echo Stopping frontend server...
taskkill /F /FI "WINDOWTITLE eq DocuMind Frontend*" >nul 2>&1

echo.
echo All DocuMind servers have been stopped.
echo.
echo You can now safely:
echo   - Close any remaining server windows
echo   - Restart DocuMind by running START_DOCUMIND.bat
echo.

timeout /t 3
