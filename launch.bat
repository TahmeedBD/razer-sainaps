@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required on Windows to run Sainaps.
  pause
  exit /b 1
)

if not exist "packages\server\dist\index.js" (
  echo Build output not found. Run "npm run build" first.
  pause
  exit /b 1
)

node packages\server\dist\index.js --app-window %*
