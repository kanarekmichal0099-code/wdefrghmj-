(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => [...document.querySelectorAll(s)];
  if (!$('#activity-entries')) return; // other pages (e.g. Robux) load this file too
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { ram: 0, gpu: 0, n: 0 };
  const fmt = (gb) => (gb >= 1024 ? gb / 1024 + ' TB' : gb + ' GB');
  const pad = (n) => String(n).padStart(2, '0');
  const clock = () => { const d = new Date(); return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`; };

  // The one animated moment: the totals count up in the system window.
  function countTo(id, from, to) {
    const el = document.getElementById(id);
    if (reduce || id === 'claim-total') { el.textContent = id === 'claim-total' ? to : fmt(to); return; }
    const t0 = performance.now(), dur = 700;
    const step = (t) => {
      const k = Math.min((t - t0) / dur, 1), e = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(Math.round(from + (to - from) * e));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function log(text) {
    const box = $('#activity-entries');
    const empty = box.querySelector('.muted');
    if (empty) empty.remove();
    const p = document.createElement('p');
    p.innerHTML = `<span class="t">[${clock()}]</span>`;
    p.append(text);
    box.prepend(p);
  }

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
  }

  // Search
  const input = $('#search-products');
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    let shown = 0;
    $$('.pkg').forEach((el) => {
      const hit = !q || el.dataset.search.includes(q);
      el.hidden = !hit;
      if (hit) shown++;
    });
    $$('.win .pkgs').forEach((ul) => { ul.parentElement.hidden = !ul.querySelector('.pkg:not([hidden])'); });
    $('#no-results').hidden = shown > 0;
  });

  // Nav highlight
  if ('IntersectionObserver' in window) {
    const links = $$('.menu nav a');
    const spy = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      links.forEach((a) => a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id));
    }), { rootMargin: '-40% 0px -55% 0px' });
    ['ram-store', 'gpu-store', 'activity'].forEach((id) => spy.observe(document.getElementById(id)));
  }

  // Download dialog
  const overlay = $('#download-overlay'), fill = $('#download-progress-fill');
  const pct = $('#download-percent'), stage = $('#download-stage'), cons = $('#download-console');
  const stages = [[0, 'Łączenie…', 'Łączenie z serwerem DimiNet'], [25, 'Pobieranie…', 'Pobieranie pakietu'],
    [60, 'Rozpakowywanie…', 'Rozpakowywanie zasobów'], [90, 'Rejestrowanie…', 'Dopisywanie do konta Gościa']];
  let timer = null, current = null, opener = null;

  function close() {
    clearInterval(timer); timer = null;
    overlay.hidden = true;
    if (opener) opener.focus();
  }
  function start(btn) {
    current = btn; opener = btn;
    let p = 0, si = -1;
    $('#download-label').textContent = btn.dataset.label;
    cons.innerHTML = ''; fill.style.width = '0'; pct.textContent = '0%';
    overlay.hidden = false;
    $('#cancel-download').focus();
    $('#log-status').textContent = 'Pobieranie…';
    timer = setInterval(() => {
      p = Math.min(100, p + 3 + Math.random() * 7);
      fill.style.width = p + '%'; pct.textContent = Math.floor(p) + '%';
      const next = stages.findLastIndex((s) => p >= s[0]);
      if (next !== si) {
        si = next; stage.textContent = stages[si][1];
        const line = document.createElement('div');
        line.textContent = '> ' + stages[si][2];
        cons.append(line); cons.scrollTop = cons.scrollHeight;
      }
      if (p >= 100) finish();
    }, 140);
  }
  function finish() {
    const b = current, kind = b.dataset.kind, amt = +b.dataset.amount;
    clearInterval(timer); timer = null;
    const from = state[kind];
    state[kind] += amt; state.n++;
    countTo(kind + '-total', from, state[kind]);
    countTo('claim-total', state.n - 1, state.n);
    b.textContent = 'Odebrano'; b.disabled = true; b.classList.add('done');
    log(`${b.dataset.label} dodany do konta (+${fmt(amt)} ${kind.toUpperCase()}).`);
    toast(`Odebrano: ${b.dataset.label}`);
    $('#log-status').textContent = 'Gotowe';
    overlay.hidden = true;
    b.focus();
    if (!document.querySelector('script[data-after-download="index"]')) {
      const indexScript = document.createElement('script');
      indexScript.src = 'index.js';
      indexScript.dataset.afterDownload = 'index';
      document.body.appendChild(indexScript);
    }
  }
  function cancel() {
    if (!current) return;
    log(`Anulowano pobieranie: ${current.dataset.label}.`);
    $('#log-status').textContent = 'Gotowe';
    close();
  }

  $$('.claim').forEach((b) => b.addEventListener('click', () => { if (!timer) start(b); }));
  $('#cancel-download').addEventListener('click', cancel);
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !overlay.hidden) cancel(); });
})();
