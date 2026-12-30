// Scout 3D scenes (three.js).
// - mascot: Scout, a matte 3D beagle puppy that trots in and fetches one fact from each system card into the Daily Brief.
// - graph: the Enterprise Knowledge Graph as round entities joined by light, with a question walking the graph.
// Motion rules (ui.md 10.1): loaded after the page is interactive, SVG poster first. The mascot's fetch loops (sniff each
// card, then sit facing the visitor), pauses off screen and in hidden tabs, and has a Pause control that shows on keyboard
// focus. Reduced motion renders the finished scene as one still frame.
import * as THREE from 'three';
import { RoomEnvironment } from '/assets/vendor/RoomEnvironment.js';
import { BONES, COLLAR, DOG_COLORS, sculptDog, surface } from '/assets/js/dog.js';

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
  const pad = 22; // room for the border, a soft shadow and the violet glow
  const c = document.createElement('canvas'); c.width = Math.round(w * px) + pad * 2; c.height = Math.round(h * px) + pad * 2;
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const rr = (x, y, ww, hh, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + ww, y, x + ww, y + hh, r); ctx.arcTo(x + ww, y + hh, x, y + hh, r); ctx.arcTo(x, y + hh, x, y, r); ctx.arcTo(x, y, x + ww, y, r); ctx.closePath(); };
  let on = false;
  const draw = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    const W = c.width - pad * 2, H = c.height - pad * 2, r = 0.12 * px;
    ctx.save(); ctx.shadowColor = on ? 'rgba(118,41,247,.42)' : 'rgba(20,18,31,.10)'; ctx.shadowBlur = on ? 20 : 8; ctx.shadowOffsetY = on ? 0 : 3;
    rr(pad, pad, W, H, r); ctx.fillStyle = '#FFFFFF'; ctx.fill(); ctx.restore();
    rr(pad + 1.5, pad + 1.5, W - 3, H - 3, r); ctx.lineWidth = on ? 3 : 2; ctx.strokeStyle = on ? '#7629F7' : '#DDDBE4'; ctx.stroke();
    const x = pad + 0.12 * px;
    ctx.textBaseline = 'alphabetic';
    const room = W - 0.24 * px;
    // label and value share one size on every card; each wraps onto a second line when it needs to, never cut off
    const font = (f) => { ctx.font = `600 ${Math.round(f * px)}px "Geist", system-ui, sans-serif`; };
    const wrap = (str) => {
      const words = str.split(' '), lines = []; let line = '';
      for (const w of words) { const t = (line + ' ' + w).trim(); if (line && ctx.measureText(t).width > room) { lines.push(line); line = w; } else line = t; }
      lines.push(line); return lines;
    };
    let size = 0.13, lab, val;
    for (;;) {
      font(size); lab = wrap(type); val = wrap(text);
      const widest = Math.max(...lab.concat(val).map((l) => ctx.measureText(l).width));
      const tall = 0.13 * px + size * px * 0.85 + (lab.length + val.length - 1) * size * px * 1.22 + 0.05 * px + 0.12 * px;
      if ((lab.length + val.length <= 4 && widest <= room && tall <= H) || size < 0.08) break;   // it must fit the card's height too
      size -= 0.004;
    }
    const lh = size * px * 1.22, top = pad + 0.13 * px + size * px * 0.85;
    lab.forEach((l, i) => { ctx.fillStyle = '#6A1FE0'; ctx.fillText(l, x, top + i * lh); });
    const vTop = top + lab.length * lh + 0.05 * px;
    val.forEach((l, i) => { ctx.fillStyle = '#14121F'; ctx.fillText(l, x, vTop + i * lh); });
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false });
  const label = new THREE.Mesh(new THREE.PlaneGeometry(w * c.width / (c.width - pad * 2), h * c.height / (c.height - pad * 2)), mat);
  label.renderOrder = 3; g.add(label);
  g.userData = { label, mat, w, h, setOn(v) { if (v !== on) { on = v; draw(); } } };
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
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    scene.environmentIntensity = 0.35;
  }
  const app = kind === 'mascot' ? buildMascot(scene, host) : buildGraph(scene);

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
    if (app.busy?.()) awakeUntil = Math.max(awakeUntil, performance.now() + 1500);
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

  // The mascot's fetch plays once, pauses off screen or in a hidden tab, and has a visible Pause / Replay control
  const ctl = host.querySelector('[data-ctl]');
  let userPaused = false;
  const label = () => { if (ctl) { ctl.textContent = userPaused ? 'Play' : 'Pause'; ctl.setAttribute('aria-label', userPaused ? 'Play the animation' : 'Pause the animation'); } };
  const run = () => { if (app.play && app.isReady() && !userPaused && !app.done() && visible && !document.hidden) { app.play(); start(); } label(); };
  if (app.play) {
    if (REDUCE || !window.gsap) app.ready.then(() => { app.skip(); for (let i = 0; i < 40; i++) frame(0.04); });   // small steps, so the ear springs settle into the still pose
    else {
      app.ready.then(() => { if (ctl) ctl.hidden = false; setTimeout(run, 250); });
      app.onDone = label;
      ctl?.addEventListener('click', () => {
        if (userPaused) { userPaused = false; run(); }
        else { userPaused = true; app.pause(); }
        label();
      });
    }
  }
  const hold = () => { if (app.pause && !app.done()) app.pause(); };

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) { wake(2500); run(); } else hold(); }, { rootMargin: '80px' }).observe(host);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { wake(2000); run(); } else hold(); });

  host.querySelector('[data-wave]')?.addEventListener('click', () => {
    app.wave?.();
    if (REDUCE) { frame(0.6); setTimeout(() => frame(2), 1600); return; }
    wake(2200);
  });
}

