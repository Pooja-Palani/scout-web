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

/* ---------------- Nav theme: dark glass over the hero, light glass after ---------------- */
function initNavTheme() {
  const header = $('[data-header]'); const hero = $('[data-hero]');
  if (!header) return;
  if (!hero) { header.dataset.theme = 'light'; return; }
  let ticking = false;
  const update = () => {
    ticking = false;
    const navBottom = header.getBoundingClientRect().bottom;
    header.dataset.theme = hero.getBoundingClientRect().bottom - 24 > navBottom ? 'dark' : 'light';
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);
  update();
}

/* ---------------- Demo: six steps as ARIA tabs ---------------- */
function initDemo() {
  const root = $('[data-demo]'); if (!root) return;
  const tabs = $$('[role="tab"]', root);
  const select = (i, focus = true) => {
    tabs.forEach((t, k) => {
      const on = k === i;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      $('#' + t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tabs[i].focus();
    const panel = $('#' + tabs[i].getAttribute('aria-controls'));
    document.dispatchEvent(new CustomEvent('scout:tab', { detail: { panel } }));
  };
  tabs.forEach((t, k) => {
    t.addEventListener('click', () => select(k, false));
    t.addEventListener('keydown', (e) => {
      const n = tabs.length; let j = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') j = (k + 1) % n;
      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') j = (k - 1 + n) % n;
      if (e.key === 'Home') j = 0;
      if (e.key === 'End') j = n - 1;
      if (j !== null) { e.preventDefault(); select(j); }
    });
  });
  $$('[data-next]', root).forEach((b, k) => b.addEventListener('click', () => select((k + 1) % tabs.length)));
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
    if (!endpoint) {
      status.textContent = '[FORM BACKEND NOT CONNECTED] Your details were checked but not sent.';
      return;
    }
    const btn = form.querySelector('[type="submit"]');
    btn.setAttribute('aria-busy', 'true');
    try {
      const res = await fetch(endpoint, { method: 'POST', body: new FormData(form) });
      if (!res.ok) throw new Error(res.status);
      form.hidden = true;
      const c = $('#form-confirm'); c.hidden = false; c.querySelector('h2').focus();
    } catch {
      status.textContent = 'We could not send your request. Check your connection and try again.';
    } finally { btn.removeAttribute('aria-busy'); }
  });
  summary.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    e.preventDefault(); form.elements[a.getAttribute('href').slice(1)].focus();
  });
}

/* ---------------- 3D scenes, loaded after the page is interactive ---------------- */
function init3D() {
  const hosts = $$('[data-mascot], [data-graph]');
  if (!hosts.length) return;
  const go = () => import('/assets/js/scene.js').then((m) => hosts.forEach((h) => m.mount(h))).catch(() => {});
  ('requestIdleCallback' in window) ? requestIdleCallback(go, { timeout: 1200 }) : setTimeout(go, 300);
}

initMenus(); initSheet(); initNavTheme(); initDemo(); initForm(); init3D();
