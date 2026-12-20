// BAUART – Verhalten aus dem Entwurf (main:index.html), verallgemeinert für alle Seiten.
// Ohne JavaScript bleiben alle Inhalte sichtbar und alle Links nutzbar.
(() => {
  const d = document.querySelector('.design');
  if (!d) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const rail = d.querySelector('.nav-rail');
  const nav = rail.querySelector('nav');
  const menu = rail.querySelector('.menu');
  const motionOn = () => !reduce.matches && !d.classList.contains('motion-off');
  let lastY = scrollY, up = 0, down = 0, raf = 0, scrollTween = 0, tweening = false;
  const root = document.documentElement;
  // Läuft die eigene Scroll-Animation, greift das Einrasten der Google-Sektion nicht ein.
  const setTweening = (on) => { tweening = on; };
  const progress = new WeakMap();

  // Menü
  const closeMenu = () => { nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); };
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', String(nav.classList.toggle('open'))));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menu.focus(); } });
  document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !rail.contains(e.target)) closeMenu(); });
  // Tastatur: verlässt der Fokus den Kopf, schließt das offene Menü (sonst liegt es über dem fokussierten Inhalt).
  rail.addEventListener('focusout', (e) => { if (nav.classList.contains('open') && e.relatedTarget && !rail.contains(e.relatedTarget)) closeMenu(); });
  const setAway = (state) => { rail.classList.toggle('nav-away', state); if (state) closeMenu(); };

  // Weiches Scrollen zu Ankern auf derselben Seite
  function go(y) {
    cancelAnimationFrame(scrollTween);
    const start = scrollY, dist = y - start;
    if (!motionOn()) { setTweening(true); window.scrollTo({ top: y, behavior: 'instant' }); requestAnimationFrame(() => setTweening(false)); return; }
    setTweening(true);
    const t0 = performance.now(), dur = clamp(Math.abs(dist) * 0.42, 750, 1600);
    const step = (now) => {
      const p = clamp((now - t0) / dur, 0, 1);
      window.scrollTo({ top: start + dist * (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2), behavior: 'instant' });
      if (p < 1) scrollTween = requestAnimationFrame(step); else requestAnimationFrame(() => setTweening(false));
    };
    scrollTween = requestAnimationFrame(step);
  }
  // Bildschirmfüllende Blöcke (Stapel-Galerie, Kontakt + Footer) beginnen exakt an der Oberkante des Fensters.
  // Ziele darin (z. B. #d1-kontakt unter dem Ticker) springen auf die Kante des ganzen Blocks, nicht auf ihre eigene Lage.
  const scrollToEl = (t) => {
    const block = t.closest('.closing-screen') || (t.classList.contains('stack-section') ? t : null);
    go(Math.max(0, scrollY + (block || t).getBoundingClientRect().top - (block ? 0 : 85)));
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((ev) => addEventListener(ev, () => { if (tweening) { cancelAnimationFrame(scrollTween); setTweening(false); } }, { passive: true }));
  d.querySelectorAll('a[href*="#"]').forEach((a) => {
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash === '#inhalt') return;
    a.addEventListener('click', (e) => {
      const t = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!t) return;
      e.preventDefault(); closeMenu(); history.pushState(null, '', url.hash); scrollToEl(t);
    });
  });
  if (location.hash) { const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) addEventListener('load', () => scrollToEl(t), { once: true }); }

  // Einblenden beim Scrollen
  const observer = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove('waiting'); observer.unobserve(e.target); } }), { threshold: 0.06 });
  function setup() {
    d.classList.toggle('no-motion', reduce.matches);
    if (!motionOn()) { d.querySelectorAll('.waiting').forEach((el) => el.classList.remove('waiting')); return; }
    d.classList.add('motion-ready');
    d.querySelectorAll('[data-reveal]').forEach((el) => {
      if (el.dataset.observed) return;
      el.dataset.observed = '1';
      if (el.getBoundingClientRect().top > innerHeight + 10) el.classList.add('waiting');
      observer.observe(el);
    });
  }

  function frame() {
    raf = 0;
    setup();
    const y = Math.max(0, scrollY), delta = y - lastY; lastY = y;
    const focus = rail.contains(document.activeElement);
    if (y < 20) { up = down = 0; setAway(false); }
    else if (delta > 0) { down += delta; up = 0; if (down >= 8 && !focus) setAway(true); }
    else if (delta < 0) { up -= delta; down = 0; if (up >= 50) setAway(false); }
    const motion = motionOn();

    // Startseite: Zeile „Bauen auf moderne Art“ bleibt oben stehen, bis Sektion 2 endet (CSS sticky).
    // Ist das Menü eingeblendet, rückt sie darunter (Klasse is-stuck, Versatz in CSS).
    const strip = d.querySelector('.intro-wrap > .intro-c');
    if (strip) {
      const w = strip.parentElement.getBoundingClientRect();
      strip.classList.toggle('is-stuck', w.top < 0 && w.bottom > strip.offsetHeight + 120);
    }

    const meter = d.querySelector('.service-meter');
    if (meter) {
      const sv = [...d.querySelectorAll('.services .svc')]; let k = 0;
      const grid = d.querySelector('.services .service-grid');
      const swipe = grid && grid.scrollWidth > grid.clientWidth + 4; // Handy: Wischleiste
      if (swipe) {
        const gl = grid.getBoundingClientRect().left + parseFloat(getComputedStyle(grid).scrollPaddingLeft || 0);
        sv.forEach((el, i) => {
          const r = el.getBoundingClientRect(), dist = (r.left - gl) / (r.width + 14);
          if (Math.abs(dist) < 0.5) k = i;
          const link = el.firstElementChild; if (link) link.style.setProperty('--svc-d', Math.min(1, Math.abs(dist)).toFixed(3));
        });
      } else sv.forEach((el, i) => { if (el.getBoundingClientRect().top < innerHeight * 0.7) k = i; });
      meter.querySelector('span').textContent = `${String(k + 1).padStart(2, '0')} / ${String(sv.length).padStart(2, '0')}`;
      meter.querySelector('i').style.transform = `scaleX(${(k + 1) / sv.length})`;
    }

    const sec = d.querySelector('.stack-section');
    if (!sec) return;
    const cards = [...sec.querySelectorAll('.stack-card')];
    if (!motion) { cards.forEach((c) => { c.tabIndex = 0; c.removeAttribute('aria-hidden'); }); return; }
    const rect = sec.getBoundingClientRect();
    const target = clamp(-rect.top / Math.max(1, sec.offsetHeight - innerHeight), 0, 1) * (cards.length - 1);
    let val = progress.has(sec) ? progress.get(sec) : target;
    val += (target - val) * 0.085; if (Math.abs(target - val) < 0.001) val = target;
    progress.set(sec, val);
    const idx = clamp(Math.floor(val + 0.48), 0, cards.length - 1), compact = d.clientWidth <= 700, base = compact ? 9 : 18;
    const deck = sec.querySelector('.stack-deck');
    cards.forEach((c, i) => {
      const t = val - i, old = Math.max(0, t), future = Math.max(0, -t);
      // Abgelegte Karten wandern sanft zur Seite aus dem Stapel und blenden dabei aus,
      // kommende Karten blenden weich ein; nichts verschwindet schlagartig.
      const out = Math.min(old, 1.2);
      const yy = t >= 0 ? out * base : future <= 1 ? future * (deck.clientHeight * 0.92) : deck.clientHeight * (0.92 + (future - 1) * 0.15);
      c.style.setProperty('--stack-y', `${yy}px`);
      c.style.setProperty('--stack-x', `${t >= 0 ? out * deck.clientWidth * (compact ? 0.35 : 0.5) : 0}px`);
      c.style.setProperty('--stack-scale', t >= 0 ? 1 - out * 0.06 : 1);
      c.style.setProperty('--stack-opacity', t >= 0 ? clamp(1 - old * 0.9, 0, 1) : clamp(1 - (future - 1) / 0.35, 0, 1));
      c.style.setProperty('--stack-z', i + 1);
      c.classList.toggle('is-current', i === idx);
      c.tabIndex = i === idx ? 0 : -1;
      if (i === idx) c.removeAttribute('aria-hidden'); else c.setAttribute('aria-hidden', 'true');
    });
    sec.querySelectorAll('[data-stack-jump]').forEach((b, i) => b.setAttribute('aria-current', String(i === idx)));
    sec.querySelector('.stack-meter i').style.transform = `scaleX(${(val + 1) / cards.length})`;
    if (Math.abs(target - val) > 0.001) request();
  }
  function request() { if (!raf) raf = requestAnimationFrame(frame); }

  // Stapel-Galerie: Sprungmarken
  const sec = d.querySelector('.stack-section');
  if (sec) {
    const n = sec.querySelectorAll('.stack-card').length - 1 || 1;
    sec.querySelectorAll('[data-stack-jump]').forEach((b) => b.addEventListener('click', () => go(scrollY + sec.getBoundingClientRect().top + (sec.offsetHeight - innerHeight) * Number(b.dataset.stackJump) / n)));
  }

  // Handy (Kemal 20.12.): Ein Wisch in die Google-Sektion gleitet an ihre Oberkante und stoppt dort;
  // der nächste Wisch scrollt sofort normal weiter. Einmal pro Durchgang, in beide Richtungen.
  const rv = d.classList.contains('home') && d.querySelector('.review');
  if (rv) {
    const sm = matchMedia('(max-width: 600px)');
    // Bleibt der Wisch zwischen Google-Sektion und Kontakt stehen, gleitet die Seite in Wischrichtung weiter.
    const cs = d.querySelector('.closing-screen');
    let prev = null, armed = true, rel = 0, set = 0, touch = false, lastY = scrollY, dir = 0;
    const unlock = () => { clearTimeout(rel); root.style.overflow = ''; };
    ['touchstart', 'wheel'].forEach((ev) => addEventListener(ev, () => { unlock(); touch = ev === 'touchstart'; }, { passive: true }));
    ['touchend', 'touchcancel'].forEach((ev) => addEventListener(ev, () => { touch = false; }, { passive: true }));
    const settle = () => {
      if (touch || tweening || !cs) return;
      const c = cs.getBoundingClientRect().top, t = rv.getBoundingClientRect().top, h = innerHeight;
      if (dir > 0 && c > 1 && c < h - 2 && t < 0) scrollTo({ top: scrollY + c, behavior: 'smooth' });
      else if (dir < 0 && t < -1 && t > 2 - h && c > 0) scrollTo({ top: scrollY + t, behavior: 'smooth' });
    };
    addEventListener('scroll', () => {
      clearTimeout(set);
      if (!sm.matches || !motionOn() || tweening) { prev = null; return; }
      if (scrollY !== lastY) dir = scrollY > lastY ? 1 : -1;
      lastY = scrollY; set = setTimeout(settle, 140);
      const r = rv.getBoundingClientRect(), top = r.top;
      if (top >= innerHeight || r.bottom <= 0) armed = true;
      if (armed && prev !== null && ((prev > 0 && top <= 0) || (prev < 0 && top >= 0))) {
        armed = false; root.style.overflow = 'hidden'; // beendet den Schwung
        scrollTo({ top: scrollY + top, behavior: 'smooth' });
        clearTimeout(rel); rel = setTimeout(unlock, 450);
      }
      prev = top;
    }, { passive: true });
  }

  // Bewertungs-Karussell
  const rev = d.querySelector('.review-carousel');
  if (rev) {
    const slides = [...rev.querySelectorAll('.review-slide')]; let n = 0;
    const show = (i) => { n = (i + slides.length) % slides.length; slides.forEach((s, j) => { s.hidden = j !== n; }); rev.querySelector('.review-count').textContent = `${String(n + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`; };
    rev.querySelector('[data-review-prev]').addEventListener('click', () => show(n - 1));
    rev.querySelector('[data-review-next]').addEventListener('click', () => show(n + 1));
  }

  // Galerie-Dialog (Startseite)
  const dlg = document.querySelector('.gallery-dialog');
  if (dlg) {
    document.querySelectorAll('[data-gallery]').forEach((b) => b.addEventListener('click', () => {
      const src = b.querySelector('img');
      dlg.querySelector('h2').textContent = b.dataset.name || '';
      const img = dlg.querySelector('img'); img.src = src.currentSrc || src.src; img.alt = b.dataset.name || '';
      dlg.showModal();
    }));
    dlg.querySelector('.close').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  }

  // Gutenberg-Akkordeon (Ratgeber-Artikel)
  document.querySelectorAll('.wp-block-accordion-heading__toggle').forEach((btn) => {
    const item = btn.closest('.wp-block-accordion-item');
    btn.addEventListener('click', () => {
      const open = !item.classList.contains('is-open');
      item.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });

  addEventListener('scroll', request, { passive: true });
  document.querySelectorAll('.services .service-grid').forEach((g) => g.addEventListener('scroll', request, { passive: true }));
  addEventListener('resize', request, { passive: true });
  reduce.addEventListener('change', request);
  request();

  // Pfeile in Knöpfen: sanftes Anstupsen, nur sichtbare Knöpfe, versetzt; aus bei „Bewegung reduzieren“ (Kemal 19.12.)
  const arrows = [...document.querySelectorAll('.btn > span[aria-hidden="true"]')];
  arrows.forEach((a, i) => { a.classList.add('btn-arrow'); a.style.setProperty('--arrow-delay', `${(i % 5) * 0.45}s`); });
  if ('IntersectionObserver' in window) {
    const ao = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-live', e.isIntersecting && motionOn())), { threshold: 0.6 });
    arrows.forEach((a) => ao.observe(a));
    reduce.addEventListener('change', () => { if (!motionOn()) arrows.forEach((a) => a.classList.remove('is-live')); });
  }

  // Glas-Glanz (Kemal 19.12.): eine gemeinsame Lichtquelle. Alle ~3 s läuft EIN schräges Lichtband über die ganze Seite;
  // jede sichtbare Fläche zeigt den Reflex genau dort, wo das Band sie gerade schneidet (gleicher Winkel, gleiche Stärke).
  const glint = (host) => { const g = document.createElement('span'); g.className = 'glint'; g.setAttribute('aria-hidden', 'true'); host.prepend(g); return g; };
  const shiners = [...document.querySelectorAll('.design .btn, .design .brand-footer')].map(glint);
  if ('IntersectionObserver' in window && shiners.length) {
    const seen = new Set();
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))), { threshold: 0.3 });
    shiners.forEach((g) => io.observe(g));
    const SWEEP = 1800, tan = Math.tan(18 * Math.PI / 180);
    const sweep = (targets) => {
      if (!motionOn() || document.hidden) return;
      const lit = targets || [...seen]; if (!lit.length) return;
      const w = parseFloat(getComputedStyle(lit[0]).getPropertyValue('--light-w')) || 150;
      const span = innerWidth + innerHeight * tan + 2 * w, t0 = performance.now();
      lit.forEach((g) => g.style.setProperty('--gon', '1'));
      const frame = (now) => {
        const k = Math.min(1, (now - t0) / SWEEP), e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        const X = e * span - w; // Lage des Bandes am oberen Bildrand (Seitenkoordinate x)
        lit.forEach((g) => { const r = g.getBoundingClientRect(); g.style.setProperty('--gx', (X - (r.top + r.height / 2) * tan - r.left).toFixed(1)); });
        if (k < 1) requestAnimationFrame(frame); else lit.forEach((g) => { g.style.setProperty('--gon', '0'); g.style.setProperty('--gx', '-400'); });
      };
      requestAnimationFrame(frame);
    };
    setInterval(() => sweep(), 3000);
    // Menüleiste: Reflex wird durch Bewegung ausgelöst (Scrollen nach mindestens 0,8 s Ruhe)
    const headGlint = [...document.querySelectorAll('.design .head')].map(glint);
    let lastScroll = 0;
    addEventListener('scroll', () => { const now = performance.now(); if (now - lastScroll > 800) sweep(headGlint); lastScroll = now; }, { passive: true });
  }
  // Immobilienwirtschaft: Projektablauf als Sticky-Bereich (nur breite Ansicht mit Bewegung; sonst Schritte untereinander)
  document.querySelectorAll('.design [data-process]').forEach((sec) => {
    const steps = [...sec.querySelectorAll('.process-step')], frames = [...sec.querySelectorAll('.process-frame')], dots = [...sec.querySelectorAll('.process-dots i')];
    const list = sec.querySelector('.process-steps');
    let active = 0, on = false;
    const show = (i) => { if (i === active) return; active = i; [steps, frames, dots].forEach((set) => set.forEach((el, k) => el.classList.toggle('is-active', k === i))); };
    const measure = () => { list.style.setProperty('--step-h', '0px'); const h = Math.max(...steps.map((s) => s.scrollHeight)); list.style.setProperty('--step-h', `${h}px`); };
    const update = () => {
      if (!on) return;
      const r = sec.getBoundingClientRect(), run = r.height - innerHeight;
      const p = run > 0 ? Math.min(1, Math.max(0, -r.top / run)) : 0;
      show(Math.min(steps.length - 1, Math.floor(p * steps.length)));
    };
    const setup = () => {
      const want = motionOn() && sec.getBoundingClientRect().width > 850 && innerHeight >= 560;
      if (want !== on) { on = want; sec.classList.toggle('is-sticky', on); sec.style.setProperty('--steps', steps.length); if (!on) { active = -1; show(0); } }
      if (on) { measure(); update(); }
    };
    setup();
    addEventListener('resize', setup, { passive: true });
    addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
    if (window.matchMedia) matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', setup);
  });
  // Putz-Textur auf farbigen Flächen; verschiebt sich beim Scrollen leicht gegenläufig (bei „Bewegung reduzieren“ statisch)
  const texes = [...document.querySelectorAll('.design .btn, .design .brand-footer, .design .ticker:not(.ticker-quiet), .design.c.home .services#d1-leistungen, .design .review, .design .dock-cta')].map((host) => { const t = document.createElement('span'); t.className = 'tex'; t.setAttribute('aria-hidden', 'true'); host.prepend(t); return t; });
  // Ticker-Textur: gleiche Geschwindigkeit wie der Lauftext (Spur läuft -50 % ihrer Breite in animation-duration)
  const tickerTex = () => document.querySelectorAll('.design .ticker > .tex').forEach((t) => {
    const track = t.parentElement.querySelector('.ticker-track'); if (!track) return;
    const dur = parseFloat(getComputedStyle(track).animationDuration) || 48, half = track.scrollWidth / 2;
    if (half > 0) t.style.setProperty('--tex-dur', `${(dur * 220 / half).toFixed(3)}s`);
  });
  tickerTex(); addEventListener('resize', tickerTex, { passive: true });
  const tickers = [...document.querySelectorAll('.design .ticker')].map(glint);
  if (tickers.length || texes.length) {
    let queued = false;
    const move = () => {
      queued = false;
      const vh = innerHeight;
      tickers.forEach((g) => { const r = g.getBoundingClientRect(); const p = (vh - r.top) / (vh + r.height); g.style.setProperty('--tg', Math.min(1, Math.max(0, p)).toFixed(4)); });
      texes.forEach((t) => { if (t.parentElement.classList.contains('ticker')) return; const r = t.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) return; const p = (vh - r.top) / (vh + r.height); t.style.setProperty('--tx', Math.min(1, Math.max(0, p)).toFixed(3)); });
    };
    addEventListener('scroll', () => { if (!queued && motionOn()) { queued = true; requestAnimationFrame(move); } }, { passive: true });
    move();
  }
})();
