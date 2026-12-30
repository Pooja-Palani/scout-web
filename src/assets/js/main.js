// Scout site behaviour. Accessible by default: keyboard, focus return, Escape, outside click (ui.md 6, 7, 11).

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const live = (msg) => { const el = $('#live'); if (el) { el.textContent = ''; setTimeout(() => (el.textContent = msg), 50); } };

/* ---------------- Nav dropdowns ---------------- */
function initMenus() {
  const triggers = $$('[data-menu]');
  const close = (t, focus = false) => {
    t.setAttribute('aria-expanded', 'false');
    $('#' + t.getAttribute('aria-controls')).hidden = true;
    if (focus) t.focus();
  };
  const closeAll = (except) => triggers.forEach((t) => t !== except && close(t));
  triggers.forEach((t) => {
    const menu = $('#' + t.getAttribute('aria-controls'));
    const links = () => $$('a', menu);
    t.addEventListener('click', () => {
      const open = t.getAttribute('aria-expanded') === 'true';
      closeAll(t);
      t.setAttribute('aria-expanded', String(!open));
      menu.hidden = open;
    });
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); t.setAttribute('aria-expanded', 'true'); menu.hidden = false; links()[0]?.focus(); }
    });
    menu.addEventListener('keydown', (e) => {
      const l = links(); const i = l.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); l[(i + 1) % l.length].focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); l[(i - 1 + l.length) % l.length].focus(); }
      if (e.key === 'Home') { e.preventDefault(); l[0].focus(); }
      if (e.key === 'End') { e.preventDefault(); l[l.length - 1].focus(); }
    });
    t.parentElement.addEventListener('focusout', (e) => {
      if (!t.parentElement.contains(e.relatedTarget)) close(t);
    });
  });
  document.addEventListener('click', (e) => triggers.forEach((t) => { if (!t.parentElement.contains(e.target)) close(t); }));
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = triggers.find((t) => t.getAttribute('aria-expanded') === 'true');
    if (open) close(open, true);
  });
}

