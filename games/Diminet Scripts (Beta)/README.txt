DIMINET SCRIPTS — KOŃSKI TROJAN AI
=================================

PLIKI
- index.html — cała aplikacja: kurs CMD/BAT, emulator, sprawdziany, postępy i Koński Trojan AI.
- horse.webp — grafika konia używana jako logo, maskotka i ikona okna AI.
- START_DIMINET_AI.bat — otwiera stronę w domyślnej przeglądarce.
- INSTRUKCJE_KONIA/instrukcje_konia.js — edytowalne instrukcje i osobne zasady streszczania odpowiedzi Końskiego Trojana.

ARCHITEKTURA AI
- WebLLM + WebGPU, uruchamiane bezpośrednio w karcie przeglądarki.
- Bez Ollamy, Pythona, lokalnego serwera aplikacji i endpointów API.
- Tekst rozmowy i generowanie odpowiedzi pozostają w przeglądarce.
- Pierwsze uruchomienie wymaga internetu do pobrania biblioteki WebLLM oraz wybranego modelu.
- Pobrany model jest przechowywany w pamięci podręcznej przeglądarki; kolejne uruchomienia mogą korzystać z lokalnej kopii.

PIERWSZE URUCHOMIENIE
1. Wypakuj cały folder ZIP.
2. Uruchom START_DIMINET_AI.bat albo otwórz index.html w aktualnym Chrome lub Edge.
3. Pojawi się pytanie, czy włączyć tryb AI.
4. Po wybraniu „Włącz tryb AI” model zostanie załadowany. „Nie teraz” zamyka okno i nie pobiera modelu.
5. Możesz też w dowolnej chwili napisać pytanie w małym polu pod koniem. Pierwsze pytanie uruchomi wybrany model, jeśli nie został jeszcze załadowany.

MODELE
- SmolLM2 360M — najlżejszy wariant, ustawiany domyślnie na telefonach i urządzeniach o małej pamięci.
- Qwen2.5 0.5B — mały model ogólnego przeznaczenia.
- Qwen2.5 Coder 0.5B — mały model do pytań o kod CMD/BAT.
- Llama 3.2 1B — wariant zrównoważony.
- Llama 3.2 3B — dla mocniejszych urządzeń.

ZMIANA MODELU
Wybierz inny model z listy i kliknij „Zmień model”. Poprzedni model zostanie zwolniony z pamięci GPU przed załadowaniem następnego.

ZACHOWANIE KOŃSKIEGO
- Chat zaczyna się pusty, bez zaprogramowanej wiadomości powitalnej.
- Stare, losowe wypowiedzi maskotki są wyłączone.
- Podczas obu etapów generowania koń pokazuje „Myślę...”.
- AI pracuje w dwóch przebiegach: najpierw tworzy pełną odpowiedź roboczą, a następnie ten sam model streszcza ją dla użytkownika.
- Streszczenie ma zwykle 1–2 zdania, ale może być dłuższe, gdy wymaga tego poprawność lub jasność. Odpowiedź nie jest mechanicznie obcinana po drugim zdaniu.
- Dłuższa odpowiedź pozostaje w dymku proporcjonalnie dłużej.
- Pole pod koniem wysyła pytania do tego samego lokalnego modelu.

WYMAGANIA I OGRANICZENIA
- Aktualny Chrome lub Edge z działającym WebGPU.
- Wystarczająca pamięć RAM i pamięć GPU dla wybranego modelu.
- Małe modele są lżejsze, ale zwykle słabsze w rozumowaniu i kodowaniu.
- Pierwsze pobranie biblioteki i wag modelu wymaga internetu. Sama inferencja po załadowaniu modelu odbywa się lokalnie.
- Plik HTML nie uruchamia modelu na urządzeniach bez obsługi WebGPU.
- Nie testowano jeszcze rzeczywistego generowania odpowiedzi na telefonie; dobór modelu dla telefonu jest ustawieniem ostrożnym, a nie gwarancją wydajności na każdym urządzeniu.

DANE LOKALNE
Postępy kursu i historia rozmów są zapisywane w localStorage. Wyczyść rozmowę w zakładce Koński AI, aby usunąć historię rozmowy z tej przeglądarki.


