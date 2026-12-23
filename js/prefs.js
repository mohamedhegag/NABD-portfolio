/* Language and theme: apply, persist, and announce changes to the other modules. */
(() => {
  const N = window.NABD, root = document.documentElement;
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* storage blocked: lasts for this visit */ } }
  };

  N.t = (key, x) => {
    const s = N.locales[root.lang]?.[key] ?? N.locales.ar[key] ?? key;
    return x === undefined ? s : s.replace('{x}', x);
  };

  /* data-i18n="key" sets text; data-i18n-attr="aria-label:key;alt:key" sets attributes. */
  N.translate = (scope = document) => {
    scope.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = N.t(el.dataset.i18n); });
    scope.querySelectorAll('[data-i18n-attr]').forEach(el => {
      el.dataset.i18nAttr.split(';').forEach(pair => {
        const [attr, key] = pair.split(':');
        el.setAttribute(attr, N.t(key));
      });
    });
    scope.querySelectorAll('[data-book]:not([data-book=""])').forEach(el => {
      el.setAttribute('aria-label', N.t('cta.prebookFor', N.t(el.dataset.book)));
    });
  };

  function labelTheme() {
    const key = root.dataset.mode === 'dark' ? 'theme.toLight' : 'theme.toDark';
    document.querySelectorAll('[data-theme-toggle]').forEach(b => {
      const label = b.querySelector('span');
      if (label) label.textContent = N.t(key); else b.setAttribute('aria-label', N.t(key));
    });
  }
  function setLang(lang, save) {
    root.lang = lang;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    if (save) store.set('nabd-lang', lang);
    N.translate();
    document.title = N.t('meta.title');
    labelTheme();
    root.classList.remove('i18n-pending');
    document.dispatchEvent(new Event('nabd:lang'));
  }

  const system = matchMedia('(prefers-color-scheme: dark)');
  const inherited = () => root.dataset.theme || (system.matches ? 'dark' : 'light');
  function setTheme(mode, save) {
    root.dataset.mode = mode;
    if (save) store.set('nabd-theme', mode);
    document.querySelector('meta[name=theme-color]').content = mode === 'dark' ? '#0B2A36' : '#D2EBE7';
    labelTheme();
  }

  let chosen = store.get('nabd-theme');
  document.addEventListener('click', e => {
    if (e.target.closest('[data-theme-toggle]')) setTheme(chosen = root.dataset.mode === 'dark' ? 'light' : 'dark', true);
    if (e.target.closest('[data-lang-toggle]')) setLang(root.lang === 'ar' ? 'en' : 'ar', true);
  });
  const follow = () => { if (!chosen) setTheme(inherited()); };
  system.addEventListener('change', follow);
  new MutationObserver(follow).observe(root, { attributes: true, attributeFilter: ['data-theme'] });

  setTheme(chosen || inherited());
  setLang(store.get('nabd-lang') || N.config.defaultLang);
})();
