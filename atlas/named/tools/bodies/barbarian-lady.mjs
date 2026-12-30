// The women of Halas: taller and stronger than other women. What they wear is gear, after what the game shows on them:
// `top` (green, a low square neck, sleeves to the elbow, laced), `skirt` (short, of dark hide) and `belt`: those who keep shops;
// `wrap` (a band over the breast), `rings` round the upper arms and `tartan` (a pleated kilt): the others;
// `leather` (studded, with caps on the shoulders), `cuirass` (hammered plates), `greaves` (with discs on the knees), `trews` (trousers), `edge` (gold round the neck and the hem of the top);
// `shoes` or `boots`; `paint` on half the face; hair `long`, `bob`, `fringe`, and a `net` over it.
import { sub, mul, norm, lerp, clamp, smooth, egg, limb, tube } from '../sculpt.mjs';
import { townswoman } from './townswoman.mjs';
import { over, slippers, X, both } from './folkkit.mjs';
import { fb, wear, front } from './wearkit.mjs';
import { kit, cloth, layers, bands, strip } from './dresskit.mjs';
import { GRACE } from './stancekit.mjs';
export default () => {
  const B = strip(townswoman('barbarian-lady', { pose: GRACE, body: { w: .66, headS: .84, head: [0, 5.84, .06], full: .85 }, J: { sh: [.43, 5.07, -.04], el: Object.assign([.72, 4.14, -.12], { R: [-.70, 4.13, -.14] }), wr: Object.assign([.88, 3.30, .20], { R: [-.84, 3.30, .24] }), hip: [.235, 3.40, 0] }, face: { jaw: 1.06, cheek: 1.08 } }), ['long', 'bob', 'fringe', 'elf', 'bare'], {
    top: { c: '#26491a', kind: 'cloth', grain: 1.8 }, skirt: { c: '#33221a', kind: 'leather', grain: 1.8 }, tartan: { c: '#6e1410', kind: 'cloth', grain: 1.8 }, hide: { c: '#54331a', kind: 'leather', grain: 2.4 }, belt: { c: '#4a3018', kind: 'leather', grain: 3 }, gold: { c: '#b88c3a', kind: 'metal', rough: .36 }, steel: { c: '#6e5c3c', kind: 'horn', rough: .38 }, shoe: { c: '#3e2212', kind: 'leather', grain: 3 }, paint: { c: '#8a2018', kind: 'skin', grain: 2.6 } });
  const K = kit(B), S = B.S, J = B.J, T = B.T, sq = (low, w) => (x, z) => z > 0 && Math.abs(x) < w + .03 ? low + 6 * Math.max(0, Math.abs(x) - w) : 5.24;
  // ---------- the green top ----------
  const Tp = K.top('top', 'top', 'top', { g: .036, y0: 3.62, sleeve: .96, neck: sq(4.76, .22), crease: .020, puff: [.135, .138], paint: layers(cloth(.62, .62), (p) => 1 - .5 * smooth(.012, .004, Math.abs(p[0])) * (p[2] > 0 ? 1 : 0)) });
  const La = K.piece('lacing', 'shoe', 'top', { cell: .010, tris: [1300, 240], k: 0 }); K.laces(La, Tp, 4.62, .105, 5, .045);
  const Ed = K.piece('edge', 'gold', 'edge', { cell: .013, tris: [2600, 480], k: 0, paint: wear(6, .8, .5) }), nk = sq(4.76, .22); K.on(Ed, Tp, .012, (x, y, z) => Math.max(z < .02 ? .1 : -1, Math.min(Math.abs(y - nk(x, z) + .035) - .030, Math.max(Math.abs(Math.abs(x) - .245) - .022, 4.74 - y)), Math.abs(x) - .30, K.arm(x, y, z))); K.ring(Ed, 'arm', .90, .032, .070);
  // ---------- the band over the breast and the rings ----------
  const Wr = K.top('wrap', 'hide', 'wrap', { g: .030, y0: 4.40, neck: (x) => 4.86 - .04 * Math.cos(x * 9), paint: layers(cloth(.62, .62, 5), bands(.12, .14, .4, .012)) });
  const Ri = K.piece('rings', 'hide', 'rings', { cell: .015, tris: [1700, 340], k: 0, paint: wear(5, .7, .5) }); K.ring(Ri, 'arm', .42, .045, .022); K.ring(Ri, 'arm', 1.72, .085, .022);
  // ---------- skirt and kilt ----------
  const Sk = K.skirt('skirt', 'skirt', 'skirt', { y1: 3.80, y0: 2.42, w: [.36, .545], d: [.275, .425], pow: .55, folds: .014, paint: layers(cloth(.62, .60, 4), bands(.115, .20, .42, .03)) });
  const Ta = K.kilt('tartan', 'tartan', 'tartan', { y0: 2.36, R: [.355, .54] });
  const all = [Sk, Ta, Tp], Be = K.piece('belt', 'belt', 'belt', { cell: .017, tris: [2000, 380], k: 0, paint: wear(5, .66, .6) }); K.girdle(Be, all, .030, .028, 3.66, 3.88); const Bu = K.piece('buckle', 'gold', 'belt', { cell: .012, tris: [700, 140], k: 0, paint: wear(6, .8, .5) }); K.buckle(Bu, Be, 3.77, .085, .092, .020);
  // ---------- leather and steel ----------
  const caps = (P, r, n, bone = 'uarm') => both((q, z) => { const s = X(q, J.sh); for (let i = 0; i < n; i++) { const c = [s[0] + q * (.015 + .040 * i), s[1] + .03 - .085 * i, s[2]], a = egg(c, [r, r * .9, r * 1.02]), b = egg(c, [r - .035, r * .9 - .035, r - .035]); P.add((x, y, zz) => Math.max(a(x, y, zz), -b(x, y, zz), c[1] - .05 - y, .24 - q * x), bone + z, 0); } });
  const Le = K.top('leather', 'hide', 'leather', { g: .052, y0: 3.60, neck: sq(4.86, .17), tris: [5600, 1080], paint: layers(cloth(.60, .66, 4), bands(.155, .14, .5, 0)) }); caps(Le, .205, 3); const Nl = K.piece('nails', 'gold', 'leather', { cell: .012, tris: [1700, 320], k: 0 }); for (let i = 0; i < 5; i++) for (const q of [-1, 1]) for (const x of [.10, .22]) { const y = 3.82 + i * .155 + .0775; Nl.add(egg([q * x, y, front(Le, q * x, y)], [.022, .022, .014]), y > 4.3 ? 'chest' : 'spine'); }
  const Cu = K.top('cuirass', 'steel', 'cuirass', { g: .058, y0: 3.62, neck: (x, z) => z > 0 ? 5.02 + .5 * Math.max(0, Math.abs(x) - .1) : 5.24, tris: [5600, 1080], paint: layers(cloth(.70, .50, 3), (p) => 1 - .35 * smooth(.012, .004, Math.abs(p[0])) * (p[2] > 0 ? 1 : 0), bands(.30, .05, .5, .03)) }); caps(Cu, .215, 2);
  const Gr = K.piece('greaves', 'steel', 'greaves', { cell: .019, tris: [4200, 800], k: .02, paint: layers(cloth(.66, .56, 4), bands(.22, .07, .45, .02)) }); over(Gr, S, .048, (x, y, z) => Math.max(y - J.knee[1] + .10, .40 - y, Math.abs(x) - .8)); both((q, z) => { const k = X(q, J.knee); Gr.add(egg([k[0], k[1] + .02, k[2] + .165], [.135, .150, .085]), 'shin' + z, .02).add(egg([k[0], k[1] + .02, k[2] + .250], [.050, .050, .035]), 'shin' + z, .01); });
  K.legs('trews', 'top', 'trews', { y0: .62, y1: 3.6, g: .028 });
  // ---------- shoes and boots ----------
  const Sh = slippers(B, 'shoe', { name: 'low', part: 'shoes', top: .86 }), Bo = slippers(B, 'hide', { name: 'boots', part: 'boots', top: .16, fit: .052 }); Bo.tris = [3200, 620]; K.ring(Bo, 'leg', 1.18, .045, .082); Bo.paint = layers(cloth(.58, .70, 4), (p) => p[1] < .06 ? .5 : 1);
  // ---------- paint and net ----------
  { const W = B.piece('facepaint', { cell: .0115, slot: 'paint', tris: [3200, 600], soft: .04, k: 0, part: 'paint' }), H = B.head, hd = T([0, 0, 0]); over(W, H, .007, (x, y, z) => { const u = (x - hd[0]) / T.s, v = (y - hd[1]) / T.s, w = (z - hd[2]) / T.s, wob = .010 * Math.sin(v * 23) + .007 * Math.sin(v * 51), e = (1 - Math.hypot((u - .104) / .064, (v + .004) / .032)) * .03; return Math.max(-u + .02 + wob, u - .235 + .10 * Math.max(0, -v), v - .24, -.190 - v + wob, .06 - w, e) * T.s; }); W.paint = (p) => { const v = .8 + .4 * fb(p, 7); return [v, v, v]; }; W.uv = () => [0, -.9]; }
  return B;
};
