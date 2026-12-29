// Scout 3D scenes (three.js).
// - mascot: Scout, a friendly matte 3D beagle puppy, with flat source cards (email, calendar, CRM, call, service) whose threads lead to it.
// - graph: the Enterprise Knowledge Graph as round entities joined by light, with a question walking the graph.
// Motion rules (ui.md 10.1): loaded after the page is interactive, SVG poster first, no pause button needed because
// motion only runs while the visitor interacts and settles within 5 s (WCAG 2.2.2). Reduced motion renders one still frame.
import * as THREE from 'three';
import { RoomEnvironment } from '/assets/vendor/RoomEnvironment.js';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { violet: 0x7629F7, violetLight: 0xA97BFF, lilac: 0xD9C6FF, glow: 0xF1E9FF, ink: 0x090521 };
const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;
const SETTLE_MS = 4500;

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

/* ------------------------------------------------------------------ shared helpers */
let glowTex;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c); glowTex.colorSpace = THREE.SRGBColorSpace;
  return glowTex;
}
function glow(color, size, opacity = 1, additive = false) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: false }));
  s.scale.setScalar(size); return s;
}

/** A source card drawn like the site's cards: white, 1px border, a violet label and a value, all sentence case. */
function sourceCard({ type, text, w = 1.86, h = 0.58 }) {
  const g = new THREE.Group();
  const px = 256; // texture pixels per world unit
  const pad = 6;  // room for the border and a soft shadow
  const c = document.createElement('canvas'); c.width = Math.round(w * px) + pad * 2; c.height = Math.round(h * px) + pad * 2;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const rr = (x, y, ww, hh, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + ww, y, x + ww, y + hh, r); ctx.arcTo(x + ww, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + ww, y, r); ctx.closePath(); };
  const draw = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    const W = c.width - pad * 2, H = c.height - pad * 2, r = 0.12 * px;
    ctx.save(); ctx.shadowColor = 'rgba(20,18,31,.08)'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2;
    rr(pad, pad, W, H, r); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
    rr(pad + 1, pad + 1, W - 2, H - 2, r); ctx.lineWidth = 2; ctx.strokeStyle = '#DDDBE4'; ctx.stroke();
    const x = pad + 0.16 * px;
    ctx.textBaseline = 'alphabetic';
    ctx.font = `600 ${Math.round(0.115 * px)}px "Geist", system-ui, sans-serif`;
    ctx.fillStyle = '#6A1FE0';
    ctx.fillText(type, x, pad + H * 0.42);
    ctx.font = `600 ${Math.round(0.142 * px)}px "Geist", system-ui, sans-serif`;
    ctx.fillStyle = '#14121F';
    let t = text; while (ctx.measureText(t).width > W - 0.32 * px && t.length > 4) t = t.slice(0, -2) + '…';
    ctx.fillText(t, x, pad + H * 0.74);
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(w * c.width / (c.width - pad * 2), h * c.height / (c.height - pad * 2)), mat);
  label.renderOrder = 3; g.add(label);
  g.userData = { label, mat, w, h };
  return g;
}

