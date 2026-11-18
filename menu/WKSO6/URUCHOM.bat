@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 goto use_py
where python >nul 2>&1
if errorlevel 1 goto no_python
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8080"
python -m http.server 8080
goto end
:use_py
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:8080"
py -m http.server 8080
goto end
:no_python
echo Nie znaleziono Pythona. Zainstaluj Python lub uruchom recznie: npx serve .
pause
:end
