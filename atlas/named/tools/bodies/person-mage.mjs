// A dark elf who works magic, as Trazdon in Najena: a long dark blue robe with red bands down the front and along the wide sleeves, a sash, and short hair. gear: `elf`.
import { add, sub, mul, norm, lerp, clamp, smooth, egg, limb, tube, ring } from '../sculpt.mjs';
import { man, sweep, over, X, both } from './folkkit.mjs';
import { fb, wear, front, belt, boots, robe, folds, sleeve, creases } from './wearkit.mjs';
import { ROBED } from './stancekit.mjs';
export default () => {
  const B = man('person-mage', { pose: ROBED, face: { ear: .85, point: .2, cheek: 1.2, brow: 1.1, slant: .5, jaw: .88, nose: 1.0, noseW: .82, gaunt: .4, open: .018 }, elf: 1.05, iris: [.62, .10, .08], make: { brows: .3, hollow: .5 }, lip: [.8, .7, .8], curl: [.35, .45], J: { el: [.90, 4.14, -.06], wr: Object.assign([1.06, 3.34, .46], { R: [-1.06, 3.34, .46] }) }, slots: {
    skin: { c: '#24425e', kind: 'flesh', grain: 2.6 }, hair: { c: '#a8a294', kind: 'hair' }, robe: { c: '#14142c', kind: 'cloth', grain: 1.7 }, trim: { c: '#8c0e10', kind: 'cloth', grain: 1.7 }, sash: { c: '#8c0e10', kind: 'cloth', grain: 1.4 }, leather: { c: '#15110f', kind: 'leather' }, gold: { c: '#a87c2c', kind: 'horn', rough: .4 } },
    hide: (p) => p[1] < 5.1 && !(Math.abs(p[0]) > .79 && p[1] < 3.7) }), J = B.J;
  sweep(B, { back: 0, brow: .24 });
  const R = B.piece('robe', { cell: .027, slot: 'robe', tris: [7600, 1500], soft: .07 }); over(R, B.S, .050, (x, y, z) => Math.max(2.9 - y, y - 5.60 + (z > 0 ? 1.2 * Math.max(0, .15 - Math.abs(x)) : 0), Math.abs(x) > .74 ? 4.0 - y : -1)); robe(R, { y1: 3.92, y0: .10, w: [.48, .80], d: [.38, .68], z: -.02, folds: .045, n: 11, th: .024 }); both((q, z) => { const s = X(q, J.sh), e = X(q, J.el), w = X(q, J.wr); R.add(limb(add(s, [q * -.05, .02, 0]), e, .235, .200), 'uarm' + z, .10); sleeve(R, lerp(s, e, .80), lerp(e, w, .86), .200, .285, 'farm' + z, .020, .10); }); R.paint = folds(11, .62, .62, .32); R.uv = (p) => [Math.atan2(p[0], p[2]) * 1.2, p[1]];
  creases(R, B, .034);
  // the bands: one down the middle, one at each side, and round the sleeves and the hem
  const T = B.piece('bands', { cell: .021, slot: 'trim', tris: [6400, 1200], soft: .05, k: 0 }); T.add((x, y, z) => { const d = R.d(x, y, z); if (z < 0 || d > .3) return Math.max(d, .1); const m = Math.abs(x) - (y > 3.7 ? .085 : .100), s = Math.abs(Math.abs(x) - .30 - .13 * smooth(3.6, .3, y)) - .045, h = y - .28; return Math.max(d - .014, Math.min(m, y < 3.75 ? s : 1, h) * .9, y - 5.36); }, (x, y) => { const c = smooth(3.7, 4.5, y), t = (1 - c) * smooth(3.4, 2.0, y) * .8, s = clamp(x + .5); return { chest: c, root: 1 - c - t, shinL: t * s, shinR: t * (1 - s) }; }, 0); both((q, z) => { const e = X(q, J.el), w = X(q, J.wr), d = norm(sub(w, e)), c = add(lerp(e, w, .85), [0, -.075, 0]); T.add(ring(c, d, .290, .032), 'farm' + z); }); T.paint = folds(11, .7, .5, .22);
  const G = B.piece('studs', { cell: .013, slot: 'gold', tris: [1600, 300], k: 0 }); for (let i = 0; i < 5; i++) { const y = 5.02 - i * .27; G.add(egg([0, y, front(T, 0, y) + .008], [.052, .052, .026]), y > 4.3 ? 'chest' : 'spine'); } G.add(tube([[-.22, 5.52, .02], [-.16, 5.44, .20], [0, 5.36, .30], [.16, 5.44, .20], [.22, 5.52, .02]], .026, { n: 12 }), 'chest'); G.paint = wear(6, .8, .5);
  const Sa = B.piece('sash', { cell: .019, slot: 'sash', tris: [2000, 400], k: 0 }); belt(Sa, 3.86, .465, .085, .030, .90); for (const q of [-1, 1]) Sa.add(limb([.16 + .05 * q, 3.80, .47], [.18 + .10 * q, 2.72 + .10 * q, .60], .055, .085, [[0, 0, 1], .28]), 'root'); Sa.paint = folds(23, .6, .6, .3);
  const Bo = B.piece('boots', { cell: .023, slot: 'leather', tris: [1200, 260], soft: .05, k: .04 }); boots(Bo, B, { top: .8, r: [.14, .125], L: .92, toe: [.125, .085, .21] }); Bo.paint = wear(5, .7, .6);
  return B;
};