/* ------------------------------------------------------------------ Scout the beagle: fetches context from each system into the Daily Brief */
// The story the hero tells (ui.md 8.1, 10.1): your systems float as cards in an arc around Scout. Scout walks up beside each one,
// keeps its face to the visitor, looks up and taps the card with a front paw; the card floats down to meet the paw, glows
// violet, gives a little under the tap and floats back, and its chip drops into the Daily Brief.
// When the last one lands, the brief names the one customer to answer first and Scout turns to the visitor.
// The floor is y = 0 and Scout faces +z at rest. Cards never fall, collide or overlap.
// The systems, named by kind, in the order Scout visits them (right to left). They sit on a circular arc around the
// stage, higher in the middle like a rainbow, each turned partly toward the visitor and partly toward the centre.
// The lower edges stay above Scout's head, so it never walks or reaches through one.
const ARC = { cz: 0.9, r: 3.0 };
const SOURCES = [
  { type: 'Service management', text: '2 open P1 cases', deg: 54, y: 2.1 },
  { type: 'CRM', text: 'Renewal · Proposal', deg: 27, y: 2.2 },
  { type: 'Calendar', text: 'Tue 10:00 check-in', deg: 0, y: 2.26 },
  { type: 'Email', text: 'Ana: renewal pricing?', deg: -27, y: 2.2 },
  { type: 'Call monitoring', text: 'Budget moves to April', deg: -54, y: 2.1 },
];
const CARD_W = 1.14, CARD_H = 0.8;
const ENTER = [4.6, 0.9], REST = [0.1, 0.6];   // rest spot: the centre of the stage
// Scout taps each card with a front paw and keeps its face to the visitor. It stands beside the card, on the side
// toward the centre of the stage, its body turned three-quarters toward the camera (TURN) and the card out to the side
// (SIDE, measured from the camera direction). The card floats down and toward the paw to meet it.
const PAW_BODY = 0.2, PAW_TOE = 0.07;   // the paw's reach in front of its middle and its toe tip (world units, with a little air)
const TURN = 0.45, SIDE = 1.75, PAW = 0.95, PAW_Y = 1.19, PAW_AT = [0.614, 0.803], FACE_TAP = 0.14;   // PAW_AT: the paw tip at full reach, sideways and forward of Scout (measured)   // body turn, card direction, body-to-paw distance, paw height
for (const [i, s] of SOURCES.entries()) {
  const th = s.deg * Math.PI / 180;
  s.pos = [Math.sin(th) * ARC.r, s.y, ARC.cz - Math.cos(th) * ARC.r];
  s.yaw = -th * 0.55;
  s.side = i < 3 ? 1 : -1;   // +1: the card is on Scout's left (world +x). One switch, after the middle card, through facing the visitor
  const inner = -s.side * CARD_W * 0.36;   // the end of the lower edge nearest Scout
  s.tap = [s.pos[0] + Math.cos(s.yaw) * inner, s.pos[2] - Math.sin(s.yaw) * inner + 0.03];
  const a = s.side * SIDE;
  s.stand = [s.tap[0] - Math.sin(a) * PAW, s.tap[1] - Math.cos(a) * PAW];
  s.face = Math.atan2(-s.stand[0], 10.8 - s.stand[1]) + s.side * TURN;   // three-quarters to the camera (x 0, z 10.8)
  // where the raised paw's tip ends up (PAW_AT, measured in Scout's own frame); the card floats there to meet it
  const ox = s.side * PAW_AT[0], oz = PAW_AT[1], f = s.face;
  s.meet = [s.stand[0] + ox * Math.cos(f) + oz * Math.sin(f) - s.tap[0], s.stand[1] - ox * Math.sin(f) + oz * Math.cos(f) - s.tap[1]];
  s.dip = Math.max(0, s.y - CARD_H / 2 - (PAW_Y - FACE_TAP));   // the paw meets the card's front face, a little above its lower edge
}
const standAt = (s) => s.stand;

// Soft, warm beagle colours that sit on the near-white site, plus the brand violet collar. Keep in sync with build/mascot.py.
const DOG = { tan: 0xEBB27A, tanDeep: 0xD9975C, cream: 0xFFF8F0, ear: 0x9A6542, ink: 0x2A1E2C, blush: 0xF7A9A8 };

/** A damped spring: x follows a target with a little overshoot, like a floppy ear. */
function spring(k = 90, c = 9) {
  return { x: 0, v: 0, step(target, dt) { this.v += ((target - this.x) * k - this.v * c) * dt; this.x += this.v * dt; return this.x; } };
}
const wrapAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const ctx = c.getContext('2d'); draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; return tex;
}


