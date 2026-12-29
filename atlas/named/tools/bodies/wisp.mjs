// A will-o'-the-wisp: no body at all, only a star of thin rays of light round a bright middle, that hangs in the air over its spot.
import { Body, add, mul, norm, lerp, ball, limb, noise } from '../sculpt.mjs';
export default () => {
  const C = [0, 9.0, 0], rig = { root: [null, C], raysA: ['root', C], raysB: ['root', C] }, B = new Body('wisp', rig, { light: { c: '#1c7c84', kind: 'glow' }, core: { c: '#c8ffff', kind: 'glow' } }); B.reach = 12; B.far = .10; B.farTris = 520; B.aoR = .01; B.angle = .8;
  const N = 34, dirs = Array.from({ length: N }, (_, i) => { const y = 1 - (i + .5) * 2 / N, a = i * 2.39996, r = Math.sqrt(1 - y * y); return [r * Math.cos(a), y, r * Math.sin(a)]; });
  for (const [k, b] of [[0, 'raysA'], [1, 'raysB']]) { const P = B.piece(b, { cell: .022, slot: 'light', tris: [4600, 1100], k: .02, soft: .03 }); dirs.forEach((d, i) => { if (i % 2 !== k) return; const L = 1.35 + 1.25 * noise(i * 3.7 + .5, 2.5, .5) ** 1.2, m = add(C, mul(d, L * .38)), e = add(C, mul(d, L)), s = norm([d[2], .2, -d[0]]); P.add(limb(C, m, .030, .085, [s, .30]), b).add(limb(m, e, .085, .016, [s, .30]), b); }); P.paint = (p) => { const r = Math.hypot(p[0] - C[0], p[1] - C[1], p[2] - C[2]), v = .55 + 1.6 * Math.exp(-r * 1.7); return [v * .75, v, v]; }; }
  const K = B.piece('core', { cell: .022, slot: 'core', tris: [700, 160], k: 0 }); K.add(ball(C, .17), 'root'); K.paint = () => [1.2, 1.2, 1.2]; return B;
};
