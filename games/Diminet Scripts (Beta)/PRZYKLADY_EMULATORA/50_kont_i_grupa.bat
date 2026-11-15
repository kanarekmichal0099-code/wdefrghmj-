@echo off
cls
rem Wszystko poniżej jest symulowane wewnątrz DimiNet.
set "prefix=lab_user_"
set /A created=0
net localgroup Kursanci_LAB /add
for /L %%i IN (1,1,50) DO (
  net user %prefix%%%i DemoOnly123! /add
  net localgroup Kursanci_LAB %prefix%%%i /add
  set /A created+=1
)
echo Utworzono kont: %created%
net user
net localgroup Kursanci_LAB
pause
