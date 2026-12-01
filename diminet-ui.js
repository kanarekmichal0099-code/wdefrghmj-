(() => {
  const root = document.documentElement;
  root.classList.add('dui-ready');

  const prepareMedia = () => {
    document.querySelectorAll('img, video').forEach(media => {
      if (media.tagName === 'IMG') {
        media.loading = media.loading || 'lazy';
        media.decoding = media.decoding || 'async';
        if (!media.complete) media.classList.add('dui-media-wait');
        const ready = () => media.classList.remove('dui-media-wait') + media.classList.add('dui-media-ready');
        media.addEventListener('load', ready, { once: true });
        media.addEventListener('error', () => media.classList.remove('dui-media-wait'), { once: true });
      }
      if (media.tagName === 'VIDEO' && !media.preload) media.preload = 'metadata';
    });
  };

  if ('requestIdleCallback' in window) window.requestIdleCallback(prepareMedia, { timeout: 1200 });
  else setTimeout(prepareMedia, 100);
})();
