(() => {
  if (!('serviceWorker' in navigator)) return;
  try {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./pwa-service-worker.js').catch(err => {
        console.info('PWA service worker skipped:', err?.message || err);
      });
    });
  } catch (err) {
    console.info('PWA registration unavailable:', err?.message || err);
  }
})();
