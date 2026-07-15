/**
 * Z Crypt - Główny silnik aplikacji
 * Architektura obiektowa, bez zewnętrznych zależności.
 */

class ZCryptApp {
    constructor() {
        // Konfiguracja i Stan Aplikacji
        this.version = "1.1.0";
        this.startTime = Date.now();
        this.operationCount = 0;
        this.logs = [];
        this.history = [];
        this.undoStack = [];
        this.redoStack = [];
        this.settings = {
            theme: 'theme-cyber',
            toastDuration: 3000
        };

        // Cache elementów DOM
        this.dom = {
            splash: document.getElementById('splash-screen'),
            startBtn: document.getElementById('start-btn'),
            appContainer: document.getElementById('app-container'),
            statusBar: document.getElementById('status-bar'),
            menuBtns: document.querySelectorAll('.menu-btn'),
            panels: document.querySelectorAll('.panel'),
            inputText: document.getElementById('input-text'),
            outputText: document.getElementById('output-text'),
            keyInput: document.getElementById('key-input'),
            toastContainer: document.getElementById('toast-container'),
            logsContainer: document.getElementById('logs-container'),
            loadingScreen: document.getElementById('loading-screen'),
            progressBar: document.getElementById('progress-bar'),
            progressPercent: document.getElementById('progress-percent'),
            contextMenu: document.getElementById('context-menu'),
            fileInput: document.getElementById('file-input'),
            imageFileInput: document.getElementById('image-file-input'),
            imageCanvas: document.getElementById('image-canvas'),
            imageStatus: document.getElementById('image-status'),
            imageKeyInput: document.getElementById('image-key-input'),
            imageProgressWrapper: document.getElementById('image-progress-wrapper'),
            imageProgressBar: document.getElementById('image-progress-bar'),
            imageProgressPercent: document.getElementById('image-progress-percent'),
            themeSelect: document.getElementById('theme-select'),
            dropZone: document.getElementById('drop-zone'),
            copyKeyBtn: document.getElementById('btn-copy-key')
        };

        this.currentImageData = null;
        this.currentImageName = '';

        this.init();
    }

