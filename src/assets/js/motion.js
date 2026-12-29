/* Scout motion (motion-guide.md, filtered through ui.md section 10).
   Content is visible without this file. It only adds motion when the visitor allows it.
   Every scripted scene is under 5 s and replays only when it comes back into view (WCAG 2.2.2). */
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
  var wide = matchMedia('(min-width: 980px)').matches;

  /* ---------- Lenis smooth scroll, driven by the GSAP ticker so ScrollTrigger stays in sync ---------- */
  if (window.Lenis) {
    var lenis = new window.Lenis({ lerp: 0.11, wheelMultiplier: 1, anchors: { offset: -96 }, autoRaf: false,
      // The demo steps can claim a wheel gesture (one gesture = one step). Returning false stops Lenis from scrolling for it.
      virtualScroll: function (d) { return !(window.__demoGate && window.__demoGate(d.deltaY, d.event)); } });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  /* ---------- Headline word reveal through line masks (aria:'auto' keeps the heading readable) ---------- */
  function words(el, opts) {
    return SplitText.create(el, {
      type: 'words,lines', mask: 'lines', aria: 'auto', autoSplit: true,
      onSplit: function (self) {
        // Masks match the line box; display type sits at line-height ~1, so extend each mask below the line
        // (and pull the next line back up) so descenders like g, y and p are never clipped.
        (self.masks || []).forEach(function (m) { m.style.paddingBottom = '0.18em'; m.style.marginBottom = '-0.18em'; });
        return gsap.from(self.words, Object.assign({ yPercent: 110, duration: 0.7, stagger: 0.05 }, opts));
      }
    });
  }

  /* ---------- Hero load ---------- */
  var hero = $('[data-hero]');
  if (hero) {
    gsap.from('.site-header .nav', { opacity: 0, y: -16, duration: 0.7 });
    var title = $('[data-hero-title]', hero);
    var parts = $$('.hero__copy > [data-hero-anim]', hero);
    var before = parts.filter(function (el) { return el.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING; });
    var after = parts.filter(function (el) { return before.indexOf(el) < 0; });
    if (before.length) gsap.from(before, { opacity: 0, y: 10, duration: 0.6, delay: 0.1, stagger: 0.06 });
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
    if (say) {
      // scene.js plays the fetch into the brief; if WebGL never starts it, the finished brief shows after 3 s (ui.md 10)
      var fetchStage = say.closest('[data-mascot]');
      if (fetchStage) {
        fetchStage.classList.add('is-fetching');
        setTimeout(function () { if (!fetchStage.classList.contains('is-live')) fetchStage.classList.remove('is-fetching'); }, 3000);
      }
      gsap.from(say, { opacity: 0, y: 14, duration: 0.7, delay: 0.5 });
    }
  }
  done();

  /* ---------- Section headlines, body and blocks ---------- */
  $$('[data-reveal="words"]').forEach(function (el) { words(el, { scrollTrigger: ONCE(el, 'top 88%') }); });
  $$('[data-reveal="fade"]').forEach(function (el) { gsap.from(el, { opacity: 0, y: 18, duration: 0.7, delay: 0.15, scrollTrigger: ONCE(el, 'top 90%') }); });
  $$('[data-reveal="scale"]').forEach(function (el) { gsap.from(el, { opacity: 0, y: 30, scale: 0.97, duration: 0.9, scrollTrigger: ONCE(el, 'top 88%') }); });
  if ($('[data-reveal="card"]')) gsap.set('[data-reveal="card"]', { opacity: 0, y: 30 });
  ScrollTrigger.batch('[data-reveal="card"]', { start: 'top 90%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08, overwrite: true }); } });
  if ($('[data-reveal="footer"]')) gsap.set('[data-reveal="footer"]', { opacity: 0, y: 16 });
  ScrollTrigger.batch('[data-reveal="footer"]', { start: 'top 96%', once: true,
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08 }); } });
  $$('[data-pop]').forEach(function (el) {
    if (el.closest('.m') || el.closest('[data-metric]') || el.closest('[data-cta]')) return;
    gsap.from(el, { opacity: 0, y: 12, duration: 0.6, scrollTrigger: ONCE(el, 'top 92%') });
  });

  /* ---------- Scattered context assembles into the brief (scroll-linked, no pinning) ---------- */
  $$('[data-assemble]').forEach(function (sec) {
    var win = $('[data-assemble-window]', sec), frags = $$('[data-frag]', sec);
    gsap.fromTo(win, { rotateX: 16, scale: 0.92, y: 40 }, { rotateX: 0, scale: 1, y: 0, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top 95%', end: 'top 15%', scrub: 0.6 } });
    if (!wide || !frags.length) return;
    var r = win.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.45;
    var tl = gsap.timeline({ scrollTrigger: { trigger: sec, start: 'top 40%', end: 'top -25%', scrub: 0.8 } });
    frags.forEach(function (f, i) {
      var b = f.getBoundingClientRect(), dx = cx - (b.left + b.width / 2), dy = cy - (b.top + b.height / 2);
      gsap.set(f, { x: -dx * 0.25, y: -dy * 0.25 - 30, opacity: 0 });
      tl.to(f, { opacity: 1, x: 0, y: 0, duration: 0.3, ease: 'power2.out' }, i * 0.05)
        .to(f, { x: dx * 0.82, y: dy * 0.82, scale: 0.55, opacity: 0, duration: 0.5, ease: 'power2.in' }, 0.45 + i * 0.05);
    });
  });

  /* ---------- Results, drawn ---------- */
  $$('[data-metric]').forEach(function (el) {
    var tl = gsap.timeline({ scrollTrigger: ONCE(el, 'top 85%') });
    var dots = $$('[data-dot].dot-on', el);
    if (dots.length) tl.from(dots, { opacity: 0, scale: 0, transformOrigin: '50% 50%', duration: 0.35, stagger: 0.006, ease: 'back.out(2)' }, 0.2);
    var bars = $$('[data-grow-x]', el); if (bars.length) tl.from(bars, { scaleX: 0, duration: 1.1, stagger: 0.25, ease: 'power3.out' }, 0.2);
    $$('[data-draw]', el).forEach(function (p) { var len = p.getTotalLength(); tl.fromTo(p, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, 0.2); });
    var fade = $$('[data-fade]', el); if (fade.length) tl.from(fade, { opacity: 0, duration: 1 }, 0.8);
    var pops = $$('[data-pop]', el); if (pops.length) tl.from(pops, { opacity: 0, scale: 0.6, transformOrigin: '50% 50%', duration: 0.5, ease: 'back.out(2)' }, 1.5);
  });
  $$('[data-count]').forEach(function (el) {
    var end = +el.dataset.count, o = { v: 0 };
    el.textContent = '0';
    gsap.to(o, { v: end, duration: 1.8, ease: 'power2.out', scrollTrigger: ONCE(el.closest('[data-metric]') || el, 'top 85%'),
      onUpdate: function () { el.textContent = Math.round(o.v).toLocaleString('en-US'); } });
  });

  /* ---------- Knowledge graph: facts become entities, a question walks the graph, the boundary closes ---------- */
  $$('[data-kg-viz]').forEach(function (viz) {
    var Q = function (s) { return $$(s, viz); };
    var core = [Q('.kgn-core')[0], Q('.kgn-core-bg')[0]], ring = Q('.kgn-ring');
    var n1 = Q('.kgn--s1'), n2 = Q('.kgn--s2');
    var e1 = Q('.kge--s1'), e2 = Q('.kge--s2');
    var ask = Q('.kgq--ask')[0], answer = Q('.kgq--answer')[0];
    var wall = Q('.kgw-r')[0], tag = Q('.kgw-tag')[0];
    var paths = function (es) { return es.map(function (e) { return $('.kge-p', e); }); };
    var labels = function (es) { return es.map(function (e) { return $('.kge-l', e); }); };
    var pulses = function (es) { return es.map(function (e) { return $('.kge-pulse', e); }); };
    var all = [].concat(n1, n2, e1, e2);
    gsap.set([].concat(paths(e1), paths(e2)), { strokeDasharray: 1, strokeDashoffset: 1 });
    gsap.set([].concat(labels(e1), labels(e2), [ask, answer, tag]), { opacity: 0, scale: 0.85, transformOrigin: '50% 50%' });
    gsap.set([].concat(n1, n2), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' });
    gsap.set(wall, { strokeDashoffset: 1, opacity: 0 });
    gsap.set(core, { scale: 0.6, opacity: 0, transformOrigin: '50% 50%' });
    var current = null, state = 0;

    function travel(tl, pulseEls, at, dur) {
      tl.set(pulseEls, { opacity: 1, strokeDashoffset: 0.08 }, at)
        .to(pulseEls, { strokeDashoffset: -1, duration: dur || 0.9, ease: 'power1.inOut', stagger: 0.12 }, at)
        .set(pulseEls, { opacity: 0 }, at + (dur || 0.9) + pulseEls.length * 0.12);
    }
    function step1() {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(core, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)' }, 0)
        .fromTo(ring, { scale: 0.7, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: 1.1, stagger: 0.15, ease: 'power2.out' }, 0.1)
        .to([].concat(n2, labels(e2), [ask, answer, tag]), { opacity: 0, scale: 0.9, duration: 0.3 }, 0)
        .to(paths(e2), { strokeDashoffset: 1, duration: 0.3 }, 0)
        .to(wall, { opacity: 0, duration: 0.3 }, 0)
        .to(n1.concat(e1), { opacity: 1, duration: 0.3 }, 0);
      e1.forEach(function (e, i) {
        var at = 0.35 + i * 0.22;
        tl.to($('.kge-p', e), { strokeDashoffset: 0, duration: 0.55, ease: 'power2.inOut' }, at)
          .to(n1[i] || [], { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2.2)' }, at)
          .to($('.kge-l', e), { opacity: 1, scale: 1, duration: 0.4 }, at + 0.35);
      });
      travel(tl, pulses(e1), 2.1, 1.1);
      return tl;
    }
    function step2() {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(core, { opacity: 1, scale: 1, duration: 0.3 }, 0)
        .to(n1.concat(e1), { opacity: 0.42, duration: 0.5 }, 0)
        .to(n1, { scale: 1, duration: 0.3 }, 0)
        .to(paths(e1), { strokeDashoffset: 0, duration: 0.3 }, 0)
        .to(labels(e1), { opacity: 1, scale: 1, duration: 0.3 }, 0)
        .to([wall, tag], { opacity: 0, duration: 0.3 }, 0)
        .to(e2, { opacity: 1, duration: 0.2 }, 0)
        .to(ask, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 0.2)
        .to($('.kge-p', e2[0]), { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 0.8);
      travel(tl, [$('.kge-pulse', e2[0])], 0.8, 0.7);
      tl.to(n2[0], { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 1.3)
        .to($('.kge-l', e2[0]), { opacity: 1, scale: 1, duration: 0.35 }, 1.3)
        .to($('.kge-p', e2[1]), { strokeDashoffset: 0, duration: 0.6, ease: 'power2.inOut' }, 1.8);
      travel(tl, [$('.kge-pulse', e2[1])], 1.8, 0.7);
      tl.to(n2[1], { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 2.3)
        .to($('.kge-l', e2[1]), { opacity: 1, scale: 1, duration: 0.35 }, 2.3)
        .to(answer, { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(1.8)' }, 2.8);
      return tl;
    }
    function step3() {
      var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.to(core, { opacity: 1, scale: 1, duration: 0.3 }, 0)
        .to(all, { opacity: 1, scale: 1, duration: 0.5 }, 0)
        .to([].concat(paths(e1), paths(e2)), { strokeDashoffset: 0, duration: 0.4 }, 0)
        .to([].concat(labels(e1), labels(e2)), { opacity: 1, scale: 1, duration: 0.4 }, 0)
        .to([ask, answer], { opacity: 0, scale: 0.9, duration: 0.3 }, 0)
        .set(wall, { opacity: 1, strokeDashoffset: 1 }, 0.2)
        .to(wall, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut' }, 0.2)
        .to(tag, { opacity: 1, scale: 1, duration: 0.5, ease: 'back.out(1.8)' }, 1.4);
      travel(tl, pulses(e1.concat(e2)), 1.6, 1.0);
      return tl;
    }
    var steps = [null, step1, step2, step3];
    function go(n) {
      if (n === state) return;
      state = n; viz.dataset.state = String(n);
      if (current) current.kill();
      current = steps[n]();
      $$('[data-kg-step]', viz.parentElement).forEach(function (it) { it.classList.toggle('is-on', +it.dataset.kgStep === n); });
    }
    var items = $$('[data-kg-step]', viz.parentElement);
    if (wide) {
      // The diagram starts building as soon as it is on screen, then each statement takes over while it crosses the middle of the viewport
      ScrollTrigger.create({ trigger: viz, start: 'top 75%', once: true, onEnter: function () { if (!state) go(1); } });
      items.forEach(function (it) {
        ScrollTrigger.create({ trigger: it, start: 'top 55%', end: 'bottom 55%',
          onToggle: function (self) { if (self.isActive) go(+it.dataset.kgStep); } });
      });
    } else {
      // Small screens: the diagram sits below the list, so it plays connect, then the question, then settles on the boundary
      ScrollTrigger.create({ trigger: viz, start: 'top 75%', once: true, onEnter: function () {
        go(1); gsap.delayedCall(3.2, function () { go(2); }); gsap.delayedCall(6.6, function () { go(3); });
      } });
    }
    // Safety: if the visitor jumps past, show the finished graph
    ScrollTrigger.create({ trigger: viz.parentElement, start: 'bottom 30%', onEnter: function () { if (state === 0) go(3); } });
  });

  /* ---------- Step track fills ---------- */
  $$('[data-track]').forEach(function (t) { gsap.from(t, { scaleX: 0, duration: 1.4, ease: 'power2.inOut', scrollTrigger: ONCE(t.closest('div'), 'top 80%') }); });

  /* ---------- Layers: boxes open from the outside in, then each layer lights from your work outward ---------- */
  $$('[data-stackviz]').forEach(function (sv) {
    var panes = $$('[data-pane]', sv);
    var rows = $$('[data-layer]', sv.parentElement);
    var light = function (k) {
      panes.forEach(function (p) { p.classList.toggle('is-on', +p.dataset.pane === k); });
      rows.forEach(function (r) { r.classList.toggle('is-on', +r.dataset.layer === k); });
    };
    var tl = gsap.timeline({ scrollTrigger: ONCE(sv, 'top 78%') });
    panes.forEach(function (p, i) {
      tl.from(p, { opacity: 0, scale: 0.94, y: 12, duration: 0.7, ease: 'power3.out' }, i * 0.22);
      tl.from($$(':scope > .nest__chips span', p), { opacity: 0, y: 6, duration: 0.35, stagger: 0.06 }, i * 0.22 + 0.35);
    });
    tl.from($('.nest__foot', sv), { opacity: 0, y: 8, duration: 0.5 }, 1.1)
      .call(function () { light(0); }, null, 1.4).call(function () { light(1); }, null, 2.3)
      .call(function () { light(2); }, null, 3.2).call(function () { light(-1); }, null, 4.4);
    rows.forEach(function (r) {
      var k = +r.dataset.layer;
      r.addEventListener('pointerenter', function () { light(k); });
      r.addEventListener('pointerleave', function () { light(-1); });
    });
  });

  /* ---------- Product illustrations: each plays a short scene of the product at work ---------- */
  function press(tl, b, at) {
    if (!b) return;
    tl.to(b, { scale: 0.92, duration: 0.12, ease: 'power2.in' }, at)
      .to(b, { scale: 1, duration: 0.35, ease: 'back.out(3)' }, at + 0.12);
    if (b.dataset.done) tl.call(function () { b.textContent = b.dataset.done; b.classList.add('is-done'); }, null, at + 0.14);
  }
  function stream(tl, el, at, dur) {
    if (!el) return;
    var sp = SplitText.create(el, { type: 'words', aria: false });
    tl.from(sp.words, { opacity: 0, duration: 0.01, stagger: (dur || 1) / Math.max(sp.words.length, 1) }, at);
  }
  function typing(tl, el, at, dur) {
    if (!el) return;
    tl.set(el, { display: 'inline-flex' }, at)
      .fromTo($$('i', el), { y: 0 }, { y: -4, duration: 0.18, yoyo: true, repeat: Math.round((dur || 0.8) / 0.36), stagger: 0.09, ease: 'sine.inOut' }, at)
      .set(el, { display: 'none' }, at + (dur || 0.8));
  }
  function scene(m) {
    var A = function (n) { return $$('[data-a="' + n + '"]', m); };
    var type = m.dataset.anim;
    var tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
    var btns = A('btn');
    btns.forEach(function (b) { b.dataset.label = b.textContent; });
    tl.call(function () {
      btns.forEach(function (b) { b.textContent = b.dataset.label; b.classList.remove('is-done'); });
      A('check').forEach(function (c) { c.classList.remove('is-checked'); });
      A('wait').forEach(function (w) { w.textContent = 'Waiting'; w.className = 'm-pill m-pill--warn'; });
      A('next').forEach(function (n) { n.textContent = 'Next'; n.className = 'm-pill'; });
    }, null, 0);
    var rows = $$('[data-mock-part], [data-mock-row], [data-a="row"], [data-a="tile"], [data-a="slot"]', m);
    if (rows.length) tl.from(rows, { opacity: 0, y: 10, duration: 0.45, stagger: 0.05 }, 0.05);
    var bars = $$('[data-grow]', m); if (bars.length) tl.from(bars, { scaleY: 0, transformOrigin: '50% 100%', duration: 0.9, stagger: 0.05 }, 0.2);
    var ring = $('[data-ring]', m); if (ring) tl.from(ring, { strokeDashoffset: +ring.getAttribute('stroke-dasharray'), duration: 1.4, ease: 'power2.out' }, 0.3);
    $$('[data-n]', m).forEach(function (n) {
      var o = { v: 0 }, end = +n.dataset.n;
      tl.fromTo(o, { v: 0 }, { v: end, duration: 1, ease: 'power2.out', onUpdate: function () { n.textContent = Math.round(o.v); } }, 0.4);
    });
    if (type === 'brief') {
      tl.call(function () { A('check').forEach(function (c) { c.classList.add('is-checked'); }); }, null, 2.3);
      press(tl, btns[0], 2.8);
    }
    if (type === 'prep') {
      if (A('bar').length) tl.from(A('bar'), { scaleX: 0, duration: 1, ease: 'power2.out' }, 0.6);
      var ind = A('seg')[0] && $('.m-seg__ind', A('seg')[0]);
      if (ind) tl.to(ind, { xPercent: 100, duration: 0.45 }, 1.6).to(ind, { xPercent: 200, duration: 0.45 }, 2.4).to(ind, { xPercent: 0, duration: 0.55 }, 3.3);
    }
    if (type === 'inbox') {
      // Open the email, press Draft reply, then the grounded draft streams in
      var qi = A('q')[0], ai = A('ans')[0], dr = A('draft')[0], rp = A('reply')[0];
      if (qi) tl.from(qi, { opacity: 0, y: 10, scale: 0.9, transformOrigin: '100% 100%', duration: 0.5, ease: 'back.out(1.7)' }, 0.5);
      typing(tl, A('typing')[0], 0.9, 0.6);
      if (ai) tl.from(ai, { opacity: 0, y: 12, duration: 0.45 }, 1.5);
      if (rp) tl.to(rp, { scale: 0.92, duration: 0.12 }, 2.3).to(rp, { scale: 1, duration: 0.3, ease: 'back.out(3)' }, 2.42)
        .to(rp, { backgroundColor: 'var(--accent-tint)', color: 'var(--accent-text)', duration: 0.2 }, 2.4);
      if (dr) tl.from(dr, { opacity: 0, y: 12, duration: 0.45 }, 2.7);
      stream(tl, A('type')[0], 3.0, 1.0);
      if (A('ctx')[0]) tl.from(A('ctx')[0], { opacity: 0, y: 12, duration: 0.45 }, 3.6);
      press(tl, btns[0], 4.2);
      tl.call(function () { if (rp) gsap.set(rp, { clearProps: 'backgroundColor,color' }); }, null, 0);
    }
    if (type === 'chat') {
      var q = A('q')[0], ans = A('ans')[0];
      if (q) tl.from(q, { opacity: 0, y: 10, scale: 0.9, transformOrigin: '100% 100%', duration: 0.5, ease: 'back.out(1.7)' }, type === 'inbox' ? 0.6 : 0.15);
      var t0 = type === 'inbox' ? 1.1 : 0.7;
      typing(tl, A('typing')[0], t0, 0.8);
      if (ans) tl.from(ans, { opacity: 0, y: 10, duration: 0.4 }, t0 + 0.8);
      if (A('li').length) tl.from(A('li'), { opacity: 0, x: -8, duration: 0.35, stagger: 0.2 }, t0 + 1.0);
      stream(tl, A('type')[0], t0 + (type === 'inbox' ? 1.7 : 0.85), type === 'inbox' ? 1.1 : 1.3);
      press(tl, btns[0], t0 + 3.0);
    }
    if (type === 'recap') {
      tl.from(A('tick'), { scale: 0, duration: 0.4, stagger: 0.35, ease: 'back.out(2.5)' }, 0.7);
      press(tl, btns[0], 2.1);
    }
    if (type === 'schedule') {
      var clash = A('clash'), pick = A('pick');
      if (clash.length) tl.fromTo(clash, { x: -5 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, 0.3)' }, 1.0);
      if (pick.length) tl.from(pick, { scale: 0.5, opacity: 0, duration: 0.6, ease: 'back.out(2)' }, 1.6)
        .fromTo(pick, { boxShadow: '0 0 0 0 rgba(118,41,247,.45)' }, { boxShadow: '0 0 0 10px rgba(118,41,247,0)', duration: 0.9, ease: 'power2.out' }, 2.1);
      press(tl, btns[0], 2.8);
    }
    if (type === 'opp') {
      tl.to(A('old'), { opacity: 0.35, duration: 0.4, stagger: 0.25 }, 0.8)
        .from(A('new'), { opacity: 0, x: 14, duration: 0.45, stagger: 0.25 }, 1.0);
      stream(tl, A('type')[0], 1.7, 1.0);
      press(tl, btns[0], 3.0);
    }
    if (type === 'approve') {
      var w = A('wait')[0], nx = A('next')[0];
      if (w) tl.to(w, { scale: 1.1, duration: 0.3, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 0.9)
        .call(function () { w.textContent = 'Approved'; w.className = 'm-pill m-pill--ok'; }, null, 2.2)
        .from(w, { scale: 0.7, duration: 0.4, ease: 'back.out(2.5)' }, 2.2);
      if (nx) tl.call(function () { nx.textContent = 'Waiting'; nx.className = 'm-pill m-pill--warn'; }, null, 2.7)
        .from(nx, { scale: 0.7, duration: 0.4, ease: 'back.out(2.5)' }, 2.7);
    }
    if (type === 'cloud') {
      // The boundary appears, sources light up, context flows to Scout and the model service, a person approves, the log fills.
      // Dash offsets are unreliable with non-scaling strokes, so each path lights up in turn instead.
      var flowOn = function (els, at) {
        tl.fromTo(els, { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.12, yoyo: true, repeat: 1, ease: 'sine.inOut' }, at);
      };
      tl.from(A('wall'), { opacity: 0, scale: 0.97, duration: 0.6 }, 0)
        .from(A('src'), { opacity: 0, y: 10, scale: 0.9, duration: 0.45, stagger: 0.1, ease: 'back.out(2)' }, 0.3)
        .from(A('line'), { opacity: 0, duration: 0.5, stagger: 0.06 }, 0.7)
        .from(A('scout'), { opacity: 0, scale: 0.9, duration: 0.5, ease: 'back.out(2)' }, 1.1)
        .from(A('model'), { opacity: 0, x: 12, duration: 0.45 }, 1.6);
      flowOn(A('pulse'), 1.3);
      flowOn(A('pulse2'), 2.1);
      tl.from(A('approve'), { opacity: 0, y: 12, duration: 0.45 }, 2.6);
      press(tl, btns[0], 3.3);
      tl.from(A('logbox'), { opacity: 0, y: 10, duration: 0.4 }, 3.4)
        .from(A('log'), { opacity: 0, x: -8, duration: 0.3, stagger: 0.25 }, 3.6);
    }
    if (type === 'pipeline') {
      // Seller time fills in, then the deals that needed attention are handled one by one
      var flips = A('flip');
      var setPill = function (el, txt, k) { el.textContent = txt; el.className = 'm-pill m-pill--' + k; };
      tl.call(function () { flips.forEach(function (f) { setPill(f, f.dataset.from, f.dataset.fromK); }); }, null, 0);
      tl.from(A('seg'), { scaleX: 0, duration: 0.8, stagger: 0.15 }, 0.3);
      flips.forEach(function (f, i) {
        var at = 1.8 + i * 0.7;
        tl.call(function () { setPill(f, f.dataset.to, f.dataset.toK); }, null, at)
          .fromTo(f, { scale: 0.75 }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)' }, at);
      });
    }
    if (type === 'enable') {
      // Each playbook rule lights up, then lands in Maya's Meeting Prep with its number
      var rules = A('rule'), items = A('item');
      tl.call(function () { rules.forEach(function (r) { r.classList.remove('is-on'); }); }, null, 0);
      tl.from(rules, { opacity: 0, x: -10, duration: 0.4, stagger: 0.12 }, 0.3);
      items.forEach(function (it, i) {
        var at = 1.0 + i * 0.9, r = rules[i];
        if (r) tl.call(function () { rules.forEach(function (x) { x.classList.toggle('is-on', x === r); }); }, null, at);
        tl.from(it, { opacity: 0, y: 10, scale: 0.97, duration: 0.45, ease: 'back.out(1.6)' }, at + 0.25);
      });
      tl.call(function () { rules.forEach(function (r) { r.classList.remove('is-on'); }); }, null, 4.0)
        .from(A('pub'), { opacity: 0, scale: 0.8, duration: 0.4, ease: 'back.out(2.5)' }, 3.9);
    }
    if (type === 'service') {
      tl.from(A('pill'), { opacity: 0, y: 8, scale: 0.9, duration: 0.45, stagger: 0.2, ease: 'back.out(2)' }, 1.4);
    }
    tl.progress(1).progress(0); // record start values, then rewind to the start
    ScrollTrigger.create({ trigger: m, start: 'top 82%', end: 'bottom 15%',
      onEnter: function () { tl.restart(); }, onEnterBack: function () { tl.restart(); } });
  }
  $$('.m[data-anim]').forEach(scene);

  /* Feature visuals rise in */
  $$('[data-reveal="mock"]').forEach(function (el) { gsap.from(el, { opacity: 0, y: 40, scale: 0.96, duration: 0.9, scrollTrigger: ONCE(el, 'top 88%') }); });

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

  /* ---------- Closing call to action ---------- */
  $$('[data-cta]').forEach(function (el) {
    var btns = $$('.btn', el), steps = $$('.cta__steps li', el);
    gsap.timeline({ scrollTrigger: ONCE(el, 'top 85%') })
      .from($('.cta__slab', el), { opacity: 0, y: 40, scale: 0.97, duration: 0.9 })
      .fromTo(btns, { opacity: 0, y: 12, transition: 'none' }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.08,
        onComplete: function () { gsap.set(btns, { clearProps: 'opacity,transform,transition' }); } }, 0.5)
      .from(steps, { opacity: 0, x: 24, duration: 0.6, stagger: 0.14 }, 0.45)
      .from($('[data-cta-mascot]', el), { y: 40, opacity: 0, rotate: -12, duration: 0.9, ease: 'back.out(1.8)' }, 0.9);
  });

  /* ---------- Demo step switch ---------- */
  document.addEventListener('scout:tab', function (e) {
    var p = e.detail.panel;
    var kids = $$('[data-demo-line], [data-demo-bubble]', p);
    gsap.killTweensOf([p].concat(kids));   // fast scrolling: stop the previous step's animation first
    var pinned = p.closest('.demo-runway.is-on');   // pinned: CSS cross-fades the cards, so only the content staggers in
    if (!pinned) gsap.fromTo(p, { opacity: 0, x: e.detail.dir >= 0 ? 36 : -36 }, { opacity: 1, x: 0, duration: 0.8, ease: 'expo.out', clearProps: 'transform' });
    if (!pinned) gsap.fromTo(kids, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.1, delay: 0.08, ease: 'power3.out', clearProps: 'transform' });
    else gsap.set(kids, { clearProps: 'opacity,transform' });   // pinned: the CSS dissolve is the only motion
  });

  /* ---------- Safety net (ui.md 10): anything still hidden 2 s after it is on screen is shown ---------- */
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
