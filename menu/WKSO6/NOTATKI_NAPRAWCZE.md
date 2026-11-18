# WKSO 6 - notatki do wersji naprawionej

## Zmiany

- Dodano import map dla Three.js, aby GLTFLoader mógł rozwiązać import pakietu `three`.
- Naprawiono reset nowej gry: przywracane są pojazdy, ruch uliczny, piesi, pozycja postaci, kamera i stan świata.
- Naprawiono marker misji, który wcześniej nie usuwał poprzedniej grupy 3D.
- Przeniesiono cele misji poza bryły kolizyjne budynków.
- Wydłużono czas na dotarcie do kryjówki w misji pościgowej i poprawiono obsługę kryjówki.
- Dodano poprawne tworzenie i usuwanie radiowozów po zmianie poziomu poszukiwań.
- Naprawiono przypisywanie modeli GLB: samochód czeka na właściwy model zamiast przyjmować przypadkowy sedan.
- Przeniesiono zaparkowane samochody i trasy ruchu NPC poza budynki.
- Dodano odradzanie postaci po utracie zdrowia.
- Uszkodzenia auta ograniczają jego osiągi; HUD pokazuje stan pojazdu.
- Garaż zatrzymuje symulację, czyści wejście klawiatury i wybiera wolne miejsce odbioru samochodu.
- Zabezpieczono zapis przed niepoprawnymi danymi i błędami LocalStorage.
- Ustawienia w menu nie nadpisują już zapisanej pozycji gracza.
- Dodano `URUCHOM.bat` dla Windows.

## Sprawdzenia

- Składnia modułu JavaScript: `node --check` przechodzi.
- Identyfikatory HTML: bez duplikatów; wszystkie odwołania `el('...')` mają odpowiadające elementy.
- Wszystkie wymagane pliki modeli GLB istnieją i mają poprawny nagłówek GLB 2.0.
- Przetestowano geometrycznie pozycje startowe ruchu ulicznego i segmenty tras względem prostokątów kolizji budynków: bez przecięć w sprawdzonych punktach.

## Ograniczenie weryfikacji

Nie udało się wykonać pełnego testu interaktywnego w Chromium w tym środowisku: przeglądarka blokuje nawigację do lokalnego serwera błędem `ERR_BLOCKED_BY_ADMINISTRATOR`. Kod został sprawdzony statycznie, ale nie potwierdzam, że każda ścieżka rozgrywki działa bezbłędnie na każdym komputerze.


## Dodatkowa aktualizacja: sterowanie i wydajność

- Naprawiono kierunek ruchu postaci: W/strzałka w górę prowadzi w stronę, w którą patrzy kamera; ruch boczny jest względem kamery, a prędkość po przekątnej pozostaje znormalizowana.
- Dodano obsługę strzałek jako alternatywy dla WASD, zarówno pieszo, jak i w samochodzie.
- Poprawiono hamowanie i cofanie: naciśnięcie S podczas jazdy do przodu najpierw wytraca prędkość, a dopiero po zatrzymaniu uruchamia wsteczny.
- Poprawiono hamulec ręczny, skręt zależny od prędkości i obrót przednich kół.
- Naprawiono ESC: zamyka mapę lub garaż, a w trakcie gry przełącza pauzę.
- Dodano czyszczenie wejścia przy utracie fokusu/karty i po utracie Pointer Lock; dodano komunikat przy błędzie Pointer Lock.
- Zmniejszono czułość kamery i poprawiono płynność zoomu.
- Limit FPS faktycznie ogranicza teraz częstotliwość renderowania zamiast jedynie obcinać krok symulacji.

## Kontrola tej aktualizacji

- `node --check` dla wyodrębnionego modułu JavaScript: przechodzi.
- Kontrola identyfikatorów HTML: 41 identyfikatorów, bez duplikatów; wszystkie 39 używane identyfikatory `el(...)` istnieją.
- Sprawdzono matematycznie kierunek ruchu dla kilku kątów kamery: wektor W jest przeciwny do wektora położenia kamery, czyli prowadzi w stronę widoku.
- Test interaktywny w Chromium nie został ukończony: środowisko blokuje lokalne adresy przeglądarki błędem `ERR_BLOCKED_BY_ADMINISTRATOR`. Nie potwierdzam zatem pełnego testu sterowania w działającej sesji gry.


