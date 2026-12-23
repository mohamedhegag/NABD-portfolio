/* Contact form: one message, with send links that stay in sync with the fields. */
(() => {
  const N = window.NABD, $ = id => document.getElementById(id);
  const form = $('contact-form'), status = $('contact-status');
  const wa = $('send-whatsapp'), gm = $('send-gmail'), mail = $('send-mailto');
  let opened = '';

  function sync() {
    const d = N.read(form);
    const about = N.lines([['fl.name', d.name], ['fl.clinic', d.clinic], ['fl.phone', d.phone]]);
    const url = N.links(N.t('msg.contact'), [about, d.message].filter(Boolean).join('\n\n'));
    wa.href = url.whatsapp; gm.href = url.gmail; mail.href = url.mailto;
    status.textContent = opened ? N.t('ct.opened', N.t(opened)) : '';
  }
  [[wa, 'fl.whatsapp'], [gm, 'fl.gmail'], [mail, 'fl.email']].forEach(([a, key]) => a.addEventListener('click', e => {
    if (!N.validate(form)) { e.preventDefault(); return; }
    opened = key;
    sync();
  }));
  form.addEventListener('submit', e => { e.preventDefault(); wa.click(); });
  form.addEventListener('input', () => { opened = ''; sync(); });
  N.liveErrors(form);

  $('copy-email').addEventListener('click', async e => {
    const label = e.currentTarget.querySelector('span');
    let key = 'ct.copied';
    try { await navigator.clipboard.writeText(N.config.email); }
    catch { key = 'ct.copyFail'; getSelection().selectAllChildren($('email-text')); }
    label.textContent = N.t(key);
    setTimeout(() => { label.textContent = N.t('ct.copy'); }, 2500);
  });
  document.addEventListener('nabd:lang', sync);
  sync();
})();
