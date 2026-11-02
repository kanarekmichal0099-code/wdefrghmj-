REKLAMY LOKALNE - PTaka ODKLIKAĆ BILLION EDITION

Działa BEZ PHP, BEZ serwera i bez internetu. Otwórz index.html normalnie w przeglądarce.

JAK DODAĆ FILM:
1. Skopiuj film do tego folderu ads/.
2. Otwórz plik ads.js w Notatniku lub VS Code.
3. Wpisz dokładną nazwę pliku w tablicy PTAKA_ADS, np.:

   window.PTAKA_ADS = [
     'reklama-01.mp4',
     'moja reklama.webm',
   ];

4. Zapisz ads.js i odśwież index.html w przeglądarce.

WAŻNE:
- Podawaj same nazwy plików, bez "ads/" i bez ścieżek.
- Wielkość liter i rozszerzenie muszą zgadzać się z nazwą pliku.
- Obsługiwane rozszerzenia: MP4, WebM, OGV, OGG, M4V, MOV.
- Najlepsza zgodność w Chrome/Edge: MP4 (H.264/AAC) lub WebM (VP8/VP9).
- Nowe filmy dodane do folderu wymagają dopisania nazwy w ads.js i odświeżenia gry.
- Gra losuje reklamę z listy i stara się nie powtarzać tej samej dwa razy z rzędu.
- Nagroda: 25% aktualnej gotówki po obejrzeniu całego filmu.
- Przycisk nagrody odświeża się 60 sekund po odebraniu nagrody.

Ograniczenie przeglądarki: strona uruchomiona lokalnie nie może sama wylistować
zawartości folderu. Dlatego lista nazw jest ręczna. Nie jest potrzebny żaden backend.