## Aktualizacja: prowadzenie pojazdów, kolizje, kampania i sklepy

- Przebudowano sterowanie samochodem: płynnie wygładzany kąt skrętu, mniejszy kąt kół przy dużej prędkości, odrębne hamowanie i wsteczny, poprawiony skręt podczas cofania oraz osobny hamulec ręczny.
- Rozdzielono aktualizację pojazdów, rozwiązywanie kolizji i tworzenie radiowozów. Zderzenie nie modyfikuje już tablicy samochodów w trakcie iterowania po niej.
- Dodano ograniczoną czasowo obsługę kontaktu auta gracza z radiowozem i ruchem ulicznym, odsuwanie pojazdów oraz ograniczenie uszkodzeń przy wielokrotnym kontakcie.
- Policja zwalnia przy dojeżdżaniu do celu, a kolizja radiowozu z autem gracza nie wywołuje kolejnego poziomu poszukiwań.
- Dodano cztery widoczne sklepy z interakcją F: Market Vice 24/7, Moda Neon, Cafe Neon i Warsztat Malina.
- Dodano przekąski i napoje, trzy stroje do odblokowania, naprawę pojazdu i maksymalnie dwa ulepszenia silnika. Stroje i ulepszenia zapisują się w profilu.
- Rozszerzono kampanię z 10 do 15 misji o wątek Rika, Marleny i Bolo przeciw planom dewelopera Wiktora Wrony. Nowe misje zawierają cele dojazdu samochodem i rozmowy w sklepach.
- Zachowano zgodność z poprzednim zapisem: zapis z ukończonymi pierwszymi 10 misjami przechodzi do nowego rozdziału.

## Kontrola tej aktualizacji

- `node --check` dla modułu JavaScript: przechodzi.
- HTML: brak zduplikowanych identyfikatorów; wszystkie użycia `el('...')` mają odpowiadające elementy.
- Sprawdzono definicje czterech sklepów, funkcji zakupów, zapisu strojów i tuningu oraz nowych misji.
- Próba uruchomienia w Chromium została zablokowana przez środowisko: `ERR_BLOCKED_BY_ADMINISTRATOR` przy nawigacji do lokalnego serwera. Nie potwierdzam pełnego testu interaktywnego.


## Poprawka: czarny ekran

- Przyczyna: funkcja `tick()` była zdefiniowana, ale nie została uruchomiona na starcie. Nie wykonywał się `renderer.render(scene, camera)`, więc scena 3D pozostawała czarna.
- Naprawa: po skonfigurowaniu zdarzeń ustawiany jest znacznik czasu i wywoływane `requestAnimationFrame(tick)`. Dalsze klatki są już planowane wewnątrz `tick()`.
- Weryfikacja: kontrola składni modułu i sprawdzenie, że inicjalizacja pętli występuje dokładnie raz. Test przeglądarkowy wykonywany osobno.


## Poprawka: sterowanie nie reagowało

- Przyczyna: listenery `keydown` i `keyup` odwoływały się do `GAME_KEYS`, ale w poprzednim pliku ta zmienna nie była zdefiniowana. Powodowało to `ReferenceError` przy każdym naciśnięciu klawisza, zanim stan wejścia został zapisany.
- Naprawa: dodano jawny `Set` klawiszy sterowania: WASD, strzałki, Shift, Spacja, E, F, M i Escape. Stan klawisza jest ustawiany w obsłudze `keydown` i czyszczony w `keyup`; wcześniejsze czyszczenie przy utracie fokusu i zmianie pointer lock pozostaje aktywne.
- Test: `node --check` dla modułu JavaScript przechodzi. Osobny test listenerów potwierdził, że 11 klawiszy ruchu/jazdy ustawia się na `keydown` i poprawnie wraca do `false` na `keyup`.
- Ograniczenie: test pełnej sesji w przeglądarce nie został wykonany w tym środowisku.
