// Two neighbouring zones of the game hold the same passage at their zone line, corner for corner. Laid in their true places the two copies
// coincide; here each zone keeps the half on its own side of the line and leaves the other half to its neighbour.
// a, b: the zones; d: the place of b less that of a (x, y, z); y: the heights the passage lies between; in the coordinates of a:
// A: what a leaves out, B: what b leaves out, each a convex piece seen from above
const box = (x0, x1, z0, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
import { TURN } from './zones.mjs';
export const JOINTS = [
  { a: 'kithicor', b: 'commons', sky: true, Kb: [box(1040, 1310, -1720, -1545), box(1190, 1310, -1545, -1480)], d: [5321.83, 0, -587.97], y: [-120, 90], A: [box(1040, 1190, -1545, -1472)], B: [box(976, 1190, -1472, -1170), box(976, 1048, -1580, -1472)] },
  { a: 'kithicor', b: 'highpass', sky: true, K: [box(-4995, -4860, -557, -466), box(-4995, -4925, -466, -398) /* its west wall to the very end */, box(-4900, -4815, -375, -310), box(-4825, -4800, -500, -485) /* and the first of the rocks on either side of the road */], d: [-4801.4, 689.93, -1545.4], y: [670, 790], A: [box(-5010, -4870, -650, -557)], B: [] /* crag.mjs */ },
  { a: 'highpass', b: 'eastkarana', sky: true, K: [], d: [-8444.69, -689.92, -3944.78], y: [-15, 95], A: [] /* crag.mjs */, B: [box(-225, -70, -846, -690)] },
  { a: 'kithicor', b: 'rivervale', d: [-4106.89, 462, -2408.21], y: [445, 520], A: [box(-3870, -3780, -2065, -2024)], B: [box(-3870, -3770, -2024, -1965)] },
  { a: 'innothule', b: 'sro', sky: true, d: [1.45, 0, -5778.42], y: [-110, 110], A: [box(-1120, -870, -2780, -2530), [[-1400, -2780], [-1120, -2780], [-1120, -2622], [-1205, -2638], [-1400, -2692]]], B: [box(-1260, -1120, -2628, -2500), box(-1260, -850, -2530, -2290)] },
  { a: 'feerrott', b: 'innothule', sky: true, d: [5029.8, 0, 0], y: [-110, 110], A: [box(3126, 3320, 850, 1210)], B: [box(2970, 3126, 880, 1210)] },
  { a: 'innothule', b: 'grobb', d: [666.11, -35, 2614.47], y: [-70, 20], A: [box(590, 690, 2690, 2751)], B: [box(590, 690, 2751, 2890)] },
  { a: 'feerrott', b: 'oggok', d: [-905, 57, -2072], y: [30, 130], A: [box(-935, -770, -1760, -1676)], B: [box(-935, -770, -1676, -1603)] },
  // The Temple of Cazic-Thule: the winding passages of the two files lie side by side, with floor and ceiling at one height, but each has a wall where the other goes on. Only that wall goes.
  { a: 'feerrott', b: 'cazicthule', d: [152, 47.9, 1496], y: [40, 62], A: [box(69, 73, 1498.7, 1518.7)], B: [box(67, 69, 1498.7, 1518.5)] },
  { a: 'nektulos', b: 'lavastorm', sky: true, d: [-491.35, 0, -5226.23], y: [-120, 130], A: [box(-740, -190, -3420, -3100)], B: [box(-740, -190, -3100, -2790)] },
  { a: 'ecommons', b: 'nektulos', sky: true, d: [-1289.22, 0, -4253.06], y: [-60, 215], A: [box(-900, -540, -1920, -1535)], B: [box(-1010, -540, -1535, -1255)] },
  { a: 'butcher', b: 'cauldron', sky: true, d: [599.16, -469.34, 5801.12], y: [-20, 165], A: [box(225, 385, 2944, 3030)], B: [box(170, 525, 2800, 2944)] },
  /* far: laid corner on corner Lesser Faydark and Mistmoore would lie over Dagnor's Cauldron. So each zone keeps all of the winding way as it has it, and passes.mjs leads on from the one to the other */
  { a: 'butcher', b: 'gfaydark', sky: true, far: true, d: [5768.47, 0, -331.21], y: [-20, 165], A: [], B: [], K: [box(2990, 3245, 1080, 1360)], Kb: [box(2995, 3245, 1080, 1360)] },
  { a: 'burningwood', b: 'frontiermtns', d: [8918.89, 434.11, 466.02], y: [-80, 60], A: [[[4545, 2600], [4680, 2600], [4680, 2800], [4572, 2800], [4545, 2740]], box(4680, 5160, 2600, 3130)], B: [box(4545, 4685, 2800, 2995)] /* zones.mjs has it go downhill */ },
  { a: 'tox', b: 'erudnext', d: [-481.5, -.5, -4111], y: [-70, 20], A: [box(-345, -180, -2645, -2555)], B: [box(-345, -150, -2555, -2480)] /* zones.mjs has it go downhill */ },
  { a: 'tox', b: 'paineel', d: [532.5, -45, 3518], y: [-70, 20], A: [box(270, 480, 2622, 2720)], B: [box(270, 520, 2480, 2622)] /* the city lies further south, zones.mjs has the tunnel run on to it */ },
  { a: 'qeytoqrg', b: 'qrg', d: [28.57, -6.59, -5813.27], y: [-40, 60], A: [box(-225, -50, -5250, -5200)], B: [box(-225, -50, -5200, -5120)] },
  { a: 'qey2hh1', b: 'qeytoqrg', sky: true, d: [-2570.7, -2.66, 1133.19], y: [-30, 170], A: [box(-720, -84, -560, 400), box(-1325, -720, -310, 0)], B: [box(-84, 640, -560, 400), box(640, 1180, -165, 147)] },
  { a: 'everfrost', b: 'halas', d: [-448.31, 0, -4432.19], y: [-40, 80], A: [box(-560, -330, -3880, -3748)], B: [box(-480, -330, -3748, -3620)] },
  { a: 'beholder', b: 'eastkarana', d: [-1640.92, 21, 4763.79], y: [-120, 300], A: [box(-200, 900, 1180, 2700)], B: [box(-60, 1200, -1200, 1180)] },
  { a: 'gfaydark', b: 'lfaydark', sky: true, d: [-86.25, 0, 4806.94], y: [-60, 175], A: [box(985, 1180, 2630, 2800)], B: [box(985, 1180, 2496, 2630)] },
  { a: 'lfaydark', b: 'steamfont', sky: true, K: [box(2090, 2196, -1230, -860)], d: [4397.38, 108.47, -334.31], y: [-60, 260], A: [box(2196, 2400, -1240, -860)], B: [box(1980, 2196, -1240, -860)] },
  /* the winding way through the hedge between the two halves of Felwithe: the copies lie 8 ft beside each other, but not in its middle leg, and there the one ends and the other begins */
  { a: 'felwithea', b: 'felwitheb', d: [-112, 0, -104], y: [-20, 6], A: [box(660, 740, -420, -345)], B: [box(660, 740, -345, -280)] },
  { a: 'lakerathe', b: 'southkarana', d: [0, 0, -12944], y: [-60, 110], A: [box(-1400, -1100, -4600, -4376)], B: [box(-1360, -1080, -4376, -3960)] },
];
/** the pieces a zone leaves out: {p: its outline, y: [from, to]} in its own coordinates */
export const left = (z) => JOINTS.flatMap((j) => j.a === z ? j.A.map((p) => ({ p, y: j.y, soft: soft(j) })) : j.b === z ? j.B.map((p) => ({ p: p.map(([x, k]) => [x - j.d[0], k - j.d[2]]), y: j.y.map((v) => v - j.d[1]), soft: soft(j) })) : []); const soft = (j) => j.sky && ![j.a, j.b].some((z) => z === 'highpass' || z === 'eastkarana');
/** open to the sky, and so narrow that the land is too coarse for them: the pieces a zone keeps, drawn face by face as the client has them. K: when a keeps less than all that b leaves out; Kb: what of b's own way goes on like that */
export const gorges = (z) => JOINTS.filter((j) => j.sky).flatMap((j) => j.a === z ? (j.K || j.B).map((p) => ({ p, y: j.y })) : j.b === z ? [...j.A, ...(j.Kb || [])].map((p) => ({ p: p.map(([x, k]) => [x - j.d[0], k - j.d[2]]), y: j.y.map((v) => v - j.d[1]) })) : []);
/** does a spot lie on the line where the neighbour's half goes on? */
export const seam = (z, x, k) => (seams[z] ||= left(z).map((c) => sides(c.p))).some((s) => s.every(([a, b, d]) => a * x + b * k + d >= -.7)); const seams = {};
const sides = (p) => { let A = 0; for (let i = 0; i < p.length; i++) { const [a, b] = [p[i], p[(i + 1) % p.length]]; A += a[0] * b[1] - b[0] * a[1]; } const w = Math.sign(A); return p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l * w, nz = (b[0] - a[0]) / l * w; return [nx, nz, -(nx * a[0] + nz * a[1])]; }); };
export const within = (c, x, y, z) => { c.s ||= sides(c.p); return y > c.y[0] && y < c.y[1] && c.s.every(([a, b, d]) => a * x + b * z + d >= 0); };
/** takes those pieces out of the zone's surfaces, cutting the triangles that reach over the edge. high: at any height */
export function cut(z, meshes, inst, SKIP, high, N = [0, 0]) {
  const L = left(z); if (!L.length) return; if (TURN.has(z)) /* it is cut before it is turned */ for (const c of L) c.p = c.p.map(([x, k]) => [-x, -k]); for (const c of L) {
    if (N[0] || N[1]) c.p = c.p.map(([x, k]) => [x + N[0], k + N[1]]); c.s = sides(c.p); if (high && c.soft) c.s = c.s.map(([a, b, d]) => [a, b, d - 14]); /* the brims of both go a little way over each other, or a slit is left */ const x0 = Math.min(...c.p.map((p) => p[0])), x1 = Math.max(...c.p.map((p) => p[0])), z0 = Math.min(...c.p.map((p) => p[1])), z1 = Math.max(...c.p.map((p) => p[1]));
    for (const m of meshes) { const N = m.pmat.length, n0 = m.pos.length / 3, cw = m.col ? m.col.length / n0 : 0, add = { pos: [], uv: [], col: [], idx: [], pmat: [], solid: [] }; let gone = -1;
      for (let t = 0; t < N; t++) { if (m.mats[m.pmat[t]]?.gone) continue; const I = [0, 1, 2].map((q) => m.idx[t * 3 + q]), V = I.map((i) => [-m.pos[i * 3 + 1], m.pos[i * 3 + 2], -m.pos[i * 3]]); if (V.every((p) => p[0] <= x0) || V.every((p) => p[0] >= x1) || V.every((p) => p[2] <= z0) || V.every((p) => p[2] >= z1) || (!high && V.some((p) => p[1] < c.y[0] || p[1] > c.y[1]))) continue;
        // corners are written as shares of the three old ones
        let P = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; const keep = [], at = (w, k) => w[0] * V[0][k] + w[1] * V[1][k] + w[2] * V[2][k]; for (const [a, b, d] of c.s) { const D = P.map((w) => a * at(w, 0) + b * at(w, 2) + d), inn = [], out = []; for (let i = 0; i < P.length; i++) { const j = (i + 1) % P.length; if (D[i] >= -.01) inn.push(P[i]); if (D[i] <= .01) out.push(P[i]); if (D[i] > .01 && D[j] < -.01 || D[i] < -.01 && D[j] > .01) { const f = D[i] / (D[i] - D[j]), w = P[i].map((v, k) => v + (P[j][k] - v) * f); inn.push(w); out.push(w); } } if (out.length > 2 && D.some((v) => v < -.01)) keep.push(out); P = D.some((v) => v > .01) ? inn : []; if (P.length < 3) break; }
        if (P.length < 3) continue; if (gone < 0 && (gone = m.mats.findIndex((q) => q?.gone)) < 0) gone = m.mats.push({ gone: true, cls: { k: SKIP } }) - 1; const mat = m.pmat[t]; m.pmat[t] = gone;
        for (const poly of keep) { const o = n0 + add.pos.length / 3; for (const w of poly) for (const [k, n] of [['pos', 3], ['uv', 2], ...(cw ? [['col', cw]] : [])]) for (let e = 0; e < n; e++) add[k].push(w[0] * m[k][I[0] * n + e] + w[1] * m[k][I[1] * n + e] + w[2] * m[k][I[2] * n + e]); for (let k = 1; k < poly.length - 1; k++) { add.idx.push(o, o + k, o + k + 1); add.pmat.push(mat); if (m.solid) add.solid.push(m.solid[t]); } } }
      for (const k of ['pos', 'uv', 'col', 'idx', 'pmat', 'solid']) if (add[k].length) { const a = m[k]; if (Array.isArray(a)) a.push(...add[k]); else { const T = k === 'idx' && a.BYTES_PER_ELEMENT < 4 ? Uint32Array : a.constructor, b = new T(a.length + add[k].length); b.set(a); b.set(add[k], a.length); m[k] = b; } } }
    for (let i = inst.length - 1; i >= 0; i--) if (within(c, -inst[i].y, inst[i].z + 2, -inst[i].x)) inst.splice(i, 1); }
}
/** A ravine between two hills is a piece of the land: is this spot (own coordinates) on one, on its walls or on the brim above it? {to: the neighbour, w: 0 in one's own land, .5 on the line} */
const RIM = 120, away = (p, x, k) => { p.s ||= sides(p); if (p.s.every(([a, b, d]) => a * x + b * k + d >= 0)) return 0; let m = 1e9; p.forEach((a, i) => { const b = p[(i + 1) % p.length], ux = b[0] - a[0], uz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (k - a[1]) * uz) / (ux * ux + uz * uz))); m = Math.min(m, Math.hypot(x - a[0] - ux * t, k - a[1] - uz * t)); }); return m; };
const MADE = new Set(['highpass', 'eastkarana']); // crag.mjs draws these
export const lands = (z) => JOINTS.some((j) => j.sky && (j.a === z || j.b === z) && !MADE.has(j.a) && !MADE.has(j.b));
export function land(z, x, y, k) { let r = null, best = RIM; for (const j of JOINTS) { if (!j.sky || j.a !== z && j.b !== z || MADE.has(j.a) || MADE.has(j.b)) continue; const o = j.a === z ? [0, 0, 0] : j.d, X = x + o[0], Y = y + o[1], Z = k + o[2]; if (Y < j.y[0] - 40 || Y > j.y[1] + 40) continue; const d = Math.min(...[...(j.a === z ? j.far ? j.K : j.B : [...j.A, ...(j.Kb || [])])].map((p) => away(p, X, Z))); if (d > best) continue; best = d; const s = Math.min(...(j.a === z ? j.A : j.B).map((p) => away(p, X, Z))); r = { to: j.a === z ? j.b : j.a, w: .5 * Math.max(0, 1 - s / 90) }; } return r; }
