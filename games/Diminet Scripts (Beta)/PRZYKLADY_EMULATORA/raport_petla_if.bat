@echo off
cls
set /A suma=0
for /L %%i IN (1,1,10) DO (
  set /A suma+=%%i
  echo Przetworzono rekord %%i
)
echo Suma kontrolna: %suma%
if %suma% GTR 50 (
  echo Wynik przekracza 50
)
if %suma% LEQ 50 (
  echo Wynik nie przekracza 50
)
pause
