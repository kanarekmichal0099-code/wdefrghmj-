@echo off
cls
md raporty
echo Raport rozpoczęty > raporty/plan.txt
copy lista.txt raporty
type raporty/lista.txt
findstr Oskar raporty/lista.txt
dir raporty
ren raporty/lista.txt uczestnicy.txt
type raporty/uczestnicy.txt
pause
