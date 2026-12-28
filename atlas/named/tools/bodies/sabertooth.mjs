// A great cat with sabres for teeth, as the Snowbeast of the Stonebrunt Mountains: the body of the panther, heavier in front, pale with dark
// spots and stripes, a stump of a tail and two long curved fangs.
import panther from './panther.mjs';
import { egg, limb, tube, smooth, noise, fbm } from '../sculpt.mjs';
export default () => {
  const B = panther(); B.name = 'sabertooth'; const by = (n) => B.pieces.find((p) => p.name === n), P = by('body'), H = by('head'), Te = by('teeth'); B.slots = { ...B.slots, fur: { c: '#a8987c', kind: 'hair', grain: 3.0 }, claw: { c: '#3a3028', kind: 'horn' }, nose: { c: '#6a3430', kind: 'wet' }, teeth: { c: '#e2d8bc', kind: 'bone' } };
  P.p = P.p.filter((q) => typeof q.bone !== 'function'); P.p.splice(P.p.findIndex((q) => q.op === 2), 0, { f: tube([[0, 2.98, -2.15], [0, 2.78, -2.52], [0, 2.50, -2.72]], [.17, .13, .05], { n: 10 }), bone: 'tail1', k: .10, op: 0 }, { f: egg([0, 2.95, .95], [.74, .92, .95]), bone: 'chest', k: .2, op: 0 }, { f: limb([0, 2.85, 1.05], [0, 3.25, 1.85], .62, .50), bone: 'neck', k: .2, op: 0 });
  const spot = (p) => { const n = noise(p[0] * 5.5 + 3, p[1] * 5.5, p[2] * 5.5), s = smooth(.66, .74, n), t = Math.pow(Math.abs(Math.sin(p[1] * 7 + 2.5 * noise(p[0] * 2, p[1] * 2, p[2] * 2))), 14) * smooth(1.7, 1.2, p[1]); return Math.max(s, t); };
  const coat = (hd) => (p) => { const v = .72 + .46 * fbm(p[0] * 2.4, p[1] * 2.4, p[2] * 2.4) + .20 * noise(p[0] * 12, p[1] * 12, p[2] * 4), be = smooth(2.45, 2.0, p[1]) * smooth(.5, .2, Math.abs(p[0])), st = hd ? Math.pow(Math.abs(Math.sin(p[2] * 13 + 4 * Math.abs(p[0]) + p[1] * 3)), 8) * smooth(.10, .22, Math.abs(p[0])) * smooth(3.3, 3.5, p[1]) * .8 : spot(p), w = hd ? smooth(3.42, 3.25, p[1]) : be; return [v * (1 + .25 * w) * (1 - .78 * st), v * (.94 + .32 * w) * (1 - .83 * st), v * (.82 + .45 * w) * (1 - .86 * st)]; }; P.paint = coat(0); H.paint = coat(1);
  // the sabres, from the upper jaw past the chin
  for (const q of [-1, 1]) { const o = [0, 3.45, 2.12], s = 1.5, L = (x, y, z) => [o[0] + x * s, o[1] + (y * Math.cos(.06) - z * Math.sin(.06)) * s, o[2] + (y * Math.sin(.06) + z * Math.cos(.06)) * s]; Te.add(tube([L(q * .092, -.06, .40), L(q * .108, -.24, .425), L(q * .106, -.42, .40), L(q * .096, -.60, .33)], [.054, .050, .036, .003], { n: 16, flat: [[1, 0, 0], .7] }), 'head'); } Te.tris = [2400, 420]; return B;
};
