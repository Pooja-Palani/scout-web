// Scout's body, sculpted once at load as one seamless mesh (no three.js here, so it can be tested on its own).
// The form is a signed distance field: rounded volumes joined with smooth unions, like clay. Surface nets turn it into a
// mesh with normals taken from the field, so there are no seams between head, neck, body, legs and tail. Each vertex is
// skinned to the bones near it (smooth weights at the joints), painted with tricolour beagle markings and darkened in the
// creases by ambient occlusion sampled from the same field. Keep proportions and colours in sync with build/mascot.py.

// ------------------------------------------------------------ palette (tricolour beagle, warm and saturated)
export const DOG_COLORS = {
  tan: [0xD4, 0x8A, 0x45],      // caramel coat
  tanDeep: [0xB4, 0x6A, 0x2C],  // shading on top of the head and the ear tips
  saddle: [0x4A, 0x33, 0x2A],   // the dark beagle saddle
  white: [0xFF, 0xF8, 0xEF],    // blaze, muzzle, chest, socks and tail tip
  ear: [0xA9, 0x5E, 0x2A],
  collar: [0x76, 0x29, 0xF7],   // brand violet
  pad: [0x5A, 0x3B, 0x38],      // paw pads: a soft dark brown
};

// ------------------------------------------------------------ distance helpers
const len3 = (x, y, z) => Math.sqrt(x * x + y * y + z * z);
function sdEllipsoid(px, py, pz, c, r) {
  const x = px - c[0], y = py - c[1], z = pz - c[2];
  const k0 = len3(x / r[0], y / r[1], z / r[2]);
  const k1 = len3(x / (r[0] * r[0]), y / (r[1] * r[1]), z / (r[2] * r[2]));
  return k1 > 1e-9 ? k0 * (k0 - 1) / k1 : -Math.min(r[0], r[1], r[2]);
}
function sdCone(px, py, pz, a, b, r1, r2) {   // capsule whose radius tapers from r1 at a to r2 at b
  const pax = px - a[0], pay = py - a[1], paz = pz - a[2];
  const bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const h = Math.max(0, Math.min(1, (pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz)));
  return len3(pax - bax * h, pay - bay * h, paz - baz * h) - (r1 + (r2 - r1) * h);
}
function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
const smoothstep = (e0, e1, x) => { const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------ the skeleton (rest pose, dog space: floor y = 0, facing +z)
const LEGS = [[-1, 1], [1, 1], [-1, 0], [1, 0]];   // [side, front?]: front left, front right, back left, back right
export const BONES = [
  { name: 'body', pos: [0, 0.62, 0], parent: -1 },
  { name: 'neck', pos: [0, 0.8, 0.4], parent: 0 },
  { name: 'head', pos: [0, 1.04, 0.52], parent: 1 },
  { name: 'tail1', pos: [0, 0.76, -0.56], parent: 0 },
  { name: 'tail2', pos: [0, 1.0, -0.8], parent: 3 },
];
for (const [sx, f] of LEGS) {
  const z = f ? 0.32 : -0.38;
  const up = BONES.push({ name: `leg${sx}${f}u`, pos: [sx * 0.17, 0.6, z], parent: 0 }) - 1;
  BONES.push({ name: `leg${sx}${f}l`, pos: [sx * 0.17, 0.34, f ? 0.34 : -0.42], parent: up });
}
// face: brows and cheeks are skinned too, so expressions move the sculpted surface itself
for (const sx of [-1, 1]) BONES.push({ name: `brow${sx}`, pos: [sx * 0.15, 1.37, 0.84], parent: 2 });
for (const sx of [-1, 1]) BONES.push({ name: `cheek${sx}`, pos: [sx * 0.19, 1.11, 0.8], parent: 2 });
for (const sx of [-1, 1]) BONES.push({ name: `ear${sx}`, pos: [sx * 0.42, 1.47, 0.48], parent: 2 });
const B = Object.fromEntries(BONES.map((b, i) => [b.name, i]));

// ------------------------------------------------------------ the body volumes; each moves with one bone
const P = [];
const ell = (c, r, bone, k = 0.12, tag = '') => P.push({ f: (x, y, z) => sdEllipsoid(x, y, z, c, r), bone, k, tag });
const mixed = (f, mix, k, tag) => P.push({ f, bone: mix[0][0], mix, k, tag });
const cone = (a, b, r1, r2, bone, k = 0.1, tag = '') => P.push({ f: (x, y, z) => sdCone(x, y, z, a, b, r1, r2), bone, k, tag });
// body: a soft barrel with a deeper chest and round haunches
ell([0, 0.64, -0.04], [0.32, 0.3, 0.5], B.body, 0.12, 'torso');
ell([0, 0.63, 0.3], [0.29, 0.31, 0.27], B.body, 0.14, 'chest');
ell([0, 0.64, -0.36], [0.29, 0.28, 0.27], B.body, 0.12, 'torso');
cone([0, 0.76, 0.36], [0, 1.0, 0.5], 0.2, 0.19, B.neck, 0.14, 'neck');
// head: big and round (chibi), with full cheeks, a short muzzle and a small chin
ell([0, 1.27, 0.56], [0.44, 0.4, 0.41], B.head, 0.12, 'head');
for (const sx of [-1, 1]) ell([sx * 0.19, 1.11, 0.8], [0.19, 0.16, 0.17], B[`cheek${sx}`], 0.1, 'muzzle');
ell([0, 1.12, 0.9], [0.17, 0.14, 0.18], B.head, 0.08, 'muzzle');
ell([0, 0.99, 0.83], [0.14, 0.08, 0.12], B.head, 0.08, 'muzzle');
for (const sx of [-1, 1]) ell([sx * 0.15, 1.37, 0.84], [0.11, 0.07, 0.08], B[`brow${sx}`], 0.1, 'head');   // soft brow
// legs: sturdy, with round paws
for (const [sx, f] of LEGS) {
  const u = B[`leg${sx}${f}u`], l = B[`leg${sx}${f}l`], x = sx * 0.17;
  if (f) {
    cone([x, 0.62, 0.3], [x, 0.34, 0.34], 0.125, 0.105, u, 0.1, 'leg');
    cone([x, 0.34, 0.34], [x, 0.1, 0.36], 0.105, 0.095, l, 0.06, 'leg');
    ell([x, 0.068, 0.4], [0.118, 0.072, 0.145], l, 0.06, 'paw');
    for (const o of [-1, 0, 1]) ell([x + o * 0.066, 0.058, 0.49 - Math.abs(o) * 0.025], [0.046, 0.054, 0.06], l, 0.022, 'paw');   // three toes, with soft grooves between them
  } else {
    ell([sx * 0.18, 0.5, -0.36], [0.14, 0.21, 0.2], u, 0.12, 'thigh');
    cone([x, 0.38, -0.43], [x, 0.1, -0.38], 0.1, 0.092, l, 0.07, 'leg');
    ell([x, 0.068, -0.33], [0.112, 0.072, 0.14], l, 0.06, 'paw');
    for (const o of [-1, 0, 1]) ell([x + o * 0.062, 0.058, -0.245 - Math.abs(o) * 0.025], [0.044, 0.052, 0.056], l, 0.022, 'paw');
  }
}
// collar: where the violet band sits on the neck; scene.js wraps it around the sculpted surface so it hugs from every angle
export const COLLAR = { c: [0, 0.86, 0.44], axis: [0, 0.864, 0.504], r: 0.034 };
// tail: one smooth, tapering curve (a beagle's sabre-shaped stern) that sweeps up and back to the white tip.
// It is a chain of short segments blended together, skinned across two bones so a wag bends it like a whip.
{
  const q = (t) => { const u = 1 - t; return [0, u * u * 0.74 + 2 * u * t * 0.98 + t * t * 1.4, u * u * -0.55 + 2 * u * t * -0.98 + t * t * -0.86]; };
  const N = 9;
  for (let i = 0; i < N; i++) {
    const t0 = i / N, t1 = (i + 1) / N, a = q(t0), b = q(t1);
    const r0 = 0.082 - 0.036 * t0, r1 = 0.082 - 0.036 * t1;
    const w = smoothstep(0.25, 0.75, (t0 + t1) / 2);
    mixed((x, y, z) => sdCone(x, y, z, a, b, r0, r1), [[B.tail1, 1 - w], [B.tail2, w]], i ? 0.05 : 0.09, t0 > 0.72 ? 'tip' : 'tail');
  }
}
// ears: long, soft, teardrop flaps that hang beside the cheeks, sculpted into the head at the root so there is no seam
for (const sx of [-1, 1]) {
  const A = [sx * 0.49, 1.31, 0.5], Ar = [0.05, 0.17, 0.13];   // the flap hangs close against the cheek
  const Bc = [sx * 0.515, 1.08, 0.53], Br = [0.062, 0.21, 0.175];
  const R = [sx * 0.43, 1.45, 0.48], Rr = [0.085, 0.07, 0.12];
  mixed((x, y, z) => smin(smin(sdEllipsoid(x, y, z, A, Ar), sdEllipsoid(x, y, z, Bc, Br), 0.12), sdEllipsoid(x, y, z, R, Rr), 0.09),
    [[B[`ear${sx}`], 1]], 0.035, 'ear');
}

// eye sockets, found on the head before they are carved
const NO_SOCKETS = { on: false };
let SOCKETS = [];
function field(x, y, z, near) {
  let d = 1e9, best = -1, second = 1e9;
  for (let i = 0; i < P.length; i++) {
    const di = P[i].f(x, y, z);
    if (near) near[i] = di;
    d = i === 0 ? di : smin(d, di, P[i].k);
  }
  if (!NO_SOCKETS.on) for (const s of SOCKETS) {
    const ds = len3(x - s[0], y - s[1], z - s[2]) - s[3];
    d = -smin(-d, ds, 0.035);   // smooth subtraction
  }
  return d;
}
const sdf = (x, y, z) => field(x, y, z, null);
function grad(x, y, z, e = 0.003) {
  const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e);
  const l = len3(gx, gy, gz) || 1; return [gx / l, gy / l, gz / l];
}
/** March from `from` toward `to` and return the surface point and its normal. */
export function surfacePoint(from, to) {
  const dx = to[0] - from[0], dy = to[1] - from[1], dz = to[2] - from[2], L = len3(dx, dy, dz);
  let t = 0;
  for (let i = 0; i < 200 && t < L; i++) {
    const d = sdf(from[0] + dx / L * t, from[1] + dy / L * t, from[2] + dz / L * t);
    if (d < 1e-4) break;
    t += Math.max(d * 0.8, 1e-4);
  }
  const p = [from[0] + dx / L * t, from[1] + dy / L * t, from[2] + dz / L * t];
  return { p, n: grad(...p) };
}
// eyes sit on the front of the head, a little apart, just above the muzzle
NO_SOCKETS.on = true;
const EYES = [-1, 1].map((sx) => surfacePoint([sx * 0.28, 1.25, 1.6], [sx * 0.15, 1.25, 0.56]));
SOCKETS = EYES.map(({ p, n }) => [p[0] - n[0] * 0.02, p[1] - n[1] * 0.02, p[2] - n[2] * 0.02, 0.083]);
NO_SOCKETS.on = false;

