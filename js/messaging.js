/* Validation helpers and the WhatsApp / Gmail / mailto links shared by both forms. */
(() => {
  const N = window.NABD, c = N.config;
  const latinDigits = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));

  N.links = (subject, body) => {
    const s = encodeURIComponent(subject), b = encodeURIComponent(body);
    return {
      whatsapp: `https://wa.me/${c.whatsapp}?text=${encodeURIComponent(`${subject}\n\n${body}`)}`,
      gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${c.email}&su=${s}&body=${b}`,
      mailto: `mailto:${c.email}?subject=${s}&body=${b}`
    };
  };

  N.lines = rows => rows.filter(([, v]) => v).map(([k, v]) => `${N.t(k)}: ${v}`).join('\n');

  N.read = form => Object.fromEntries([...new FormData(form)].map(([k, v]) =>
    [k, k === 'phone' ? latinDigits(v.trim()) : v.trim()]));

  function problem(el) {
    const v = el.value.trim();
    if (!v) return el.required ? (el.tagName === 'SELECT' ? 'er.spec' : 'er.req') : '';
    if (el.type === 'tel') {
      const d = latinDigits(v), n = d.replace(/\D/g, '').length;
      if (!/^\+?[\d\s()-]+$/.test(d) || n < 8 || n > 15) return 'er.phone';
    }
    if (el.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'er.email';
    return '';
  }
  function show(el, key) {
    const out = document.getElementById(`${el.id}-err`);
    if (!out) return;
    if (key) { out.dataset.i18n = key; el.setAttribute('aria-invalid', 'true'); }
    else { delete out.dataset.i18n; el.removeAttribute('aria-invalid'); }
    out.textContent = key ? N.t(key) : '';
  }
  const fields = form => [...form.querySelectorAll('input:not([type=radio]), select, textarea')];

  N.validate = form => {
    const bad = fields(form).filter(el => { const p = problem(el); show(el, p); return p; });
    bad[0]?.focus();
    return !bad.length;
  };
  N.clearErrors = form => fields(form).forEach(el => show(el, ''));
  N.liveErrors = form => form.addEventListener('input', e => {
    if (e.target.getAttribute('aria-invalid') === 'true') show(e.target, problem(e.target));
  });
})();
