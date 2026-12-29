// Kerafyrm, the Sleeper: a giant made of light, unlike every other dragon. A long thin neck, a long straight beak of a face
// that gapes wide over a red throat, and golden blades all round the head. Three feet here are one foot of the figure's measure.
import { dragon, hornsOf, eyesOf } from './dragonkit.mjs';
import { add, sub, mul, norm, lerp, clamp, dot, smooth, fbm } from '../sculpt.mjs';

// the golden blades: a ring of long leaves that start round the back of the skull and sweep outwards and back
const crest = []; for (const [n, r0, L, back, turn] of [[6, .135, .74, .26, 0], [6, .120, .54, .60, .24]]) for (let i = 0; i < n; i++) {
  const a = 1.42 - turn - i * 2.75 / n, c = Math.cos(a), s = Math.sin(a), l = L * (.86 + .22 * Math.sin(i * 2.1 + n)), at = (o, z, up = 0) => [Math.max(.012, o * c), .01 + o * s + up, z];
  crest.push({ p: [at(r0 * .8, -.08), at(r0 + .26 * l, -.10 - .10 * back), at(r0 + .62 * l, -.22 - .55 * l * (.4 + back)), at(r0 + .78 * l, -.30 - 1.05 * l * (.45 + back), -.10 * l)], r: [.044, .080, .062, .003], n: 14, flat: [[c, s, .75], .24] });
}
crest.push({ p: [[0, .12, -.02], [0, .27, .0], [0, .36, .10], [0, .345, .235]], r: [.038, .046, .030, .003], n: 12, mid: 1, flat: [[0, 1, -.6], .5] }, { p: [[0, .12, -.12], [0, .37, -.17], [0, .56, -.40], [0, .60, -.70]], r: [.045, .075, .058, .003], n: 14, mid: 1, flat: [[0, 1, .75], .24] });

