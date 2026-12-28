// A goblin, as those of Solusek's Eye: a wiry red body, a broad scowling face with yellow eyes between great pointed ears, a green cloth round the
// hips, and gold in the ears and round the arms. gear: `sword`.
import { add, sub, mul, norm, lerp, clamp, smooth, ball, egg, limb, tube, ring, frame, noise } from '../sculpt.mjs';
import { giant, X, both } from './giantkit.mjs';
import { face, hand, foot } from './parts.mjs';
import { fb, wear, faceTone, flesh } from './wearkit.mjs';
import { hands, ready, sword } from './gripkit.mjs';
export default () => {
  const B = giant('goblin', { m: .50, w: .78, drop: .50, headS: 1.36, head: [0, 5.16, .50], tilt: .10, J: { hip: [.29, 2.86, -.06], knee: [.72, 1.66, .46], ankle: [.86, .36, -.20], sh: [.74, 4.60, .12], el: [1.34, 3.74, -.10], wr: [1.66, 2.86, .30] }, slots: {
    skin: { c: '#42200f', kind: 'skin', grain: 2.4 }, cloth: { c: '#363c12', kind: 'cloth', grain: 1.6 }, gold: { c: '#c79a2c', kind: 'horn', rough: .35 }, eye: { c: '#d8c020', kind: 'wet' }, teeth: { c: '#b8ab84', kind: 'bone' }, nail: { c: '#2a1a14', kind: 'horn' }, steel: { c: '#8c9196', kind: 'metal', rough: .35 }, grip: { c: '#2c1d14', kind: 'leather' } } }), T = B.T, J = B.J;
  const lean = (y) => .26 * smooth(2.6, 4.8, y), bent = (P) => ({ add(f, b, k) { P.add((x, y, z) => f(x, y, z - lean(y)), b, k); return this; } });
  const S = B.piece('body', { cell: .028, slot: 'skin', tris: [11000, 2300], soft: .05, k: .05 }); B.trunk(bent(S), -.01); B.arms(S, -.02, true); B.legs(S, -.015, true); S.add(tube([[0, 4.60, .16], [0, 4.84, .28], [0, 4.98, .40]], [.24, .20, .20], { n: 7 }), 'neck', .12);
  // ribs and a hard belly show under the skin
  for (const q of [-1, 1]) { for (let i = 0; i < 5; i++) { const y = 4.14 - i * .15, zc = lean(y); S.add(tube([[q * .07, y + .04, zc + .345 - i * .004], [q * .28, y, zc + .31], [q * .47, y + .08, zc + .06]], .020, { n: 9 }), 'chest', .05); } for (let i = 0; i < 4; i++) S.add(egg([q * .110, 3.60 - i * .18, lean(3.4) + .285], [.105, .085, .07]), 'spine', .035); S.add(tube([[q * .04, 4.62, .42], [q * .30, 4.68, .36], [q * .68, 4.66, .18]], .042, { n: 8 }), 'chest', .04); }
  const N = B.piece('nails', { cell: .017, slot: 'nail', tris: [1200, 240], k: 0 }); both((q, z) => { const w = X(q, J.wr), d = norm(sub(w, X(q, J.el))); hands(B, S, N, q, .86, { sword: { h: .040, carry: ready() } }, { r: 1.25, nail: .07 }, (Q, M) => hand(Q, add(w, mul(d, .05)), d, [q * -.45, .15, 1], [-q, -.05, -.35], .86, { r: 1.25, curl: q > 0 ? .55 : .95, spread: .10, bone: 'hand' + z, fing: 'fing' + z, nail: .07, N: M || Q })); foot(S, X(q, J.ankle), 1.20, q * .30, { r: 1.12, bone: 'foot' + z, side: q, nail: .07, N }); }); N.paint = () => [1, 1, 1];
  S.paint = (p) => { const v = .62 + .72 * fb(p, 3.5), r = smooth(.50, .68, fb(p, 2.6, 7)); return [v * (1 + .12 * r), v * (1 - .16 * r), v * (1 - .18 * r)]; };
  // the cloth: tied low round the hips, green with dark stripes
  const C = B.piece('cloth', { cell: .024, slot: 'cloth', tris: [2600, 520], soft: .06 }); C.add((x, y, z) => S.d(x, y, z) - .045, (x, y) => { const t = .5 * smooth(2.95, 2.6, y), s = clamp(x + .5); return { root: 1 - t, thighL: t * s, thighR: t * (1 - s) }; }, 0); C.keep((x, y, z) => Math.max(y - 3.06 + .05 * Math.sin(x * 7), 2.86 - .36 * smooth(.42, .05, Math.abs(x)) - y, Math.abs(x) - .75)); C.paint = (p) => { const v = .60 + .6 * fb(p, 4), s = smooth(-.1, .35, Math.sin(p[1] * 34 + 3 * fb(p, 4) + p[0] * 6)); return [v * (1 - .55 * s), v * (1 - .55 * s), v * (1 - .5 * s)]; };
  // gold: rings in the ears, bands round the arms
  const G = B.piece('gold', { cell: .015, slot: 'gold', tris: [2400, 420], k: 0 }); both((q, z) => { const s = X(q, J.sh), e = X(q, J.el), w = X(q, J.wr), d = norm(sub(w, e)); for (const t of [.86, .94]) G.add(ring(lerp(e, w, t), d, .120, .034), 'farm' + z); G.add(ring(lerp(s, e, .74), norm(sub(e, s)), .165, .026), 'uarm' + z); }); G.paint = wear(6, .7, .6);
  // ---------- the head ----------
  const H = B.piece('head', { cell: .0165, slot: 'skin', tris: [7600, 1400], soft: .03 }), E = B.piece('eyes', { cell: .011, slot: 'eye', tris: [600, 100], k: 0 }), Te = B.piece('teeth', { cell: .010, slot: 'teeth', tris: [300, 60], k: 0 }); face(H, E, T, { brow: 2.0, jaw: 1.42, cheek: 1.7, nose: .30, noseW: 1.8, ear: 0, open: .024, slant: 1.35, eye: .054, lip: 1.1, cran: .92, mouth: .003, gaunt: .35 });
  // the mouth pulled down at the corners, deep folds beside the nose, a furrowed brow
  H.cut(T.tube([[-.165, -.315, .235], [-.09, -.262, .305], [0, -.248, .345], [.09, -.262, .305], [.165, -.315, .235]], .011, { n: 14 }), .014); for (const q of [-1, 1]) { H.add(T.tube([[q * .075, -.10, .335], [q * .150, -.150, .290], [q * .195, -.230, .215]], [.016, .026, .018], { n: 9 }), 'head', .05).add(T.egg([q * .16, .12, .27], [.10, .035, .05], [q * -.45, 1, 0]), 'head', .03).cut(T.limb([q * .022, .075, .36], [q * .034, .16, .33], .010, .006), .012); Te.add(T.limb([q * .085, -.285, .300], [q * .088, -.242, .318], .011, .003), 'jaw');
    // the ears stand out and up like wings
    H.add(T.tube([[q * .27, .00, -.02], [q * .40, .12, -.05], [q * .50, .32, -.10], [q * .545, .60, -.17]], [.060, .125, .100, .006], { n: 18, flat: [T.R ? norm([q * -.30, .10, 1]) : [0, 0, 1], .26] }), 'head', .03).cut(T.tube([[q * .335, .055, .035], [q * .425, .17, .010], [q * .495, .36, -.055]], [.030, .062, .020], { n: 10, flat: [norm([q * -.30, .10, 1]), .45] }), .02); G.add(T.tube(Array.from({ length: 13 }, (_, i) => { const a = i / 12 * 6.2832; return [q * (.375 + .012 * Math.sin(a)), -.045 + .055 * Math.cos(a), .0 + .055 * Math.sin(a)]; }), .014), 'head'); }
  H.add(T.limb([0, -.35, -.05], [0, -.10, -.22], .20, .24), 'neck', .08); H.paint = faceTone(T, S.paint, { hollow: .62, line: .80, brows: .9, lip: [.82, .70, .70], my: -.262 }); Te.paint = () => [1, 1, 1];
  E.paint = (p) => { const q = p[0] > 0 ? 1 : -1, c = T([q * .114, -.004, .30]), d = Math.hypot(p[0] - c[0], p[1] - c[1]) / T.s; return d < .013 ? [.03, .03, .03] : d < .032 ? [1, .82, .5] : [1.1, 1.05, .9]; };
  sword(B, B.grip.swordR, { L: 1.75, w: .085, th: .022, guard: .19, gr: .034, pommel: .056, hilt: 'grip', tip: .30 });
  return B;
};
