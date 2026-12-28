(() => {
  'use strict';

  const form = document.getElementById('searchForm');
  const input = document.getElementById('searchInput');
  const copyBtn = document.getElementById('copyFilter');
  const filterText = document.getElementById('filterText');
  const installBtn = document.getElementById('installBtn');

  // Search → Spotify web (path-based)
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    location.href = 'https://open.spotify.com/search/' + encodeURIComponent(q);
  });

  // Copy filter rules
  copyBtn.addEventListener('click', async () => {
    const rules = filterText.textContent.trim();
    try {
      await navigator.clipboard.writeText(rules);
      copyBtn.textContent = 'Copied ✓';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = 'Copy Filter Rules';
        copyBtn.classList.remove('copied');
      }, 2000);
    } catch (_) {
      // Fallback
      const range = document.createRange();
      range.selectNodeContents(filterText);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      copyBtn.textContent = 'Selected — Copy manually';
      setTimeout(() => { copyBtn.textContent = 'Copy Filter Rules'; }, 2500);
    }
  });

  // Install prompt
  let installPrompt = null;
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    installPrompt = event;
    installBtn.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    installPrompt = null;
    installBtn.hidden = true;
  });
  installBtn.addEventListener('click', async () => {
    if (!installPrompt) return;
    const p = installPrompt;
    installPrompt = null;
    installBtn.hidden = true;
    p.prompt();
    try { await p.userChoice; } catch (_) {}
  });

  // Service worker
  const isSecure =
    location.protocol === 'https:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1';

  if ('serviceWorker' in navigator && isSecure) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();