function beak(B, f, T) {
  const hs = T.s, k = (v) => v * hs, P = (n, o) => B.piece(n, { cell: f.headCell, slot: 'face', k: k(.03), soft: k(.03), ...o }), two = (g) => { for (const q of [-1, 1]) g((p) => [q * p[0], p[1], p[2]], q); };
  const U = P('head', { tris: [3000, 640] }), J = P('jaw', { tris: [1500, 320] }), M = P('mouth', { slot: 'mouth', tris: [2000, 420], k: k(.02) }), Th = P('teeth', { cell: f.headCell * .5, slot: 'tooth', tris: [1300, 240], k: 0, soft: .02 }), E = P('eyes', { cell: f.headCell * .5, slot: 'eye', tris: [160, 40], k: 0 });
  const pv = f.jawAt, jr = (p, jo = f.gape) => { const y = p[1] - pv[1], z = p[2] - pv[2]; return [p[0], pv[1] + y * Math.cos(jo) - z * Math.sin(jo), pv[2] + y * Math.sin(jo) + z * Math.cos(jo)]; };
  // the skull is small; the upper half of the beak is a long spear that bends down a little at the point
  U.add(T.egg([0, .03, -.12], [.135, .125, .20]), 'head', 0).add(T.tube([[0, .035, -.02], [0, .035, .26], [0, .035, .58], [0, .015, .92], [0, -.045, 1.20], [0, -.085, 1.33]], [.125, .092, .068, .046, .022, .003], { n: 16, flat: [[1, 0, 0], .82] }), 'head', k(.07));
  two((X) => { U.add(T.tube([[.125, .075, -.10], [.108, .088, .06], [.070, .070, .28], [.040, .055, .56], [.016, .025, .90]].map(X), [.040, .040, .028, .020, .008], { n: 9 }), 'head', k(.03)).add(T.tube([[.115, -.045, -.10], [.098, -.040, .10], [.070, -.022, .36], [.045, -.018, .66], [.018, -.030, .98], [.004, -.075, 1.24]].map(X), [.036, .030, .024, .018, .013, .005], { n: 9 }), 'head', k(.025)).add(T.egg(X([.105, -.03, -.17]), [.050, .090, .100]), 'head', k(.05)); U.cut(T.egg(X([.047, .062, .50]), [.010, .010, .055], X([.6, 1, 0])), k(.008)); });
  U.cut(T.egg([0, -.075, .30], [.058, .042, .46]), k(.02));
  // the lower half: two rods that meet in a point, a thin floor between them
  two((X) => J.add(T.tube([[.115, -.085, -.15], [.098, -.105, .04], [.068, -.105, .32], [.036, -.098, .62], [.008, -.080, .92], [.001, -.050, 1.08]].map((p) => jr(X(p))), [.044, .044, .034, .026, .017, .003], { n: 10 }), 'jaw', k(.03)));
  J.add(T.limb(jr([0, -.125, -.12]), jr([0, -.112, .72]), .105, .028, [[0, 1, 0], .30]), 'jaw', k(.04)).cut(T.limb(jr([0, -.062, -.05]), jr([0, -.062, .66]), .052, .016), k(.015));
  // the red inside: palate, floor, throat, the skin at the corners and a long tongue that curls up at the point
  M.add(T.egg([0, -.040, .28], [.066, .020, .50]), 'head', 0).add(T.egg([0, -.06, -.13], [.105, .085, .07]), 'head', k(.03)).add(T.limb(jr([0, -.100, -.10]), jr([0, -.092, .70]), .080, .022, [[0, 1, .7], .24]), 'jaw', k(.02)).add(T.limb([-.098, pv[1], pv[2]], [.098, pv[1], pv[2]], .058), 'head', k(.02)).add(T.limb(jr([-.088, -.112, -.09]), jr([.088, -.112, -.09]), .080, .080, [[0, 1, 0], .28]), 'jaw', k(.02)); // the throat, round about the axis that the jaw turns on
  const lip = [[.110, -.050, -.03], [.099, -.045, .06], [.090, -.040, .15], [.082, -.034, .24]], low = [[.108, -.080, -.03], [.099, -.090, .06], [.088, -.090, .15], [.076, -.090, .24]];
  /* the skin at the corners hangs on both jaws, and stretches between them */ const P0 = T(pv), ax = (v) => norm(sub(T(add(pv, v)), P0)), fw = ax([0, 0, 1]), uw = ax([0, 1, 0]), skin = (x, y, z) => { const v = sub([x, y, z], P0), t = clamp(1 + Math.atan2(dot(v, uw), dot(v, fw)) / f.gape); return { head: t, jaw: 1 - t }; };
  two((X) => { for (let i = 0; i < 5; i++) { const t = i / 2.01, j = Math.min(2, Math.floor(t)), a = lerp(lip[j], lip[j + 1], t - j), b = jr(lerp(low[j], low[j + 1], t - j)), m = lerp(a, b, .5), c = [m[0] * .92, m[1], m[2] - .022 * i], r = .021; M.add(T.tube([a, lerp(a, c, .6), c, lerp(c, b, .4), b].map(X), r, { n: 10 }), skin, k(.03)); } });
  M.add(T.tube([[0, -.075, -.08], [0, -.045, .12], [0, -.040, .36], [0, -.055, .58], [.012, -.015, .78], [.030, .085, .90], [.040, .150, .88]].map((p) => jr(p, f.gape * .72)), [.062, .066, .062, .052, .037, .020, .003], { n: 12, flat: [[0, 1, 0], .60] }), 'jaw', k(.015));
  // needles along the whole beak, and the one long fang at the corner
  const up = (t) => { const L = [[.088, -.045, .16], [.062, -.030, .44], [.040, -.030, .70], [.014, -.045, 1.02]], p = t * 3, i = Math.min(2, Math.floor(p)); return lerp(L[i], L[i + 1], p - i); }, dn = (t) => { const L = [[.084, -.085, .17], [.056, -.082, .42], [.030, -.078, .66], [.006, -.062, .92]], p = t * 3, i = Math.min(2, Math.floor(p)); return lerp(L[i], L[i + 1], p - i); };
  two((X, q) => { for (let i = 0; i < 13; i++) { const t = (i + .5) / 13, w = i === 0 ? 2.1 : .75 + .5 * Math.abs(Math.sin(i * 2.3)), l = .050 * w * (1 - .45 * t), r = .0088 * Math.sqrt(w); let a = up(t); Th.add(T.tube([[a[0], a[1] + .015, a[2]], [a[0] + .006, a[1] - l * .5, a[2] + .004], [a[0], a[1] - l, a[2] - .012]].map(X), [r, r * .75, .001], { n: 4 }), 'head'); if (i > 11) continue; a = dn(t); Th.add(T.tube([[a[0], a[1] - .015, a[2]], [a[0] + .005, a[1] + l * .45, a[2] + .004], [a[0], a[1] + l * .9, a[2] - .010]].map((p) => jr(X(p))), [r, r * .75, .001], { n: 4 }), 'jaw'); } });
  eyesOf({ U, E, T, k }, [.100, .052, .075], .024, .6); hornsOf(B, f, T, jr);
  U.uv = J.uv = () => [0, 0]; U.paint = J.paint = (p) => { const z = mul(sub(p, T([0, 0, 0])), 1 / hs), v = .75 + .5 * fbm(p[0] * .5, p[1] * .5, p[2] * .5), w = 1 + 1.1 * smooth(.62, 1.15, z[2]); return [v * w, v * w, v * w]; }; // the point of the beak is nearly white
}

