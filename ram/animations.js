/* DimiNet — animations.js
   Add-on only. Load AFTER index.js. It never edits your claim logic,
   it just watches the DOM and adds/removes CSS classes. */
(() => {
  'use strict';

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* 1. Scroll progress bar ------------------------------------------ */
  const bar = document.createElement('div');
  bar.className = 'scroll-progress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);

  let ticking = false;
  const updateBar = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    ticking = false;
  };
  addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(updateBar); }
  }, { passive: true });
  addEventListener('resize', updateBar);
  updateBar();

  /* 2. Scroll reveal (only for stuff below the fold) ---------------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const targets = $$(
      '.benefit-row > div, .account-panel, .stat-box, .section-heading, .product-card, .activity-panel, .site-footer'
    );

    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    let n = 0; // order counter for stuff already on screen at load
    targets.forEach(el => {
      el.classList.add('reveal');
      if (el.getBoundingClientRect().top < innerHeight) {
        // visible on arrival: play right away, one after another,
        // starting after the hero has done its thing (~0.9s)
        el.style.setProperty('--d', Math.min(900 + n * 80, 1700) + 'ms');
        el.classList.add('in');
        n++;
      } else {
        // below the fold: stagger siblings and wait for scroll
        const sibs = Array.from(el.parentElement.children).filter(c => targets.includes(c));
        el.style.setProperty('--d', Math.min(sibs.indexOf(el), 5) * 80 + 'ms');
        io.observe(el);
      }
    });
  }

  // clean up helper classes once their animation is done
  document.addEventListener('animationend', (e) => {
    const el = e.target;
    if (e.animationName === 'rise' && el.matches && el.matches('.reveal, .pop')) {
      el.classList.remove('reveal', 'in', 'pop');
      el.style.removeProperty('--d');
    }
    if (e.animationName === 'ring' && el.classList && el.classList.contains('stat-box')) {
      el.classList.remove('bump');
    }
  });

  /* 3. Cards pop back in when search un-hides them ------------------ */
  if (!reduce) {
    $$('.product-grid').forEach(grid => {
      new MutationObserver((list) => {
        list.forEach(m => {
          const el = m.target;
          if (el.classList && el.classList.contains('product-card') && !el.hidden) {
            el.classList.remove('pop');
            void el.offsetWidth; // restart animation
            el.classList.add('pop');
          }
        });
      }).observe(grid, { attributes: true, attributeFilter: ['hidden'], subtree: true });
    });
  }

  /* 4. Nav highlights the section you're in ------------------------- */
  if ('IntersectionObserver' in window) {
    const links = $$('.main-nav a[href^="#"]');
    const byId = new Map(links.map(a => [a.getAttribute('href').slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        links.forEach(l => l.classList.remove('active'));
        const link = byId.get(entry.target.id);
        if (link) link.classList.add('active');
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    byId.forEach((_, id) => { const s = document.getElementById(id); if (s) spy.observe(s); });
  }

  /* 5. Hero parallax (mouse only, subtle) --------------------------- */
  const hero = $('.hero-card');
  const art  = $('.hero-art');
  if (!reduce && hero && art && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      art.style.setProperty('--px', (x * -26).toFixed(1) + 'px');
      art.style.setProperty('--py', (y * -18).toFixed(1) + 'px');
    });
    hero.addEventListener('pointerleave', () => {
      art.style.setProperty('--px', '0px');
      art.style.setProperty('--py', '0px');
    });
  }

  /* 6. Stat boxes pulse when their number changes ------------------- */
  ['ram-total', 'gpu-total', 'claim-total'].forEach(id => {
    const el  = document.getElementById(id);
    const box = el && el.closest('.stat-box');
    if (!el || !box) return;
    let last = el.textContent;
    new MutationObserver(() => {
      if (el.textContent === last) return;
      last = el.textContent;
      if (!box.classList.contains('bump')) box.classList.add('bump');
    }).observe(el, { childList: true, characterData: true, subtree: true });
  });

  /* 8. Product photos fade in when they finish loading ------------- */
  if (!reduce) {
    $$('.product-image img').forEach(img => {
      if (img.complete && img.naturalWidth > 0) return;
      img.classList.add('img-wait');
      const done = () => img.classList.remove('img-wait');
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
      setTimeout(done, 4000); // safety net
    });
  }

  /* 7. Click ripple on "Pobierz pakiet" ----------------------------- */
  if (!reduce) {
    document.addEventListener('pointerdown', (e) => {
      const btn = e.target.closest && e.target.closest('.claim-button');
      if (!btn || btn.disabled) return;
      const r = btn.getBoundingClientRect();
      const dot = document.createElement('span');
      dot.className = 'ripple';
      dot.style.left = (e.clientX - r.left) + 'px';
      dot.style.top  = (e.clientY - r.top)  + 'px';
      btn.appendChild(dot);
      dot.addEventListener('animationend', () => dot.remove());
    });
  }
})();