@echo off
rem Logs in if needed, registers the app once, checks it, deploys it and installs it.
rem Stops at the first error. Safe to run again: finished steps are skipped or repeated harmlessly.
rem Run from PowerShell or cmd, not Git Bash (Forge deletes the saved login there).
cd /d "%~dp0"

echo.
echo === 1 of 6: Login
call forge.cmd whoami >nul 2>nul
if errorlevel 1 call forge.cmd login
call forge.cmd whoami
if errorlevel 1 goto failed

echo.
echo === 2 of 6: Build the screens
call npm.cmd run build
if errorlevel 1 goto failed

echo.
echo === 3 of 6: Register the app
findstr /c:"REPLACE-WITH-YOUR-APP-ID" manifest.yml >nul
if errorlevel 1 (
  echo Already registered.
) else (
  call forge.cmd register decision-keeper
  if errorlevel 1 goto failed
)

echo.
echo === 4 of 6: Check the app
call forge.cmd lint
if errorlevel 1 goto failed

echo.
echo === 5 of 6: Deploy to development
call forge.cmd deploy
if errorlevel 1 goto failed

echo.
echo === 6 of 6: Install on Jira, then Confluence
call forge.cmd install --demo-site --product Jira
if errorlevel 1 goto failed
call forge.cmd install --demo-site --product Confluence
if errorlevel 1 goto failed

echo.
echo ALL DONE
exit /b 0

:failed
echo.
echo STOPPED: the step above failed. Go back to Claude and say "it stopped".
exit /b 1
