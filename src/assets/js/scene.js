// Scout 3D scenes (three.js).
// - mascot: Scout surrounded by liquid-glass source cards (email, calendar, CRM, call, service) that feed it context.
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

const glassMat = () => new THREE.MeshPhysicalMaterial({
  color: 0xFFFFFF, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05,
  iridescence: 0.55, iridescenceIOR: 1.3, sheen: 0.6, sheenColor: new THREE.Color(C.lilac),
  transparent: true, opacity: 0.5, depthWrite: false, envMapIntensity: 1.4,
});

/** A liquid-glass card in 3D with two lines of text: a mono type label and a value. */
function glassCard({ type, text, w = 1.9, h = 0.7, solid = false }) {
  const g = new THREE.Group();
  const mat = solid
    ? new THREE.MeshPhysicalMaterial({ color: 0x5A14D6, emissive: 0x3A0C9A, emissiveIntensity: 0.55, roughness: 0.28, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 0.6 })
    : glassMat();
  const r = Math.min(h, w) * 0.3;
  const shape = new THREE.Shape();
  shape.moveTo(-w / 2 + r, -h / 2); shape.lineTo(w / 2 - r, -h / 2); shape.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  shape.lineTo(w / 2, h / 2 - r); shape.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); shape.lineTo(-w / 2 + r, h / 2);
  shape.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); shape.lineTo(-w / 2, -h / 2 + r); shape.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.035, bevelSegments: 6, curveSegments: 20 });
  geo.translate(0, 0, -0.02);
  const box = new THREE.Mesh(geo, mat);
  box.renderOrder = 2; g.add(box);

  const px = 256; // texture pixels per world unit
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const ctx = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const draw = () => {
    ctx.clearRect(0, 0, c.width, c.height);
    const pad = 0.16 * px;
    ctx.textBaseline = 'alphabetic';
    ctx.font = `500 ${Math.round(0.105 * px)}px "Geist Mono", ui-monospace, monospace`;
    if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(0.012 * px)}px`;
    ctx.fillStyle = solid ? 'rgba(255,255,255,.82)' : '#6A1FE0';
    ctx.fillText(type.toUpperCase(), pad, c.height * 0.42);
    if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
    ctx.font = `600 ${Math.round(0.155 * px)}px "Geist", system-ui, sans-serif`;
    ctx.fillStyle = solid ? '#FFFFFF' : '#14121F';
    let t = text; while (ctx.measureText(t).width > c.width - pad * 2 && t.length > 4) t = t.slice(0, -2) + '…';
    ctx.fillText(t, pad, c.height * 0.74);
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.ready.then(draw);
  const label = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }));
  label.position.z = 0.062; label.renderOrder = 3; g.add(label);
  g.userData = { box, label, mat, w, h };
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

/* ------------------------------------------------------------------ Scout and the glass source cards */
const SOURCES = [
  { type: 'Outlook', text: 'Ana: renewal pricing?', pos: [-2.35, 0.35, -0.4] },
  { type: 'Calendar', text: 'Tue 10:00 check-in', pos: [2.3, 1.45, -0.6] },
  { type: 'Salesforce', text: 'Renewal · Proposal', pos: [1.95, 0.05, 0.5] },
  { type: 'Gong call', text: 'Budget moves to April', pos: [-2.05, -1.55, 0.7] },
  { type: 'ServiceNow', text: '2 open P1 cases', pos: [1.75, -1.7, 0.2] },
];

function buildMascot(scene) {
  scene.add(new THREE.HemisphereLight(0xFFFFFF, 0xC9B2FF, 1.1));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 6); scene.add(key);
  const rimL = new THREE.PointLight(C.violetLight, 40, 14); rimL.position.set(-3.5, 1.8, -2.5); scene.add(rimL);
  const rimR = new THREE.PointLight(C.violet, 30, 14); rimR.position.set(3.5, -0.6, -2); scene.add(rimR);
  const under = new THREE.PointLight(C.violet, 12, 6); under.position.set(0, -2.6, 1.5); scene.add(under);

  const shell = new THREE.MeshPhysicalMaterial({
    color: 0x7B34F8, roughness: 0.2, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.06,
    sheen: 1, sheenColor: new THREE.Color(C.lilac), sheenRoughness: 0.35, iridescence: 0.4, iridescenceIOR: 1.35,
  });
  const lilac = new THREE.MeshPhysicalMaterial({ color: C.lilac, roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.1, sheen: 0.6, sheenColor: new THREE.Color(0xffffff) });
  const visorMat = new THREE.MeshPhysicalMaterial({ color: C.ink, roughness: 0.05, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.02 });
  const lit = new THREE.MeshBasicMaterial({ color: C.glow, toneMapped: false });

  const root = new THREE.Group(); scene.add(root);
  const bot = new THREE.Group(); bot.scale.setScalar(0.92); root.add(bot);
  const head = new THREE.Group(); head.position.y = 0.55; bot.add(head);
  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 72), shell); headMesh.scale.set(1.18, 0.98, 1.02); head.add(headMesh);
  const visor = new THREE.Mesh(new THREE.SphereGeometry(1, 80, 60), visorMat); visor.scale.set(0.84, 0.56, 0.36); visor.position.set(0, -0.02, 0.72); head.add(visor);
  const face = new THREE.Group(); face.position.set(0, -0.02, 0); head.add(face);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group();
    eye.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.17, 8, 20), lit));
    const g = glow(C.violetLight, 0.6, 0.35, true); g.position.z = -0.05; eye.add(g);
    eye.position.set(sx * 0.3, 0.06, 1.05); eye.rotation.y = sx * 0.28;
    face.add(eye); eyes.push(eye);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 40, Math.PI), lit);
  mouth.rotation.z = Math.PI; mouth.position.set(0, -0.2, 1.035); face.add(mouth);
  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 48), lilac); ear.rotation.z = Math.PI / 2; ear.position.set(sx * 1.16, 0.02, 0); head.add(ear);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 40), lit); ring.rotation.y = Math.PI / 2; ring.position.set(sx * 1.27, 0.02, 0); head.add(ring);
  }
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.46, 16), lilac); stalk.position.y = 1.15; head.add(stalk);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 24), lit); tip.position.y = 1.43; head.add(tip);
  const tipGlow = glow(C.violetLight, 0.8, 0.55); tipGlow.position.y = 1.43; head.add(tipGlow);
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 72, 56), shell); body.scale.set(1, 1.04, 0.92); body.position.y = -1.0; bot.add(body);
  const badge = chevronBadge(); badge.position.set(0, -0.95, 0.64); bot.add(badge);
  const arms = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.6, -0.72, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.36, 8, 20), shell); arm.position.y = -0.26; pivot.add(arm);
    pivot.rotation.z = sx * 0.45; bot.add(pivot); arms.push(pivot);
  }

  // Glass source cards with threads of light into Scout
  const cards = SOURCES.map((s, i) => {
    const card = glassCard({ type: s.type, text: s.text, w: 2.15, h: 0.68 });
    card.userData.base = new THREE.Vector3(...s.pos);
    card.userData.phase = i * 1.3;
    root.add(card);
    const geo = new THREE.BufferGeometry().setFromPoints(Array.from({ length: 24 }, () => new THREE.Vector3()));
    const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: C.violet, transparent: true, opacity: 0.22 }));
    root.add(line);
    const pulse = glow(C.violet, 0.22, 0.9); root.add(pulse);
    return { card, line, pulse, off: i / SOURCES.length };
  });
  const target = new THREE.Vector3(0, 0.45, 0.3);
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(), new THREE.Vector3(), target);

  let blinkAt = 1.5, blinkT = -1, wave = -1, happy = 0, headRy = 0, headRx = 0;

  return {
    fit(cam, size) {
      const portrait = size.h > size.w * 1.05;
      cam.position.set(0, 0.15, portrait ? 13.5 : 11.2);
      cam.lookAt(0, 0, 0);
    },
    wave() { wave = 0; happy = 1.6; },
    update(t, dt, p, scroll, energy) {
      bot.position.y = Math.sin(t * 1.3) * 0.08 * energy;
      bot.rotation.z = Math.sin(t * 0.8) * 0.025 * energy;
      headRy = damp(headRy, p.x * 0.55, 6, dt);
      headRx = damp(headRx, p.y * 0.3, 6, dt);
      head.rotation.set(headRx, headRy, -p.x * 0.05);
      bot.rotation.y = p.x * 0.18;
      face.position.x = p.x * 0.05; face.position.y = -0.02 - p.y * 0.03;

      if (energy > 0.5 && t > blinkAt && blinkT < 0) blinkT = 0;
      let eyeY = 1;
      if (blinkT >= 0) {
        blinkT += dt / 0.18;
        eyeY = 1 - Math.sin(Math.min(1, blinkT) * Math.PI) * 0.9;
        if (blinkT >= 1) { blinkT = -1; blinkAt = t + 2.5 + Math.random() * 2.5; }
      }
      if (happy > 0) { happy -= dt; eyeY = Math.min(eyeY, 0.38); }
      eyes.forEach((e) => (e.scale.y = eyeY));
      mouth.scale.setScalar(happy > 0 ? 1.45 : 1);

      let armR = -0.45;
      if (wave >= 0) {
        wave += dt;
        const k = Math.min(1, wave / 0.35) * Math.min(1, Math.max(0, (1.6 - wave) / 0.35));
        armR = -0.45 - k * 2.2 + Math.sin(wave * 14) * 0.35 * k;
        if (wave > 1.6) wave = -1;
      }
      arms[1].rotation.z = armR;
      arms[0].rotation.z = 0.45 + Math.sin(t * 1.3) * 0.05 * energy;
      tipGlow.scale.setScalar(0.8 + Math.sin(t * 3) * 0.12 * energy);

      // Cards drift, face the visitor a little, and are pulled into Scout as the hero scrolls away
      const pull = THREE.MathUtils.smoothstep(scroll, 0.05, 0.85);
      for (const c of cards) {
        const { card, line, pulse } = c;
        const b = card.userData.base, ph = card.userData.phase;
        const bob = Math.sin(t * 0.9 + ph) * 0.07 * energy;
        card.position.set(
          THREE.MathUtils.lerp(b.x + p.x * 0.12 * b.z, target.x, pull),
          THREE.MathUtils.lerp(b.y + bob - p.y * 0.08 * b.z, target.y, pull),
          THREE.MathUtils.lerp(b.z, target.z, pull));
        card.rotation.y = -b.x * 0.07 + p.x * 0.18 + Math.sin(t * 0.6 + ph) * 0.05 * energy;
        card.rotation.x = p.y * 0.12 + Math.cos(t * 0.7 + ph) * 0.04 * energy;
        card.scale.setScalar(1 - pull * 0.75);
        const fade = 1 - pull;
        card.userData.mat.opacity = 0.5 * fade;
        card.userData.label.material.opacity = fade;

        // thread from the card to Scout's head
        curve.v0.copy(card.position);
        curve.v1.set(card.position.x * 0.45, card.position.y * 0.2 + 0.9, card.position.z + 0.6);
        const pts = curve.getPoints(23);
        line.geometry.setFromPoints(pts);
        line.material.opacity = 0.22 * fade;
        const f = (t * 0.32 + c.off) % 1;
        curve.getPoint(f, pulse.position);
        pulse.material.opacity = Math.sin(f * Math.PI) * 0.9 * fade * (0.35 + energy * 0.65);
      }
      root.position.y = scroll * 0.6;
    },
  };
}

function chevronBadge() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 26; g.strokeStyle = '#ffffff';
  g.beginPath(); g.moveTo(56, 86); g.lineTo(128, 136); g.lineTo(200, 86); g.stroke();
  g.globalAlpha = 0.6;
  g.beginPath(); g.moveTo(56, 146); g.lineTo(128, 196); g.lineTo(200, 146); g.stroke();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
}

/* ------------------------------------------------------------------ Knowledge graph: round entities joined by light */
const ENTITIES = [
  { id: 'deal', type: 'Deal', text: 'Harbourline renewal', pos: [0.00, 0.1, 0.3], r: 0.62, kind: 'core' },
  { id: 'ana', type: 'Person', text: 'Ana Ruiz', pos: [-1.93, 1.75, -0.3], initials: 'AR', kind: 'person' },
  { id: 'acct', type: 'Account', text: 'Harbourline', pos: [0.12, 2.3, -0.6] },
  { id: 'email', type: 'Email', text: 'Renewal pricing?', pos: [2.01, 1.55, 0] },
  { id: 'call', type: 'Call', text: 'Budget moves to April', pos: [-2.21, -0.35, 0.2] },
  { id: 'promise', type: 'Commitment', text: 'Options by Monday', pos: [2.17, 0.05, 0.25] },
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
