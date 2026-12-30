// A manticore of the Eastern Wastes: a lion the colour of dry grass with an angry red face, and in place of the tail that of a scorpion, red links
// that rise behind it and bend forward over its back.
import lion from './lion.mjs';
import { add, sub, mul, egg, limb, tube, frame, lerp, smooth, fbm } from '../sculpt.mjs';
export default () => {
  const B = lion(); B.name = 'manticore'; const by = (n) => B.pieces.find((p) => p.name === n), P = by('body'), H = by('head'), M = by('mane'); B.reach = 8; M.part = 'body';
  B.slots = { ...B.slots, fur: { c: '#4a3c1a', kind: 'hair', grain: 3.2 }, mane: { c: '#1a170a', kind: 'hair', grain: 2.6 }, tail: { c: '#3e140a', kind: 'horn', rough: .4 }, sting: { c: '#1c0c08', kind: 'horn', rough: .3 } }; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i]));
  P.p = P.p.filter((q) => typeof q.bone !== 'function' && q.bone !== 'tail2');
  const hp = H.paint; H.paint = (p, n, c) => { const v = hp(p, n, c), r = smooth(2.10, 2.35, p[2]) * smooth(.34, .22, Math.abs(p[0])); return [v[0] * (1 + .25 * r), v[1] * (1 - .60 * r), v[2] * (1 - .45 * r)]; };
  const A = [[0, 2.98, -2.10], [0, 3.10, -2.62], [0, 3.52, -3.00], [0, 4.08, -3.12], [0, 4.62, -2.96], [0, 5.02, -2.58], [0, 5.12, -2.14]], bone = (i) => i < 1 ? 'root' : i < 3 ? 'tail1' : 'tail2', L = B.piece('links', { cell: .026, slot: 'tail', tris: [6000, 1200], soft: .04, k: .02 }), S = B.piece('sting', { cell: .018, slot: 'sting', tris: [800, 180], k: .02 });
  for (let i = 0; i < 6; i++) { const a = A[i], b = A[i + 1], r = .30 - .012 * i, d = sub(b, a), l = Math.hypot(...d); L.add(egg(lerp(a, b, .5), [r, l * .60, r], frame(d)), bone(i), .01).add(limb(a, b, r * .66, r * .62), bone(i), .02); for (let k = 0; k < 6; k++) { const w = k / 6 * 6.283 + .5, s = frame(d), o = add(mul(s[0], Math.cos(w) * r * .74), mul(s[2], Math.sin(w) * r * .74)); L.add(limb(add(lerp(a, b, .16), mul(o, .9)), add(lerp(a, b, .84), mul(o, .9)), .055), bone(i), .03); } }
  L.add(egg([0, 4.98, -1.88], [.27, .30, .30]), 'tail2', .03); L.paint = (p) => { const s = Math.min(...A.map((t) => Math.hypot(...sub(p, t)))), v = (.70 + .5 * fbm(p[0] * 4, p[1] * 4, p[2] * 4)) * (1 - .45 * smooth(.32, .20, s)); return [v, v, v]; };
  S.add(tube([[0, 4.86, -1.72], [0, 4.62, -1.52], [0, 4.28, -1.56]], [.150, .095, .005], { n: 12 }), 'tail2'); S.paint = () => [1, 1, 1]; return B;
};
