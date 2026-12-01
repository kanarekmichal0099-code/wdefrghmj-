(() => {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const storeKey = 'diminet-ram-shop-v1';

  const load = () => {
    try { return JSON.parse(localStorage.getItem(storeKey)) || { ram: 0, gpu: 0, count: 0, history: [] }; }
    catch (_) { return { ram: 0, gpu: 0, count: 0, history: [] }; }
  };

  let state = load();

  const els = {
    ram: $('#ram-total'),
    gpu: $('#gpu-total'),
    count: $('#claim-total'),
    search: $('#search-products'),
    overlay: $('#download-overlay'),
    label: $('#download-label'),
    fill: $('#download-progress-fill'),
    percent: $('#download-percent'),
    stage: $('#download-stage'),
    console: $('#download-console'),
    cancel: $('#cancel-download'),
    toast: $('#toast'),
    entries: $('#activity-entries'),
    status: $('#log-status')
  };

  function save() {
    try { localStorage.setItem(storeKey, JSON.stringify(state)); } catch (_) {}
  }

  function renderTotals() {
    if (els.ram) els.ram.innerHTML = `${state.ram} <em>GB</em>`;
    if (els.gpu) els.gpu.innerHTML = `${state.gpu} <em>GB</em>`;
    if (els.count) els.count.textContent = String(state.count);
  }

  function renderHistory() {
    if (!els.entries) return;
    if (!state.history.length) {
      els.entries.innerHTML = '<div class="terminal-line"><span class="terminal-time">--:--</span><span class="terminal-info">Brak odbiorów</span></div>';
      return;
    }
    els.entries.innerHTML = state.history.slice().reverse().map(item => {
      const time = new Date(item.time).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' });
      return `<div class="terminal-line"><span class="terminal-time">${time}</span><span class="terminal-ok">OK</span><span>${item.label}</span></div>`;
    }).join('');
  }

  function toast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.add('visible');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => els.toast.classList.remove('visible'), 2600);
  }

  function filterProducts(query) {
    const q = query.trim().toLowerCase();
    $$('.product-card').forEach(card => {
      const text = `${card.dataset.search || ''} ${card.textContent}`.toLowerCase();
      card.hidden = q ? !text.includes(q) : false;
    });
  }

  if (els.search) {
    els.search.addEventListener('input', () => filterProducts(els.search.value));
  }

  let timer = null;
  let cancelled = false;

  function addLine(text) {
    if (!els.console) return;
    const line = document.createElement('div');
    line.className = 'download-console-line';
    line.innerHTML = `<span>&gt;</span>${text}`;
    els.console.appendChild(line);
    els.console.scrollTop = els.console.scrollHeight;
  }

  function closeOverlay() {
    if (timer) clearInterval(timer);
    timer = null;
    if (els.overlay) els.overlay.hidden = true;
  }

  function startClaim(button) {
    if (button.disabled) return;
    const kind = button.dataset.kind;
    const amount = Number(button.dataset.amount || 0);
    const label = button.dataset.label || 'Pakiet';
    if (!kind || !amount) return;

    cancelled = false;
    if (els.overlay) els.overlay.hidden = false;
    if (els.label) els.label.textContent = label;
    if (els.fill) els.fill.style.width = '0%';
    if (els.percent) els.percent.textContent = '0%';
    if (els.console) els.console.innerHTML = '';

    const stages = ['ŁĄCZENIE...', 'WERYFIKACJA...', 'PRZYGOTOWANIE...', 'AKTYWACJA...', 'GOTOWE'];
    let progress = 0;

    addLine(`Weryfikowanie ${label}...`);

    timer = setInterval(() => {
      if (cancelled) return;
      progress = Math.min(100, progress + (progress < 60 ? 8 : 5));
      if (els.fill) els.fill.style.width = `${progress}%`;
      if (els.percent) els.percent.textContent = `${progress}%`;

      const stageIndex = Math.min(stages.length - 1, Math.floor(progress / 25));
      if (els.stage) els.stage.textContent = stages[stageIndex];

      if (progress === 24) addLine('Sprawdzanie dostępności zasobu');
      if (progress === 48) addLine('Rezerwowanie pakietu');
      if (progress === 72) addLine('Aktualizacja konta');

      if (progress >= 100) {
        clearInterval(timer);
        timer = null;
        addLine('Pakiet dodany do ekwipunku');

        state[kind] = (state[kind] || 0) + amount;
        state.count = (state.count || 0) + 1;
        state.history = (state.history || []).slice(-19);
        state.history.push({ time: Date.now(), label });
        save();
        renderTotals();
        renderHistory();

        button.disabled = true;
        button.classList.add('claimed');
        button.textContent = 'Dodano';
        toast(`${label} dodano do zasobów`);

        setTimeout(closeOverlay, 500);
      }
    }, 150);
  }

  $$('.claim-button').forEach(button => {
    button.addEventListener('click', () => startClaim(button));
  });

  if (els.cancel) {
    els.cancel.addEventListener('click', () => {
      cancelled = true;
      closeOverlay();
      toast('Anulowano odbiór');
    });
  }

  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && els.overlay && !els.overlay.hidden) {
      cancelled = true;
      closeOverlay();
    }
  });

  renderTotals();
  renderHistory();
})();