function buildMascot(scene, host) {
  // Studio light: a warm key that casts a soft shadow, a gentle fill, and a lilac rim that draws Scout's outline
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xEADFD6, 0.85));
  const key = new THREE.DirectionalLight(0xFFF4E8, 2.3); key.position.set(2.5, 6, 4.5);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.radius = 6; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  Object.assign(key.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 18 }); scene.add(key);
  const fill = new THREE.DirectionalLight(0xFFE9D6, 0.55); fill.position.set(-4, 2, 4); scene.add(fill);
  const rim = new THREE.DirectionalLight(0xD8C6FF, 1.5); rim.position.set(-2.5, 3.5, -5); scene.add(rim);

  const fur = (color, sheen = 0.2) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.9, metalness: 0, sheen, sheenRoughness: 0.8, sheenColor: new THREE.Color(color).lerp(new THREE.Color(0xFFFFFF), 0.6) });
  const M = {
    tan: fur(DOG.tan), tanDeep: fur(DOG.tanDeep), cream: fur(DOG.cream, 0.1), ear: fur(DOG.ear, 0.25),
    nose: new THREE.MeshPhysicalMaterial({ color: DOG.ink, roughness: 0.3, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    eye: new THREE.MeshPhysicalMaterial({ color: DOG.ink, roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03 }),
    line: new THREE.MeshStandardMaterial({ color: DOG.ink, roughness: 0.6 }),
    shine: new THREE.MeshBasicMaterial({ color: 0xFFFFFF, toneMapped: false }),
    blush: new THREE.MeshBasicMaterial({ color: DOG.blush, transparent: true, opacity: 0.4, depthWrite: false }),
    collar: new THREE.MeshPhysicalMaterial({ color: C.violet, roughness: 0.42, clearcoat: 0.3, clearcoatRoughness: 0.4 }),
    tag: new THREE.MeshStandardMaterial({ color: 0xFFFFFF, roughness: 0.4 }),
  };
  const ball = (mat, r, sx, sy, sz, x, y, z, seg = 40) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * 0.75)), mat);
    m.scale.set(sx, sy, sz); m.position.set(x, y, z); return m;
  };
  const root = new THREE.Group(); scene.add(root);

  /* ---- Scout: one seamless sculpted, skinned mesh (dog.js), sculpted in a worker, then dressed with eyes, nose and collar ---- */
  const dog = new THREE.Group(); dog.scale.setScalar(1.2); root.add(dog);
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false,
    map: canvasTexture(128, 128, (ctx) => { const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(40,24,16,.26)'); g.addColorStop(1, 'rgba(40,24,16,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); }) }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.002; dog.add(shadow);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ color: 0x2A1A40, opacity: 0.14 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; root.add(floor);

  const lin = (c) => new THREE.Color(`rgb(${c[0]},${c[1]},${c[2]})`);
  const coat = new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: 0.74, metalness: 0, sheen: 0.9, sheenRoughness: 0.42, sheenColor: new THREE.Color(0xFFD7AE) });
  let face = null, bones = [], legs = [], tail = [], neck = null, head = null, body = null, nose = null, noseBase = null, tagPivot = null;
  const ears = [], eyes = [];
  const mouth = new THREE.Object3D(), noseTip = new THREE.Object3D();
  let ready = false;
  const local = (bi, p) => new THREE.Vector3(p[0] - BONES[bi].pos[0], p[1] - BONES[bi].pos[1], p[2] - BONES[bi].pos[2]);
  const along = (obj, n) => obj.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(...n));
  const sp = (from, to) => surface.point(from, to);

  function assemble(d) {
    const toLin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);   // vertex colours are painted in sRGB
    for (let i = 0; i < d.colors.length; i++) d.colors[i] = toLin(d.colors[i]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(d.positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(d.normals, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(d.colors, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(d.skinIndex, 4));
    geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(d.skinWeight, 4));
    geo.setIndex(new THREE.BufferAttribute(d.index, 1));
    bones = BONES.map((b) => { const o = new THREE.Bone(); o.name = b.name; return o; });
    BONES.forEach((b, i) => { const pp = b.parent < 0 ? [0, 0, 0] : BONES[b.parent].pos; bones[i].position.set(b.pos[0] - pp[0], b.pos[1] - pp[1], b.pos[2] - pp[2]); if (b.parent >= 0) bones[b.parent].add(bones[i]); });
    const mesh = new THREE.SkinnedMesh(geo, coat);
    mesh.add(bones[0]); dog.add(mesh);
    const saved = dog.position.clone(), savedR = dog.rotation.y; dog.position.set(0, 0, 0); dog.rotation.y = 0; dog.updateMatrixWorld(true);
    mesh.bind(new THREE.Skeleton(bones));
    dog.position.copy(saved); dog.rotation.y = savedR;
    mesh.castShadow = true; mesh.frustumCulled = false;
    [body, neck, head] = [bones[0], bones[1], bones[2]];
    face = { brows: [-1, 1].map((sx) => bones.find((b) => b.name === `brow${sx}`)), cheeks: [-1, 1].map((sx) => bones.find((b) => b.name === `cheek${sx}`)) };
    face.rest = [...face.brows, ...face.cheeks].map((b) => b.position.clone());
    tail = [bones[3], bones[4]];
    legs = [0, 1, 2, 3].map((i) => {
      const upper = bones[5 + i * 2], lower = bones[6 + i * 2], front = i < 2, sx = i % 2 ? 1 : -1;
      const foot = new THREE.Object3D(); foot.position.set(0, -0.3, front ? 0.06 : 0.09); lower.add(foot);
      const tip = new THREE.Object3D(); tip.position.set(0, -0.35, 0.09); lower.add(tip);   // the leading point of the paw when it reaches up
      return { upper, lower, front, foot, tip, phase: (sx > 0) === front ? Math.PI : 0 };
    });
    const H = 2;
    // eyes: glossy and deep brown, set into their sockets, with lids for blinks and the happy squint
    for (const { p, n, lid } of d.eyes) {
      const lidMat = fur(new THREE.Color().setRGB(lid[0], lid[1], lid[2], THREE.SRGBColorSpace).getHex(), 0.4);
      const socket = new THREE.Group(); socket.position.copy(local(H, [p[0] - n[0] * 0.03, p[1] - n[1] * 0.03, p[2] - n[2] * 0.03])); along(socket, n); head.add(socket);
      const eye = new THREE.Group(); eye.scale.set(1, 1.06, 0.8); socket.add(eye);
      eye.add(ball(M.eye, 0.078, 1, 1, 1, 0, 0, 0, 32));
      eye.add(ball(M.shine, 0.024, 1, 1, 0.7, 0.025, 0.032, 0.066, 12));
      eye.add(ball(M.shine, 0.011, 1, 1, 0.7, -0.026, -0.026, 0.07, 10));
      const cap = (bottom) => {
        const g = new THREE.Mesh(new THREE.SphereGeometry(0.084, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), lidMat);
        const pivot = new THREE.Group(); if (bottom) pivot.rotation.z = Math.PI; pivot.add(g); eye.add(pivot); return pivot;
      };
      eyes.push({ eye, upper: cap(false), lower: cap(true) });
    }
    // nose, with a highlight
    const np = sp([0, 1.22, 1.7], [0, 1.16, 0.9]);
    nose = new THREE.Group(); nose.position.copy(local(H, [np.p[0] - np.n[0] * 0.025, np.p[1] - np.n[1] * 0.025, np.p[2] - np.n[2] * 0.025])); along(nose, np.n); head.add(nose);
    nose.add(ball(M.nose, 0.07, 1.3, 0.82, 0.85, 0, 0, 0, 32));
    nose.add(ball(M.shine, 0.018, 1.5, 0.7, 0.5, -0.03, 0.026, 0.055, 10));
    noseBase = nose.scale.clone();
    noseTip.position.copy(local(H, [np.p[0] + np.n[0] * 0.08, np.p[1] + np.n[1] * 0.08, np.p[2] + np.n[2] * 0.08])); head.add(noseTip);
    // a calm closed smile (a soft ω under the nose), drawn on the muzzle surface
    const onFace = (x, y) => { const s = sp([x, y, 1.7], [x * 0.6, y, 0.7]); return new THREE.Vector3(...s.p).addScaledVector(new THREE.Vector3(...s.n), 0.006).sub(new THREE.Vector3(...BONES[H].pos)); };
    const ny = np.p[1] - 0.06, pts = [];
    for (const sx of [-1, 1]) {
      const side = [];
      for (let i = 0; i <= 12; i++) { const a = 3.75 + (5.9 - 3.75) * (i / 12); side.push(onFace(sx * (0.07 + 0.08 * Math.cos(a)), ny - 0.045 + 0.05 * Math.sin(a))); }
      if (sx < 0) side.reverse(); pts.push(...(sx < 0 ? side : side.slice(1)));
    }
    head.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'centripetal'), 40, 0.011, 8, false), M.line));
    head.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(onFace(0, np.p[1] - 0.045), onFace(0, ny - 0.095)), 2, 0.01, 8, false), M.line));
    const mp = sp([0, 1.0, 1.6], [0, 1.0, 0.8]); mouth.position.copy(local(H, [mp.p[0], mp.p[1] + 0.02, mp.p[2] + 0.06])); head.add(mouth);
    for (const sx of [-1, 1]) {
      const b = sp([sx * 0.42, 1.17, 1.4], [sx * 0.22, 1.12, 0.7]);
      const m = ball(M.blush, 1, 0.075, 0.045, 0.01, 0, 0, 0, 20); m.position.copy(local(H, b.p.map((v, i) => v + b.n[i] * 0.004))); along(m, b.n); head.add(m);
    }
    // ears are part of the sculpt, on their own bones, so they swing from a seamless root
    for (const sx of [-1, 1]) ears.push({ pivot: bones.find((b) => b.name === `ear${sx}`), sx, z: spring(55, 6), x: spring(55, 6) });
    // violet collar: a band traced around the sculpted neck surface, so it hugs it from every angle; the Scout tag hangs in front
    const { c: cc, axis: ca, r: cr } = COLLAR, cu = [1, 0, 0], cv = [0, ca[2], -ca[1]];
    const ring = [];
    for (let i = 0; i < 48; i++) {
      const th = (i / 48) * Math.PI * 2, dir = [0, 1, 2].map((j) => Math.cos(th) * cu[j] + Math.sin(th) * cv[j]);
      const hit = sp(dir.map((v, j) => cc[j] + v * 0.45), cc);
      ring.push(local(1, hit.p.map((v, j) => v + hit.n[j] * cr * 0.55)));
    }
    const collar = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ring, true, 'centripetal'), 96, cr, 12, true), M.collar);
    collar.castShadow = true; neck.add(collar);
    const frontHit = sp([cc[0], cc[1] - cv[1] * 0.45, cc[2] - cv[2] * 0.45], cc);
    tagPivot = new THREE.Group(); tagPivot.position.copy(local(1, frontHit.p.map((v, j) => v + frontHit.n[j] * cr * 1.6))); neck.add(tagPivot);
    const tag = new THREE.Group(); tag.position.y = -0.07; tag.rotation.x = -0.25; tagPivot.add(tag);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.02, 32), M.tag); disc.rotation.x = Math.PI / 2; tag.add(disc);
    tag.add(new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.008, 6, 32), M.collar));
    const mark = chevronBadge('#7629F7'); mark.scale.setScalar(0.24); mark.position.z = 0.012; tag.add(mark);
    ready = true;
  }
  const readyP = new Promise((resolve) => {
    const cell = innerWidth >= 640 && (navigator.hardwareConcurrency || 4) >= 4 ? 0.02 : 0.026;
    const done = (d) => { assemble(d); resolve(); };
    const sync = () => done(sculptDog(cell));
    try {
      const w = new Worker('/assets/js/dog-worker.js', { type: 'module' });
      w.onmessage = (e) => { w.terminate(); done(e.data.d); };
      w.onerror = () => { w.terminate(); sync(); };
      w.postMessage({ cell });
    } catch { sync(); }
  });
  const tagSwing = spring(60, 5);


  /* ---- The systems, the facts they drop, paw prints and scent ---- */
  const cardShadowMat = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, toneMapped: false, opacity: 0.5,
    map: canvasTexture(128, 64, (ctx) => { const g = ctx.createRadialGradient(64, 32, 2, 64, 32, 62); g.addColorStop(0, 'rgba(60,30,120,.22)'); g.addColorStop(1, 'rgba(60,30,120,0)'); ctx.setTransform(1, 0, 0, 0.5, 0, 16); ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128); }) });
  const cards = SOURCES.map((s, i) => {
    const card = sourceCard({ type: s.type, text: s.text, w: CARD_W, h: CARD_H });
    card.position.set(...s.pos); card.rotation.order = 'YXZ'; card.rotation.set(0, s.yaw, 0);
    Object.assign(card.userData, { phase: i * 1.7, nudge: 0, dip: 0, op: 1, rise: 0, dir: new THREE.Vector3() });
    root.add(card);
    // a soft shadow on the floor, cast away from the key light, fading with the card
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(CARD_W * 1.25, CARD_W * 0.62), cardShadowMat.clone());
    sh.rotation.x = -Math.PI / 2; sh.rotation.z = -s.yaw; sh.position.set(s.pos[0] - 0.3, 0.004, s.pos[2] - 0.5); root.add(sh);
    return { card, sh };
  });
  const dotTex = canvasTexture(64, 64, (ctx) => { ctx.beginPath(); ctx.arc(32, 32, 30, 0, Math.PI * 2); ctx.fillStyle = '#fff'; ctx.fill(); });
  const prints = Array.from({ length: 28 }, () => {
    const m = new THREE.Mesh(new THREE.CircleGeometry(0.055, 16), new THREE.MeshBasicMaterial({ color: C.violet, transparent: true, opacity: 0, depthWrite: false, toneMapped: false }));
    m.rotation.x = -Math.PI / 2; m.scale.y = 1.3; m.position.y = 0.003; root.add(m); return { m, life: 0 };
  });
  let nextPrint = 0;

  /* ---- The Daily Brief (HTML) that the facts land in ---- */
  const say = host.querySelector('[data-say]');
  const chips = say ? [...say.querySelectorAll('[data-src]')] : [];
  let camera = null;
  const v3 = new THREE.Vector3(), v3b = new THREE.Vector3(), q = new THREE.Quaternion();

  // State the GSAP timeline animates; the frame loop turns it into a walk
  const S = { x: ENTER[0], z: ENTER[1], lookUp: 0, curious: 0, fx: 0, fz: 4, idle: 0, happy: 0, reach: 0, look: 0, tilt: 1, sit: 0, paw: 0, tap: 0, hd: 0, side: 1 };
  let heading = -Math.PI / 2, speed = 0, gait = 0, prevX = S.x, prevZ = S.z, lastSin = 0, sniffing = 0;
  let blinkAt = 1.5, blinkT = -1, hello = -1, prevHeadRy = 0, browUp = 0, smileUp = 0, gazeX = 0, gazeY = 0, wagPhase = 0;
  const OPEN = -Math.PI / 2 + 0.05;
  // Every pose value the timeline drives is followed by a damped copy, so no motion starts or stops abruptly
  const Q = { lookUp: 0, curious: 0, reach: 0, look: 0, idle: 0, tilt: 1, sit: 0, paw: 0 };
  const SIT = 0.42, DROP = 0.3, HIP = [0, -0.04, -0.38];   // how far Scout leans back and lowers its hips to sit, and the hip point it pivots on
  let gaitAmt = 0;
  const contact = new THREE.Vector3(), pawMid = new THREE.Vector3(), headAt = new THREE.Vector3(), cn = new THREE.Vector3(); let touching = -1;   // the raised paw's tip in world space, and the card it is reaching for
  const smooth = THREE.MathUtils.smoothstep;

  // The chip floats off the card and drops into the brief. It lives in a layer under the canvas, so it passes behind
  // Scout (never over it), and it falls behind the brief's top edge, as if into the box, where its chip appears.
  const art = host.querySelector('.stage__art'), drops = document.createElement('div');
  drops.className = 'stage__drops'; drops.setAttribute('aria-hidden', 'true'); art?.prepend(drops);
  const cardPoint = new THREE.Vector3();
  function send(i) {
    const c = cards[i], s = SOURCES[i];
    if (!camera || !art || !say || !chips[i]) { ping(chips[i]); return; }
    // it leaves once Scout has drawn back and turned to the next card, from just below the middle of the card, so
    // neither the card (drawn above this layer) nor Scout hides it
    cardPoint.set(0, -CARD_H / 2, 0.01); c.card.localToWorld(cardPoint).project(camera);
    const r = art.getBoundingClientRect(), cr = chips[i].getBoundingClientRect(), br = say.getBoundingClientRect();
    const g = document.createElement('span'); g.className = 'say__ghost'; g.textContent = s.type; drops.appendChild(g);
    const w = g.offsetWidth, h = g.offsetHeight;
    const x0 = clamp((cardPoint.x + 1) / 2 * r.width - w / 2, 4, r.width - w - 4), y0 = (1 - cardPoint.y) / 2 * r.height + 6;
    gsap.set(g, { x: x0, y: y0 - 6, scale: 0.6, opacity: 0 });
    gsap.timeline({ onComplete: () => { g.remove(); ping(chips[i]); } })
      .to(g, { scale: 1, opacity: 1, y: y0, duration: 0.4, ease: 'back.out(2)' })                    // floats off the card
      .to(g, { x: x0 + (cr.left - r.left + cr.width / 2 - w / 2 - x0) * 0.15, duration: 0.75, ease: 'sine.inOut' }, 0.5)
      .to(g, { y: br.top - r.top + 24, duration: 0.75, ease: 'power2.in' }, 0.5);                     // and drops straight down behind the brief's top edge
  }
  function ping(ch) {   // first pass: the chip appears; later passes: it lights briefly
    if (!ch) return;
    if (!ch.classList.contains('is-in')) { ch.classList.add('is-in'); return; }
    ch.classList.remove('is-ping'); void ch.offsetWidth; ch.classList.add('is-ping');
  }
  function reset() {
    S.x = ENTER[0]; S.z = ENTER[1]; S.lookUp = 0; S.curious = 0; S.idle = 0; S.reach = 0; S.look = 0; S.sit = 0; S.paw = 0; S.tap = 0; S.hd = 0; S.fx = 0; S.fz = 4; touching = -1;
    prevX = S.x; prevZ = S.z; heading = -Math.PI / 2; speed = 0;
    cards.forEach((c) => { c.card.userData.setOn(false); Object.assign(c.card.userData, { nudge: 0, dip: 0, op: 0, rise: 1 }); });
    chips.forEach((ch) => ch.classList.remove('is-in'));
    drops.replaceChildren();
    host.classList.remove('is-done'); host.classList.add('is-fetching');
  }
  function finish() {
    host.classList.remove('is-fetching'); host.classList.add('is-done');
    chips.forEach((ch) => ch.classList.add('is-in'));
  }
  // The fetch loops. The first pass trots in and fills the brief; after that Scout rests behind the cards for a few
  // seconds, then makes the round again. It holds off screen and in hidden tabs; a Pause control appears on keyboard focus.
  const tl = gsap.timeline({ paused: true, onStart: reset });
  let at = 0, from = ENTER, first = true;
  const walk = (to, pace = 1.6) => {
    const d = Math.hypot(to[0] - from[0], to[1] - from[1]), dur = Math.max(0.9, d / pace);
    tl.to(S, { x: to[0], z: to[1], duration: dur, ease: 'sine.inOut' }, at);
    at += dur; from = to;
  };
  const round = (first) => {
    if (first) cards.forEach((c, i) => {   // the cards appear one after another and settle into the arc
      tl.to(c.card.userData, { op: 1, rise: 0, duration: 1.1, ease: 'power3.out' }, 0.15 + i * 0.16);
    });
    tl.to(S, { idle: 0, duration: 0.5, ease: 'sine.inOut' }, at);
    SOURCES.forEach((s, i) => {
      const c = cards[i], ud = c.card.userData;
      tl.call(() => { S.fx = s.tap[0]; S.fz = s.tap[1]; S.hd = s.face; S.side = s.side; S.tilt = s.side; touching = i; }, null, at)
        .to(S, { look: 1, duration: 0.5, ease: 'sine.inOut' }, at);                                  // look at the card it is going to
      walk(standAt(s), 1.8);
      tl.to(S, { curious: 1, lookUp: 0.55, duration: 0.5, ease: 'sine.inOut' }, at - 0.35)          // looks up at the card with interest, face to the visitor
        .to(ud, { dip: s.dip, duration: 0.7, ease: 'sine.inOut' }, at - 0.3)                         // the card floats down to meet the paw
        .to(S, { paw: 1, duration: 0.45, ease: 'power2.out' }, at + 0.05)                            // a front paw reaches up
        .to(S, { tap: 1, duration: 0.14, ease: 'power2.in' }, at + 0.5)                              // and taps the card
        .call(() => { ud.dir.set(s.pos[0] - S.x, 0, s.pos[2] - S.z).normalize(); ud.setOn(true); }, null, at + 0.64)
        .to(ud, { nudge: 1, duration: 0.16, ease: 'power2.out' }, at + 0.64)                         // the card gives a little under the tap
        .to(S, { tap: 0, duration: 0.3, ease: 'sine.out' }, at + 0.64)
        .to(ud, { nudge: 0, duration: 1.1, ease: 'elastic.out(1, 0.5)' }, at + 0.8)                // and settles back with a soft bounce
        .to(S, { paw: 0, duration: 0.5, ease: 'power2.inOut' }, at + 1.0)                            // the paw comes down
        .to(ud, { dip: 0, duration: 0.8, ease: 'sine.inOut' }, at + 1.1)                             // and the card floats back up into the arc
        .to(S, { curious: 0, lookUp: 0, duration: 0.5, ease: 'sine.inOut' }, at + 1.1)
        .call(() => send(i), null, at + 1.9)                                                         // its chip floats off and drops into the brief
        .call(() => ud.setOn(false), null, at + 2.1);
      at += 1.5;
    });
    tl.to(S, { look: 0, duration: 0.6, ease: 'sine.inOut' }, at);
    walk(REST, 1.5);
    tl.call(() => { S.fx = REST[0] + 0.4; S.fz = 12; S.hd = 0.03; }, null, at - 0.7)   // turn to face the visitor
      .to(S, { sit: 1, lookUp: -0.3, duration: 0.7, ease: 'sine.inOut' }, at + 0.1)   // and sit for a moment, looking a little down at the brief
      .call(() => { finish(); hello = 0; S.happy = 2.6; }, null, at + 0.3)
      .to(S, { idle: 1, duration: 0.8, ease: 'sine.inOut' }, at + 0.4);
    at += 4.5;   // sit, follow the pointer, then get up and go again
    tl.to(S, { sit: 0, idle: 0, lookUp: 0, duration: 0.6, ease: 'sine.inOut' }, at);
    at += 0.5;
  };
  round(true);
  const loopStart = at;   // later rounds start from the rest spot behind the cards
  round();
  tl.call(() => tl.seek(loopStart), null, at);

  function floatCards(t, energy) {   // cards drift gently in place; a sniffed card leans toward Scout and settles back
    cards.forEach((c, i) => {
      const s = SOURCES[i], ud = c.card.userData, ph = t * 0.7 + ud.phase;
      const n = ud.nudge, push = n * 0.03;
      let y = s.pos[1] + Math.sin(ph) * 0.035 * energy - ud.rise * 0.18 - ud.dip;
      const w = s.dip > 0 ? clamp(ud.dip / s.dip, 0, 1) : 0;   // as the card floats down it also comes to where the paw will be
      c.card.position.set(
        s.pos[0] + Math.sin(ph * 0.6) * 0.015 * energy + ud.dir.x * push + s.meet[0] * w,
        y,
        s.pos[2] + ud.dir.z * push + s.meet[1] * w);
      // contact stop: the paw stays in front of the card's face, never inside it. Its round volume (the middle of the
      // paw and the tip of the toes, each with a radius) keeps the card's plane behind it, so the tap presses the card
      // back a touch instead of cutting through it
      if (i === touching && Q.paw > 0.02) {
        cn.set(Math.sin(s.yaw), 0, Math.cos(s.yaw));
        const P = c.card.position;
        const pen = Math.max(PAW_BODY - (pawMid.x - P.x) * cn.x - (pawMid.z - P.z) * cn.z, PAW_TOE - (contact.x - P.x) * cn.x - (contact.z - P.z) * cn.z, 0);
        P.addScaledVector(cn, -pen * smooth(Q.paw, 0.02, 0.3));
      }
      c.card.rotation.y = s.yaw; c.card.rotation.x = Math.sin(ph * 0.8) * 0.02 * energy - n * 0.07;
      c.card.rotation.z = Math.sin(ph * 0.5) * 0.012 * energy;
      c.card.scale.setScalar(1 + n * 0.03);
      ud.mat.opacity = ud.op; c.card.visible = ud.op > 0.01;
      c.sh.material.opacity = ud.op * (0.5 - Math.sin(ph) * 0.05);
    });
  }
  const api = {
    ready: readyP,
    isReady: () => ready,
    fit(cam, size) {
      camera = cam;
      if (size.w > size.h * 1.05) {
        // phones: the brief sits below the stage, so frame the arc and Scout tightly and centred
        const k = 0.7 / Math.min(size.w / size.h, 1.6) * 1.333;
        cam.position.set(0.05, 1.2 + 2.9 * k, -0.4 + 11.2 * k);
        cam.lookAt(0.05, 1.2, -0.4);
        return;
      }
      cam.position.set(0, 3.3, 10.8);
      cam.lookAt(0.1, 0.05, -0.7);   // the scene sits high in the stage, clear of the Daily Brief
    },
    play() { if (tl.time() === 0) tl.restart(); else tl.play(); },
    pause() { tl.pause(); },
    paused: () => tl.paused() || !tl.isActive(),
    done: () => false,   // it loops
    busy: () => tl.isActive(),
    skip() { tl.progress(0.999, true); finish(); S.idle = 1; S.sit = Q.sit = 1; S.lookUp = Q.lookUp = -0.3; prevX = S.x; prevZ = S.z; S.fx = S.x + 0.4; S.fz = 12; S.hd = heading = 0.03; },
    wave() { hello = 0; S.happy = 1.8; },
    update(t, dt, p, scroll, energy) {
      dt = Math.max(dt, 1e-4);
      // walk: heading follows the direction of travel, or turns toward what Scout is looking at when it stops
      const vx = (S.x - prevX) / dt, vz = (S.z - prevZ) / dt; prevX = S.x; prevZ = S.z;
      speed = damp(speed, Math.hypot(vx, vz), 10, dt);
      for (const key in Q) Q[key] = damp(Q[key], S[key], 7, dt);
      // heading blends from where Scout is looking to where it is going as it picks up speed, then eases round
      // Scout never turns its back on the visitor: the heading stays within a side-on profile either way of the camera
      // (heading 0 faces the camera), so it turns through facing the visitor and never through facing away
      const go = smooth(speed, 0.5, 1.4), MAXH = 1.72;
      const want = clamp(S.hd + (clamp(Math.atan2(vx, vz), -MAXH, MAXH) - S.hd) * go, -MAXH, MAXH);
      heading = clamp(heading + (want - heading) * (1 - Math.exp(-5.5 * dt)), -MAXH, MAXH);
      dog.position.set(S.x, 0, S.z); dog.rotation.y = heading;
      floatCards(t, energy);
      if (!ready) return;
      gaitAmt = damp(gaitAmt, clamp(speed / 2.2, 0, 1), 8, dt); const a = gaitAmt;
      gait += speed * dt * 6.2;
      const sg = Math.sin(gait);
      for (const l of legs) {   // trot: the upper leg swings, the lower leg folds as it comes forward
        const ph = gait + l.phase;
        l.upper.rotation.x = Math.sin(ph) * 0.55 * a;
        l.lower.rotation.x = Math.max(0, -Math.cos(ph)) * (l.front ? 0.8 : 0.55) * a;
      }
      // leaning in to sniff: the weight shifts forward onto the front legs, the hind legs extend a little, the back stays long
      const rq = Q.reach;
      for (const l of legs) l.upper.rotation.x += (l.front ? 0.13 : 0.1) * rq;
      // sitting: the body leans back around the hips and the hips lower; the hind legs fold under, the front legs stay upright
      const th = SIT * Q.sit;
      for (const l of legs) {
        if (l.front) { l.upper.rotation.x += th; l.lower.rotation.x *= 1 - Q.sit; }
        else {
          l.upper.rotation.x = THREE.MathUtils.lerp(l.upper.rotation.x, th - 1.25, Q.sit);
          l.lower.rotation.x = THREE.MathUtils.lerp(l.lower.rotation.x, 1.95, Q.sit);
        }
      }
      // the paw tap: the front leg on the card's side swings up, forward and out, with the paw curled; the weight
      // shifts back and away from it, so the chest lifts
      const pq = Q.paw, tq = S.tap;
      for (const l of legs) {
        if (!l.front) continue;
        const sx = legs.indexOf(l) % 2 ? 1 : -1;
        if (sx === S.side) {
          // the shoulder leads and the elbow follows: the elbow folds as the leg comes up, then opens as the paw reaches,
          // so the leg travels in a soft arc instead of swinging up stiff and straight
          const lift = smooth(pq, 0, 0.85), reachOut = smooth(pq, 0.35, 1);
          l.upper.rotation.x = THREE.MathUtils.lerp(l.upper.rotation.x, -1.95 - 0.16 * tq, lift);
          l.upper.rotation.z = S.side * (0.62 + 0.05 * tq) * reachOut;
          l.lower.rotation.x = THREE.MathUtils.lerp(l.lower.rotation.x, 0.22 + 0.75 * Math.sin(Math.PI * pq) * (1 - reachOut * 0.6) - 0.12 * tq, pq);
        } else { l.upper.rotation.z = -S.side * 0.07 * pq; l.upper.rotation.x -= 0.1 * pq; }   // the standing front leg braces a little outward
      }
      const breathe = Math.sin(t * 2.2) * 0.006 * energy;
      body.rotation.z = sg * 0.035 * a + S.tilt * 0.02 * rq - S.side * 0.09 * pq;   // weight rolls onto the standing leg
      body.rotation.x = -0.04 * a + 0.07 * rq - th - 0.3 * pq;   // and back onto the hind legs, so the chest lifts
      const c0 = Math.cos(-th), s0 = Math.sin(-th);   // keep the hips in place while the body leans back, then lower them
      // the weight shifts away from the raised paw, and the hips settle a little as the chest lifts
      body.position.set(-S.side * 0.035 * pq, 0.62 + Math.abs(sg) * 0.045 * a + breathe - 0.025 * rq + HIP[1] - (HIP[1] * c0 - HIP[2] * s0) - DROP * Q.sit - 0.015 * pq,
        0.06 * rq + HIP[2] - (HIP[1] * s0 + HIP[2] * c0) - 0.03 * pq);
      // where the raised paw is, for the card's contact stop and Scout's gaze
      if (pq > 0.01) { const tl2 = legs[S.side > 0 ? 1 : 0]; tl2.tip.updateWorldMatrix(true, false); tl2.tip.getWorldPosition(contact); tl2.foot.getWorldPosition(pawMid); }
      // paw prints: each time a diagonal pair lands
      if (a > 0.3 && Math.sign(sg) !== Math.sign(lastSin)) {
        for (const l of legs) if (Math.sin(gait + l.phase) < 0.1) {
          const pr = prints[nextPrint++ % prints.length]; l.foot.getWorldPosition(v3);
          pr.m.position.set(v3.x, 0.003, v3.z); pr.m.rotation.z = -heading; pr.life = 1;
        }
      }
      lastSin = sg;
      for (const pr of prints) { pr.life = Math.max(0, pr.life - dt / 1.6); pr.m.material.opacity = pr.life * 0.16; }

      // head: looks up at a card, dips and twitches to sniff, then follows the pointer once the brief is ready
      sniffing = Math.max(0, sniffing - dt);
      const sn = sniffing > 0 ? (Math.sin(t * 13) * 0.5 + 0.5) * Math.sin(clamp(sniffing / 0.6, 0, 1) * Math.PI) : 0;
      nose.scale.set(noseBase.x * (1 + sn * 0.12), noseBase.y * (1 - sn * 0.08), noseBase.z);
      let k = 0;
      if (hello >= 0) { hello += dt; k = smooth(hello, 0, 0.35) * (1 - smooth(hello, 1.5, 2)); if (hello > 2) hello = -1; }
      const trotBob = Math.sin(gait * 2) * 0.05 * a;
      const nod = k * Math.sin(hello * 14) * 0.08;
      // before it gets there Scout glances toward the card; the head leads and the body follows
      const toCard = clamp(wrapAngle(Math.atan2(S.fx - S.x, S.fz - S.z) - heading), -0.75, 0.75) * Q.look;
      // as the paw reaches the card, Scout looks right at the point of contact: the head turns part of the way (never
      // so far that the face leaves the visitor) and the eyes do the rest
      head.getWorldPosition(headAt);
      const fx = contact.x - headAt.x, fy = contact.y - headAt.y, fz = contact.z - headAt.z;
      const focus = smooth(Q.paw, 0.4, 1);
      const aimYaw = wrapAngle(Math.atan2(fx, fz) - heading), aimPitch = Math.atan2(fy, Math.hypot(fx, fz));
      const yawFree = toCard * 0.45 * (1 - focus);
      const yawWant = clamp(heading + Q.idle * clamp(p.x * 0.6, -0.6, 0.6) + yawFree + clamp(aimYaw, -0.9, 0.9) * 0.55 * focus, -1.2, 1.2) - heading;   // the face stays toward the visitor
      const yaw = yawWant;
      const eyeYaw = clamp((aimYaw - yaw) * focus, -0.42, 0.42), lookAim = THREE.MathUtils.lerp(Q.lookUp, clamp(aimPitch / 0.5 * 0.8, -0.4, 1.1), focus);
      neck.position.set(BONES[1].pos[0] - BONES[0].pos[0], BONES[1].pos[1] - BONES[0].pos[1] + 0.015 * rq, BONES[1].pos[2] - BONES[0].pos[2] + 0.09 * rq);
      head.rotation.set(-0.2 * rq + sn * 0.04, 0, 0);   // the head stays level as the neck stretches, so the nose leads
      // a curious tilt while Scout studies a card; the head eases, never snaps
      neck.rotation.set(-lookAim * 0.5 + 0.16 * rq + sn * 0.02 + trotBob + nod - Q.idle * p.y * 0.2 + 0.1 * a, yaw, Q.curious * 0.14 * Q.tilt + k * 0.2 + Q.idle * -p.x * 0.05);
      // the sculpted face moves too: brows lift with interest, cheeks rise into the smile
      const joyF = Math.min(1, S.happy / 0.6);
      browUp = damp(browUp, Math.max(Q.curious, k * 0.8, Q.idle * Math.max(0, -p.y) * 0.6), 5, dt);
      smileUp = damp(smileUp, Math.max(joyF, k, 0.15), 5, dt);
      face.brows.forEach((b, i) => { b.position.copy(face.rest[i]); b.position.y += browUp * 0.035; b.rotation.z = (i ? -1 : 1) * browUp * 0.12; });
      face.cheeks.forEach((b, i) => { b.position.copy(face.rest[2 + i]); b.position.y += smileUp * 0.014; b.position.x += (i ? 1 : -1) * smileUp * 0.006; });
      // ears flop with the trot and the turn; the tag swings
      const vy = (neck.rotation.y + heading - prevHeadRy) / dt; prevHeadRy = neck.rotation.y + heading;
      for (const e of ears) {
        e.pivot.rotation.z = e.sx * (0.02 + k * 0.08) - neck.rotation.z * 0.7 + clamp(e.z.step(clamp(-e.sx * vy * 0.05 + sg * 0.25 * a, -0.35, 0.35), dt), -0.4, 0.4);
        e.pivot.rotation.x = clamp(e.x.step(Q.lookUp * 0.2 - Q.curious * 0.12 - rq * 0.22 - sn * 0.06 - Math.abs(sg) * 0.2 * a, dt), -0.5, 0.6);   // ears swing forward as Scout leans in and lag a little behind the head
      }
      tagPivot.rotation.z = clamp(tagSwing.step(clamp(-vy * 0.08 + sg * 0.3 * a, -0.3, 0.3), dt), -0.35, 0.35);
      // tail: always a little wag, a big one when happy
      S.happy = Math.max(0, S.happy - dt);
      const joy = Math.min(1, S.happy / 0.5);
      // tail: a steady, happy wag that whips through its tip; faster and wider when pleased
      wagPhase += dt * (6.5 + joy * 7);
      const wagA = 0.42 + joy * 0.3 + a * 0.08;
      tail[0].rotation.z = Math.sin(wagPhase) * wagA; tail[1].rotation.z = Math.sin(wagPhase - 1.1) * wagA * 0.9;
      tail[0].rotation.x = -0.15 - joy * 0.1;
      // eyes: blink, look where Scout looks, smile with the lower lids when happy
      if (t > blinkAt && blinkT < 0) blinkT = 0;
      let blink = 0;
      if (blinkT >= 0) {   // a quick close and a slower open, sometimes twice
        blinkT += dt / 0.24;
        const bt = Math.min(1, blinkT); blink = bt < 0.4 ? smooth(bt, 0, 0.4) : 1 - smooth(bt, 0.4, 1);
        if (blinkT >= 1) { blinkT = -1; blinkAt = t + (Math.random() < 0.2 ? 0.15 : 2.6 + Math.random() * 2.8); }
      }
      // eyes turn toward what Scout looks at (the card above, or the visitor's pointer)
      gazeX = damp(gazeX, -lookAim * 0.28 - Math.max(0, aimPitch - lookAim * 0.4) * 0.35 * focus + 0.1 * rq + Q.idle * p.y * 0.22, 9, dt);
      gazeY = damp(gazeY, Q.idle * p.x * 0.3 + toCard * 0.3 * (1 - focus) + eyeYaw, 9, dt);
      for (const e of eyes) {
        e.eye.rotation.set(gazeX, gazeY, 0);
        e.upper.rotation.x = THREE.MathUtils.lerp(OPEN + Q.curious * 0.12, Math.PI / 2 - 0.05, blink);
        e.lower.rotation.x = THREE.MathUtils.lerp(-OPEN, 0.5, Math.max(joyF * 0.9, smileUp * 0.25));
      }
    },
  };
  return api;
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
