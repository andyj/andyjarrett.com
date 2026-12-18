(() => {
  'use strict';
  const system = window.matchMedia('(prefers-color-scheme: dark)');
  const validThemes = ['light', 'dark', 'auto'];
  let selected = 'light';
  let lastGiscusTheme;
  let giscusReady = false;
  try {
    const stored = localStorage.getItem('theme');
    if (validThemes.includes(stored)) selected = stored;
  } catch { /* Appearance still works when browser storage is unavailable. */ }

  const applyTheme = () => {
    const resolved = selected === 'auto' ? (system.matches ? 'dark' : 'light') : selected;
    document.documentElement.setAttribute('data-bs-theme', resolved);
    document.querySelectorAll('[data-bs-theme-value]').forEach(button => {
      const active = button.dataset.bsThemeValue === selected;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    });
    const frame = document.querySelector('.giscus-frame');
    if (frame && giscusReady && lastGiscusTheme !== resolved) {
      frame.contentWindow.postMessage({ giscus: { setConfig: { theme: resolved } } }, 'https://giscus.app');
      lastGiscusTheme = resolved;
    }
    const giscusScript = document.querySelector('script[data-repo="andyj/andyjarrett.com"]');
    if (giscusScript) giscusScript.dataset.theme = resolved;
  };

  applyTheme();
  document.querySelectorAll('[data-bs-theme-value]').forEach(button => {
    button.addEventListener('click', () => {
      selected = button.dataset.bsThemeValue;
      try { localStorage.setItem('theme', selected); } catch { /* Keep this session's selection. */ }
      applyTheme();
    });
  });
  system.addEventListener('change', () => { if (selected === 'auto') applyTheme(); });
  window.addEventListener('message', event => {
    if (event.origin === 'https://giscus.app' && event.data?.giscus) {
      giscusReady = true;
      applyTheme();
    }
  });
})();
