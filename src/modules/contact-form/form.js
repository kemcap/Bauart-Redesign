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
  let verificationPause = 0;

  // Wie bei CreAid-Media: Prüfbalken und echter Button teilen denselben Platz.
  const submitSlot = form.querySelector('[data-submit-slot]');
  const captcha = form.querySelector('[data-captcha]');
  const showVerified = (verified) => {
    if (!sitekey) return;
    submitSlot?.classList.toggle('is-verified', verified);
    if (captcha) captcha.inert = verified;
    submit.disabled = busy || !verified;
  };
  const invalidate = (message) => {
    clearTimeout(verificationPause);
    token = '';
    showVerified(false);
    if (message && !busy) say(message, 'captcha');
  };
  // Optional: Cloudflare erst laden, wenn der Absendeplatz in Sicht kommt.
  if (sitekey && submitSlot && captcha) {
    showVerified(false);
    let loading = false;
    const compact = () => submitSlot.getBoundingClientRect().width < 300;
    submitSlot.classList.toggle('is-compact', compact());
    const render = () => {
      if (widget !== null) return;
      const small = compact();
      submitSlot.classList.toggle('is-compact', small);
      try {
        widget = window.turnstile.render(captcha, {
          sitekey, action: 'contact', language: 'de', theme: 'light',
          size: small ? 'compact' : 'flexible', appearance: 'always',
          callback: (t) => {
            token = t;
            clearTimeout(verificationPause);
            // Den sichtbaren Erfolg kurz stehen lassen, bevor der Button einblendet.
            const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
            verificationPause = setTimeout(() => {
              if (token === t) showVerified(true);
            }, reduced ? 0 : 450);
            if (!busy && status.dataset.state === 'captcha') say('', '');
          },
          'expired-callback': () => invalidate(),
          'timeout-callback': () => invalidate(msgs.captcha),
          'error-callback': () => invalidate(msgs.captcha),
        });
      } catch { invalidate(msgs.error); }
    };
    const load = () => {
      if (loading || widget !== null) return;
      loading = true;
      submitSlot.classList.remove('is-awaiting');
      if (window.turnstile?.render) { render(); return; }
      const timer = setTimeout(() => invalidate(msgs.error), 20000);
      window.bauartTurnstileLoaded = () => { clearTimeout(timer); render(); };
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=bauartTurnstileLoaded';
      s.async = true;
      s.onerror = () => { clearTimeout(timer); invalidate(msgs.error); };
      document.head.append(s);
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { io.disconnect(); load(); }
      }, { rootMargin: '400px 0px' });
      io.observe(submitSlot);
    } else load();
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
      form.removeAttribute('aria-busy');
      if (sitekey) {
        invalidate();
        if (widget !== null) { try { window.turnstile.reset(widget); } catch { /* bleibt gesperrt */ } }
      } else submit.disabled = false;
    }
  });
});
