// The women of the ogres: the same great body with a bosom, a softer face and black hair to the ears. gear: `tunic` (a shift with a deep neck, as Zarchoomi), `hide` (a vest of
// rolls of hide, open over the belly, as Marda), `mesh` (a dark shirt of rings, as Bozlum). None: the shops of Oggok, a dress of rough cloth in two wide straps, bare between them.
import { ogre } from './ogre.mjs';
import { smooth, noise } from '../sculpt.mjs';
import { wear } from './wearkit.mjs';
import { X, both } from './giantkit.mjs';
export default () => ogre('ogress', { lady: true, J: { sh: [1.04, 3.90, .04], el: [1.44, 3.02, -.06], wr: Object.assign([1.50, 2.22, .24], { R: [-1.49, 2.24, .34] }) }, body: { headS: 1.14, head: [0, 4.74, .42] }, face: { cran: [.290, .300, .340], wide: 1.22, jaw: 1.10, chin: 1.05, brow: .55, slant: .35, eye: .052, open: .0215, noseL: .40, noseW: 1.15, muz: 1.2, mouth: .135, down: .020, lip: 1.55, gaunt: 0, tusk: .35, tuskX: .8, sharp: .4, clench: .35, ear: .08 },
  more(B, S, { over, hang, creased, tint, rag, thongs, Tr, Ar, H, loc, ALL }) {
    const T = B.T, J = B.J, part = '!' + ALL, h = B.piece('hair', { cell: .019, slot: 'hair', tris: [4200, 800], soft: .05, k: .03 });
    over(h, H, .040 * T.s, (x, y, z) => { const l = loc([x, y, z]), a = Math.abs(l[0]), f = smooth(-.05, .16, l[2]); return Math.max(f * (.225 + .10 * smooth(.16, 0, a) * 0 - .42 * smooth(.20, .32, a)) - (1 - f) * .30 - l[1], a - .5) * T.s; }); h.add(T.egg([0, .20, -.10], [.300, .285, .345]), 'head', .06 * T.s).cut(T.egg([0, -.06, .36], [.245, .270, .30]), .03); for (let i = 0; i < 13; i++) { const u = i / 12 * 2 - 1; h.add(T.tube([[u * .10, .46, .06], [u * .19, .36, .25], [u * .235, .235 - .03 * u * u, .305]], [.03, .045, .010], { n: 9 }), 'head', .02); }
    h.warp = (x, y, z, d) => Math.abs(d) < .1 ? .014 * Math.sin(Math.atan2(x, z - .4) * 46 + 4 * noise(x * 4, y * 2, z * 4)) : 0; h.paint = wear(8, .55, .9);
    // the dress of the shops: two wide straps, bare between them down to the waist, and a ragged skirt to the thigh
    const cut = (x, z) => { const a = Math.abs(x); return z > 0 ? 2.62 + 2.5 * smooth(.20, .66, a) : 3.62 + 1.1 * smooth(.30, .58, a); }, w = (y) => .80 + .48 * smooth(3.40, 2.70, y);
    const P = creased(B.piece('dress', { cell: .026, slot: 'cloth', tris: [6400, 1240], soft: .05, part }), 9, .014); over(P, Tr, .055, (x, y, z) => Math.max(2.10 - y, y - cut(x, z), Math.abs(x) - w(y)));
    tint(P, (p) => { const a = Math.abs(p[0]), e = Math.min((cut(p[0], p[2]) - p[1]) * .7, w(p[1]) - a + (p[1] < 2.9 ? .3 : 0)) + .08 * (noise(p[0] * 13, p[1] * 5, p[2] * 9) - .5), k = (.42 + .75 * smooth(0, .18, e)) * (.80 + .36 * noise(p[0] * 4, p[1] * 5, p[2] * 4)); return [k * 1.05, k * .96, k * .72]; });
    const K = creased(B.piece('dress-skirt', { cell: .027, slot: 'cloth', tris: [4800, 940], soft: .06, part }), 10, .022); hang(K, .070, 2.36, rag(1.58, .07, 5)); tint(K, (p) => { const k = (.62 + .36 * noise(p[0] * 4, p[1] * 5, p[2] * 4)) * (.55 + .45 * smooth(1.56, 1.80, p[1])); return [k * 1.05, k * .90, k * .62]; });
    const C = B.piece('arm-straps', { cell: .019, slot: 'strap', tris: [3200, 620], soft: .04, part }); both((q) => { thongs(C, Ar, X(q, J.sh), X(q, J.el), [.66], .045, .050); thongs(C, Ar, X(q, J.el), X(q, J.wr), [.60, .74, .88], .048, .050); }); C.paint = wear(5, .9, .7);
  } });