    /** Inicjalizacja nasłuchiwaczy i stanu startowego */
    init() {
        this.logEvent("Start programu");
        
        // Ekran startowy
        if (this.dom.startBtn) {
            this.dom.startBtn.addEventListener('click', () => {
                if (this.dom.splash) {
                    this.dom.splash.style.opacity = '0';
                }
                setTimeout(() => {
                    if (this.dom.splash) {
                        this.dom.splash.classList.add('hidden');
                    }
                    if (this.dom.appContainer) {
                        this.dom.appContainer.classList.remove('hidden');
                    }
                    if (this.dom.statusBar) {
                        this.dom.statusBar.classList.remove('hidden');
                    }
                    this.logEvent("Uruchomiono interfejs główny");
                }, 500);
            });
        }

        // Nawigacja
        this.dom.menuBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchPanel(e.target.dataset.target));
        });

        // Eventy Przycisków Akcji
        document.getElementById('btn-encrypt').addEventListener('click', () => this.processData('encrypt'));
        document.getElementById('btn-decrypt').addEventListener('click', () => this.processData('decrypt'));
        document.getElementById('btn-clear').addEventListener('click', () => this.clearAll());
        document.getElementById('btn-copy').addEventListener('click', () => this.copyToClipboard(this.dom.outputText.value, 'Wynik skopiowany!'));
        this.dom.copyKeyBtn.addEventListener('click', () => this.copyToClipboard(this.dom.keyInput.value, 'Klucz skopiowany do schowka!'));
        document.getElementById('btn-save').addEventListener('click', () => this.saveFile());
        document.getElementById('btn-load').addEventListener('click', () => this.dom.fileInput.click());
        document.getElementById('btn-undo').addEventListener('click', () => this.undo());
        document.getElementById('btn-redo').addEventListener('click', () => this.redo());
        
        // Logi
        document.getElementById('btn-export-logs').addEventListener('click', () => this.exportLogs());
        document.getElementById('btn-clear-logs').addEventListener('click', () => this.clearLogs());

        // Ustawienia
        this.dom.themeSelect.addEventListener('change', (e) => this.changeTheme(e.target.value));

        // Pliki - Drag & Drop
        this.setupDragAndDrop();
        this.dom.fileInput.addEventListener('change', (e) => this.handleFileUpload(e.target.files[0]));
        this.setupImageControls();

        // Inputy - Aktualizacja statusu
        this.dom.inputText.addEventListener('input', () => {
            this.updateStatusBar();
            this.saveState(); // Zapis do Undo
        });

        // Skróty klawiszowe i menu kontekstowe
        this.setupShortcuts();
        this.setupContextMenu();

        // Licznik czasu pracy
        setInterval(() => this.updateUptime(), 1000);
        
        this.saveState(); // Inicjalny stan dla Undo
    }

    /** Przełączanie paneli roboczych */
    switchPanel(targetId) {
        this.dom.panels.forEach(p => {
            p.classList.remove('active');
            p.classList.add('hidden');
        });
        this.dom.menuBtns.forEach(b => b.classList.remove('active'));

        const targetPanel = document.getElementById(targetId);
        const targetButton = document.querySelector(`[data-target="${targetId}"]`);

        if (targetPanel) {
            targetPanel.classList.remove('hidden');
            targetPanel.classList.add('active');
        }
        if (targetButton) {
            targetButton.classList.add('active');
        }

        this.logEvent(`Przełączono widok: ${targetId}`);
    }

    /** Zmiana motywu CSS */
    changeTheme(newTheme) {
        document.body.className = newTheme;
        this.settings.theme = newTheme;
        this.showToast(`Zmieniono motyw na: ${newTheme}`);
        this.logEvent(`Zmiana motywu: ${newTheme}`);
    }

    /** System powiadomień typu Toast */
    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.innerText = message;
        this.dom.toastContainer.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'slideIn 0.3s ease-out reverse forwards';
            setTimeout(() => toast.remove(), 300);
        }, this.settings.toastDuration);
    }

    /** Rejestrowanie logów i historii operacji */
    logEvent(message) {
        const now = new Date();
        const timeStr = now.toLocaleTimeString();
        const logStr = `[${timeStr}] ${message}`;
        
        this.logs.push(logStr);
        this.history.unshift(logStr); // Najnowsze na górze

        const logEl = document.createElement('div');
        logEl.className = 'log-entry';
        logEl.innerHTML = `<span class="log-time">${timeStr}</span> ${message}`;
        this.dom.logsContainer.prepend(logEl);
    }
    
    clearLogs() {
        this.logs = [];
        this.dom.logsContainer.innerHTML = '';
        this.showToast('Logi wyczyszczone');
    }

    exportLogs() {
        this.downloadFile('zcrypt_logs.txt', this.logs.join('\n'));
    }

    /** Mechanizm Undo / Redo */
    saveState() {
        const state = {
            input: this.dom.inputText.value,
            output: this.dom.outputText.value,
            key: this.dom.keyInput.value
        };
        // Unikanie duplikatów
        if (this.undoStack.length === 0 || JSON.stringify(this.undoStack[this.undoStack.length - 1]) !== JSON.stringify(state)) {
            this.undoStack.push(state);
            this.redoStack = []; // Czyszczenie redo po nowej akcji
        }
    }

    undo() {
        if (this.undoStack.length > 1) {
            this.redoStack.push(this.undoStack.pop());
            const previousState = this.undoStack[this.undoStack.length - 1];
            this.restoreState(previousState);
            this.showToast('Cofnięto operację');
        }
    }

    redo() {
        if (this.redoStack.length > 0) {
            const nextState = this.redoStack.pop();
            this.undoStack.push(nextState);
            this.restoreState(nextState);
            this.showToast('Ponowiono operację');
        }
    }

    restoreState(state) {
        this.dom.inputText.value = state.input;
        this.dom.outputText.value = state.output;
        this.dom.keyInput.value = state.key;
        this.updateStatusBar();
    }

    /** Kopiowanie do schowka */
    async copyToClipboard(text, successMessage) {
        if (!text) return this.showToast('Brak tekstu do skopiowania!', 'error');
        try {
            await navigator.clipboard.writeText(text);
            this.showToast(successMessage);
            this.logEvent(`Skopiowano: ${text.substring(0, 15)}...`);
        } catch (err) {
            this.showToast('Błąd kopiowania', 'error');
        }
    }

    /** Czyszczenie formularzy */
    clearAll() {
        this.dom.inputText.value = '';
        this.dom.outputText.value = '';
        this.dom.keyInput.value = '';
        this.updateStatusBar();
        this.saveState();
        this.showToast('Oczyszczono pola robocze');
        this.logEvent('Wyczyszczono formularze');
    }

    /** Generuje losowy, silny klucz alfanumeryczny o długości 16 znaków */
    generateRandomKey() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let key = '';
        const randomValues = new Uint32Array(16);
        window.crypto.getRandomValues(randomValues);
        for (let i = 0; i < 16; i++) {
            key += chars[randomValues[i] % chars.length];
        }
        return key;
    }

    /** Główny silnik przetwarzania z symulacją asynchroniczności (Animacje) */
    async processData(mode) {
        const text = this.dom.inputText.value;
        let key = this.dom.keyInput.value;

        // Walidacja
        if (!text) {
            this.showToast('Błąd: Pusty tekst wejściowy!', 'error');
            return;
        }

        // Auto generowanie klucza
        if (mode === 'encrypt' && !key) {
            key = this.generateRandomKey();
            this.dom.keyInput.value = key;
            this.showToast('Wygenerowano automatyczny klucz!', 'info');
            this.logEvent(`Generowanie klucza: ${key}`);
        }

        if (mode === 'decrypt' && !key) {
            this.showToast('Błąd: Wymagany klucz do deszyfrowania!', 'error');
            return;
        }

        this.logEvent(`Rozpoczęto ${mode === 'encrypt' ? 'szyfrowanie' : 'deszyfrowanie'}`);
        document.getElementById('status-ready').innerText = 'Status: Przetwarzanie...';
        
        // Wyświetlanie ekranu ładowania
        this.dom.loadingScreen.classList.remove('hidden');
        let progress = 0;

        // Symulacja paska postępu dla responsywności UI
        const interval = setInterval(() => {
            progress += 15;
            if (progress > 90) progress = 90;
            this.dom.progressBar.style.width = `${progress}%`;
            this.dom.progressPercent.innerText = `${progress}%`;
        }, 50);

        const startTime = performance.now();

        try {
            // Obliczenia asynchroniczne (nie blokujące głównego wątku UI)
            const result = await new Promise((resolve, reject) => {
                setTimeout(() => {
                    try {
                        if (mode === 'encrypt') resolve(this.encrypt(text, key));
                        else resolve(this.decrypt(text, key));
                    } catch (e) { reject(e); }
                }, 400); // Wymuszone opóźnienie dla pokazania animacji ładowania
            });

            this.dom.outputText.value = result;
            this.saveState();
            
            const timeTaken = Math.round(performance.now() - startTime);
            document.getElementById('status-time').innerText = `Czas op.: ${timeTaken} ms`;
            this.operationCount++;
            this.showToast(`Operacja zakończona sukcesem!`);
            this.logEvent(`Zakończono ${mode}. Czas: ${timeTaken}ms`);

        } catch (error) {
            this.showToast('Błąd operacji: ' + error.message, 'error');
            this.logEvent(`BŁĄD: ${error.message}`);
        } finally {
            clearInterval(interval);
            this.dom.progressBar.style.width = `100%`;
            this.dom.progressPercent.innerText = `100%`;
            
            setTimeout(() => {
                this.dom.loadingScreen.classList.add('hidden');
                this.dom.progressBar.style.width = `0%`;
                document.getElementById('status-ready').innerText = 'Status: Gotowość';
                this.updateStatusBar();
            }, 300);
        }
    }

    /**
     * Szyfrowanie XOR + Base64 sformatowane do 3-literowych bloków
     * Brak jakichkolwiek nagłówków i struktur JSON
     */
    encrypt(text, key) {
        // 1. Wykonaj operację XOR
        let xorResult = "";
        for (let i = 0; i < text.length; i++) {
            const charCode = text.charCodeAt(i) ^ key.charCodeAt(i % key.length);
            xorResult += String.fromCharCode(charCode);
        }
        
        // 2. Zamień na bezpieczny Base64
        const base64 = btoa(unescape(encodeURIComponent(xorResult)));
        
        // 3. Podziel na 3-literowe segmenty oddzielone spacjami
        let chunked = "";
        for (let i = 0; i < base64.length; i += 3) {
            chunked += base64.substring(i, i + 3) + " ";
        }
        
        return chunked.trim();
    }

    /**
     * Odszyfrowywanie 3-literowych bloków wejściowych
     */
    decrypt(chunkedText, key) {
        try {
            // 1. Usuń wszystkie spacje (rekonstrukcja Base64)
            const cleanBase64 = chunkedText.replace(/\s+/g, '');
            
            // 2. Odkoduj Base64
            const xorResult = decodeURIComponent(escape(atob(cleanBase64)));
            
            // 3. Wykonaj odwrotny XOR za pomocą tego samego klucza
            let result = "";
            for (let i = 0; i < xorResult.length; i++) {
                const charCode = xorResult.charCodeAt(i) ^ key.charCodeAt(i % key.length);
                result += String.fromCharCode(charCode);
            }
            
            return result;
        } catch (e) {
            throw new Error("Błędny klucz lub uszkodzone segmenty tekstu");
        }
    }

    /** Pobieranie wyniku jako plik */
    saveFile() {
        const content = this.dom.outputText.value;
        if (!content) return this.showToast('Brak danych do zapisania!', 'error');

        this.downloadFile(`ZCrypt_${Date.now()}.zcrypt`, content);
        this.logEvent(`Zapisano plik na dysku`);
    }

    downloadFile(filename, text) {
        const blob = new Blob([text], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    /** Obsługa wgrywania plików (Input / Drag & Drop) */
    setupDragAndDrop() {
        const dz = this.dom.dropZone;
        dz.addEventListener('dragover', (e) => {
            e.preventDefault();
            dz.classList.add('drag-over');
        });
        dz.addEventListener('dragleave', () => dz.classList.remove('drag-over'));
        dz.addEventListener('drop', (e) => {
            e.preventDefault();
            dz.classList.remove('drag-over');
            if (e.dataTransfer.files.length) {
                this.handleFileUpload(e.dataTransfer.files[0]);
            }
        });
    }

    handleFileUpload(file) {
        if (!file) return;
        this.logEvent(`Próba wczytania pliku: ${file.name}`);
        
        // Walidacja rozszerzenia
        const validExtensions = ['.txt', '.zcrypt', '.zkey'];
        const isValid = validExtensions.some(ext => file.name.endsWith(ext));
        
        if (!isValid) {
            this.showToast('Nieobsługiwany format pliku!', 'error');
            this.logEvent(`Błąd: Zły format pliku (${file.name})`);
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.dom.inputText.value = e.target.result;
            this.updateStatusBar();
            this.saveState();
            this.showToast(`Pomyślnie wczytano plik: ${file.name}`);
            this.logEvent(`Wczytano plik. Rozmiar: ${file.size} bajtów`);
        };
        reader.onerror = () => {
            this.showToast('Błąd podczas odczytu pliku', 'error');
            this.logEvent('Błąd odczytu pliku');
        };
        reader.readAsText(file);
    }

    setupImageControls() {
        document.getElementById('btn-image-load').addEventListener('click', () => this.dom.imageFileInput.click());
        document.getElementById('btn-image-encrypt').addEventListener('click', () => this.processImage('encrypt'));
        document.getElementById('btn-image-decrypt').addEventListener('click', () => this.processImage('decrypt'));
        document.getElementById('btn-image-download').addEventListener('click', () => this.downloadCurrentImage());
        document.getElementById('btn-copy-image-key').addEventListener('click', () => this.copyToClipboard(this.dom.imageKeyInput.value, 'Klucz obrazu skopiowany!'));
        this.dom.imageFileInput.addEventListener('change', (e) => this.handleImageFileUpload(e.target.files[0]));
    }

    handleImageFileUpload(file) {
        if (!file) {
            this.showToast('Wybierz prawidłowy plik obrazu!', 'error');
            return;
        }

        const supportedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp', 'image/webp', 'image/tiff', 'image/x-icon'];
        const isSupported = supportedTypes.includes(file.type) || /\.(png|jpe?g|gif|bmp|webp|tiff|ico)$/i.test(file.name);

        if (!isSupported) {
            this.showToast('Nieobsługiwany format obrazu. Wybierz PNG, JPG, GIF, BMP, WebP lub TIFF.', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = this.dom.imageCanvas;
                canvas.width = img.width;
                canvas.height = img.height;
                const ctx = canvas.getContext('2d');
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                this.currentImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                this.currentImageName = file.name;
                this.updateImageStatus(`Wczytano obraz: ${file.name}`);
                this.showToast(`Wczytano obraz: ${file.name}`);
                this.logEvent(`Wczytano obraz: ${file.name}`);
            };
            img.src = e.target.result;
        };
        reader.onerror = () => {
            this.showToast('Błąd odczytu obrazu', 'error');
            this.logEvent('Błąd odczytu obrazu');
        };
        reader.readAsDataURL(file);
    }

    async processImage(mode) {
        if (!this.currentImageData) {
            this.showToast('Najpierw wybierz obraz!', 'error');
            return;
        }

        const imageModule = window.ZCryptImageCrypto;
        if (!imageModule || typeof imageModule.transformImageData !== 'function') {
            this.showToast('Błąd ładowania modułu obrazów', 'error');
            return;
        }

        let key = this.dom.imageKeyInput.value.trim();
        if (!key) {
            if (mode === 'encrypt') {
                key = imageModule.generateRandomImageKey();
                this.dom.imageKeyInput.value = key;
                this.showToast('Wygenerowano bardzo długi losowy klucz obrazu!', 'info');
            } else {
                this.showToast('Podaj klucz obrazu do odszyfrowania!', 'error');
                return;
            }
        }

        if (key.length < 100) {
            this.showToast('Uwaga: zbyt krótki klucz obrazu może dawać słabszy efekt szyfrowania. Zalecane są klucze o długości 100 znaków.', 'warning');
        }

        this.dom.imageProgressWrapper.classList.remove('hidden');
        this.dom.imageProgressBar.style.width = '0%';
        this.dom.imageProgressPercent.textContent = '0%';
        this.updateImageStatus(`Przetwarzanie obrazu...`);

        const steps = 50;
        const canvas = this.dom.imageCanvas;
        const ctx = canvas.getContext('2d');

        try {
            const transformed = await new Promise((resolve) => {
                const startTime = performance.now();
                const interval = setInterval(() => {
                    const progress = Math.min(100, Math.round(((performance.now() - startTime) / 1600) * 100));
                    this.dom.imageProgressBar.style.width = `${progress}%`;
                    this.dom.imageProgressPercent.textContent = `${progress}%`;
                    if (progress >= 100) {
                        clearInterval(interval);
                        resolve(imageModule.transformImageData(this.currentImageData, key, mode, steps));
                    }
                }, 50);
            });

            ctx.putImageData(transformed, 0, 0);
            this.currentImageData = transformed;
            this.dom.imageProgressBar.style.width = '100%';
            this.dom.imageProgressPercent.textContent = '100%';
            this.updateImageStatus(`Obraz ${mode === 'encrypt' ? 'zaszyfrowany' : 'odszyfrowany'} za pomocą klucza.`);
            this.showToast(`Obraz ${mode === 'encrypt' ? 'zaszyfrowany' : 'odszyfrowany'}!`);
            this.logEvent(`Operacja obrazu: ${mode === 'encrypt' ? 'szyfrowanie' : 'odszyfrowywanie'}`);
        } finally {
            setTimeout(() => {
                this.dom.imageProgressWrapper.classList.add('hidden');
                this.dom.imageProgressBar.style.width = '0%';
                this.dom.imageProgressPercent.textContent = '0%';
            }, 500);
        }
    }

    updateImageStatus(message) {
        if (this.dom.imageStatus) {
            this.dom.imageStatus.textContent = message;
        }
    }

    downloadCurrentImage() {
        if (!this.currentImageData) {
            this.showToast('Brak obrazu do pobrania!', 'error');
            return;
        }

        const canvas = this.dom.imageCanvas;
        const filename = this.currentImageName ? this.currentImageName.replace(/\.[^.]+$/, '') : 'zcrypt-image';
        canvas.toBlob((blob) => {
            if (!blob) {
                this.showToast('Nie udało się utworzyć pliku obrazu', 'error');
                return;
            }

            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${filename}_${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            this.showToast('Pobrano obraz');
            this.logEvent('Pobrano obraz z aplikacji');
        }, 'image/png');
    }

    /** Pasek Statusu i Zegary */
    updateStatusBar() {
        const text = this.dom.inputText.value;
        document.getElementById('status-chars').innerText = `Znaki: ${text.length}`;
        const blob = new Blob([text]);
        document.getElementById('status-size').innerText = `Rozmiar: ${this.formatBytes(blob.size)}`;
    }

    formatBytes(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024, sizes = ['B', 'KB', 'MB', 'GB'], i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    updateUptime() {
        const diff = Math.floor((Date.now() - this.startTime) / 1000);
        const h = String(Math.floor(diff / 3600)).padStart(2, '0');
        const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
        const s = String(diff % 60).padStart(2, '0');
        document.getElementById('status-uptime').innerText = `Czas pracy: ${h}:${m}:${s}`;
    }

    /** Skróty Klawiszowe */
    setupShortcuts() {
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key.toLowerCase() === 'n') { e.preventDefault(); this.clearAll(); }
            if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); this.saveFile(); }
            if (e.ctrlKey && e.key.toLowerCase() === 'o') { e.preventDefault(); this.dom.fileInput.click(); }
            if (e.key === 'Escape') {
                this.dom.contextMenu.classList.add('hidden');
            }
        });
    }

    /** Niestandardowe Menu Kontekstowe */
    setupContextMenu() {
        document.addEventListener('contextmenu', (e) => {
            if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') {
                e.preventDefault();
                const ctx = this.dom.contextMenu;
                ctx.style.left = `${e.pageX}px`;
                ctx.style.top = `${e.pageY}px`;
                ctx.classList.remove('hidden');
                
                // Ustawienie referencji na aktywny element
                ctx.dataset.activeElement = e.target.id;
            } else {
                this.dom.contextMenu.classList.add('hidden');
            }
        });

        document.addEventListener('click', () => this.dom.contextMenu.classList.add('hidden'));

        document.getElementById('ctx-copy').addEventListener('click', () => {
            const elId = this.dom.contextMenu.dataset.activeElement;
            if (elId) {
                const el = document.getElementById(elId);
                el.select();
                document.execCommand('copy');
                this.showToast('Skopiowano zaznaczenie');
            }
        });

        document.getElementById('ctx-paste').addEventListener('click', async () => {
            const elId = this.dom.contextMenu.dataset.activeElement;
            if (elId) {
                const el = document.getElementById(elId);
                try {
                    const text = await navigator.clipboard.readText();
                    el.value += text;
                    this.updateStatusBar();
                } catch (err) {
                    this.showToast('Brak uprawnień do schowka', 'error');
                }
            }
        });

        document.getElementById('ctx-clear').addEventListener('click', () => {
            const elId = this.dom.contextMenu.dataset.activeElement;
            if (elId) {
                document.getElementById(elId).value = '';
                this.updateStatusBar();
            }
        });
    }
}

// Inicjalizacja po załadowaniu dokumentu (zgodność, brak blokowania renderowania)
document.addEventListener('DOMContentLoaded', () => {
    window.AppInstance = new ZCryptApp();
});