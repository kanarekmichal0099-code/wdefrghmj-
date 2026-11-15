@echo off
setlocal
cd /d "%~dp0"
title DimiNet Scripts - Local AI
if not exist "%~dp0index.html" (
  echo Nie znaleziono index.html.
  pause
  exit /b 1
)
if not exist "%~dp0horse.webp" (
  echo Nie znaleziono horse.webp. Wypakuj caly folder ZIP.
  pause
  exit /b 1
)
if not exist "%~dp0INSTRUKCJE_KONIA\instrukcje_konia.js" (
  echo Nie znaleziono instrukcji Końskiego Trojana.
  echo Wypakuj caly folder ZIP, lacznie z folderem INSTRUKCJE_KONIA.
  pause
  exit /b 1
)
start "" "%~dp0index.html"
exit /b 0
