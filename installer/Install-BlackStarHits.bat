@echo off
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Install-BlackStarHits.ps1"
if errorlevel 1 (
  echo.
  echo La instalacion no se pudo completar.
  pause
)
