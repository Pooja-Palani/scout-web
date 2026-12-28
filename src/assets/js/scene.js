// Scout 3D scenes (three.js).
// - mascot: Scout, a glossy violet scout bot whose eyes follow the pointer, linked to the systems it reads.
// - graph: the Enterprise Knowledge Graph as six connected clusters.
// Rules (ui.md 10, 12): loaded after the page is interactive, static SVG poster first, pause control,
// stops when off screen or the tab is hidden, single still frame under reduced motion, no WebGL means poster only.
import * as THREE from 'three';
import { RoomEnvironment } from '/assets/vendor/RoomEnvironment.js';

const REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = { violet: 0x7629F7, violetLight: 0xA97BFF, lilac: 0xD9C6FF, glow: 0xF1E9FF, ink: 0x090521 };
const clamp = THREE.MathUtils.clamp;
const damp = THREE.MathUtils.damp;

function webgl() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}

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
function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
  s.scale.setScalar(size); return s;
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
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch { canvas.remove(); host.dataset.static = ''; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  const app = kind === 'mascot' ? buildMascot(scene, camera) : buildGraph(scene, camera);

  const labels = [...host.querySelectorAll('[data-node]')];
  const size = { w: 1, h: 1 };
  const resize = () => {
    const r = art.getBoundingClientRect();
    size.w = Math.max(1, r.width); size.h = Math.max(1, r.height);
    renderer.setSize(size.w, size.h, false);
    camera.aspect = size.w / size.h;
    app.fit?.(camera, size);
    camera.updateProjectionMatrix();
    if (!running || REDUCE) frame(0);
  };

  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!REDUCE) {
    addEventListener('pointermove', (e) => {
      const r = art.getBoundingClientRect();
      pointer.tx = clamp((e.clientX - (r.left + r.width / 2)) / (r.width * 0.75), -1, 1);
      pointer.ty = clamp((e.clientY - (r.top + r.height / 2)) / (r.height * 0.75), -1, 1);
    }, { passive: true });
  }

  const v = new THREE.Vector3();
  const timer = new THREE.Timer();
  let t = 0;
  function frame(dt) {
    t += dt;
    pointer.x = damp(pointer.x, pointer.tx, 4, dt);
    pointer.y = damp(pointer.y, pointer.ty, 4, dt);
    const r = host.getBoundingClientRect();
    const scroll = clamp(-r.top / Math.max(1, r.height), 0, 1);
    app.update(t, dt, pointer, scroll);
    renderer.render(scene, camera);
    for (let i = 0; i < labels.length; i++) {
      const info = app.label(i, v);
      if (!info) continue;
      v.project(camera);
      const x = (v.x * 0.5 + 0.5) * size.w;
      const y = (-v.y * 0.5 + 0.5) * size.h;
      labels[i].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -140%) scale(${info.scale.toFixed(3)})`;
      labels[i].style.opacity = info.opacity.toFixed(3);
      labels[i].style.zIndex = info.front ? 2 : 0;
    }
  }

  let running = !REDUCE, visible = true, raf = 0, burstUntil = 0;
  const active = () => (running || performance.now() < burstUntil) && visible && !document.hidden;
  const loop = () => {
    raf = 0;
    if (!active()) return;
    timer.update(); frame(Math.min(timer.getDelta(), 1 / 20));
    raf = requestAnimationFrame(loop);
  };
  const start = () => { if (!raf && active()) { timer.update(); raf = requestAnimationFrame(loop); } };

  new ResizeObserver(resize).observe(art);
  resize();
  frame(REDUCE ? 1.2 : 0.016);
  requestAnimationFrame(() => host.classList.add('is-live'));
  if (REDUCE) host.dataset.static = '';
  start();

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }, { rootMargin: '80px' }).observe(host);
  document.addEventListener('visibilitychange', start);

  const pause = host.querySelector('[data-pause]');
  pause?.addEventListener('click', () => {
    running = !running;
    pause.querySelector('span').textContent = running ? 'Pause animation' : 'Play animation';
    pause.querySelector('use').setAttribute('href', running ? '#i-pause' : '#i-play');
    start();
  });

  host.querySelector('[data-wave]')?.addEventListener('click', () => {
    app.wave?.();
    if (REDUCE) { frame(0.6); setTimeout(() => frame(2), 1600); return; }
    burstUntil = performance.now() + 1800;
    start();
  });
}

/* ------------------------------------------------------------------ Scout mascot */
function buildMascot(scene, camera) {
  scene.add(new THREE.HemisphereLight(0xEDE3FF, 0x14082E, 0.7));
  const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(3, 5, 6); scene.add(key);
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
  const bot = new THREE.Group(); root.add(bot);
  const head = new THREE.Group(); head.position.y = 0.55; bot.add(head);

  const headMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 96, 72), shell);
  headMesh.scale.set(1.18, 0.98, 1.02); head.add(headMesh);

  const visor = new THREE.Mesh(new THREE.SphereGeometry(1, 80, 60), visorMat);
  visor.scale.set(0.84, 0.56, 0.36); visor.position.set(0, -0.02, 0.72); head.add(visor);

  const face = new THREE.Group(); face.position.set(0, -0.02, 0); head.add(face);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eye = new THREE.Group();
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.17, 8, 20), lit);
    eye.add(m);
    const g = glow(C.violetLight, 0.75, 0.55); g.position.z = -0.05; eye.add(g);
    eye.position.set(sx * 0.3, 0.06, 1.05);
    eye.rotation.y = sx * 0.28;
    face.add(eye); eyes.push(eye);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 10, 40, Math.PI), lit);
  mouth.rotation.z = Math.PI; mouth.position.set(0, -0.2, 1.035); face.add(mouth);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 48), lilac);
    ear.rotation.z = Math.PI / 2; ear.position.set(sx * 1.16, 0.02, 0); head.add(ear);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 40), lit);
    ring.rotation.y = Math.PI / 2; ring.position.set(sx * 1.27, 0.02, 0); head.add(ring);
  }
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.46, 16), lilac);
  stalk.position.y = 1.15; head.add(stalk);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 24), lit); tip.position.y = 1.43; head.add(tip);
  const tipGlow = glow(C.violetLight, 0.9, 0.9); tipGlow.position.y = 1.43; head.add(tipGlow);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.68, 72, 56), shell);
  body.scale.set(1, 1.04, 0.92); body.position.y = -1.0; bot.add(body);
  const badge = chevronBadge(); badge.position.set(0, -0.95, 0.64); bot.add(badge);

  const arms = [];
  for (const sx of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.6, -0.72, 0);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.36, 8, 20), shell);
    arm.position.y = -0.26; pivot.add(arm);
    pivot.rotation.z = sx * 0.45; bot.add(pivot); arms.push(pivot);
  }

  const shadow = glow(C.violet, 2.6, 0.55);
  shadow.material.blending = THREE.NormalBlending;
  shadow.scale.set(2.8, 0.5, 1); shadow.position.y = -2.05; root.add(shadow);

  // Orbit of connected systems
  const orbit = new THREE.Group(); orbit.rotation.set(0.24, 0, -0.06); orbit.position.y = 0.1; root.add(orbit);
  const RX = 2.55, RZ = 1.55, N = 6;
  const ringPts = new THREE.EllipseCurve(0, 0, RX, RZ, 0, Math.PI * 2).getPoints(128).map((p) => new THREE.Vector3(p.x, 0, p.y));
  const ringLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(ringPts), new THREE.LineBasicMaterial({ color: C.violetLight, transparent: true, opacity: 0.22 }));
  orbit.add(ringLine);
  const nodeMat = new THREE.MeshPhysicalMaterial({ color: 0xEFE7FF, roughness: 0.15, clearcoat: 1, emissive: C.violet, emissiveIntensity: 0.25 });
  const nodes = [], spokes = [], pulses = [];
  const lineMat = new THREE.LineBasicMaterial({ color: C.violetLight, transparent: true, opacity: 0.3 });
  for (let i = 0; i < N; i++) {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), nodeMat);
    n.add(glow(C.violetLight, 0.7, 0.6));
    orbit.add(n); nodes.push(n);
    const geo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
    const sp = new THREE.Line(geo, lineMat); orbit.add(sp); spokes.push(sp);
    const p = glow(C.glow, 0.28, 0.9); orbit.add(p); pulses.push(p);
  }
  const center = new THREE.Vector3();
  const tmp = new THREE.Vector3();

  let blinkAt = 1.5, blinkT = -1, wave = -1, happy = 0;
  let headRy = 0, headRx = 0;

  return {
    fit(cam, size) {
      const portrait = size.h > size.w * 1.05;
      cam.position.set(0, 0.2, portrait ? 12.5 : 10.6);
      cam.lookAt(0, -0.15, 0);
    },
    wave() { wave = 0; happy = 1.6; },
    update(t, dt, p, scroll) {
      bot.position.y = Math.sin(t * 1.3) * 0.08;
      bot.rotation.z = Math.sin(t * 0.8) * 0.025;
      headRy = damp(headRy, p.x * 0.55, 6, dt);
      headRx = damp(headRx, p.y * 0.3, 6, dt);
      head.rotation.set(headRx, headRy, -p.x * 0.05);
      bot.rotation.y = p.x * 0.18;
      face.position.x = p.x * 0.05; face.position.y = -0.02 - p.y * 0.03;

      // blink
      if (t > blinkAt && blinkT < 0) blinkT = 0;
      let eyeY = 1;
      if (blinkT >= 0) {
        blinkT += dt / 0.18;
        eyeY = 1 - Math.sin(Math.min(1, blinkT) * Math.PI) * 0.9;
        if (blinkT >= 1) { blinkT = -1; blinkAt = t + 2.5 + Math.random() * 3; }
      }
      if (happy > 0) { happy -= dt; eyeY = Math.min(eyeY, 0.38); }
      eyes.forEach((e) => (e.scale.y = eyeY));
      mouth.scale.setScalar(happy > 0 ? 1.45 : 1);

      // wave the right arm
      let armR = -0.45;
      if (wave >= 0) {
        wave += dt;
        const k = Math.min(1, wave / 0.35) * Math.min(1, Math.max(0, (1.6 - wave) / 0.35));
        armR = -0.45 - k * 2.2 + Math.sin(wave * 14) * 0.35 * k;
        if (wave > 1.6) wave = -1;
      }
      arms[1].rotation.z = armR;
      arms[0].rotation.z = 0.45 + Math.sin(t * 1.3) * 0.05;

      const pulse = 0.85 + Math.sin(t * 3) * 0.2;
      tipGlow.scale.setScalar(0.9 * pulse);

      // orbit and data pulses flowing into Scout
      center.set(0, 0.55 + bot.position.y, 0);
      orbit.worldToLocal(head.getWorldPosition(center));
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2 + t * 0.22;
        const n = nodes[i];
        n.position.set(Math.cos(a) * RX, Math.sin(t * 1.1 + i) * 0.08, Math.sin(a) * RZ);
        const pos = spokes[i].geometry.attributes.position;
        pos.setXYZ(0, n.position.x, n.position.y, n.position.z);
        pos.setXYZ(1, center.x, center.y, center.z);
        pos.needsUpdate = true;
        const f = (t * 0.45 + i / N) % 1;
        pulses[i].position.lerpVectors(n.position, center, f);
        pulses[i].material.opacity = Math.sin(f * Math.PI) * 0.9;
      }

      // scroll: Scout turns and lifts away as the hero leaves the screen
      root.rotation.y = scroll * 0.9;
      root.position.y = scroll * 1.1;
      root.scale.setScalar(1 - scroll * 0.12);
    },
    label(i, out) {
      const n = nodes[i]; if (!n) return null;
      n.getWorldPosition(out);
      tmp.copy(out).applyMatrix4(camera.matrixWorldInverse);
      const depth = clamp((tmp.z + camera.position.z + RZ) / (RZ * 2), 0, 1); // 0 back, 1 front
      return { opacity: 0.35 + depth * 0.65, scale: 0.86 + depth * 0.14, front: depth > 0.5 };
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
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, depthWrite: false }));
  return m;
}

/* ------------------------------------------------------------------ Knowledge graph */
function buildGraph(scene, camera) {
  scene.add(new THREE.HemisphereLight(0xEDE3FF, 0x14082E, 0.9));
  const key = new THREE.DirectionalLight(0xffffff, 2); key.position.set(3, 4, 6); scene.add(key);
  const rim = new THREE.PointLight(C.violetLight, 30, 14); rim.position.set(-4, 2, -3); scene.add(rim);

  const root = new THREE.Group(); scene.add(root);
  const rand = mulberry(7);
  const hubMat = new THREE.MeshPhysicalMaterial({ color: 0x7B34F8, roughness: 0.2, clearcoat: 1, sheen: 1, sheenColor: new THREE.Color(C.lilac), iridescence: 0.3 });
  const leafMat = new THREE.MeshPhysicalMaterial({ color: 0xEFE7FF, roughness: 0.2, clearcoat: 1, emissive: C.violet, emissiveIntensity: 0.2 });
  const coreMat = new THREE.MeshBasicMaterial({ color: C.glow, toneMapped: false });

  const core = new THREE.Mesh(new THREE.SphereGeometry(0.32, 48, 32), hubMat); root.add(core);
  const coreGlow = glow(C.violetLight, 2.4, 0.7); root.add(coreGlow);
  const coreDot = new THREE.Mesh(new THREE.SphereGeometry(0.12, 24, 16), coreMat); coreDot.position.z = 0.27; core.add(coreDot);

  const hubs = [], edges = [], leaves = [];
  const H = 6;
  for (let i = 0; i < H; i++) {
    // Fibonacci-ish spread on a sphere, flattened for a wide frame
    const y = 1 - (i / (H - 1)) * 2; const r = Math.sqrt(1 - y * y); const phi = i * 2.399963;
    const pos = new THREE.Vector3(Math.cos(phi) * r * 2.5, y * 1.35, Math.sin(phi) * r * 1.8);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.19, 32, 24), hubMat);
    hub.position.copy(pos); root.add(hub); hubs.push(hub);
    hub.add(glow(C.violetLight, 0.9, 0.5));
    edges.push([new THREE.Vector3(), pos]);
    for (let k = 0; k < 7; k++) {
      const d = new THREE.Vector3(rand() - 0.5, rand() - 0.5, rand() - 0.5).normalize().multiplyScalar(0.45 + rand() * 0.45);
      const lp = pos.clone().add(d);
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.05 + rand() * 0.04, 16, 12), leafMat);
      leaf.position.copy(lp); root.add(leaf); leaves.push({ m: leaf, base: lp.clone(), ph: rand() * 6.28 });
      edges.push([pos, lp]);
    }
  }
  for (let i = 0; i < H; i++) edges.push([hubs[i].position, hubs[(i + 1) % H].position]);
  edges.push([hubs[0].position, hubs[3].position], [hubs[1].position, hubs[4].position]);

  const lg = new THREE.BufferGeometry();
  const arr = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], i) => { arr.set([a.x, a.y, a.z, b.x, b.y, b.z], i * 6); });
  lg.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  root.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: C.violetLight, transparent: true, opacity: 0.28 })));

  const pulses = [];
  for (let i = 0; i < 14; i++) {
    const s = glow(C.glow, 0.22, 0.9); root.add(s);
    pulses.push({ s, e: edges[Math.floor(rand() * edges.length)], off: rand() });
  }
  const tmp = new THREE.Vector3();
  let ry = 0, rx = 0;

  return {
    fit(cam, size) { cam.position.set(0, 0, size.h > size.w * 1.05 ? 12.5 : 10); cam.lookAt(0, 0, 0); },
    update(t, dt, p) {
      ry = damp(ry, p.x * 0.5, 3, dt); rx = damp(rx, p.y * 0.25, 3, dt);
      root.rotation.y = t * 0.12 + ry;
      root.rotation.x = 0.15 + rx;
      coreGlow.scale.setScalar(2.2 + Math.sin(t * 2) * 0.2);
      for (const l of leaves) l.m.position.set(l.base.x, l.base.y + Math.sin(t * 1.2 + l.ph) * 0.04, l.base.z);
      for (const q of pulses) {
        const f = (t * 0.35 + q.off) % 1;
        q.s.position.lerpVectors(q.e[0], q.e[1], f);
        q.s.material.opacity = Math.sin(f * Math.PI) * 0.9;
        if (f < 0.01) q.e = edges[Math.floor(Math.random() * edges.length)];
      }
    },
    label(i, out) {
      const h = hubs[i]; if (!h) return null;
      h.getWorldPosition(out);
      tmp.copy(out).applyMatrix4(camera.matrixWorldInverse);
      const depth = clamp((tmp.z + camera.position.z + 2.5) / 5, 0, 1);
      return { opacity: 0.4 + depth * 0.6, scale: 0.86 + depth * 0.14, front: depth > 0.5 };
    },
  };
}

function mulberry(a) {
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
