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
            toastDuration: 3000,
            imageQuality: localStorage.getItem('zcrypt_image_quality') || 'hd'
        };

        // Cache elementów DOM
        this.dom = {
            splash: document.getElementById('splash-screen'),
            startBtn: document.getElementById('start-btn'),
            splashLangSelect: document.getElementById('splash-lang-select'),
            settingsLangSelect: document.getElementById('settings-lang-select'),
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
            passwordDemoInput: document.getElementById('password-demo-input'),
            passwordDemoOutput: document.getElementById('password-demo-output'),
            showPasswordDemoBtn: document.getElementById('btn-show-password-demo'),
            imageProgressWrapper: document.getElementById('image-progress-wrapper'),
            imageProgressBar: document.getElementById('image-progress-bar'),
            imageProgressPercent: document.getElementById('image-progress-percent'),
            themeSelect: document.getElementById('theme-select'),
            toastDurationInput: document.getElementById('toast-duration'),
            imageQualitySelect: document.getElementById('image-quality-select'),
            dropZone: document.getElementById('drop-zone'),
            copyKeyBtn: document.getElementById('btn-copy-key')
        };

        this.currentImageData = null;
        this.currentImageName = '';

        this.init();
    }

    /** Inicjalizacja nasłuchiwaczy i stanu startowego */
    init() {
        this.initI18n();
        this.loadSavedSettings();
        this.logEvent(t('log_program_start'));
        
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
                    this.logEvent(t('log_main_ui_started'));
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
        document.getElementById('btn-copy').addEventListener('click', () => this.copyToClipboard(this.dom.outputText.value, t('toast_result_copied')));
        this.dom.copyKeyBtn.addEventListener('click', () => this.copyToClipboard(this.dom.keyInput.value, t('toast_key_copied')));
        document.getElementById('btn-save').addEventListener('click', () => this.saveFile());
        document.getElementById('btn-load').addEventListener('click', () => this.dom.fileInput.click());
        document.getElementById('btn-undo').addEventListener('click', () => this.undo());
        document.getElementById('btn-redo').addEventListener('click', () => this.redo());
        if (this.dom.showPasswordDemoBtn) {
            this.dom.showPasswordDemoBtn.addEventListener('click', () => this.showPasswordDemo());
        }
        if (this.dom.passwordDemoInput) {
            this.dom.passwordDemoInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    this.showPasswordDemo();
                }
            });
        }
        
        // Logi
        document.getElementById('btn-export-logs').addEventListener('click', () => this.exportLogs());
        document.getElementById('btn-clear-logs').addEventListener('click', () => this.clearLogs());

        // Ustawienia
        if (this.dom.themeSelect) {
            this.dom.themeSelect.addEventListener('change', (e) => this.changeTheme(e.target.value));
        }
        if (this.dom.toastDurationInput) {
            this.dom.toastDurationInput.addEventListener('change', (e) => this.changeToastDuration(e.target.value));
        }
        if (this.dom.imageQualitySelect) {
            this.dom.imageQualitySelect.value = this.settings.imageQuality;
            this.dom.imageQualitySelect.addEventListener('change', (e) => this.changeImageQuality(e.target.value));
        }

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

    initI18n() {
        ZCryptI18n.currentLang = ZCryptI18n.detectLanguage();
        ZCryptI18n.populateLanguageSelect(this.dom.splashLangSelect);
        ZCryptI18n.populateLanguageSelect(this.dom.settingsLangSelect);
        ZCryptI18n.applyToDOM();

        const onLangChange = (lang) => {
            ZCryptI18n.setLanguage(lang);
            if (this.dom.splashLangSelect) this.dom.splashLangSelect.value = lang;
            if (this.dom.settingsLangSelect) this.dom.settingsLangSelect.value = lang;
            this.refreshImageStatusTranslation();
            this.updateStatusBar();
            this.updateUptime();
        };

        if (this.dom.splashLangSelect) {
            this.dom.splashLangSelect.addEventListener('change', (e) => onLangChange(e.target.value));
        }
        if (this.dom.settingsLangSelect) {
            this.dom.settingsLangSelect.addEventListener('change', (e) => onLangChange(e.target.value));
        }
    }

    loadSavedSettings() {
        try {
            const savedTheme = localStorage.getItem('zcrypt_theme');
            if (savedTheme) this.settings.theme = savedTheme;

            const savedToastDuration = Number(localStorage.getItem('zcrypt_toast_duration'));
            if (!Number.isNaN(savedToastDuration)) this.settings.toastDuration = savedToastDuration;

            const savedImageQuality = localStorage.getItem('zcrypt_image_quality');
            if (savedImageQuality === 'hd' || savedImageQuality === 'standard') {
                this.settings.imageQuality = savedImageQuality;
            }
        } catch (e) {
            // Ignoruj problemy z localStorage
        }

        if (this.dom.themeSelect) this.dom.themeSelect.value = this.settings.theme;
        if (this.dom.toastDurationInput) this.dom.toastDurationInput.value = this.settings.toastDuration;
        if (this.dom.imageQualitySelect) this.dom.imageQualitySelect.value = this.settings.imageQuality;

        document.body.className = this.settings.theme;
    }

    changeToastDuration(value) {
        const parsed = Number(value);
        if (Number.isNaN(parsed)) return;

        this.settings.toastDuration = Math.max(1000, Math.min(10000, parsed));
        if (this.dom.toastDurationInput) this.dom.toastDurationInput.value = this.settings.toastDuration;
        localStorage.setItem('zcrypt_toast_duration', String(this.settings.toastDuration));
    }

    changeImageQuality(quality) {
        const normalized = quality === 'hd' ? 'hd' : 'standard';
        this.settings.imageQuality = normalized;
        localStorage.setItem('zcrypt_image_quality', normalized);
        this.showToast(t('toast_image_quality_changed', normalized === 'hd' ? t('quality_hd') : t('quality_standard')));
        this.logEvent(t('log_image_quality_changed', normalized === 'hd' ? t('quality_hd') : t('quality_standard')));
    }

    getImageQualityScale() {
        return this.settings.imageQuality === 'hd' ? 2 : 1;
    }

    refreshImageStatusTranslation() {
        if (!this.dom.imageStatus) return;
        const state = this.dom.imageStatus.dataset.state || 'empty';
        if (state === 'empty') {
            this.dom.imageStatus.textContent = t('image_status_empty');
        } else if (state === 'loaded' && this.currentImageName) {
            this.dom.imageStatus.textContent = t('image_status_loaded', this.currentImageName);
        } else if (state === 'processing') {
            this.dom.imageStatus.textContent = t('image_status_processing');
        } else if (state === 'encrypt') {
            this.dom.imageStatus.textContent = t('image_status_encrypted');
        } else if (state === 'decrypt') {
            this.dom.imageStatus.textContent = t('image_status_decrypted');
        }
    }

    getHiddenPassword() {
        const encoded = 'WmFSb3NqZTEyMyE=';
        return atob(encoded);
    }

    showPasswordDemo() {
        if (!this.dom.passwordDemoOutput || !this.dom.passwordDemoInput) return;

        const entered = this.dom.passwordDemoInput.value.trim();
        const expected = this.getHiddenPassword();

        if (!entered) {
            this.dom.passwordDemoOutput.classList.remove('hidden');
            this.dom.passwordDemoOutput.innerHTML = `<p class="password-demo-error">${t('password_demo_empty')}</p>`;
            return;
        }

        if (entered !== expected) {
            this.dom.passwordDemoOutput.classList.remove('hidden');
            this.dom.passwordDemoOutput.innerHTML = `<p class="password-demo-error">${t('password_demo_wrong')}</p>`;
            return;
        }

        this.dom.passwordDemoOutput.classList.remove('hidden');
        this.dom.passwordDemoOutput.innerHTML = `
            <div class="password-demo-success">
                <h3>${t('password_demo_success_title')}</h3>
                <p>${t('password_demo_success_intro')}</p>
                <ol>
                    <li>${t('password_demo_step1')}</li>
                    <li>${t('password_demo_step2')}</li>
                    <li>${t('password_demo_step3')}</li>
                    <li>${t('password_demo_step4')}</li>
                </ol>
                <div class="password-demo-example">
                    <strong>${t('password_demo_example_title')}</strong>
                    <p>${t('password_demo_example_text')}</p>
                    <p>${t('password_demo_example_result')}</p>
                    <p>${t('password_demo_example_decode')}</p>
                </div>
                <p class="password-demo-note">${t('password_demo_outro')}</p>
            </div>
        `;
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

        this.logEvent(t('log_view_switched', targetId));
    }

    /** Zmiana motywu CSS */
    changeTheme(newTheme) {
        document.body.className = newTheme;
        this.settings.theme = newTheme;
        localStorage.setItem('zcrypt_theme', newTheme);
        this.showToast(t('toast_theme_changed', newTheme));
        this.logEvent(t('log_theme_changed', newTheme));
    }

    /** Zmiana jakości obrazu */
    changeImageQuality(newQuality) {
        const normalized = ['4k', 'fhd', 'hd', '720p', '480p'].includes(newQuality) ? newQuality : 'hd';
        this.settings.imageQuality = normalized;
        localStorage.setItem('zcrypt_image_quality', normalized);
        if (this.dom.imageQualitySelect) {
            this.dom.imageQualitySelect.value = normalized;
        }
        this.showToast(t('toast_image_quality_changed', t(`image_quality_${normalized}`)));
        this.logEvent(t('log_image_quality_changed', t(`image_quality_${normalized}`)));
    }

    getImageQualityPreset() {
        switch (this.settings.imageQuality) {
            case '4k':
                return { scale: 1 };
            case 'fhd':
                return { scale: 0.9 };
            case 'hd':
                return { scale: 0.8 };
            case '720p':
                return { scale: 0.7 };
            case '480p':
                return { scale: 0.55 };
            default:
                return { scale: 1 };
        }
    }

    applyImageQualityToCanvas(canvas, imageData, forceFullResolution = false) {
        const preset = forceFullResolution ? { scale: 1 } : this.getImageQualityPreset();
        const ctx = canvas.getContext('2d');

        if (preset.scale === 1) {
            canvas.width = imageData.width;
            canvas.height = imageData.height;
            ctx.putImageData(imageData, 0, 0);
            return;
        }

        const sourceCanvas = document.createElement('canvas');
        sourceCanvas.width = imageData.width;
        sourceCanvas.height = imageData.height;
        const sourceCtx = sourceCanvas.getContext('2d');
        sourceCtx.putImageData(imageData, 0, 0);

        const targetWidth = Math.max(1, Math.round(imageData.width * preset.scale));
        const targetHeight = Math.max(1, Math.round(imageData.height * preset.scale));
        canvas.width = targetWidth;
        canvas.height = targetHeight;
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(sourceCanvas, 0, 0, targetWidth, targetHeight);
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
        this.showToast(t('toast_logs_cleared'));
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
            this.showToast(t('toast_undo'));
        }
    }

    redo() {
        if (this.redoStack.length > 0) {
            const nextState = this.redoStack.pop();
            this.undoStack.push(nextState);
            this.restoreState(nextState);
            this.showToast(t('toast_redo'));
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
        if (!text) return this.showToast(t('toast_no_text_copy'), 'error');
        try {
            await navigator.clipboard.writeText(text);
            this.showToast(successMessage);
            this.logEvent(t('log_copied', text.substring(0, 15)));
        } catch (err) {
            this.showToast(t('toast_copy_error'), 'error');
        }
    }

    /** Czyszczenie formularzy */
    clearAll() {
        this.dom.inputText.value = '';
        this.dom.outputText.value = '';
        this.dom.keyInput.value = '';
        this.updateStatusBar();
        this.saveState();
        this.showToast(t('toast_fields_cleared'));
        this.logEvent(t('log_fields_cleared'));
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
            this.showToast(t('toast_empty_input'), 'error');
            return;
        }

        // Auto generowanie klucza
        if (mode === 'encrypt' && !key) {
            key = this.generateRandomKey();
            this.dom.keyInput.value = key;
            this.showToast(t('toast_key_generated'), 'info');
            this.logEvent(t('log_key_generated', key));
        }

        if (mode === 'decrypt' && !key) {
            this.showToast(t('toast_key_required'), 'error');
            return;
        }

        this.logEvent(mode === 'encrypt' ? t('log_started_encrypt') : t('log_started_decrypt'));
        const statusReady = document.getElementById('status-ready');
        statusReady.dataset.processing = 'true';
        statusReady.innerText = t('status_processing');
        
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
            document.getElementById('status-time').innerText = t('status_time', timeTaken);
            this.operationCount++;
            this.showToast(t('toast_operation_success'));
            this.logEvent(mode === 'encrypt' ? t('log_completed_encrypt', timeTaken) : t('log_completed_decrypt', timeTaken));

        } catch (error) {
            this.showToast(t('toast_operation_error', error.message), 'error');
            this.logEvent(t('log_error_prefix', error.message));
        } finally {
            clearInterval(interval);
            this.dom.progressBar.style.width = `100%`;
            this.dom.progressPercent.innerText = `100%`;
            
            setTimeout(() => {
                this.dom.loadingScreen.classList.add('hidden');
                this.dom.progressBar.style.width = `0%`;
                const statusReady = document.getElementById('status-ready');
                delete statusReady.dataset.processing;
                statusReady.innerText = t('status_ready');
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
            throw new Error(t('error_bad_key'));
        }
    }

    /** Pobieranie wyniku jako plik */
    saveFile() {
        const content = this.dom.outputText.value;
        if (!content) return this.showToast(t('toast_no_data_save'), 'error');

        this.downloadFile(`ZCrypt_${Date.now()}.zcrypt`, content);
        this.logEvent(t('log_file_saved'));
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
        this.logEvent(t('log_file_load_attempt', file.name));
        
        // Walidacja rozszerzenia
        const validExtensions = ['.txt', '.zcrypt', '.zkey'];
        const isValid = validExtensions.some(ext => file.name.endsWith(ext));
        
        if (!isValid) {
            this.showToast(t('toast_unsupported_format'), 'error');
            this.logEvent(t('log_wrong_format', file.name));
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            this.dom.inputText.value = e.target.result;
            this.updateStatusBar();
            this.saveState();
            this.showToast(t('toast_file_loaded', file.name));
            this.logEvent(t('log_file_loaded', file.size));
        };
        reader.onerror = () => {
            this.showToast(t('toast_file_read_error'), 'error');
            this.logEvent(t('log_file_read_error'));
        };
        reader.readAsText(file);
    }

    setupImageControls() {
        document.getElementById('btn-image-load').addEventListener('click', () => this.dom.imageFileInput.click());
        document.getElementById('btn-image-encrypt').addEventListener('click', () => this.processImage('encrypt'));
        document.getElementById('btn-image-decrypt').addEventListener('click', () => this.processImage('decrypt'));
        document.getElementById('btn-image-download').addEventListener('click', () => this.downloadCurrentImage());
        document.getElementById('btn-copy-image-key').addEventListener('click', () => this.copyToClipboard(this.dom.imageKeyInput.value, t('toast_image_key_copied')));
        this.dom.imageFileInput.addEventListener('change', (e) => this.handleImageFileUpload(e.target.files[0]));
    }

    handleImageFileUpload(file) {
        if (!file) {
            this.showToast(t('toast_select_valid_image'), 'error');
            return;
        }

        const supportedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/bmp', 'image/webp', 'image/tiff', 'image/x-icon'];
        const isSupported = supportedTypes.includes(file.type) || /\.(png|jpe?g|gif|bmp|webp|tiff|ico)$/i.test(file.name);

        if (!isSupported) {
            this.showToast(t('toast_unsupported_image'), 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = this.dom.imageCanvas;
                const scale = this.getImageQualityScale();
                const targetWidth = Math.max(1, Math.round(img.width * scale));
                const targetHeight = Math.max(1, Math.round(img.height * scale));
                canvas.width = targetWidth;
                canvas.height = targetHeight;
                const ctx = canvas.getContext('2d');
                ctx.clearRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
                this.currentImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                this.currentImageName = file.name;
                this.updateImageStatus(t('image_status_loaded', file.name), 'loaded');
                this.showToast(t('toast_image_loaded', file.name));
                this.logEvent(t('log_image_loaded', file.name));
            };
            img.src = e.target.result;
        };
        reader.onerror = () => {
            this.showToast(t('toast_image_read_error'), 'error');
            this.logEvent(t('log_image_read_error'));
        };
        reader.readAsDataURL(file);
    }

    async processImage(mode) {
        if (!this.currentImageData) {
            this.showToast(t('toast_select_image_first'), 'error');
            return;
        }

        const imageModule = window.ZCryptImageCrypto;
        if (!imageModule || typeof imageModule.transformImageData !== 'function') {
            this.showToast(t('toast_image_module_error'), 'error');
            return;
        }

        let key = this.dom.imageKeyInput.value.trim();
        if (!key) {
            if (mode === 'encrypt') {
                key = imageModule.generateRandomImageKey();
                this.dom.imageKeyInput.value = key;
                this.showToast(t('toast_image_key_generated'), 'info');
            } else {
                this.showToast(t('toast_image_key_required'), 'error');
                return;
            }
        }

        if (key.length < 100) {
            this.showToast(t('toast_short_image_key'), 'warning');
        }

        this.dom.imageProgressWrapper.classList.remove('hidden');
        this.dom.imageProgressBar.style.width = '0%';
        this.dom.imageProgressPercent.textContent = '0%';
        this.updateImageStatus(t('image_status_processing'), 'processing');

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

            this.applyImageQualityToCanvas(canvas, transformed, mode === 'decrypt');
            this.currentImageData = transformed;
            this.dom.imageProgressBar.style.width = '100%';
            this.dom.imageProgressPercent.textContent = '100%';
            this.updateImageStatus(mode === 'encrypt' ? t('image_status_encrypted') : t('image_status_decrypted'), mode);
            this.showToast(mode === 'encrypt' ? t('toast_image_encrypted') : t('toast_image_decrypted'));
            this.logEvent(mode === 'encrypt' ? t('log_image_encrypt') : t('log_image_decrypt'));
        } finally {
            setTimeout(() => {
                this.dom.imageProgressWrapper.classList.add('hidden');
                this.dom.imageProgressBar.style.width = '0%';
                this.dom.imageProgressPercent.textContent = '0%';
            }, 500);
        }
    }

    updateImageStatus(message, state) {
        if (this.dom.imageStatus) {
            this.dom.imageStatus.textContent = message;
            if (state) this.dom.imageStatus.dataset.state = state;
        }
    }

    downloadCurrentImage() {
        if (!this.currentImageData) {
            this.showToast(t('toast_no_image_download'), 'error');
            return;
        }

        const canvas = this.dom.imageCanvas;
        const filename = this.currentImageName ? this.currentImageName.replace(/\.[^.]+$/, '') : 'zcrypt-image';
        canvas.toBlob((blob) => {
            if (!blob) {
                this.showToast(t('toast_image_create_error'), 'error');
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
            this.showToast(t('toast_image_downloaded'));
            this.logEvent(t('log_image_downloaded'));
        }, 'image/png');
    }

    /** Pasek Statusu i Zegary */
    updateStatusBar() {
        const text = this.dom.inputText.value;
        document.getElementById('status-chars').innerText = t('status_chars', text.length);
        const blob = new Blob([text]);
        document.getElementById('status-size').innerText = t('status_size', this.formatBytes(blob.size));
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
        document.getElementById('status-uptime').innerText = t('status_uptime', `${h}:${m}:${s}`);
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
                this.showToast(t('toast_selection_copied'));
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
                    this.showToast(t('toast_clipboard_denied'), 'error');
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