// ------------------------------------------------------------ paint: tricolour markings and occlusion
function hash3(x, y, z) { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); }
function noise(x, y, z) {   // cheap value noise for a hand-painted edge
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const L = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(ix + dx, iy + dy, iz + dz);
  return L(L(L(c(0, 0, 0), c(1, 0, 0), u), L(c(0, 1, 0), c(1, 1, 0), u), v), L(L(c(0, 0, 1), c(1, 0, 1), u), L(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
function paint(x, y, z, near, nrm) {
  const tagD = (t) => { let m = 1e9; for (let i = 0; i < P.length; i++) if (P[i].tag === t) m = Math.min(m, near[i]); return m; };
  const wob = (noise(x * 9, y * 9, z * 9) - 0.5) * 0.035;
  // white: muzzle and cheeks, a blaze up the forehead, a clean bib down the chest, the belly, the legs and the tail tip
  let white = 1 - smoothstep(0.015, 0.045, tagD('muzzle') + wob);
  const blazeW = 0.05 + Math.max(0, 1.22 - y) * 0.3;
  white = Math.max(white, (1 - smoothstep(blazeW - 0.015, blazeW + 0.015, Math.abs(x) + wob * 0.4)) * smoothstep(0.62, 0.7, z) * (1 - smoothstep(1.5, 1.58, y)));
  white = Math.max(white, (1 - smoothstep(0.22, 0.27, Math.abs(x) + wob - Math.max(0, 0.9 - y) * 0.3)) * smoothstep(0.3, 0.4, z + wob) * (1 - smoothstep(0.95, 1.02, y)) * smoothstep(0.03, 0.08, tagD('head')));
  white = Math.max(white, (1 - smoothstep(0.46, 0.54, y + wob)) * smoothstep(-0.1, 0.25, -nrm[1]));
  white = Math.max(white, (1 - smoothstep(0.02, 0.05, Math.min(tagD('leg'), tagD('paw')) + wob)) * (1 - smoothstep(0.42, 0.5, y + wob)));
  white = Math.max(white, 1 - smoothstep(0.01, 0.04, tagD('tip') + (1.24 - y) * 0.6));
  // saddle: the dark patch over the back, clear of the neck and the haunches' sides
  const sad = smoothstep(0.76, 0.79, y + wob + nrm[1] * 0.05) * smoothstep(-0.64, -0.6, z + wob) * (1 - smoothstep(0.1, 0.14, z + wob)) * (1 - smoothstep(0.02, 0.05, tagD('torso')));
  const C = DOG_COLORS;
  const topShade = smoothstep(1.3, 1.66, y) * (1 - smoothstep(0.02, 0.08, tagD('head'))) * 0.6;
  const fur = 0.985 + noise(x * 30, y * 30, z * 30) * 0.03;
  const earM = 1 - smoothstep(0.004, 0.02, tagD('ear'));
  const earTip = smoothstep(1.1, 0.88, y);
  // paw pads: painted on the soles only where the surface faces straight down, a main pad and three toe pads per paw,
  // so they follow the sculpt and never show as specks from the side
  let pad = 0;
  if (y < 0.06 && nrm[1] < -0.55 && tagD('paw') < 0.02) {
    const down = smoothstep(-0.55, -0.85, nrm[1]);
    for (const [sx, f] of LEGS) {
      const px = sx * 0.17, pz = f ? 0.4 : -0.33, d = 1;   // toes point forward on every paw
      const e = (cx, cz, rx, rz) => 1 - smoothstep(0.75, 1, Math.hypot((x - cx) / rx, (z - cz) / rz));
      let m = e(px, pz - 0.02 * d, 0.06, 0.05);
      for (const o of [-1, 0, 1]) m = Math.max(m, e(px + o * 0.062, pz + (0.085 - Math.abs(o) * 0.02) * d, 0.03, 0.03));
      pad = Math.max(pad, m * down);
    }
  }
  const out = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    let c = C.tan[i] + (C.tanDeep[i] - C.tan[i]) * topShade;
    c = c + (C.saddle[i] - c) * sad;
    c = c + (C.white[i] - c) * white;
    const ec = C.ear[i] + (C.saddle[i] - C.ear[i]) * earTip * 0.45;
    c = c + (ec - c) * earM;
    c = c + (C.pad[i] - c) * pad;
    out[i] = c * (white > 0.5 && earM < 0.5 ? 1 : fur) / 255;
  }
  return out;
}
function occlusion(x, y, z, n) {
  let o = 0, w = 1;
  for (let i = 1; i <= 5; i++) {
    const h = 0.03 * i;
    o += w * (h - sdf(x + n[0] * h, y + n[1] * h, z + n[2] * h));
    w *= 0.6;
  }
  return Math.max(0.45, Math.min(1, 1 - o * 3.2));
}

// ------------------------------------------------------------ surface nets
function polygonize(F, bmin, bmax, cell) {
  const nx = Math.ceil((bmax[0] - bmin[0]) / cell) + 1, ny = Math.ceil((bmax[1] - bmin[1]) / cell) + 1, nz = Math.ceil((bmax[2] - bmin[2]) / cell) + 1;
  const vals = new Float32Array(nx * ny * nz);
  const id = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++)
    vals[id(i, j, k)] = F(bmin[0] + i * cell, bmin[1] + j * cell, bmin[2] + k * cell);
  const cellVert = new Int32Array(nx * ny * nz).fill(-1);
  const pos = [];
  const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let inside = 0;
    for (let c = 0; c < 8; c++) { cv[c] = vals[id(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))]; if (cv[c] < 0) inside++; }
    if (inside === 0 || inside === 8) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (const [a, b] of EDGES) {
      if ((cv[a] < 0) === (cv[b] < 0)) continue;
      const t = cv[a] / (cv[a] - cv[b]);
      sx += (a & 1) + (((b & 1) - (a & 1)) * t); sy += ((a >> 1) & 1) + ((((b >> 1) & 1) - ((a >> 1) & 1)) * t); sz += ((a >> 2) & 1) + ((((b >> 2) & 1) - ((a >> 2) & 1)) * t); n++;
    }
    cellVert[id(i, j, k)] = pos.length / 3;
    pos.push(bmin[0] + (i + sx / n) * cell, bmin[1] + (j + sy / n) * cell, bmin[2] + (k + sz / n) * cell);
  }
  const idx = [];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = vals[id(i, j, k)] < 0;
    if (v0 !== (vals[id(i + 1, j, k)] < 0)) quad(cellVert[id(i, j - 1, k - 1)], cellVert[id(i, j, k - 1)], cellVert[id(i, j, k)], cellVert[id(i, j - 1, k)], !v0);
    if (v0 !== (vals[id(i, j + 1, k)] < 0)) quad(cellVert[id(i - 1, j, k - 1)], cellVert[id(i - 1, j, k)], cellVert[id(i, j, k)], cellVert[id(i, j, k - 1)], !v0);
    if (v0 !== (vals[id(i, j, k + 1)] < 0)) quad(cellVert[id(i - 1, j - 1, k)], cellVert[id(i, j - 1, k)], cellVert[id(i, j, k)], cellVert[id(i - 1, j, k)], !v0);
  }
  return { pos, idx };
}

