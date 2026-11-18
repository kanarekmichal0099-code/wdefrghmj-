# WKSO 6: Vice Karczew

Grywalna gra 3D w przeglądarce, napisana w HTML, CSS i JavaScript z Three.js.

## Uruchomienie

1. Rozpakuj całe archiwum do jednego folderu.
2. Otwórz terminal w folderze zawierającym `index.html`.
3. Uruchom `py -m http.server 8080`.
4. Otwórz `http://localhost:8080` w aktualnym Chrome lub Edge.

Gra ładuje Three.js z CDN, więc podczas uruchamiania wymagane jest połączenie z internetem. Modele samochodów są lokalnie w folderze `models/`.

## Sterowanie

- `WASD` lub `strzałki` - poruszanie postacią i prowadzenie pojazdu (ruch pieszo względem kierunku kamery)
- `Mysz` - kamera
- `Shift` - sprint
- `E` - wejście do auta / wyjście po zatrzymaniu
- `F` - sklepy, warsztat, garaż, salon samochodowy lub kryjówka
- `Spacja` - hamulec ręczny
- `S` / `↓` podczas jazdy do przodu - wytracanie prędkości, następnie wsteczny
- `M` - mapa
- `Esc` - pauza
- Kółko myszy - przybliżenie/oddalenie kamery
- `Esc` - pauza; w mapie, garażu lub sklepie zamyka aktualne okno

## Zawartość

- otwarte miasto Vice Karczew, dzielnice, port, lotnisko, plaża i molo
- autorska kampania składająca się z 15 misji, w tym nowy wątek o planach dewelopera Wiktora Wrony
- ruch uliczny, piesi, policja i poziom poszukiwań
- garaż, salon i 12 typów pojazdów
- cztery punkty usługowe: Market Vice 24/7, Moda Neon, Cafe Neon i Warsztat Malina
- zakupy jedzenia i napojów, zmiana strojów, naprawy oraz dwupoziomowe ulepszenie silnika
- płynniejszy model jazdy, hamowanie przed zmianą kierunku oraz oddzielna obsługa kolizji i pościgów policji
- cykl dnia i nocy, pogoda, światła samochodów
- zapis postępu, pieniędzy, samochodów i ustawień w LocalStorage
- HUD, mapa, prędkościomierz, kondycja postaci i stan auta

## Zapis i uwagi

Zapis jest przechowywany w LocalStorage przeglądarki na danym urządzeniu i profilu. Usunięcie danych witryny usuwa również zapis gry. Projekt używa zewnętrznego CDN dla Three.js, dlatego nie jest całkowicie offline.

## Poprawka sterowania klawiaturą

Wersja po poprawce deklaruje jawny zestaw `GAME_KEYS` dla WASD, strzałek, Shift, Spacji, E, F, M i Escape. W poprzedniej paczce listenery `keydown` i `keyup` używały niezdefiniowanej zmiennej `GAME_KEYS`, przez co każde naciśnięcie klawisza kończyło się `ReferenceError`, zanim wejście trafiło do symulacji.

## Poprawka czarnego ekranu

Pętla renderowania (`tick`) jest uruchamiana przez `requestAnimationFrame` przy starcie modułu. Bez tego scena 3D nie renderowała klatek.
