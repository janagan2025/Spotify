(() => {
  'use strict';

  const form = document.getElementById('searchForm');
  const input = document.getElementById('searchInput');
  const copyBtn = document.getElementById('copyFilter');
  const filterText = document.getElementById('filterText');
  const installBtn = document.getElementById('installBtn');

  const albumInput = document.getElementById('albumInput');
  const openAlbum = document.getElementById('openAlbum');
  const openEmbed = document.getElementById('openEmbed');
  const albumStatus = document.getElementById('albumStatus');

  // Search
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    location.href = 'https://open.spotify.com/search/' + encodeURIComponent(q);
  });

  // Extract Spotify album/playlist ID
  function extractSpotifyId(urlOrUri) {
    const v = (urlOrUri || '').trim();
    if (!v) return null;

    // spotify:album:ID or spotify:playlist:ID or spotify:track:ID
    const uriMatch = v.match(/^spotify:(album|playlist|track):([a-zA-Z0-9]+)$/);
    if (uriMatch) return { type: uriMatch[1], id: uriMatch[2] };

    // https://open.spotify.com/album/ID?si=...
    try {
      const u = new URL(v);
      if (!u.hostname.includes('spotify.com')) return null;
      const parts = u.pathname.split('/').filter(Boolean);
      // e.g. ['album', 'ID'] or ['intl-de', 'album', 'ID']
      const idx = parts.findIndex(p => ['album', 'playlist', 'track'].includes(p));
      if (idx !== -1 && parts[idx + 1]) {
        return { type: parts[idx], id: parts[idx + 1] };
      }
    } catch (_) {
      // Maybe raw ID or partial
      const shortMatch = v.match(/(album|playlist|track)\/([a-zA-Z0-9]+)/);
      if (shortMatch) return { type: shortMatch[1], id: shortMatch[2] };
    }
    return null;
  }

  openAlbum.addEventListener('click', () => {
    const parsed = extractSpotifyId(albumInput.value);
    if (!parsed) {
      albumStatus.textContent = '❌ சரியான Spotify Album / Playlist URL paste செய்யவும்.';
      return;
    }
    if (parsed.type === 'track') {
      albumStatus.textContent = '⚠️ இது single track link. Album link (/album/...) paste செய்யவும்.';
      return;
    }
    const target = `https://open.spotify.com/${parsed.type}/${parsed.id}`;
    albumStatus.textContent = '✓ Album context-இல் திறக்கப்படுகிறது…';
    location.href = target;
  });

  openEmbed.addEventListener('click', () => {
    const parsed = extractSpotifyId(albumInput.value);
    if (!parsed) {
      albumStatus.textContent = '❌ சரியான Album / Playlist URL paste செய்யவும்.';
      return;
    }
    if (parsed.type === 'track') {
      albumStatus.textContent = '⚠️ Single track-க்கு embed sequential album player பொருந்தாது.';
      return;
    }
    const embed = `https://open.spotify.com/embed/${parsed.type}/${parsed.id}?utm_source=generator`;
    albumStatus.textContent = '✓ Embed player (Smart Shuffle இல்லாத sequential list) திறக்கப்படுகிறது…';
    location.href = embed;
  });

  // Copy filter rules
  copyBtn.addEventListener('click', async () => {
    const rules = filterText.textContent.trim();
    try {
      await navigator.clipboard.writeText(rules);
      copyBtn.textContent = 'Copied ✓';
      copyBtn.classList.add('copied');
      setTimeout(() => {
        copyBtn.textContent = 'Copy Queue-Safe Rules';
        copyBtn.classList.remove('copied');
      }, 2000);
    } catch (_) {
      const range = document.createRange();
      range.selectNodeContents(filterText);
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      copyBtn.textContent = 'Selected — Copy manually';
      setTimeout(() => { copyBtn.textContent = 'Copy Queue-Safe Rules'; }, 2500);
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
