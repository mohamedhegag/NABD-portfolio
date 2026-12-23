/* Pre-booking dialog. Any element with data-book opens it; its value names the feature of interest. */
(() => {
  const N = window.NABD, $ = id => document.getElementById(id);
  const dlg = $('booking'), form = $('booking-form'), done = $('booking-done');
  let interest = '', last = null;

  function showStep(ok) {
    $('booking-intro').hidden = form.hidden = ok;
    done.hidden = !ok;
    dlg.setAttribute('aria-labelledby', ok ? 'booking-ok-title' : 'booking-title');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-book]');
    if (!b) return;
    interest = b.dataset.book;
    if (b.dataset.specialty) $('bk-spec').value = b.dataset.specialty;
    N.clearErrors(form);
    showStep(false);
    dlg.showModal();
    dlg.scrollTop = 0;
  });

  /* status: 'send' (the visitor still has to send it), 'sent' (endpoint accepted it), 'fail' */
  function render() {
    if (!last) return;
    const { data, status } = last;
    const wa = data.channel === 'whatsapp', name = N.t(wa ? 'fl.whatsapp' : 'fl.gmail');
    const rows = [
      ['fl.clinic', data.clinic], ['fl.doctor', data.doctor], ['fl.spec', N.t(`spec.${data.specialty}`)],
      ['fl.phone', data.phone], ['fl.email', data.email], ['msg.channel', name],
      ['bk.interest', last.interest.startsWith('f.') && N.t(last.interest)]
    ].filter(r => r[1]);
    $('booking-ok-text').textContent = N.t({ send: 'bk.okSend', sent: 'bk.okSent', fail: 'bk.fail' }[status], name);
    $('booking-summary').replaceChildren(...rows.map(([k, v]) => {
      const div = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
      const val = document.createElement('bdi');
      dt.textContent = N.t(k); val.textContent = v; dd.append(val);
      div.append(dt, dd);
      return div;
    }));
    const send = $('booking-send'), url = N.links(N.t('msg.booking'), N.lines(rows));
    send.hidden = status === 'sent';
    send.href = wa ? url.whatsapp : url.gmail;
    send.querySelector('span').textContent = N.t(wa ? 'bk.sendWa' : 'bk.sendGm');
    send.querySelector('use').setAttribute('href', wa ? '#i-chat' : '#i-mail');
  }

  async function deliver(data) {
    if (!N.config.bookingEndpoint) return 'send';
    try {
      const r = await fetch(N.config.bookingEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({ ...data, interest, lang: document.documentElement.lang, createdAt: new Date().toISOString() })
      });
      return r.ok ? 'sent' : 'fail';
    } catch { return 'fail'; }
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (!N.validate(form)) return;
    const btn = form.querySelector('[type=submit]'), data = N.read(form);
    btn.disabled = true; btn.textContent = N.t('bk.sending');
    const status = await deliver(data);
    btn.disabled = false; btn.textContent = N.t('bk.submit');
    last = { data, status, interest };
    render();
    showStep(true);
    dlg.scrollTop = 0;
    $('booking-ok-title').focus();
  });
  $('booking-edit').addEventListener('click', () => { showStep(false); $('bk-clinic').focus(); });
  N.liveErrors(form);
  document.addEventListener('nabd:lang', render);
})();