/** Sculpt the body. cell is the grid size in dog units (0.018 is smooth on a 700px stage). */
export function sculptDog(cell = 0.018) {
  const { pos, idx } = polygonize(sdf, [-0.7, -0.02, -1.0], [0.7, 1.72, 1.12], cell);
  const n = pos.length / 3;
  const normals = new Float32Array(n * 3), colors = new Float32Array(n * 3), skinIndex = new Uint16Array(n * 4), skinWeight = new Float32Array(n * 4);
  const near = new Float32Array(P.length);
  const acc = new Float32Array(BONES.length);
  for (let v = 0; v < n; v++) {
    let x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    // pull the vertex onto the surface, then take the field's normal
    let g = grad(x, y, z); const d = sdf(x, y, z);
    x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; pos[v * 3] = x; pos[v * 3 + 1] = y; pos[v * 3 + 2] = z;
    g = grad(x, y, z); normals.set(g, v * 3);
    field(x, y, z, near);
    const ao = occlusion(x, y, z, g), col = paint(x, y, z, near, g);
    colors[v * 3] = col[0] * ao; colors[v * 3 + 1] = col[1] * ao; colors[v * 3 + 2] = col[2] * ao;
    // skin weights: bones of the volumes closest to this vertex, smoothly blended across joints
    acc.fill(0);
    let dmin = 1e9; for (let i = 0; i < P.length; i++) dmin = Math.min(dmin, near[i]);
    for (let i = 0; i < P.length; i++) {
      const e = near[i] - dmin; if (e >= 0.18) continue;
      const w = Math.exp(-e / 0.04);
      if (P[i].mix) for (const [b, m] of P[i].mix) acc[b] += w * m; else acc[P[i].bone] += w;
    }
    const top = [...acc.keys()].sort((a, b) => acc[b] - acc[a]).slice(0, 4);
    const sum = top.reduce((s, b) => s + acc[b], 0) || 1;
    top.forEach((b, j) => { skinIndex[v * 4 + j] = b; skinWeight[v * 4 + j] = acc[b] / sum; });
  }
  const eyes = EYES.map(({ p, n }) => {
    const up = surfacePoint([p[0] * 1.1, p[1] + 0.1, p[2] + 0.6], [p[0], p[1] + 0.1, p[2] - 0.3]);
    field(...up.p, near); return { p, n, lid: paint(...up.p, near, up.n) };
  });
  return { positions: new Float32Array(pos), normals, colors, index: idx.length > 65535 ? new Uint32Array(idx) : new Uint16Array(idx), skinIndex, skinWeight, eyes };
}

/** A point on the sculpted surface, for placing the nose, smile, blush and collar. */
export const surface = { point: surfacePoint, sdf };
