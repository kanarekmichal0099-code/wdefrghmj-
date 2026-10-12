@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo =========================================
echo              DYLDO AI
echo =========================================
echo Uruchamiam lokalny serwer plikow strony...
echo Nie jest to backend AI. Model pracuje w przegladarce.
echo Adres: http://localhost:8000
echo Zamknij to okno, aby zatrzymac serwer.
echo.
start "Dyldo AI" http://localhost:8000
where py >nul 2>nul
if %errorlevel%==0 (
  py -m http.server 8000
) else (
  python -m http.server 8000
)
pause