/* ------------------------------------------------------------------ mount */
export function mount(host) {
  if (!webgl()) { host.dataset.static = ''; return; }
  const kind = host.hasAttribute('data-mascot') ? 'mascot' : 'graph';
  const art = host.querySelector('.stage__art');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  art.prepend(canvas);

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); }
  catch { canvas.remove(); host.dataset.static = ''; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  if (kind === 'mascot') {   // natural fur colours: neutral tone mapping keeps the tan and violet true
    renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1;
    scene.environmentIntensity = 0.35;
  }
  const app = kind === 'mascot' ? buildMascot(scene) : buildGraph(scene);

  const size = { w: 1, h: 1 };
  const resize = () => {
    const r = art.getBoundingClientRect();
    size.w = Math.max(1, r.width); size.h = Math.max(1, r.height);
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    app.fit(camera, size);
    camera.updateProjectionMatrix();
    frame(0);
  };

  // Motion runs while the visitor interacts, then settles (WCAG 2.2.2 without a pause button).
  let awakeUntil = REDUCE ? 0 : performance.now() + SETTLE_MS;
  let energy = REDUCE ? 0 : 1;
  const wake = (ms = SETTLE_MS) => { if (REDUCE) return; awakeUntil = Math.max(awakeUntil, performance.now() + ms); start(); };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  const zone = host.closest('section') || host;
  if (!REDUCE) {
    zone.addEventListener('pointermove', (e) => {
      const r = art.getBoundingClientRect();
      pointer.tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.75), -1, 1);
      pointer.ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.75), -1, 1);
      wake();
    }, { passive: true });
    addEventListener('scroll', () => { if (visible) wake(2500); }, { passive: true });
  }

  const timer = new THREE.Timer();
  let t = 0;
  function frame(dt) {
    const awake = performance.now() < awakeUntil;
    energy = damp(energy, awake ? 1 : 0, 2.2, dt);
    t += dt * (0.25 + energy * 0.75);
    pointer.x = damp(pointer.x, pointer.tx, 4, dt);
    pointer.y = damp(pointer.y, pointer.ty, 4, dt);
    const r = host.getBoundingClientRect();
    const scroll = clamp(-r.top / Math.max(1, r.height * 0.9), 0, 1);
    app.update(t, dt, pointer, scroll, energy);
    renderer.render(scene, camera);
  }

  let visible = true, raf = 0;
  const loop = () => {
    raf = 0;
    if (!visible || document.hidden) return;
    timer.update();
    frame(Math.min(timer.getDelta(), 1 / 20));
    if (performance.now() < awakeUntil || energy > 0.01) raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && visible && !document.hidden) { timer.update(); raf = requestAnimationFrame(loop); } };

  new ResizeObserver(resize).observe(art);
  resize();
  frame(REDUCE ? 1.2 : 0.016);
  requestAnimationFrame(() => host.classList.add('is-live'));
  if (REDUCE) host.dataset.static = '';
  start();

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) wake(2500); }, { rootMargin: '80px' }).observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(2000); });

  host.querySelector('[data-wave]')?.addEventListener('click', () => {
    app.wave?.();
    if (REDUCE) { frame(0.6); setTimeout(() => frame(2), 1600); return; }
    wake(2200);
  });
}

/* ------------------------------------------------------------------ Scout the beagle puppy and the source cards */
const SOURCES = [   // two columns either side of Scout, clear of its ears
  { type: 'Outlook', text: 'Ana: renewal pricing?', pos: [-2.28, 0.45, 0] },
  { type: 'Calendar', text: 'Tue 10:00 check-in', pos: [2.28, 1.2, 0] },
  { type: 'Salesforce', text: 'Renewal · Proposal', pos: [2.32, -0.15, 0] },
  { type: 'Gong call', text: 'Budget moves to April', pos: [-2.3, -1.35, 0] },
  { type: 'ServiceNow', text: '2 open P1 cases', pos: [2.28, -1.5, 0] },
]

// Soft, warm beagle colours that sit on the near-white site, plus the brand violet collar. Keep in sync with build/mascot.py.
const DOG = { tan: 0xEBB27A, tanDeep: 0xD9975C, cream: 0xFFF8F0, ear: 0x9A6542, ink: 0x2A1E2C, mouth: 0x5A2430, tongue: 0xF2899A, blush: 0xF7A9A8 };

