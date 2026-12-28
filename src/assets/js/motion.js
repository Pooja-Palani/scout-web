/* Scout motion (motion-guide.md, filtered through ui.md section 10).
   Content is visible without this file. It only adds motion when the user allows it. */
(function () {
  var doc = document.documentElement;
  var done = function () { doc.classList.remove('motion-pending'); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger || !window.SplitText) { done(); return; }

  var gsap = window.gsap;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  gsap.defaults({ ease: 'power4.out' });
  doc.classList.add('js-motion');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ONCE = function (el, start) { return { trigger: el, start: start || 'top 82%', once: true }; };
  var wide = matchMedia('(min-width: 900px)').matches;

  /* Headline word reveal through line masks. aria:'auto' keeps the heading readable as one label. */
  function words(el, opts) {
    return SplitText.create(el, {
      type: 'words,lines', mask: 'lines', aria: 'auto', autoSplit: true,
      onSplit: function (self) { return gsap.from(self.words, Object.assign({ yPercent: 110, duration: 0.7, stagger: 0.05 }, opts)); }
    });
  }

  /* Hero load */
  var hero = $('[data-hero]');
  if (hero) {
    gsap.from('.site-header .nav', { opacity: 0, y: -16, duration: 0.7 });
    var title = $('[data-hero-title]', hero);
    var parts = $$('.hero__copy > [data-hero-anim]', hero);
    var before = parts.filter(function (el) { return el.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING; });
    var after = parts.filter(function (el) { return before.indexOf(el) < 0; });
    gsap.from(before, { opacity: 0, y: 10, duration: 0.6, delay: 0.1, stagger: 0.06 });
    words(title, { delay: 0.15, stagger: 0.06, duration: 0.9 });
    after.forEach(function (el, i) {
      if (el.classList.contains('hero__actions')) {
        var kids = $$('.btn', el);
        gsap.fromTo(kids, { opacity: 0, y: 14, transition: 'none' }, { opacity: 1, y: 0, duration: 0.7, delay: 0.6, stagger: 0.08,
          onComplete: function () { gsap.set(kids, { clearProps: 'opacity,transform,transition' }); } });
      } else {
        gsap.from(el, { opacity: 0, y: 16, duration: 0.7, delay: 0.45 + i * 0.08 });
      }
    });
    var vis = $('[data-hero-visual]', hero);
    if (vis) gsap.from(vis, { opacity: 0, y: 30, scale: 0.96, duration: 1.1, delay: 0.35 });
    var say = $('[data-say]', hero);
    if (say) gsap.from(say, { opacity: 0, y: 14, scale: 0.92, transformOrigin: '0% 100%', duration: 0.8, delay: 1.2, ease: 'back.out(1.6)' });
  }
  done();

  /* Section headlines and body */
  $$('[data-reveal="words"]').forEach(function (el) { words(el, { scrollTrigger: ONCE(el, 'top 88%') }); });
  $$('[data-reveal="fade"]').forEach(function (el) {
    gsap.from(el, { opacity: 0, y: 18, duration: 0.7, delay: 0.15, scrollTrigger: ONCE(el, 'top 90%') });
  });
  $$('[data-reveal="scale"]').forEach(function (el) {
    gsap.from(el, { opacity: 0, y: 30, scale: 0.97, duration: 0.9, scrollTrigger: ONCE(el, 'top 88%') });
  });

  /* Cards rise in rows */
  if ($('[data-reveal="card"]')) gsap.set('[data-reveal="card"]', { opacity: 0, y: 36 });
  ScrollTrigger.batch('[data-reveal="card"]', {
    start: 'top 90%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.09, overwrite: true }); }
  });
  if ($('[data-reveal="footer"]')) gsap.set('[data-reveal="footer"]', { opacity: 0, y: 16 });
  ScrollTrigger.batch('[data-reveal="footer"]', {
    start: 'top 96%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }); }
  });
  $$('[data-pop]').forEach(function (el) {
    if (el.closest('.m') || el.closest('[data-metric]')) return;
    gsap.from(el, { opacity: 0, y: 12, duration: 0.6, scrollTrigger: ONCE(el, 'top 92%') });
  });

  /* Scattered context assembles into the brief, tied to scroll position (no pinning) */
  $$('[data-assemble]').forEach(function (sec) {
    var win = $('[data-assemble-window]', sec);
    var frags = $$('[data-frag]', sec);
    var m = $('.m', sec);
    gsap.fromTo(win, { rotateX: 16, scale: 0.92, y: 40 }, { rotateX: 0, scale: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top 15%', scrub: 0.6 } });
    if (wide && frags.length) {
      var r = win.getBoundingClientRect();
      var cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
      var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 40%', end: 'top -25%', scrub: 0.8 } });
      frags.forEach(function (f, i) {
        var b = f.getBoundingClientRect();
        var dx = cx - (b.left + b.width / 2), dy = cy - (b.top + b.height / 2);
        gsap.set(f, { x: -dx * 0.25, y: -dy * 0.25 - 30, opacity: 0 });
        tl.to(f, { opacity: 1, x: 0, y: 0, duration: 0.3, ease: 'power2.out' }, i * 0.05)
          .to(f, { x: dx * 0.82, y: dy * 0.82, scale: 0.55, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.45 + i * 0.05);
      });
      if (m) tl.from($$('[data-mock-part], [data-mock-row]', m), { opacity: 0.25, duration: 0.3, stagger: 0.04 }, 0.6);
    } else if (m) {
      gsap.from($$('[data-mock-part], [data-mock-row]', m), { opacity: 0, y: 12, duration: 0.5, stagger: 0.06, scrollTrigger: ONCE(m, 'top 80%') });
    }
  });

  /* Results, drawn: dots fill, hours bars shift, the line climbs */
  $$('[data-metric]').forEach(function (el) {
    var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 85%') });
    var dots = $$('[data-dot].dot-on', el);
    if (dots.length) tl.from(dots, { opacity: 0, scale: 0, transformOrigin: '50% 50%', duration: 0.35, stagger: { each: 0.006, from: 'start' }, ease: 'back.out(2)' }, 0.2);
    var bars = $$('[data-grow-x]', el);
    if (bars.length) tl.from(bars, { scaleX: 0, duration: 1.1, stagger: 0.25, ease: 'power3.out' }, 0.2);
    $$('[data-draw]', el).forEach(function (p) {
      var len = p.getTotalLength();
      tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0.2);
    });
    var fade = $$('[data-fade]', el); if (fade.length) tl.from(fade, { opacity: 0, duration: 1 }, 0.8);
    var pops = $$('[data-pop]', el); if (pops.length) tl.from(pops, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)' }, 1.5);
  });
  $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: ONCE(el.closest('[data-metric]') || el, 'top 85%'),
      onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString('en-US'); } });
  });

  /* Knowledge graph story: the diagram builds as each statement scrolls into focus */
  $$('[data-kg-viz]').forEach(function (viz) {
    var items = $$('[data-kg-step]', viz.parentElement);
    viz.dataset.state = '0';
    items.forEach(function (it) {
      ScrollTrigger.create({
        trigger: it, start: 'top 62%', end: 'bottom 38%',
        onToggle: function (self) {
          if (!self.isActive) return;
          items.forEach(function (x) { x.classList.toggle('is-on', x === it); });
          viz.dataset.state = it.dataset.kgStep;
        },
        onLeave: function () { if (it === items[items.length - 1]) viz.dataset.state = '3'; }
      });
    });
    ScrollTrigger.create({ trigger: items[items.length - 1], start: 'bottom 38%', onEnter: function () { viz.dataset.state = '3'; } });
  });

  /* Step track fills as the steps arrive */
  $$('[data-track]').forEach(function (t) {
    gsap.from(t, { scaleX: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: ONCE(t.closest('div'), 'top 80%') });
  });

  /* Three layers: panes separate, and the matching pane lights up with each row */
  $$('[data-stackviz]').forEach(function (sv) {
    var panes = $$('[data-pane]', sv);
    gsap.from(panes, { '--z': '0px', opacity: 0, duration: 1.2, stagger: 0.15, ease: 'power3.out', scrollTrigger: ONCE(sv, 'top 80%') });
    $$('[data-layer]', sv.parentElement).forEach(function (row) {
      var pane = panes[+row.dataset.layer];
      row.addEventListener('pointerenter', function () { pane.classList.add('is-on'); });
      row.addEventListener('pointerleave', function () { pane.classList.remove('is-on'); });
    });
  });

  /* Product illustrations build when they arrive */
  function buildMock(m, tl, at) {
    var rows = $$('[data-mock-part], [data-mock-row]', m), bars = $$('[data-grow]', m), draws = $$('[data-draw]', m), pops = $$('[data-pop]', m), ring = $('[data-ring]', m);
    if (rows.length) tl.from(rows, { opacity: 0, y: 12, duration: 0.5, stagger: 0.06 }, at);
    if (bars.length) tl.from(bars, { scaleY: 0, transformOrigin: '50% 100%', duration: 1, stagger: 0.05, ease: 'power3.out' }, at + 0.1);
    draws.forEach(function (p) { var len = p.getTotalLength ? p.getTotalLength() : 200; tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut' }, at + 0.1); });
    if (pops.length) tl.from(pops, { opacity: 0, scale: 0.85, duration: 0.5, stagger: 0.1 }, at + 0.5);
    if (ring) tl.from(ring, { strokeDashoffset: +ring.getAttribute('stroke-dasharray'), duration: 1.4, ease: 'power2.out' }, at + 0.2);
  }
  $$('[data-reveal="mock"]').forEach(function (el) {
    var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 85%') });
    tl.from(el, { opacity: 0, y: 40, scale: 0.95, duration: 0.9 });
    var m = $('.m', el); if (m) buildMock(m, tl, 0.3);
  });
  $$('.card__visual .m').forEach(function (m) { buildMock(m, gsap.timeline({ scrollTrigger: ONCE(m, 'top 85%') }), 0.2); });

  /* Pointer tilt on illustrations (fine pointers only) */
  if (matchMedia('(pointer: fine)').matches) {
    $$('[data-tilt]').forEach(function (el) {
      el.classList.add('tilt'); gsap.set(el, { transformPerspective: 1400 });
      var rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) { var r = el.getBoundingClientRect(); ry(((e.clientX - r.left) / r.width - 0.5) * 7); rx(-((e.clientY - r.top) / r.height - 0.5) * 5); });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }

  /* Closing call to action: the slab rises, Scout pops up */
  $$('[data-cta]').forEach(function (el) {
    var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 85%') });
    var btns = $$('.btn', el);
    tl.from($('.cta__slab', el), { opacity: 0, y: 40, scale: 0.97, duration: 0.9 })
      .from($('[data-cta-mascot]', el), { y: 50, opacity: 0, duration: 0.9, ease: 'back.out(1.8)' }, 0.25)
      .fromTo(btns, { opacity: 0, y: 12, transition: 'none' }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08,
        onComplete: function () { gsap.set(btns, { clearProps: 'opacity,transform,transition' }); } }, 0.6);
  });

  /* Demo step switch */
  document.addEventListener('scout:tab', function (e) {
    var p = e.detail.panel;
    gsap.fromTo(p, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 });
    gsap.fromTo($$('[data-demo-line], [data-demo-bubble]', p), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, delay: 0.1 });
  });

  /* Safety net (ui.md 10): anything still hidden 2 s after it is on screen is shown */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; io.unobserve(el);
      setTimeout(function () { if (parseFloat(getComputedStyle(el).opacity) < 0.05) gsap.set(el, { clearProps: 'opacity,transform' }); }, 2000);
    });
  });
  $$('[data-reveal]').forEach(function (el) { io.observe(el); });
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
