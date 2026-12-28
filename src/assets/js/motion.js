/* Scout motion (motion-guide.md, filtered through ui.md section 10).
   Content is visible without this file. It only adds entrance motion when the user allows motion. */
(function () {
  var doc = document.documentElement;
  var done = function () { doc.classList.remove('motion-pending'); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !window.gsap || !window.ScrollTrigger || !window.SplitText) { done(); return; }

  var gsap = window.gsap;
  gsap.registerPlugin(ScrollTrigger, SplitText);
  var E = 'power4.out'; // close to cubic-bezier(0.22, 1, 0.36, 1)
  gsap.defaults({ ease: E });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var ONCE = function (el, start) { return { trigger: el, start: start || 'top 82%', once: true }; };

  /* 1. Headline word reveal through line masks. aria:'auto' keeps the heading readable as one label. */
  function words(el, opts) {
    return SplitText.create(el, {
      type: 'words,lines', mask: 'lines', aria: 'auto', autoSplit: true,
      onSplit: function (self) {
        return gsap.from(self.words, Object.assign({ yPercent: 110, duration: 0.6, stagger: 0.06 }, opts));
      }
    });
  }

  /* 3. Hero load */
  var hero = $('[data-hero]');
  if (hero) {
    gsap.from(hero, { scale: 0.965, opacity: 0, duration: 0.9, transformOrigin: '50% 0%' });
    gsap.from('.site-header .nav', { opacity: 0, y: -14, duration: 0.6, delay: 0.15 });
    var pre = $$('.hero__copy > [data-hero-anim]', hero);
    var title = $('[data-hero-title]', hero);
    var before = pre.filter(function (el) { return el.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING; });
    var after = pre.filter(function (el) { return before.indexOf(el) < 0; });
    gsap.from(before, { opacity: 0, y: 12, duration: 0.6, delay: 0.25, stagger: 0.08 });
    words(title, { delay: 0.3, stagger: 0.07 });
    after.forEach(function (el, i) {
      var isActions = el.classList.contains('hero__actions');
      if (isActions) {
        var kids = Array.prototype.slice.call(el.children);
        gsap.fromTo(kids, { opacity: 0, x: 40, transition: 'none' }, {
          opacity: 1, x: 0, duration: 0.7, delay: 0.75, stagger: 0.1,
          onComplete: function () { gsap.set(kids, { clearProps: 'opacity,transform,transition' }); }
        });
      } else {
        gsap.from(el, { opacity: 0, y: 16, duration: 0.6, delay: 0.6 + i * 0.1 });
      }
    });
    var vis = $('[data-hero-visual]', hero);
    if (vis) gsap.from(vis, { opacity: 0, y: 40, scale: 0.94, duration: 1, delay: 0.9 });
  }
  done();

  /* Section headlines and body text */
  $$('[data-reveal="words"]').forEach(function (el) {
    words(el, { scrollTrigger: ONCE(el, 'top 88%') });
  });
  $$('[data-reveal="fade"]').forEach(function (el) {
    gsap.from(el, { opacity: 0, y: 16, duration: 0.6, delay: 0.25, scrollTrigger: ONCE(el, 'top 90%') });
  });

  /* 4. Cards: fade up with a left-to-right stagger, batched per row */
  if ($('[data-reveal="card"]')) gsap.set('[data-reveal="card"]', { opacity: 0, y: 40 });
  ScrollTrigger.batch('[data-reveal="card"]', {
    start: 'top 88%', once: true,
    onEnter: function (els) { gsap.fromTo(els, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, overwrite: true }); }
  });

  /* 12. Footer columns */
  if ($('[data-reveal="footer"]')) gsap.set('[data-reveal="footer"]', { opacity: 0, y: 20 });
  ScrollTrigger.batch('[data-reveal="footer"]', {
    start: 'top 95%', once: true,
    onEnter: function (els) { gsap.fromTo(els, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }); }
  });

  /* Stats panel and other scale-in blocks */
  $$('[data-reveal="scale"]').forEach(function (el) {
    gsap.from(el, { opacity: 0, scale: 0.94, duration: 0.8, scrollTrigger: ONCE(el, 'top 88%') });
  });

  /* 5. Count-up numbers. The final value is already in the DOM for screen readers. */
  $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count; var o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, {
      v: end, duration: 2, ease: 'power2.out', scrollTrigger: ONCE(el.closest('.stats') || el, 'top 85%'),
      onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString('en-US'); }
    });
  });

  /* 9. Dark banner: scale in, then its badges one by one */
  $$('[data-reveal="banner"]').forEach(function (el) {
    var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 85%') });
    tl.from(el, { opacity: 0, scale: 0.88, duration: 0.7 })
      .from($$('[data-pop]', el), { opacity: 0, y: 14, scale: 0.9, duration: 0.5, stagger: 0.12 }, 0.45);
  });

  /* 5, 6. Product illustrations: panel scales in, then rows, bars and lines build */
  function buildMock(m, tl, at) {
    var rows = $$('[data-mock-part], [data-mock-row]', m);
    var bars = $$('[data-grow]', m);
    var draws = $$('[data-draw]', m);
    var pops = $$('[data-pop]', m);
    var ring = $('[data-ring]', m);
    if (rows.length) tl.from(rows, { opacity: 0, y: 14, duration: 0.5, stagger: 0.07 }, at);
    if (bars.length) tl.from(bars, { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, stagger: 0.06, ease: 'power3.out' }, at + 0.1);
    draws.forEach(function (p) {
      var len = p.getTotalLength ? p.getTotalLength() : 200;
      tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, at + 0.1);
    });
    if (pops.length) tl.from(pops, { opacity: 0, scale: 0.85, duration: 0.5, stagger: 0.12 }, at + 0.6);
    if (ring) {
      var full = +ring.getAttribute('stroke-dasharray');
      tl.from(ring, { strokeDashoffset: full, duration: 1.6, ease: 'power2.out' }, at + 0.2);
    }
  }
  $$('.m').forEach(function (m) {
    if (m.closest('[data-reveal="mock"]') || m.closest('[data-window3d]')) return;
    var tl = gsap.timeline({ scrollTrigger: ONCE(m, 'top 85%') });
    buildMock(m, tl, 0.2);
  });
  $$('[data-reveal="mock"]').forEach(function (el) {
    var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 85%') });
    tl.from(el, { opacity: 0, scale: 0.9, duration: 0.8 });
    var m = $('.m', el); if (m) buildMock(m, tl, 0.35);
  });

  /* Window that tilts flat as it scrolls into place (video presentation frame, kept subtle) */
  $$('[data-window3d]').forEach(function (el) {
    gsap.fromTo(el, { rotateX: 22, scale: 0.9, y: 30 }, {
      rotateX: 0, scale: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 30%', scrub: 0.6 }
    });
    var m = $('.m', el);
    if (m) { var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 75%') }); buildMock(m, tl, 0); }
  });

  /* Pointer tilt for illustrations (fine pointers only) */
  if (matchMedia('(pointer: fine)').matches) {
    $$('[data-tilt]').forEach(function (el) {
      el.classList.add('tilt');
      gsap.set(el, { transformPerspective: 1400 });
      var rx = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ry = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 8);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 6);
      });
      el.addEventListener('pointerleave', function () { rx(0); ry(0); });
    });
  }

  /* Flow arrows appear after their steps */
  $$('.flow').forEach(function (f) {
    gsap.from($$('.flow__arrow', f), { opacity: 0, scale: 0.6, duration: 0.4, stagger: 0.12, delay: 0.5, scrollTrigger: ONCE(f, 'top 85%') });
  });

  /* 10, 11. Closing CTA: badge rises to the centre, lines spread outward, then a short glow pulse (under 5 s) */
  $$('[data-cta]').forEach(function (el) {
    var badge = $('.cta__badge', el), traces = $$('.trace', el), nodes = $$('.trace-node', el), pulses = $$('.pulse', el);
    var btns = $$('.actions .btn', el);
    gsap.set(traces, { strokeDasharray: 600, strokeDashoffset: 600 });
    var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 80%') });
    tl.from($('.cta__glow', el), { opacity: 0, duration: 0.8 })
      .from(badge, { y: 60, scale: 0.3, opacity: 0, duration: 0.9 }, 0)
      .to(traces, { strokeDashoffset: 0, duration: 1.1, stagger: 0.04, ease: 'power2.out' }, 0.5)
      .from(nodes, { opacity: 0, scale: 0, transformOrigin: '50% 50%', duration: 0.4, stagger: 0.03 }, 1.1)
      .fromTo(btns, { scale: 0.8, opacity: 0, transition: 'none' }, { scale: 1, opacity: 1, duration: 0.6, stagger: 0.08,
        onComplete: function () { gsap.set(btns, { clearProps: 'opacity,transform,transition' }); } }, 0.9)
      .set(pulses, { opacity: 1 }, 1.4)
      .fromTo(pulses, { strokeDashoffset: 18 }, { strokeDashoffset: -600, duration: 2.4, ease: 'none', stagger: { each: 0.12, repeat: 1 } }, 1.4)
      .to(pulses, { opacity: 0, duration: 0.4 }, '>-0.3');
  });

  /* 7. Demo step switch: panel scales in, then the chat bubbles drop in one by one */
  document.addEventListener('scout:tab', function (e) {
    var p = e.detail.panel;
    gsap.fromTo(p, { opacity: 0, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.5 });
    gsap.fromTo($$('[data-demo-line], [data-demo-bubble]', p), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, delay: 0.1 });
  });

  /* Safety net (ui.md 10): anything still hidden 2 s after it is on screen is shown */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (!en.isIntersecting) return;
      var el = en.target; io.unobserve(el);
      setTimeout(function () {
        if (parseFloat(getComputedStyle(el).opacity) < 0.05) gsap.set(el, { clearProps: 'opacity,transform' });
      }, 2000);
    });
  });
  $$('[data-reveal]').forEach(function (el) { io.observe(el); });

  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