export default () => { const B = dragon('sleeper', {
  slots: { scale: { c: '#23508c', kind: 'energy', grain: .40, stain: ['#dcecff', .85] }, belly: { c: '#6fa4e4', kind: 'energy' }, face: { c: '#4f86c8', kind: 'energy', grain: .9 }, wing: { c: '#a9bfe6', kind: 'energy', grain: .20, thin: 1, stain: ['#ffffff', .9] }, wbone: { c: '#f6f8ff', kind: 'energy', grain: 1.1 }, horn: { c: '#f0b02c', kind: 'energy', grain: .7 }, claw: { c: '#e0303c', kind: 'energy', grain: .6 }, ridge: { c: '#b8d6fa', kind: 'energy', grain: .5 }, mouth: { c: '#d8202f', kind: 'energy', grain: .55 }, tooth: { c: '#f4f6ff', kind: 'horn', grain: .2, rough: .25 }, eye: { c: '#fff2b0', kind: 'glow' } },
  cell: .34, headCell: .105, far: 1.4, reach: 100, tris: [8600, 2100], headOf: beak, soft: 2.8,
  back: [[0, 18.0, -15], [0, 18.6, -8], [0, 19.6, 0], [0, 21.8, 6], [0, 24.6, 10.5]], neck: [[0, 24.6, 10.5], [0, 30.5, 16.6], [0, 37.2, 18.6], [0, 43.0, 20.6], [0, 46.2, 26.0], [0, 45.2, 31.6]], neckR: [5.4, 4.1, 3.2, 2.7, 2.35, 2.05],
  tail: [[0, 18.0, -15], [.8, 15.6, -23.5], [2.6, 10.8, -32.5], [6.4, 5.6, -41], [13, 2.9, -48.5], [22, 1.9, -53], [32, 1.3, -51.5]], tailR: [5.6, 4.4, 3.3, 2.15, 1.4, .82, .2],
  mass: [[[0, 20.0, 5.6], [6.9, 7.8, 9.0], 'chest'], [[0, 17.6, 8.8], [4.2, 4.6, 5.2], 'chest'], [[0, 18.0, -3.4], [5.8, 6.2, 10.4], 'belly'], [[0, 17.8, -14], [6.0, 6.2, 7.8], 'root'], [[0, 24.2, 5.0], [4.5, 3.2, 6.4], 'chest']], bellyW: 7.4, flank: [4.6, 19.2, -14], limb: 2.3,
  fore: [[5.8, 20.4, 8.4], [10.4, 13.2, 5.6], [10.6, 6.0, 11.6], [11.6, .5, 14.4]], hind: [[5.4, 18.0, -14], [10.4, 12.8, -8.0], [9.8, 7.0, -17.6], [11.0, .5, -14.8]],
  head: [0, 44.6, 34.6], headLen: 13.0, headTilt: .16, gape: .72, jawAt: [0, -.075, -.17], horns: crest,
  wing: { r: 3.1, arm: [[4.0, 26.0, 4.4], [21, 45, -3.5], [43, 63, 5]], f: [[90, 56, -15], [84, 33, -35], [59, 20, -46], [31, 19.5, -38]], bow: [[4.2, 6.0, 2.0], [3.6, 7.0, -.8], [1.2, 7.0, -2.2], [-.8, 6.0, -1.4]], sag: -3.2 },
  ridge: 44, ridgeH: 1.9, angle: .95,
}); B.aoR = 5; return B; };