function buildMascot(scene) {
  // Bright, soft studio light with a faint violet bounce from below, so the puppy belongs to the site's palette
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xE9E0FA, 1.25));
  const key = new THREE.DirectionalLight(0xFFFFFF, 1.6); key.position.set(2, 4, 6); scene.add(key);
  const fill = new THREE.DirectionalLight(0xFFF6EC, 0.6); fill.position.set(-4, 1.5, 4); scene.add(fill);
  const back = new THREE.DirectionalLight(0xE6DAFF, 0.8); back.position.set(0, 3, -5); scene.add(back);

  const fur = (color, sheen = 0.2) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, metalness: 0, sheen, sheenRoughness: 0.8, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xFFFFFF), 0.6) });
  const M = {
    tan: fur(DOG.tan), tanDeep: fur(DOG.tanDeep), cream: fur(DOG.cream, 0.1), ear: fur(DOG.ear, 0.25),
    nose: new THREE.MeshPhysicalMaterial({ color: DOG.ink, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    eye: new THREE.MeshPhysicalMaterial({ color: DOG.ink, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04 }),
    shine: new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }),
    mouth: new THREE.MeshStandardMaterial({ color: DOG.mouth, roughness: 0.75 }),
    tongue: new THREE.MeshStandardMaterial({ color: DOG.tongue, roughness: 0.55 }),
    blush: new THREE.MeshBasicMaterial({ color: DOG.blush, transparent: true, opacity: 0.45, depthWrite: false }),
    collar: new THREE.MeshStandardMaterial({ color: C.violet, roughness: 0.55 }),
    tag: new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.4 }),
  };
  const ball = (mat, r, sx, sy, sz, x, y, z, seg = 48) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat);
    m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m;
  };

  const root = new THREE.Group(); scene.add(root);
  // Chibi proportions: a big round head on a small sitting body
  const dog = new THREE.Group(); dog.scale.setScalar(0.86); dog.position.y = 0.12; root.add(dog);

  const body = new THREE.Group(); dog.add(body);
  body.add(ball(M.tan, 1, 0.66, 0.72, 0.6, 0, -1.28, -0.05));
  const chest = ball(M.cream, 1, 0.4, 0.56, 0.36, 0, -1.22, 0.3); body.add(chest);
  for (const sx of [-1, 1]) body.add(ball(M.tanDeep, 0.36, 1, 0.78, 1.15, sx * 0.44, -1.72, 0.04));

  const legs = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.22, -1.42, 0.36);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.26, 8, 20), M.cream); leg.position.y = -0.22; pivot.add(leg);
    pivot.add(ball(M.cream, 0.18, 1, 0.66, 1.25, 0, -0.46, 0.08));
    dog.add(pivot); legs.push(pivot);
  }

  const tail = new THREE.Group(); tail.position.set(0.1, -1.6, -0.5); dog.add(tail);
  const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.18, 0.3, -0.18), new THREE.Vector3(0.26, 0.66, -0.22), new THREE.Vector3(0.2, 0.92, -0.12)]);
  tail.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 32, 0.08, 12, false), M.tan));
  tail.add(ball(M.cream, 0.11, 1, 1.2, 1, 0.2, 0.96, -0.12, 24));

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.065, 16, 64), M.collar);
  collar.rotation.x = Math.PI / 2 - 0.3; collar.position.set(0, -0.62, 0.06); dog.add(collar);
  const tag = new THREE.Group(); tag.position.set(0, -0.86, 0.6); tag.rotation.x = -0.2; dog.add(tag);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.045, 40), M.tag); disc.rotation.x = Math.PI / 2; tag.add(disc);
  tag.add(new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.016, 8, 40), M.collar));
  const mark = chevronBadge('#7629F7'); mark.scale.setScalar(0.54); mark.position.z = 0.028; tag.add(mark);

  // Head: big and round, white blaze and muzzle, glossy eyes with two highlights, an open smile and soft blush
  const head = new THREE.Group(); head.position.y = 0.32; dog.add(head);
  head.add(ball(M.tan, 1.08, 1.06, 0.94, 0.96, 0, 0, 0, 64));
  head.add(ball(M.cream, 1, 0.17, 0.5, 0.2, 0, 0.32, 0.86));
  head.add(ball(M.cream, 1, 0.58, 0.44, 0.48, 0, -0.38, 0.7, 56));
  // open smile: the mouth sits under two puffy cheeks, so only its lower half shows, with the tongue inside
  const mouthG = new THREE.Group(); mouthG.position.set(0, -0.6, 1.02); head.add(mouthG);
  mouthG.add(ball(M.mouth, 1, 0.17, 0.14, 0.1, 0, 0, 0, 32));
  const tongue = ball(M.tongue, 1, 0.1, 0.075, 0.08, 0, -0.06, 0.04, 24); mouthG.add(tongue);
  for (const sx of [-1, 1]) head.add(ball(M.cream, 0.2, 1, 0.8, 0.85, sx * 0.13, -0.44, 1.03, 32));
  head.add(ball(M.nose, 0.15, 1.3, 0.88, 0.9, 0, -0.24, 1.17, 32));
  head.add(ball(M.shine, 0.04, 1.4, 0.7, 0.5, -0.06, -0.18, 1.29, 12));
  for (const sx of [-1, 1]) { const b = ball(M.blush, 1, 0.15, 0.09, 0.02, sx * 0.6, -0.22, 0.82, 24); b.rotation.y = sx * 0.62; head.add(b); }
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group(); eye.position.set(sx * 0.4, 0.02, 0.9); eye.rotation.y = sx * 0.38;
    eye.add(ball(M.eye, 0.165, 1, 1.08, 0.62, 0, 0, 0, 36));
    eye.add(ball(M.shine, 0.045, 1, 1, 0.6, 0.045, 0.06, 0.08, 14));
    eye.add(ball(M.shine, 0.02, 1, 1, 0.6, -0.05, -0.05, 0.085, 10));
    head.add(eye); eyes.push(eye);
  }
  const ears = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.84, 0.44, 0.1);
    pivot.add(ball(M.ear, 1, 0.34, 0.66, 0.15, sx * 0.06, -0.52, 0, 40));
    pivot.rotation.z = sx * 0.16; head.add(pivot); ears.push(pivot);
  }

  // Source cards with threads that end at Scout's outline; the dots fade out before they reach it
  const cards = SOURCES.map((s, i) => {
    const card = sourceCard({ type: s.type, text: s.text });
    card.userData.base = new THREE.Vector3(...s.pos);
    card.userData.phase = i * 1.3;
    root.add(card);
    const geo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 24 }, () => new THREE.Vector3()));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: C.violet, transparent: true, opacity: 0.25, depthWrite: false }));
    line.renderOrder = 1; root.add(line);
    const pulse = new THREE.Mesh(new THREE.CircleGeometry(0.045, 20), new THREE.MeshBasicMaterial({ color: C.violet, transparent: true, depthWrite: false, toneMapped: false }));
    pulse.renderOrder = 2; root.add(pulse);
    return { card, line, pulse, off: i / SOURCES.length, end: new THREE.Vector3() };
  });
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3());
  const centre = new THREE.Vector3(0, 0.1, 0.3);

  let blinkAt = 1.4, blinkT = -1, hello = -1, happy = 1.6, headRy = 0, headRx = 0, earLag = 0, earLagX = 0;
  const easeInOut = (k) => k * k * (3 - 2 * k);
  const smooth = THREE.MathUtils.smoothstep;

  return {
    fit(cam, size) {
      const portrait = size.h > size.w * 1.05;
      cam.position.set(0, 0.15, portrait ? 13.5 : 11.2);
      cam.lookAt(0, 0, 0);
    },
    wave() { hello = 0; happy = 1.8; },
    update(t, dt, p, scroll, energy) {
      chest.scale.y = 0.56 * (1 + Math.sin(t * 2.2) * 0.015 * energy);
      body.position.y = Math.sin(t * 2.2) * 0.008 * energy;

      let k = 0;
      if (hello >= 0) {
        hello += dt;
        k = easeInOut(Math.min(1, hello / 0.4)) * easeInOut(Math.min(1, Math.max(0, (1.9 - hello) / 0.45)));
        if (hello > 1.9) hello = -1;
      }
      legs[1].rotation.x = -k * 1.3 + Math.sin(hello * 9) * 0.08 * k;
      legs[1].rotation.z = k * 0.15;

      // a friendly default tilt; the head follows the pointer
      headRy = damp(headRy, p.x * 0.45, 5, dt);
      headRx = damp(headRx, p.y * 0.2, 5, dt);
      head.rotation.set(headRx, headRy, 0.07 - p.x * 0.05 + k * 0.3);
      dog.rotation.y = p.x * 0.12;

      earLag = damp(earLag, -headRy * 0.5 - k * 0.25, 3.2, dt);
      earLagX = damp(earLagX, -headRx * 0.6, 3.2, dt);
      ears.forEach((e, i) => { const sx = i ? 1 : -1; e.rotation.z = sx * 0.16 + earLag * 0.35 + Math.sin(t * 2.2 + i) * 0.015 * energy; e.rotation.x = earLagX; });

      if (energy > 0.5 && t > blinkAt && blinkT < 0) blinkT = 0;
      let eyeY = 1;
      if (blinkT >= 0) {
        blinkT += dt / 0.16;
        eyeY = 1 - Math.sin(Math.min(1, blinkT) * Math.PI) * 0.92;
        if (blinkT >= 1) { blinkT = -1; blinkAt = t + 2.6 + Math.random() * 2.4; }
      }
      let wag = 0;
      if (happy > 0) { happy -= dt; wag = Math.min(1, happy / 0.4); eyeY = Math.min(eyeY, 0.32 + (1 - wag) * 0.68); }
      eyes.forEach((e) => (e.scale.y = eyeY));
      tongue.position.y = -0.06 - wag * 0.015;
      // a happy dog: a little wag all the time, a big one on hello
      tail.rotation.z = Math.sin(t * 15) * 0.55 * wag + Math.sin(t * 5) * 0.16 * energy;
      tail.rotation.x = -0.1 * wag;

      const pull = smooth(scroll, 0.05, 0.85);
      for (const c of cards) {
        const { card, line, pulse, end } = c;
        const b = card.userData.base, ph = card.userData.phase;
        const bob = Math.sin(t * 0.9 + ph) * 0.07 * energy;
        card.position.set(
          THREE.MathUtils.lerp(b.x + p.x * 0.08, centre.x, pull),
          THREE.MathUtils.lerp(b.y + bob - p.y * 0.08 * b.z, centre.y, pull),
          THREE.MathUtils.lerp(b.z, centre.z, pull));
        card.rotation.y = -b.x * 0.06 + p.x * 0.14 + Math.sin(t * 0.6 + ph) * 0.04 * energy;
        card.rotation.x = p.y * 0.1 + Math.cos(t * 0.7 + ph) * 0.03 * energy;
        card.scale.setScalar(1 - pull * 0.75);
        const fade = 1 - pull;
        card.userData.mat.opacity = fade;

        // the thread runs from the card's inner edge to Scout's outline, never into the puppy
        const side = Math.sign(card.position.x) || 1;
        curve.v0.set(card.position.x - side * card.userData.w * 0.5 * card.scale.x, card.position.y, card.position.z);
        end.set(side * 1.12, clamp(card.position.y * 0.5 + 0.1, -1.2, 0.8), 0.2);
        curve.v2.copy(end);
        curve.v1.set((curve.v0.x + end.x) / 2, (curve.v0.y + end.y) / 2 + 0.25, (curve.v0.z + end.z) / 2);
        line.geometry.setFromPoints(curve.getPoints(23));
        line.material.opacity = 0.25 * fade;
        const f = (t * 0.3 + c.off) % 1;
        curve.getPoint(f, pulse.position);
        pulse.material.opacity = smooth(f, 0, 0.15) * (1 - smooth(f, 0.7, 0.92)) * 0.85 * fade * (0.35 + energy * 0.65);
      }
      root.position.y = scroll * 0.6;
    },
  };
}

