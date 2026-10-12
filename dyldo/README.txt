DYLDO AI — lokalny chatbot frontendowy
======================================

Szybki start (Windows)
1. Rozpakuj folder w wybrane miejsce.
2. Kliknij dwukrotnie: Uruchom-Dyldo-AI.bat
3. Strona otworzy się pod adresem http://localhost:8000
4. Kliknij „Uruchom model”. Przy pierwszym uruchomieniu model i biblioteka zostaną pobrane z internetu.
5. Poczekaj na komunikat „Model gotowy” i pisz do asystenta.

Wymagania
- Aktualny Google Chrome lub Microsoft Edge z obsługą WebGPU.
- Python 3 (skrypt .bat używa `py` lub `python` wyłącznie do uruchomienia prostego serwera statycznych plików).
- Internet przy pierwszym uruchomieniu, żeby pobrać bibliotekę i pliki modelu.
- Wolna pamięć RAM/VRAM. Model 1B jest mniejszy; model 3B może odpowiadać lepiej, ale potrzebuje więcej zasobów.

Prywatność i ograniczenia
- Wnioskowanie modelu odbywa się na komputerze użytkownika przez WebLLM i WebGPU; nie ma własnego backendu ani klucza API.
- Przy pierwszym uruchomieniu pliki modelu są pobierane z zewnętrznych serwerów. Po pobraniu mogą być używane z pamięci podręcznej przeglądarki, ale nie należy traktować tego jako gwarancji działania offline w każdej konfiguracji.
- Historia rozmów jest zapisywana w localStorage tej przeglądarki. Przycisk pobierania eksportuje bieżącą rozmowę jako plik TXT.
- Jakość odpowiedzi zależy od modelu. To niewielki model lokalny, więc może popełniać błędy.
- Jeżeli `localhost:8000` jest zajęty, zamknij inne procesy korzystające z tego portu lub zmień port `8000` w pliku .bat i w otwieranym adresie.

Pliki
- index.html — cała aplikacja: interfejs, logika i integracja z WebLLM.
- Uruchom-Dyldo-AI.bat — uruchamia statyczny serwer na komputerze Windows.
