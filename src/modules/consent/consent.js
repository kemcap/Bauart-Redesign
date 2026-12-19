/* Modul consent – Opt-in nach dem Vorbild der CreAid-Media Tracking Engine V1.0.
   Vor der Einwilligung keine Anfrage an Google. GA4 nur im Produktions-Build auf der Live-Domain. */
(() => {
  'use strict';
  const root = document.querySelector('[data-consent]');
  if (!root) return;
  const KEY = 'bauart-consent-v1', VERSION = 1, TTL = 180 * 86400000;
  const GA = root.dataset.ga || '';
  const live = root.dataset.live === 'true' && location.hostname === root.dataset.liveHost && location.protocol === 'https:' && /^G-[A-Z0-9]+$/.test(GA);
  const denied = { analytics_storage: 'denied', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  const layer = window.dataLayer = window.dataLayer || [];
  function gtag() { layer.push(arguments); }
  gtag('consent', 'default', { ...denied });
  const $ = (s) => root.querySelector(s);
  const steps = { first: $('[data-consent-step="first"]'), settings: $('[data-consent-step="settings"]') };
  const stats = $('#consent-stats');
  let started = false, returnFocus = null;

  function read() {
    try {
      const v = JSON.parse(localStorage.getItem(KEY));
      return v && v.version === VERSION && typeof v.analytics === 'boolean' && Number.isFinite(v.time) && v.time <= Date.now() && Date.now() - v.time < TTL ? v : null;
    } catch { return null; }
  }
  let choice = read();

  function grant() {
    if (!live || started || !choice?.analytics) return;
    started = true;
    window['ga-disable-' + GA] = false;
    gtag('consent', 'update', { ...denied, analytics_storage: 'granted' });
    gtag('js', new Date());
    gtag('config', GA);
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA);
    document.head.appendChild(s);
  }
  function clearCookies() {
    const host = location.hostname, domains = ['', host, host.replace(/^www\./, ''), '.' + host.replace(/^www\./, '')];
    for (const part of document.cookie.split(';')) {
      const name = part.split('=')[0].trim();
      if (!/^_ga(?:_|$)|^_gid$|^_gat(?:_|$)/.test(name)) continue;
      for (const d of domains) document.cookie = name + '=; Max-Age=0; path=/; Secure; SameSite=Lax' + (d ? '; domain=' + d : '');
    }
  }
  function stop() {
    if (GA) window['ga-disable-' + GA] = true;
    if (started) gtag('consent', 'update', { ...denied });
    clearCookies();
  }
  function show(step, focus = true) {
    root.hidden = false;
    steps.first.hidden = step !== 'first';
    steps.settings.hidden = step !== 'settings';
    stats.checked = !!choice?.analytics;
    root.setAttribute('aria-labelledby', step === 'settings' ? 'consent-settings-title' : 'consent-title');
    $('[data-consent-feedback]').textContent = '';
    if (focus) root.querySelector(step === 'settings' ? '#consent-settings-title' : '#consent-title').focus({ preventScroll: true });
  }
  function hide() {
    root.hidden = true;
    if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
    returnFocus = null;
  }
  function status() {
    document.querySelectorAll('[data-consent-status]').forEach((el) => {
      el.textContent = choice ? (choice.analytics ? 'Statistik erlaubt' : 'Nur notwendige') : 'Noch keine Auswahl';
    });
  }
  function save(analytics) {
    const wasStarted = started;
    choice = { version: VERSION, time: Date.now(), analytics };
    let ok = false;
    try { localStorage.setItem(KEY, JSON.stringify(choice)); ok = true; } catch { /* privater Modus */ }
    if (analytics) grant(); else stop();
    status();
    if (!analytics && wasStarted && ok) { location.reload(); return; }
    if (!ok) { $('[data-consent-feedback]').textContent = 'Die Auswahl konnte nicht dauerhaft gespeichert werden. Sie gilt nur für diese Seite.'; return; }
    hide();
  }

  root.querySelectorAll('[data-consent-choice]').forEach((b) => b.addEventListener('click', () => {
    const c = b.dataset.consentChoice;
    save(c === 'all' || (c === 'save' && stats.checked));
  }));
  $('[data-consent-custom]').addEventListener('click', () => show('settings'));
  $('[data-consent-back]').addEventListener('click', () => show('first'));
  root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && choice) hide(); });
  document.querySelectorAll('[data-consent-open]').forEach((el) => el.addEventListener('click', (e) => {
    e.preventDefault(); returnFocus = document.activeElement; show('settings');
  }));
  window.addEventListener('storage', (e) => {
    if (e.key !== KEY && e.key !== null) return;
    choice = read(); status();
    if (choice?.analytics) grant(); else { stop(); if (started) location.reload(); }
  });

  if (choice?.analytics) grant(); else stop();
  status();
  // Auf Datenschutz und Impressum nicht automatisch öffnen, damit beide ungestört lesbar sind.
  if (!choice && !/\/(datenschutzerklaerung|impressum)\/?$/.test(location.pathname)) show('first', false);
})();
