/* Navigation, specialty tabs, preview lightbox, dialog closing and scroll motion. */
(() => {
  const N = window.NABD, $ = id => document.getElementById(id);
  const rtl = () => document.documentElement.dir === 'rtl';

  /* Mobile menu */
  const menuBtn = $('menu-btn'), menu = $('menu');
  const setMenu = open => { menuBtn.setAttribute('aria-expanded', open); menu.classList.toggle('open', open); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', e => { if (!e.target.closest('.nav')) setMenu(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); menuBtn.focus(); }
  });

  /* Current section in the navbar */
  const links = [...menu.querySelectorAll('a[href^="#"]')];
  const spy = new IntersectionObserver(es => es.forEach(e => {
    const a = links.find(l => l.hash === `#${e.target.id}`);
    if (e.isIntersecting) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }), { rootMargin: '-45% 0px -50%' });
  links.forEach(l => spy.observe(document.querySelector(l.hash)));

  /* Specialty tabs drive the triage example */
  const tabs = [...document.querySelectorAll('[role=tab]')], panel = $('triage-panel');
  function pick(tab, focus) {
    const s = tab.dataset.spec, urgent = s === 'int', book = $('triage-book');
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; });
    panel.setAttribute('aria-labelledby', tab.id);
    panel.classList.toggle('urgent', urgent);
    panel.querySelectorAll('[data-part]').forEach(el => { el.dataset.i18n = `tri.${s}.${el.dataset.part}`; });
    $('triage-state').dataset.i18n = urgent ? 'triage.urgent' : 'triage.wait';
    book.dataset.specialty = s;
    book.dataset.book = `spec.${s}`;
    N.translate(panel);
    N.translate(book.parentElement);
    if (focus) tab.focus();
  }
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => pick(t));
    t.addEventListener('keydown', e => {
      const fwd = rtl() ? 'ArrowLeft' : 'ArrowRight', back = rtl() ? 'ArrowRight' : 'ArrowLeft';
      const to = { [fwd]: i + 1, [back]: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
      if (to === undefined) return;
      e.preventDefault();
      pick(tabs[(to + tabs.length) % tabs.length], true);
    });
  });

  /* Preview lightbox */
  const box = $('lightbox'), stage = $('lightbox-stage'), shots = [...document.querySelectorAll('.shot')];
  let at = 0;
  function show(i) {
    at = (i + shots.length) % shots.length;
    const art = shots[at].querySelector('.shot-art').firstElementChild.cloneNode(true);
    const cap = $('lightbox-title');
    stage.replaceChildren(art);
    stage.classList.toggle('ui', art.tagName !== 'IMG');
    cap.dataset.i18n = shots[at].querySelector('.shot-name').dataset.i18n;
    cap.textContent = N.t(cap.dataset.i18n);
  }
  shots.forEach((s, i) => s.querySelector('.shot-name').addEventListener('click', () => { show(i); box.showModal(); }));
  $('lightbox-prev').addEventListener('click', () => show(at - 1));
  $('lightbox-next').addEventListener('click', () => show(at + 1));
  box.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (d) show(at + (rtl() ? -d : d));
  });

  /* Dialogs close from their buttons or the backdrop */
  document.querySelectorAll('dialog').forEach(d => {
    let onBackdrop = false;
    d.addEventListener('pointerdown', e => { onBackdrop = e.target === d; });
    d.addEventListener('click', e => {
      if (e.target.closest('[data-close]') || (e.target === d && onBackdrop)) d.close();
    });
  });

  /* Panels settle into place on scroll. Content is only offset, never hidden. */
  const settle = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); settle.unobserve(e.target); }
  }), { rootMargin: '0px 0px -8%' });
  document.querySelectorAll('.rise').forEach(el => settle.observe(el));
})();
