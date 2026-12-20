@echo off
title The Lantern in the Dark
cd /d "%~dp0"
where powershell.exe >nul 2>nul
if errorlevel 1 (
  echo PowerShell non trovato. Windows PowerShell e normalmente incluso in Windows.
  pause
  exit /b 1
)
powershell.exe -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0avvia-gioco.ps1"
if errorlevel 1 pause
