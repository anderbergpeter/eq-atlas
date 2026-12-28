// A vampire maid of Castle Mistmoore: chalk white, with short white curls and fangs, a laced black bodice, a short black skirt, long dark stockings held
// by red bands, dark gloves and a gold belt. gear: `elf`, `fangs`.
import { add, sub, mul, norm, lerp, clamp, smooth, egg, limb, tube, ring } from '../sculpt.mjs';
import { lady, sweep, slippers, over, X, both } from './folkkit.mjs';
import { wear, front, belt, folds } from './wearkit.mjs';
export default () => {
  const B = lady('person-vampiress', { face: { ear: .75, point: .2, slant: .7, lip: 1.1 }, fangs: true, elf: .95, iris: [.55, .06, .04], make: { hollow: .34 }, lip: [.60, .16, .20], J: { knee: [.33, 1.86, .10], ankle: [.42, .30, -.04] }, slots: { skin: { c: '#aeb2be', kind: 'skin', grain: 2.6 }, hair: { c: '#ccced2', kind: 'hair' }, black: { c: '#101116', kind: 'cloth', grain: 1.4 }, sock: { c: '#23272f', kind: 'cloth', grain: 1.2 }, red: { c: '#8c1016', kind: 'cloth' }, gold: { c: '#b88428', kind: 'horn', rough: .35 }, leather: { c: '#17141a', kind: 'leather' } },
    hide: (p) => p[1] < 2.3 || (p[1] > 3.0 && p[1] < 4.5 && Math.abs(p[0]) < .42) }), J = B.J;
  sweep(B, { curly: 1, full: .97, brow: .25 });
  const D = B.piece('bodice', { cell: .021, slot: 'black', tris: [3200, 640], soft: .06 }); over(D, B.S, .026, (x, y, z) => Math.max(2.82 - y, y - 4.93 + (z > 0 ? .45 * Math.max(0, .15 - Math.abs(x)) : .05), Math.abs(x) - .47 - .4 * smooth(4.2, 3.6, y))); B.skirt(D, 3.62, (a) => 2.78 + .05 * Math.sin(a * 6), .365, .59, .022, .055, 12); D.paint = folds(12, .66, .6, .35);
  const Re = B.piece('red', { cell: .015, slot: 'red', tris: [1800, 340], k: 0 }); over(Re, B.S, .040, (x, y) => Math.max(Math.abs(y - 2.36) - .075, Math.abs(x) - .62)); for (let i = 0; i < 6; i++) { const y = 4.62 - i * .16, a = front(D, .055, y) + .006; Re.add(tube([[-.055, y, a], [.055, y - .10, a]], .010), 'chest').add(tube([[.055, y, a], [-.055, y - .10, a]], .010), 'chest'); } Re.paint = wear(6, .7, .6);
  const So = B.piece('stockings', { cell: .022, slot: 'sock', tris: [2600, 520], soft: .06 }); B.legs(So, .016); So.keep((x, y) => Math.max(y - 2.36, .25 - y)); So.paint = wear(4, .7, .6); slippers(B, 'leather', { top: .55 });
  const Gl = B.piece('gloves', { cell: .017, slot: 'sock', tris: [3000, 600], soft: .04, k: .02 }); both((q, z) => { const e = X(q, J.el), w = X(q, J.wr); const l = sub(w, e), L2 = l[0] ** 2 + l[1] ** 2 + l[2] ** 2; over(Gl, B.S, .020, (x, y, zz) => Math.max((.14 - ((x - e[0]) * l[0] + (y - e[1]) * l[1] + (zz - e[2]) * l[2]) / L2) * .9, .58 - q * x)); }); Gl.paint = wear(5, .7, .6);
  const G = B.piece('gold', { cell: .014, slot: 'gold', tris: [1600, 300], k: 0 }); belt(G, 3.62, .385, .045, .022, .96, { dip: .08 }); G.add(egg([0, 3.55, .385], [.070, .060, .035]), 'root', .01).add(tube([[-.13, 5.20, .03], [-.11, 5.10, .15], [0, 5.02, .215], [.11, 5.10, .15], [.13, 5.20, .03]], .014, { n: 12 }), 'chest'); G.paint = wear(6, .8, .5);
  return B;
};
