// A lion of the plains of Karana, as the young one in the pen in South Qeynos: the body of the panther, tan with a pale belly, a dark tuft on the tail and a
// brown mane round the head and down the breast. Without `mane` a lioness.
import panther from './panther.mjs';
import { add, sub, mul, norm, egg, tube, smooth, noise, fbm } from '../sculpt.mjs';
export default () => {
  const B = panther(); B.name = 'lion'; const by = (n) => B.pieces.find((p) => p.name === n), P = by('body'), H = by('head');
  B.slots = { ...B.slots, fur: { c: '#8a6236', kind: 'hair', grain: 3.2 }, claw: { c: '#3a3028', kind: 'horn' }, nose: { c: '#4a2420', kind: 'wet' }, eye: { c: '#b07c1c', kind: 'wet' }, whisker: { c: '#b4b0a8', kind: 'bone' }, mane: { c: '#3a2010', kind: 'hair', grain: 2.6 } }; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i]));
  const coat = (hd) => (p) => { const x = Math.abs(p[0]), v = .74 + .40 * fbm(p[0] * 2.4, p[1] * 2.4, p[2] * 2.4) + .16 * noise(p[0] * 12, p[1] * 12, p[2] * 4), w = hd ? Math.max(smooth(3.40, 3.22, p[1]), .8 * smooth(.10, .17, x) * smooth(.33, .25, x) * smooth(3.66, 3.72, p[1]) * smooth(3.88, 3.80, p[1])) : smooth(2.40, 2.05, p[1]) * smooth(.42, .22, x) * (p[2] > -2.4 ? 1 : 0), t = !hd && p[2] < -2.6 ? smooth(4.15, 4.5, p[1]) : 0; return [1, .98, .92].map((c, i) => v * (c + ([1.5, 1.6, 1.75][i] - c) * w) * (1 - .8 * t)); };
  P.paint = coat(0); H.paint = coat(1);
  P.p.splice(P.p.findIndex((q) => q.op === 2), 0, { f: egg([.25, 4.62, -3.05], [.12, .22, .12]), bone: 'tail2', k: .06, op: 0 });
  // locks that lie back from the face, in rows, longer down the breast
  const M = B.piece('mane', { cell: .030, slot: 'mane', tris: [9000, 1700], soft: .10, k: .07, part: 'mane' }), bone = (x, y, z) => { const a = smooth(2.05, 1.55, z), b = smooth(1.35, .85, z); return { head: 1 - a, neck: a * (1 - b), chest: a * b }; };
  M.add(egg([0, 3.36, 1.62], [.50, .56, .44]), bone, 0).add(egg([0, 3.02, 1.32], [.50, .66, .48]), bone, .15).cut(egg([0, 3.42, 2.36], [.31, .36, .50]), .04);
  [[1.98, .36, .43, 15], [1.76, .45, .54, 17], [1.50, .50, .62, 17], [1.24, .49, .68, 15]].forEach(([z, rx, ry, n], r) => { const cy = 3.42 - .13 * r; for (let i = 0; i < n; i++) { const a = (i + .5 * (r & 1)) / n * 6.2832, d = [Math.sin(a), Math.cos(a)], low = smooth(.2, -1, d[1]), l = .30 + .22 * low + .10 * noise(i * 3, r * 5, 1), b = [d[0] * rx * .86, cy + d[1] * ry * .86, z]; M.add(tube([b, add(b, [d[0] * l * .42, d[1] * l * .42, -.08]), add(b, [d[0] * l * .52, d[1] * l * .62 - .10 * (1 - low), -.30 - .10 * r])], [.115, .100, .012], { n: 8 }), bone, .05); } });
  M.paint = (p) => { const v = .60 + .62 * fbm(p[0] * 5, p[1] * 5, p[2] * 3), f = smooth(1.75, 2.15, p[2]); return [v * (1 + 1.3 * f), v * (1 + 1.1 * f), v * (1 + .7 * f)]; };
  return B;
};
