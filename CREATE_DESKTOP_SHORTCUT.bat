@echo off
echo ================================================
echo    Creating DocuMind Desktop Shortcut
echo ================================================
echo.

REM Get the current directory (where START_DOCUMIND.bat is)
set SCRIPT_DIR=%~dp0

REM Get the desktop path
set DESKTOP=%USERPROFILE%\Desktop

REM Create a VBScript to make the shortcut
echo Set oWS = WScript.CreateObject("WScript.Shell") > CreateShortcut.vbs
echo sLinkFile = "%DESKTOP%\DocuMind.lnk" >> CreateShortcut.vbs
echo Set oLink = oWS.CreateShortcut(sLinkFile) >> CreateShortcut.vbs
echo oLink.TargetPath = "%SCRIPT_DIR%START_DOCUMIND.bat" >> CreateShortcut.vbs
echo oLink.WorkingDirectory = "%SCRIPT_DIR%" >> CreateShortcut.vbs
echo oLink.Description = "Start DocuMind Document Analyzer" >> CreateShortcut.vbs
echo oLink.IconLocation = "%SystemRoot%\System32\shell32.dll,13" >> CreateShortcut.vbs
echo oLink.Save >> CreateShortcut.vbs

REM Run the VBScript
cscript //nologo CreateShortcut.vbs

REM Delete the temporary VBScript
del CreateShortcut.vbs

echo.
echo ✓ Desktop shortcut created successfully!
echo.
echo You can now start DocuMind by:
echo   - Double-clicking "DocuMind" on your Desktop
echo   OR
echo   - Double-clicking START_DOCUMIND.bat in this folder
echo.

timeout /t 5
