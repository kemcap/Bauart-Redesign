// Modul contact-form. Ohne Endpunkt wird nichts gesendet (A7).
// Mit Endpunkt: Versand als JSON an den PHP-Endpunkt (Ablauf wie bei CreAid-Media), Erfolg erst nach Annahme durch den Server.
document.querySelectorAll('[data-contact-form]').forEach((form) => {
  const status = form.querySelector('.form-status');
  const say = (text, state) => { status.textContent = text || ''; status.dataset.state = state || ''; };
  if (!form.dataset.endpoint) {
    form.addEventListener('submit', (event) => { event.preventDefault(); say(form.dataset.status); });
    return;
  }

  const msgs = JSON.parse(form.dataset.msgs || '{}');
  const submit = form.querySelector('[type=submit]');
  const sitekey = form.dataset.sitekey || '';
  let token = '';
  let widget = null;
  let busy = false;

  // Optional: Cloudflare Turnstile, erst geladen, wenn das Formular in Sicht kommt.
  if (sitekey) {
    const slot = form.querySelector('[data-captcha]');
    const load = () => {
      if (window.turnstile?.render) return render();
      window.bauartTurnstileLoaded = render;
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=bauartTurnstileLoaded';
      s.async = true;
      document.head.append(s);
    };
    const render = () => {
      if (widget !== null || !slot) return;
      widget = window.turnstile.render(slot, {
        sitekey, action: 'contact', language: 'de', size: 'flexible',
        callback: (t) => { token = t; },
        'expired-callback': () => { token = ''; },
        'error-callback': () => { token = ''; },
      });
    };
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
    }, { rootMargin: '300px' });
    io.observe(form);
    form.addEventListener('focusin', load, { once: true });
  }

  const reasons = { invalid_fields: 'invalid', rate_limit: 'rateLimit', captcha_required: 'captcha', captcha_invalid: 'captcha' };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    if (!form.reportValidity()) return;
    if (sitekey && !token) { say(msgs.captcha, 'error'); return; }

    const data = Object.fromEntries(new FormData(form).entries());
    for (const k of Object.keys(data)) if (typeof data[k] !== 'string') delete data[k];
    delete data['cf-turnstile-response'];
    if (sitekey) data.turnstile_token = token;

    busy = true;
    submit.disabled = true;
    form.setAttribute('aria-busy', 'true');
    say(msgs.sending, 'busy');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    let accepted = false;
    try {
      const res = await fetch(form.dataset.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        credentials: 'same-origin', cache: 'no-store', redirect: 'error',
        signal: controller.signal, body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok === true) {
        accepted = true;
        say(body.duplicate ? msgs.duplicate : msgs.success, 'ok');
        form.reset();
        if (window.gtag && !body.duplicate) window.gtag('event', 'generate_lead', { form_name: 'kontakt' });
      } else if (res.status === 409) {
        say(msgs.sending, 'busy');
      } else {
        say(msgs[reasons[body.status]] || msgs.error, 'error');
      }
    } catch {
      say(msgs.error, 'error');
    } finally {
      clearTimeout(timer);
      busy = false;
      submit.disabled = false;
      form.removeAttribute('aria-busy');
      if (sitekey && widget !== null) { token = ''; try { window.turnstile.reset(widget); } catch { /* bleibt leer */ } }
    }
  });
});