function chevronBadge(color = '#ffffff') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = color;
  g.beginPath(); g.moveTo(56, 86); g.lineTo(128, 136); g.lineTo(200, 86); g.stroke();
  g.globalAlpha = 0.6;
  g.beginPath(); g.moveTo(56, 146); g.lineTo(128, 196); g.lineTo(200, 146); g.stroke();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
}

/* ------------------------------------------------------------------ Knowledge graph: round entities joined by light */
const ENTITIES = [
  { id: 'deal', type: 'Deal', text: 'Meridian renewal', pos: [0.00, 0.1, 0.3], r: 0.62, kind: 'core' },
  { id: 'ana', type: 'Person', text: 'Ana Ruiz', pos: [-1.93, 1.75, -0.3], initials: 'AR', kind: 'person' },
  { id: 'acct', type: 'Account', text: 'Meridian', pos: [0.12, 2.3, -0.6] },
  { id: 'email', type: 'Email', text: 'Renewal pricing?', pos: [2.01, 1.55, 0] },
  { id: 'call', type: 'Call', text: 'Budget moves to April', pos: [-2.21, -0.35, 0.2] },
  { id: 'promise', type: 'Commitment', text: 'Options due today', pos: [2.17, 0.05, 0.25] },
  { id: 'content', type: 'Content', text: 'Renewal deck', pos: [-1.60, -2.15, -0.2] },
  { id: 'rule', type: 'Playbook rule', text: 'Over 10% → director', pos: [0.95, -2.25, 0.4], kind: 'rule' },
  { id: 'appr', type: 'Approver', text: 'Regional director', pos: [2.55, -1.5, 0], initials: 'RD', kind: 'appr' },
];
const RELATIONS = [['ana', 'acct'], ['acct', 'deal'], ['ana', 'deal'], ['email', 'deal'], ['call', 'deal'], ['promise', 'deal'],
  ['content', 'deal'], ['email', 'ana'], ['deal', 'rule'], ['rule', 'appr']];
