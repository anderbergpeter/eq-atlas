// A succulent of the Overthere, the spiked and the thorny: a cactus that walks. A tall ribbed trunk on a foot of thick roots, arms that bend up at the
// elbow, buds beside them, and a crown of small shoots. The ribs carry rows of thorns.
import { Body, add, sub, mul, norm, lerp, smooth, ball, egg, limb, tube, frame, noise } from '../sculpt.mjs';
import { fb } from './wearkit.mjs';
export default () => {
  const TR = [[0, -.1, 0], [.02, 1.6, .02], [-.03, 3.4, -.02], [.02, 5.0, .02], [.0, 6.5, .0]], R = [.80, .66, .60, .55, .42];
  // arms: from, elbow, up to; radius
  const AR = [['armL', [.45, 3.15, .05], [1.30, 3.10, .15], [1.42, 4.35, .10], .30], ['armR', [-.45, 4.10, .0], [-1.02, 4.25, .10], [-1.10, 5.70, .0], .30], ['budR', [-.50, 1.95, .15], [-1.00, 1.95, .25], [-1.05, 2.65, .22], .19], ['budL', [.25, 2.20, .48], [.42, 2.20, .85], [.45, 2.75, .90], .17], ['back', [-.10, 3.0, -.45], [-.20, 3.05, -.95], [-.22, 3.95, -1.0], .23]];
  const TOP = [[.28, 6.35, .05, .62, 7.25, .15], [-.30, 6.35, .05, -.70, 7.05, .05], [.05, 6.45, -.20, .15, 7.30, -.40], [-.05, 6.4, .25, -.12, 7.0, .50]], RT = Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283 + .3, l = 1.25 + .22 * Math.sin(i * 2.3); return [[Math.sin(a) * .45, .45, Math.cos(a) * .45], [Math.sin(a) * .95, .36, Math.cos(a) * .95], [Math.sin(a + .15) * l, .06, Math.cos(a + .15) * l]]; });
  const rig = { root: [null, [0, .4, 0]], spine: ['root', [0, 1.6, 0]], chest: ['spine', [0, 3.4, 0]], head: ['chest', [0, 5.2, 0]] }; for (const [n, a, b] of AR) rig[n] = [a[1] > 2.5 ? 'chest' : 'spine', a];
  const B = new Body('succulent', rig, { green: { c: '#4c6236', kind: 'skin', grain: 1.4 }, thorn: { c: '#b0a478', kind: 'horn' }, bark: { c: '#54502e', kind: 'bark' } }); B.reach = 9; B.far = .13; B.farTris = 460; B.aoR = .5; B.angle = .8;
  const trunkBone = (x, y) => { const a = smooth(1.0, 2.2, y), b = smooth(2.8, 4.0, y), c = smooth(4.8, 5.6, y); return { root: 1 - a, spine: a * (1 - b), chest: a * b * (1 - c), head: a * b * c }; };
  /** a ribbed stem: n ribs round the path */
  const stem = (pts, rs, n, deep) => { const t = tube(pts, rs, { n: 26 }), seg = pts.slice(1).map((b, i) => [pts[i], b]); return (x, y, z) => { const d = t(x, y, z); if (d > .3) return d; let best = 9, ang = 0; for (const [a, b] of seg) { const u = sub(b, a), l2 = u[0] ** 2 + u[1] ** 2 + u[2] ** 2, k = Math.max(0, Math.min(1, ((x - a[0]) * u[0] + (y - a[1]) * u[1] + (z - a[2]) * u[2]) / l2)), p = sub([x, y, z], lerp(a, b, k)), m = Math.hypot(...p); if (m < best) { best = m; const f = frame(u); ang = Math.atan2(p[0] * f[0][0] + p[1] * f[0][1] + p[2] * f[0][2], p[0] * f[2][0] + p[1] * f[2][1] + p[2] * f[2][2]); } } return d + deep * (.6 - Math.abs(Math.cos(ang * n / 2)) * 1.2); }; };
  const P = B.piece('trunk', { cell: .034, slot: 'green', tris: [16000, 3000], soft: .05, k: .05 }); P.add(stem(TR, R, 13, .085), trunkBone, 0); for (const [n, a, b, c, r] of AR) P.add(stem([a, lerp(a, b, .6), add(lerp(a, b, .95), [0, .12, 0]), lerp(b, c, .4), c], [r * .85, r * .95, r, r, r * .62], 8, r * .14), n, .06); TOP.forEach((t) => P.add(stem([[t[0], t[1] - .25, t[2]], [lerp1(t[0], t[3], .8), lerp1(t[1], t[4], .4), lerp1(t[2], t[5], .8)], [t[3], t[4], t[5]]], [.17, .15, .06], 6, .02), 'head', .05));
  for (const r of RT) P.add(stem(r, [.30, .22, .05], 6, .03), 'root', .14); P.keep((x, y) => -y, 0); P.warp = (x, y, z, d) => Math.abs(d) < .15 ? .022 * (noise(x * 4, y * 4, z * 4) - .5) : 0;
  P.paint = (p, n) => { const v = .62 + .6 * fb(p, 3), w = smooth(1.0, .1, p[1]), y = smooth(.5, .8, noise(p[0] * 5, p[1] * 3, p[2] * 5)) * .30; return [v * (1 + .5 * y + .25 * w), v * (1 + .25 * y - .08 * w), v * (1 - .1 * w)]; };
  // the thorns, in rows along the ribs; each is put on the surface that is really there
  const T = B.piece('thorns', { cell: .016, slot: 'thorn', tris: [9000, 1500], k: 0 }), out = (c, d, far) => { for (let t = far; t > 0; t -= .01) if (P.d(c[0] + d[0] * t, c[1] + d[1] * t, c[2] + d[2] * t) < 0) return add(c, mul(d, t)); return null; };
  const spike = (c, d, far, b, l) => { const p = out(c, d, far); if (p) T.add(limb(sub(p, mul(d, .03)), add(p, add(mul(d, l), [0, l * .25, 0])), .022, .003), b, 0); };
  for (let i = 0; i < 12; i++) for (let k = 0; k < 9; k++) { const y = .95 + k * .62 + (i % 2) * .30, a = i / 13 * 6.283 * (13 / 12); spike([0, y, 0], [Math.sin(a), 0, Math.cos(a)], .95, () => trunkBone(0, y), .20); } for (const [n, a, b, c, r] of AR) for (let k = 0; k < 5; k++) for (let i = 0; i < 5; i++) { const an = i / 5 * 6.283 + k; spike(lerp(add(b, [0, .15, 0]), c, k / 4.6), [Math.sin(an), 0, Math.cos(an)], r * 1.7, n, .13); }
  T.paint = (p) => { const v = .7 + .6 * fb(p, 5); return [v, v, v]; };
  return B;
};
const lerp1 = (a, b, t) => a + (b - a) * t;