/* ---------------- Mobile sheet ---------------- */
function initSheet() {
  const btn = $('[data-sheet-toggle]'); const sheet = $('#sheet');
  if (!btn || !sheet) return;
  const outside = [$('main'), $('footer')];
  const focusables = () => [btn, ...$$('a, button', sheet)];
  const set = (open) => {
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Menu');
    btn.querySelector('use').setAttribute('href', open ? '#i-x' : '#i-menu');
    sheet.hidden = !open;
    outside.forEach((el) => el && (el.inert = open));
    if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
    if (open) $('a', sheet)?.focus();
  };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => {
    if (sheet.hidden) return;
    if (e.key === 'Escape') { set(false); btn.focus(); }
    if (e.key === 'Tab') {
      const f = focusables(); const first = f[0]; const last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  matchMedia('(min-width: 961px)').addEventListener('change', (m) => m.matches && set(false));
}

/* ---------------- Liquid Glass sheen: light follows the pointer ---------------- */
function initSheen() {
  if (!matchMedia('(pointer: fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  $$('[data-sheen]').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

/* ---------------- Liquid Glass: press light, scroll edge, edge lensing ---------------- */
function initGlass() {
  // Press light: glass controls brighten where they are touched (Apple: controls "come to life" on interaction)
  $$('.btn--secondary').forEach((b) => b.addEventListener('pointerdown', (e) => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--mx', `${e.clientX - r.left}px`); b.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));
  // Scroll edge effect behind the floating nav
  const root = document.documentElement;
  const edge = () => root.classList.toggle('is-scrolled', scrollY > 8);
  addEventListener('scroll', edge, { passive: true }); edge();

  // Edge lensing: Chromium can run an SVG filter inside backdrop-filter. Safari and Firefox keep the plain glass.
  const ok = !!window.chrome && CSS.supports('backdrop-filter', 'url(#x) blur(1px)')
    && !matchMedia('(prefers-reduced-transparency: reduce), (prefers-contrast: more)').matches;
  if (!ok) return;
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
  document.body.appendChild(svg);
  let seq = 0;
  // Displacement map for a rounded rectangle: neutral grey inside, and in a band along the rim each pixel
  // samples a little further in along the edge normal, so the backdrop bends like light through a glass edge.
  const mapFor = (w, h, r, band) => {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    const ctx = c.getContext('2d'); const img = ctx.createImageData(w, h); const d = img.data;
    const hw = w / 2, hh = h / 2;
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const px = i + 0.5 - hw, py = j + 0.5 - hh;
        const ax = Math.abs(px) - (hw - r), ay = Math.abs(py) - (hh - r);
        let dist, nx = 0, ny = 0;
        if (ax > 0 && ay > 0) { const q = Math.hypot(ax, ay) || 1; dist = r - q; nx = Math.sign(px) * ax / q; ny = Math.sign(py) * ay / q; }
        else if (hw - Math.abs(px) < hh - Math.abs(py)) { dist = hw - Math.abs(px); nx = Math.sign(px); }
        else { dist = hh - Math.abs(py); ny = Math.sign(py); }
        let t = dist > 0 ? Math.max(0, 1 - dist / band) : 0; t *= t;
        const k = (j * w + i) * 4;
        d[k] = 128 - nx * t * 127; d[k + 1] = 128 - ny * t * 127; d[k + 2] = 128; d[k + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0); return c.toDataURL();
  };
  const build = (el) => {
    const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (w < 12 || h < 12) return;
    const r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    if (!el._lens) {
      const id = `lens-${++seq}`;
      const f = document.createElementNS(NS, 'filter');
      f.setAttribute('id', id); f.setAttribute('x', '0'); f.setAttribute('y', '0'); f.setAttribute('width', '100%'); f.setAttribute('height', '100%');
      f.setAttribute('color-interpolation-filters', 'sRGB'); f.setAttribute('primitiveUnits', 'userSpaceOnUse');
      const im = document.createElementNS(NS, 'feImage'); im.setAttribute('x', '0'); im.setAttribute('y', '0'); im.setAttribute('preserveAspectRatio', 'none'); im.setAttribute('result', 'map');
      const dm = document.createElementNS(NS, 'feDisplacementMap');
      dm.setAttribute('in', 'SourceGraphic'); dm.setAttribute('in2', 'map'); dm.setAttribute('xChannelSelector', 'R'); dm.setAttribute('yChannelSelector', 'G');
      f.append(im, dm); svg.appendChild(f);
      el._lens = { id, im, dm, w: 0, h: 0 };
    }
    const L = el._lens; if (L.w === w && L.h === h) return;
    L.w = w; L.h = h;
    const band = Math.max(8, Math.min(22, h * 0.36));
    L.im.setAttribute('width', w); L.im.setAttribute('height', h); L.im.setAttribute('href', mapFor(w, h, r, band));
    L.dm.setAttribute('scale', String(Math.round(Math.min(36, h * 0.55))));
    const thick = el.classList.contains('lg-thick');
    // Blur first, then bend, so the bend stays visible on the softened backdrop
    el.style.setProperty('--lens-filter', thick
      ? `blur(30px) url(#${L.id}) saturate(160%) brightness(1.04)`
      : `blur(20px) url(#${L.id}) saturate(160%) brightness(1.02)`);
    el.setAttribute('data-lens', '');
  };
  // Functional layer only (Apple: Liquid Glass is for controls and navigation): nav, menus, sheet, glass buttons
  const targets = $$('.nav__glass, .menu.lg-thick, .sheet.lg-thick, .btn--secondary');
  const ro = new ResizeObserver((entries) => entries.forEach((en) => requestAnimationFrame(() => build(en.target))));
  targets.forEach((el) => ro.observe(el));
}

/* ---------------- Demo: six steps as ARIA tabs ---------------- */
function initDemo() {
  const root = $('[data-demo]'); if (!root) return;
  const tabs = $$('[role="tab"]', root);
  const runway = $('[data-demo-runway]');
  let current = 0;
  const select = (i, focus = true, scroll = false) => {
    const dir = i - current; current = i;
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tabs[i].focus({ preventScroll: true });
    const panel = $('#' + tabs[i].getAttribute('aria-controls'));
    document.dispatchEvent(new CustomEvent('scout:tab', { detail: { panel, dir } }));
    // Next: glide to the new card if it is not fully in view (Lenis when present, native smooth otherwise)
    if (scroll) {
      const r = panel.getBoundingClientRect();
      if (r.top < 100 || r.bottom > innerHeight) {
        const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (window.__lenis && !calm) window.__lenis.scrollTo(panel, { offset: -110, duration: 1 });
        else panel.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
      }
    }
  };
  /* Scroll-driven steps: on wide, tall screens the card sticks and each stretch of scroll shows the next step.
     Normal scrolling is never intercepted. Clicks, arrow keys and Next scroll to the step's stretch, so scroll and selection stay in sync. */
  let NAV = 84;                 // sticky top offset: set in measure() so the card sits in the middle of the screen
  const PER = 0.5;              // viewport heights of scrolling per step
  let on = false, cardH = 0, runH = 0, lock = null, lockTimer = 0;
  const wideQ = matchMedia('(min-width: 980px)');
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pin = (v) => {
    runway.classList.toggle('is-on', v);
    // Pinned: a single glass card holds all steps (never glass on glass)
    $('.demo__panels', root).classList.toggle('lg', v);
    $$('.demo__panel', root).forEach((p) => p.classList.toggle('lg', !v));
  };
  const measure = () => {
    if (!runway) return;
    runway.style.height = '';
    runway.style.removeProperty('--demo-h');
    if (!wideQ.matches) { on = false; pin(false); return; }
    pin(true);
    // Tallest step decides the card height for all six
    cardH = Math.max(...$$('.demo__panel', root).map((p) => { const h = p.hidden; p.hidden = false; const v = p.offsetHeight; p.hidden = h; return v; }), $('.steps', root).offsetHeight);
    // Pin whenever the whole card fits below the nav, so scroll moves the steps on short laptop screens too
    const navBottom = 84;
    on = innerHeight >= cardH + navBottom;
    if (!on) { pin(false); return; }
    runway.style.setProperty('--demo-h', cardH + 'px');
    // Centre the card in the space below the nav (never closer to the top than the nav allows)
    NAV = Math.max(navBottom, Math.round((innerHeight - cardH) / 2));
    runway.style.setProperty('--demo-top', NAV + 'px');
    runH = Math.round(cardH + tabs.length * PER * innerHeight);
    runway.style.height = runH + 'px';
  };
  const span = () => runH - cardH;
  const stepAt = () => {
    const p = (NAV - runway.getBoundingClientRect().top) / span();
    return Math.max(0, Math.min(tabs.length - 1, Math.floor(p * tabs.length)));
  };
  // busy: a step glide is running, or the gesture that started it is still sending wheel events (trackpad inertia)
  let busy = false, quietTimer = 0, glideDone = true;
  const settle = () => { clearTimeout(quietTimer); quietTimer = setTimeout(() => { if (glideDone) busy = false; }, 260); };
  const scrollToStep = (i) => {
    const y = scrollY + runway.getBoundingClientRect().top - NAV + ((i + 0.5) / tabs.length) * span();
    busy = true; glideDone = false;
    const end = () => { glideDone = true; settle(); };
    if (window.__lenis && !calm()) window.__lenis.scrollTo(y, { duration: 0.9, easing: (t) => 1 - Math.pow(1 - t, 3), lock: true, force: true, onComplete: end });
    else { scrollTo({ top: y, behavior: calm() ? 'auto' : 'smooth' }); setTimeout(end, calm() ? 0 : 700); }
  };
  const inZone = () => {
    const r = runway.getBoundingClientRect();
    return r.top <= NAV + 2 && r.bottom >= NAV + cardH - 2;
  };
  /* One gesture = one step. While the card is pinned, a wheel gesture moves exactly one step and the rest of that
     gesture (momentum) is ignored. At step 1 going up, or step 6 going down, the page scrolls on as normal. */
  let wasIn = false, lastY = scrollY;
  // Arriving at the pinned card: from above it opens on step 1, from below on step 6, however fast the scroll was
  const progress = () => (NAV - runway.getBoundingClientRect().top) / span();
  const enter = (d) => {
    wasIn = true;
    const p = progress();
    // a real arrival happens at an end of the runway; anywhere in between, keep the step that is showing
    if (p > 0.2 && p < 0.8) return;
    const t = p <= 0.2 ? 0 : tabs.length - 1;
    select(t, false, false); scrollToStep(t);
  };
  const claim = (dy) => {
    if (!on || !dy || !inZone()) return false;
    const d = dy > 0 ? 1 : -1;
    if (!wasIn) { enter(d); return true; }
    if (busy) { settle(); return true; }
    const j = current + d;
    if (j < 0 || j > tabs.length - 1) return false;
    select(j, false, false);
    scrollToStep(j);
    return true;
  };
  // when the steps claim a gesture, stop the browser's own wheel scroll too, or it fights the glide
  const gate = (dy, ev) => { const c = claim(dy); if (c && ev && ev.cancelable) ev.preventDefault(); return c; };
  window.__demoGate = gate;
  // Without Lenis (reduced motion), gate the native wheel event the same way
  addEventListener('wheel', (e) => { if (window.__lenis || e.ctrlKey) return; gate(e.deltaY, e); }, { passive: false });

  // Choose a step by hand: update at once, then bring the scroll position to that step's stretch
  const choose = (i, focus) => {
    select(i, focus, !on);
    if (!on) return;
    lock = i; clearTimeout(lockTimer); lockTimer = setTimeout(() => { lock = null; }, 1600);
    scrollToStep(i);
  };
  if (runway) {
    measure();
    wideQ.addEventListener('change', measure);
    addEventListener('resize', measure);
    addEventListener('load', measure);
    let raf = 0;
    addEventListener('scroll', () => {
      if (!on || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const dir = scrollY >= lastY ? 1 : -1; lastY = scrollY;
        const zone = inZone();
        if (zone && !wasIn && !busy && lock === null) enter(dir);
        if (!zone && !busy) wasIn = false;
        if (busy) return;   // during a glide the selected step is already the target
        const i = stepAt();
        if (lock !== null) { if (i === lock) lock = null; return; }
        if (i !== current) select(i, false, false);
      });
    }, { passive: true });
  }
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => choose(k, false));
    t.addEventListener('keydown', (e) => {
      const n = tabs.length; let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (k + 1) % n;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (k - 1 + n) % n;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); choose(j, true); }
    });
  });
  $$('[data-next]', root).forEach((b, k) => b.addEventListener('click', () => choose((k + 1) % tabs.length, true)));
}

/* ---------------- Demo request form ---------------- */
function initForm() {
  const form = $('#demo-form'); if (!form) return;
  const summary = $('#error-summary'); const status = $('#form-status');
  const rules = {
    name: (v) => v.trim() ? '' : 'Enter your name',
    email: (v) => !v.trim() ? 'Enter your work email' : (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? '' : 'Enter an email address like name@company.com'),
    company: (v) => v.trim() ? '' : 'Enter your company',
    role: (v) => v ? '' : 'Choose your role',
    crm: (v) => v.trim() ? '' : 'Tell us which CRM you use',
    consent: (_, el) => el.checked ? '' : 'Agree to be contacted so we can reply',
  };
  const check = (id) => {
    const el = form.elements[id]; const msg = rules[id](el.value, el);
    const err = $('#' + id + '-err');
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    err.hidden = !msg; err.querySelector('span').textContent = msg;
    return msg;
  };
  Object.keys(rules).forEach((id) => form.elements[id].addEventListener('blur', () => {
    if (form.elements[id].getAttribute('aria-invalid') === 'true') check(id);
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const errors = Object.keys(rules).map((id) => [id, check(id)]).filter(([, m]) => m);
    if (errors.length) {
      summary.querySelector('ul').innerHTML = errors.map(([id, m]) => `<li><a href="#${id}">${m}</a></li>`).join('');
      summary.hidden = false; summary.focus();
      return;
    }
    summary.hidden = true;
    if (form.elements.website.value) return; // honeypot
    const endpoint = form.dataset.endpoint;
    const btn = form.querySelector('[type="submit"]');
    btn.setAttribute('aria-busy', 'true');
    try {
      // Netlify Forms accepts URL-encoded script submissions, not multipart FormData
      const res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(form)).toString() });
      if (!res.ok) throw new Error(res.status);
      form.hidden = true;
      const c = $('#form-confirm'); c.hidden = false; c.querySelector('h2').focus();
    } catch {
      status.textContent = 'We could not send your request. Check your connection and try again, or email contact@launchscout.ai.';
    } finally { btn.removeAttribute('aria-busy'); }
  });
  summary.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); form.elements[a.getAttribute('href').slice(1)].focus();
  });
}

/* ---------------- Booking calendar: Google loads only after a click ---------------- */
function initBooking() {
  $$('[data-booking]').forEach((b) => b.addEventListener('click', () => {
    const slot = $('#' + b.getAttribute('aria-controls'));
    if (slot.firstChild) return;
    const f = document.createElement('iframe');
    f.src = b.dataset.booking; f.title = 'Book a Scout demo'; f.className = 'booking-frame';
    slot.appendChild(f); b.setAttribute('aria-disabled', 'true'); f.focus();
  }));
}

/* ---------------- 3D scenes, loaded after the page is interactive ---------------- */
function init3D() {
  const hosts = $$('[data-mascot], [data-graph]');
  if (!hosts.length) return;
  const go = () => import('/assets/js/scene.js').then((m) => hosts.forEach((h) => m.mount(h))).catch(() => {});
  ('requestIdleCallback' in window) ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 300);
}

initMenus(); initSheet(); initSheen(); initGlass(); initDemo(); initForm(); initBooking(); init3D();