const QUERY = ['deal', 'rule', 'appr'];

function textPlane(draw, w, h) {
  const px = 256, c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const ctx = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const paint = () => { ctx.clearRect(0, 0, c.width, c.height); draw(ctx, c, px); tex.needsUpdate = true; };
  paint(); document.fonts?.ready.then(paint);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  m.renderOrder = 4; return m;
}
/** A round entity in Liquid Glass: a clear glass shell over a tinted body with a glowing core (or initials),
    and a frosted label pill underneath with the type and value. */
function orbNode({ type, text, r = 0.36, initials = '', kind = '' }) {
  const g = new THREE.Group();
  const tint = { core: 0x7629F7, rule: 0x14121F, appr: 0xD7C8FF }[kind] || 0xEBE0FD;
  const bodyOpacity = { core: 0.92, rule: 1, appr: 0.7 }[kind] || 0.5;
  const body = new THREE.Mesh(new THREE.SphereGeometry(r * 0.9, 48, 32), new THREE.MeshPhysicalMaterial({
    color: tint, roughness: 0.35, metalness: 0, transparent: true, opacity: bodyOpacity, depthWrite: false,
    emissive: kind === 'core' ? 0x4A12B8 : 0x000000, emissiveIntensity: kind === 'core' ? 0.6 : 0, envMapIntensity: 0.6 }));
  body.renderOrder = 1; g.add(body);
  const shell = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 40), new THREE.MeshPhysicalMaterial({
    color: 0xFFFFFF, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03,
    iridescence: 0.7, iridescenceIOR: 1.3, transparent: true, opacity: kind === 'rule' ? 0.2 : 0.34, depthWrite: false, envMapIntensity: 1.8 }));
  shell.renderOrder = 2; g.add(shell);
  if (!initials) { // glowing core light inside the orb
    const core = new THREE.Mesh(new THREE.SphereGeometry(r * (kind === 'core' ? 0.3 : 0.26), 32, 20),
      new THREE.MeshBasicMaterial({ color: kind === 'core' ? 0xFFFFFF : kind === 'rule' ? C.violetLight : C.violet, toneMapped: false, transparent: true, depthWrite: false }));
    core.position.z = r * 0.62; core.renderOrder = 1.5; g.add(core);
    const cg = glow(kind === 'core' ? 0xFFFFFF : C.violetLight, r * (kind === 'core' ? 1.6 : 1.3), kind === 'core' ? 0.55 : 0.6);
    cg.position.z = r * 0.66; cg.renderOrder = 1.6; g.add(cg);
  }
  // Light edge so the glass reads against the pale background
  const rim = new THREE.Mesh(new THREE.RingGeometry(r * 0.985, r * 1.045, 72), new THREE.MeshBasicMaterial({
    color: kind === 'appr' ? C.violet : 0xFFFFFF, transparent: true, opacity: kind === 'appr' ? 0.9 : 0.95, depthWrite: false, toneMapped: false }));
  rim.renderOrder = 3; g.add(rim);
  const outer = new THREE.Mesh(new THREE.RingGeometry(r * 1.045, r * 1.075, 72), new THREE.MeshBasicMaterial({
    color: C.violet, transparent: true, opacity: 0.28, depthWrite: false, toneMapped: false }));
  outer.renderOrder = 3; g.add(outer);
  if (initials) {
    const face = textPlane((ctx, c, px) => {
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `600 ${Math.round(0.2 * px)}px "Geist", sans-serif`; ctx.fillStyle = '#6A1FE0';
      ctx.fillText(initials, c.width / 2, c.height * 0.53);
    }, r * 2, r * 2);
    face.position.z = r + 0.01; g.add(face);
  }
  const lw = 2.3, lh = 0.62;
  const label = textPlane((ctx, c, px) => {
    ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
    ctx.font = `600 ${Math.round(0.165 * px)}px "Geist", sans-serif`;
    const tw = Math.max(ctx.measureText(text).width, 0.9 * px);
    const bw = Math.min(tw + 0.32 * px, c.width - 4), bh = c.height - 6, bx = (c.width - bw) / 2, by = 3, br = bh / 2.6;
    // frosted pill: white fill, bright top edge, faint violet outline
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, br);
    const grd = ctx.createLinearGradient(0, by, 0, by + bh); grd.addColorStop(0, 'rgba(255,255,255,.9)'); grd.addColorStop(1, 'rgba(255,255,255,.72)');
    ctx.fillStyle = grd; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(118,41,247,.16)'; ctx.stroke();
    ctx.beginPath(); ctx.roundRect(bx + 2, by + 1.5, bw - 4, bh - 3, br); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.font = `500 ${Math.round(0.1 * px)}px "Geist Mono", monospace`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(0.012 * px)}px`;
    ctx.fillStyle = '#6A1FE0'; ctx.fillText(type.toUpperCase(), c.width / 2, c.height * 0.4);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.font = `600 ${Math.round(0.165 * px)}px "Geist", sans-serif`;
    ctx.fillStyle = '#14121F'; ctx.fillText(text, c.width / 2, c.height * 0.78);
  }, lw, lh);
  label.position.set(0, -r - lh / 2 - 0.06, r * 0.5); g.add(label);
  g.userData.r = r;
  return g;
}

function buildGraph(scene) {
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xC9B2FF, 1.25));
  const key = new THREE.DirectionalLight(0xffffff, 2.1); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight(C.violetLight, 30, 14); rim.position.set(-4, 2, -3); scene.add(rim);
  const root = new THREE.Group(); scene.add(root);
  const nodes = {};
  ENTITIES.forEach((e, i) => {
    const n = orbNode(e);
    n.position.set(...e.pos); n.userData.base = new THREE.Vector3(...e.pos); n.userData.phase = i * 0.9;
    root.add(n); nodes[e.id] = n;
  });
  const halo = glow(C.violetLight, 3.6, 0.35); halo.position.copy(nodes.deal.position); halo.position.z -= 0.6; root.add(halo);
  // Orbit rings around the deal: the graph is centred on what the seller is working on
  const orbit = new THREE.Group(); orbit.position.copy(nodes.deal.position); root.add(orbit);
  [0.9, 1.15].forEach((rr, k) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(rr, rr + 0.012, 96), new THREE.MeshBasicMaterial({ color: C.violet, transparent: true, opacity: k ? 0.12 : 0.22, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
    orbit.add(m);
  });
  const tubes = RELATIONS.map(([a, b]) => {
    const isQ = QUERY.includes(a) && QUERY.includes(b);
    const mat = new THREE.MeshBasicMaterial({ color: isQ ? C.violet : C.violetLight, transparent: true, opacity: isQ ? 0.85 : 0.45, toneMapped: false, depthWrite: false });
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat); mesh.renderOrder = 1; root.add(mesh);
    const pulse = glow(isQ ? C.violet : C.violetLight, isQ ? 0.36 : 0.24, 0.9); root.add(pulse);
    return { a, b, mesh, pulse, isQ, curve: new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()), off: Math.random() };
  });
  const tmp = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3(), inv = new THREE.Quaternion();
  // Point on the surface of node n facing point o, so light joins orbs instead of crossing them
  const surf = (n, o, out) => out.subVectors(o, n.position).normalize().multiplyScalar(n.userData.r * 1.08).add(n.position);
  let spin = 0, rebuild = 0;
  return {
    fit(cam, size) { cam.position.set(0, 0.05, size.h > size.w * 1.05 ? 14.5 : 11.8); cam.lookAt(0, 0, 0); },
    update(t, dt, p, scroll, energy) {
      spin += dt * 0.12 * energy;
      root.rotation.y = Math.sin(spin) * 0.18 + p.x * 0.18;
      root.rotation.x = p.y * 0.1;
      inv.copy(root.quaternion).invert();
      for (const id in nodes) {
        const n = nodes[id], b = n.userData.base, ph = n.userData.phase;
        n.position.set(b.x, b.y + Math.sin(t * 0.9 + ph) * 0.06 * energy, b.z);
        n.quaternion.copy(inv); // labels always face the viewer
      }
      orbit.quaternion.copy(inv);
      orbit.children[0].rotation.z += dt * 0.25 * energy;
      halo.scale.setScalar(3.4 + Math.sin(t * 2) * 0.15 * energy);
      rebuild = (rebuild + 1) % 2;
      for (const e of tubes) {
        const A = surf(nodes[e.a], nodes[e.b].position, pa), B = surf(nodes[e.b], nodes[e.a].position, pb);
        tmp.addVectors(A, B).multiplyScalar(0.5); tmp.z += 0.35;
        e.curve.v0.copy(A); e.curve.v1.copy(tmp); e.curve.v2.copy(B);
        if (rebuild === 0 || energy < 0.05) { e.mesh.geometry.dispose(); e.mesh.geometry = new THREE.TubeGeometry(e.curve, 24, e.isQ ? 0.024 : 0.013, 6, false); }
        // Query path: the light walks deal → rule → approver; everything else flows into the deal
        const speed = e.isQ ? 0.45 : 0.28;
        const f = (t * speed + e.off) % 1;
        e.curve.getPoint(e.isQ ? f : 1 - f, e.pulse.position);
        e.pulse.material.opacity = Math.sin(f * Math.PI) * (e.isQ ? 1 : 0.75) * (0.35 + energy * 0.65);
      }
    },
  };
}