EDYCJA INSTRUKCJI KOŃSKIEGO TROJANA
1. Otwórz folder INSTRUKCJE_KONIA.
2. Edytuj plik instrukcje_konia.js w Notatniku lub VS Code.
3. Pole „system” określa rolę, wiedzę i zachowanie Końskiego Trojana.
4. Pole „summary” określa, jak ma skracać pełną odpowiedź do krótkiego komunikatu.
5. Zapisz plik i odśwież stronę. Nie zmieniaj nazwy folderu ani pliku.

Uwaga: odpowiedź powstaje w dwóch przebiegach tego samego modelu. To lepiej zapobiega obcinaniu tekstu, ale może wydłużyć generowanie, szczególnie na telefonach i przy najmniejszych modelach.


EMULATOR CMD/BAT — ROZSZERZONE OPERACJE
======================================
Emulator ma własne, wirtualne konta, grupy, katalogi i pliki. Wszystkie operacje są symulowane w przeglądarce; nie zmieniają prawdziwych kont Windows ani plików na dysku.

Nowe i rozszerzone komendy:
- SET /A: przypisanie, +=, -=, *=, /=, %= oraz ++ i --.
- IF: bloki wieloliniowe z nawiasami, np. IF %liczba% GTR 10 ( ... ).
- MD / MKDIR i RD / RMDIR: wirtualne katalogi.
- COPY, MOVE, REN: kopiowanie, przenoszenie i zmiana nazwy wirtualnych plików.
- DEL / ERASE, TYPE, DIR i FINDSTR: zarządzanie i przeglądanie wirtualnych plików.
- NET USER: tworzenie, podgląd, dezaktywacja i usuwanie fikcyjnych kont.
- NET LOCALGROUP: tworzenie fikcyjnych grup oraz dodawanie/usuwanie ich członków.
- FOR /L: pętle liczbowe, w tym wieloliniowe bloki poleceń. Można łączyć pętle z kontami, grupami, licznikami i warunkami.

Nowe presety w emulatorze:
- „FOR /L: utwórz 50 kont” — tworzy 50 kont testowych oraz grupę Kursanci_LAB, a następnie dodaje do niej wszystkie nowe konta.
- „Operacje na plikach i katalogach” — pokazuje katalogi, przekierowanie ECHO, COPY, TYPE, FINDSTR, REN i DIR.
- „Raport: pętla, licznik i IF” — liczy wartości w pętli i wybiera wynik przez warunki.

Przykładowy skrypt tworzący 50 kont:

@echo off
set "prefix=lab_user_"
set /A created=0
net localgroup Kursanci_LAB /add
for /L %%i IN (1,1,50) DO (
  net user %prefix%%%i DemoOnly123! /add
  net localgroup Kursanci_LAB %prefix%%%i /add
  set /A created+=1
)
echo Utworzono kont: %created%
net localgroup Kursanci_LAB

Uwagi:
- Emulator ma limit 5000 kroków na uruchomienie oraz limit 250 kont laboratoryjnych poza kontami startowymi.
- Hasła przekazane do NET USER nie są zapisywane przez emulator.
- Pliki i katalogi istnieją tylko w pamięci symulacji i nie są zapisywane na prawdziwym dysku.
- Emulator nie jest pełnym interpreterem Windows CMD. Obsługuje wymienione polecenia edukacyjne; nierozpoznane polecenia są pomijane z ostrzeżeniem.


DESIGN DUO + NAGRODY (nowość)
=============================
- Jasny, zaokrąglony design w stylu Duolingo (zielone przyciski 3D, kolorowe odpowiedzi).
- Poprawna odpowiedź: particle (konfetti, gwiazdki), pływające +XP i +gemy, dźwięk.
- Serie 3/5/8/10/15/20 poprawnych z rzędu: baner z płomieniem, deszcz konfetti i bonus gemów.
- Losowa skrzynia z gemami (ok. 15% poprawnych odpowiedzi).
- Koniec lekcji: pełnoekranowe podsumowanie (XP, czas, celność, gemy).
- Koniec sprawdzianu: ekran wyniku z gemami; nowy poziom: baner i konfetti.
- Zakładka Postępy: Liga tygodnia z rankingiem (Ty vs boty).
- Gemy zapisują się w localStorage razem z postępami.
