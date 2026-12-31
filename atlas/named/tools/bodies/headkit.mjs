// The dragons of the old world, Kunark and the smaller ones of Velious share one build, but every colour has a head of
// its own. Here are the build (classic) and the heads. Measures in a head: its length is 1, z forward, the eyes near z .1.
import { dragon, hornsOf, eyesOf, fin } from './dragonkit.mjs';
import { mul, sub, smooth, fbm } from '../sculpt.mjs';
import { teethRound, rows } from './teethkit.mjs';

export const classic = (name, { slots, ...o }) => dragon(name, {
  slots: { scale: { c: '#4d120e', kind: 'scale', grain: .22 }, belly: { c: '#63402a', kind: 'belly', grain: 1.7 }, wing: { c: '#43100e', kind: 'wing', grain: .5 }, horn: { c: '#cfc3a6', kind: 'horn', grain: .8 }, claw: { c: '#d8d0ba', kind: 'horn', grain: .3 }, ridge: { c: '#3c0d10', kind: 'horn', grain: .4 }, mouth: { c: '#8e2a26', kind: 'wet' }, tooth: { c: '#e4dcc4', kind: 'horn', grain: .2, rough: .3 }, eye: { c: '#ffc23a', kind: 'glow' }, face: { c: '#4d120e', kind: 'scale', grain: .22, like: 'scale' }, wbone: { c: '#4d120e', kind: 'scale', grain: .22, like: 'scale' }, tuft: { c: '#d9d0bc', kind: 'hair', grain: .8 }, ...slots },
  back: [[0, 8.2, -6.2], [0, 8.5, -3], [0, 8.6, 0], [0, 9.0, 3], [0, 9.9, 5.2]], neck: [[0, 9.9, 5.2], [0, 12.4, 8.0], [0, 15.9, 9.0], [0, 19.4, 9.2], [0, 21.8, 10.5]], neckR: [2.0, 1.5, 1.08, .88, .80, .84],
  tail: [[0, 8.2, -6.2], [.2, 7.0, -10.5], [1.0, 4.3, -16], [2.8, 1.9, -22], [6.2, .95, -28], [11.0, .62, -32.5], [15.6, .5, -34]], tailR: [1.9, 1.5, 1.08, .74, .48, .28, .1],
  mass: [[[0, 8.5, 3.2], [2.4, 2.95, 3.5], 'chest'], [[0, 7.4, 4.4], [1.7, 1.95, 2.1], 'chest'], [[0, 8.2, -.6], [2.0, 2.3, 4.0], 'belly'], [[0, 8.2, -5.3], [2.05, 2.25, 3.2], 'root'], [[0, 10.2, 2.6], [1.7, 1.4, 2.6], 'chest']], bellyW: 2.4, limb: .90, flank: [1.9, 8.9, -5.4],
  fore: [[2.5, 8.7, 4.1], [3.6, 5.4, 2.3], [3.5, 2.5, 4.3], [3.7, .5, 4.9]], hind: [[2.2, 8.2, -5.6], [3.7, 5.5, -3.1], [3.4, 3.0, -7.3], [3.7, .5, -6.2]],
  head: [0, 22.5, 12.6], headLen: 6.2, headCell: .050, headTilt: .16,
  wing: { arm: [[1.6, 10.9, 2.2], [6.9, 14.2, -.8], [12.8, 17.6, 1.4]], f: [[24.0, 14.0, -4.0], [21.6, 6.8, -9.6], [15.2, 4.2, -13.0], [8.6, 4.8, -12.6]], bow: [[1.2, 2.0, .6], [1.1, 2.2, -.2], [.4, 2.0, -.6], [-.1, 1.7, -.4]] },
  reach: 34, angle: .82,
  // dark saddles across the back and neck, as the old dragons have
  shade: (p, u, v, k) => { const s = smooth(.34, .10, v + .05 * Math.sin(u * 1.7)) * (.45 + .55 * Math.sin(u * 1.35 + .6 * Math.sin(u * .43)) ** 2), a = k * (1 - .62 * s); return [a, a * (1 - .12 * s), a * (1 + .10 * s)]; },
  ...o,
});

// ---------- tools for a head ----------
function start(B, f, T, o = {}) {
  const hs = T.s, k = (v) => v * hs, C = f.headCell, P = (n, x) => B.piece(n, { cell: C, slot: 'face', k: k(.05), soft: k(.04), ...x });
  const H = { T, k, U: P('head', { tris: o.tris || [3200, 700] }), J: P('jaw', { tris: [1000, 220] }), M: P('mouth', { slot: 'mouth', tris: [800, 170], k: k(.03) }), Th: rows(P, { cell: C * .5, slot: 'tooth', tris: o.teeth || [1500, 300], k: 0, soft: .02 }), E: P('eyes', { cell: C * .6, slot: 'eye', tris: [120, 40], k: 0 }) };
  const jo = f.gape ?? .16, pv = o.hinge || [0, -.09, -.17]; H.up = [0, Math.cos(jo), Math.sin(jo)]; /* what is straight up for the jaw as it is built: the hollow in it has to lie along it, or it comes out under the chin */ H.jr = (p) => { const y = p[1] - pv[1], z = p[2] - pv[2]; return [p[0], pv[1] + y * Math.cos(jo) - z * Math.sin(jo), pv[2] + y * Math.sin(jo) + z * Math.cos(jo)]; };
  // the throat: round about the axis that the jaw turns on, so that it stays shut however wide the jaw opens, and a floor that joins it
  const w = o.throat || .085, DK = [.42, .36, .38]; H.M.add(T.limb([-w, pv[1], pv[2]], [w, pv[1], pv[2]], .066), 'head', k(.02), DK); for (const z of [.05, .16]) H.M.add(T.limb(H.jr([-w * .5, pv[1] - .056, pv[2] + z]), H.jr([w * .5, pv[1] - .056, pv[2] + z]), .10, .10, [[0, 1, 0], .27]), 'jaw', k(.02), DK);
  for (const z of [.03, .16]) H.J.add(T.limb(H.jr([-w * .6, pv[1] - .088, pv[2] + z]), H.jr([w * .6, pv[1] - .088, pv[2] + z]), .112, .112, [[0, 1, 0], .30]), 'jaw', k(.03));
  const nape = w + .035; H.U.add(T.limb([-nape, pv[1] - .012, pv[2] - .050], [nape, pv[1] - .012, pv[2] - .050], .070), 'head', k(.03)); // hide under it and behind it, or the red shows from the back
  H.S = (g) => { for (const q of [-1, 1]) g((p) => [q * p[0], p[1], p[2]], q); };
  // tube, egg and ball on both sides of the skull
  H.t = (a, r, kk = .04, n = 8, flat) => H.S((X, q) => H.U.add(T.tube(a.map(X), r, { n, flat: flat && [X(flat[0]), flat[1]] }), 'head', k(kk)));
  H.e = (c, r, kk = .05, y) => H.S((X) => H.U.add(T.egg(X(c), r, y && X(y)), 'head', k(kk)));
  H.jt = (a, r, kk = .03, n = 8) => H.S((X) => H.J.add(T.tube(a.map((p) => H.jr(X(p))), r, { n }), 'jaw', k(kk)));
  H.eye = (c, r, tilt) => eyesOf(H, c, r, tilt);
  /** a tooth from a, l long; up: in the lower jaw */
  H.tooth = (a, l, r, up, lean = 0) => H.S((X, q) => { const s = up ? 1 : -1, p = [[a[0], a[1] - s * .02, a[2]], [a[0] + lean * .5 + .006, a[1] + s * l * .5, a[2] + .008], [a[0] + lean, a[1] + s * l, a[2] - .010]].map((v) => up ? H.jr(X(v)) : X(v)); H.Th.add(T.tube(p, [r, r * .75, .0012], { n: 5 }), up ? 'jaw' : 'head'); });
  /** the teeth round the tip of the snout: up, lo: [y, z] inside the upper and the lower jaw */
  H.front = (up, lo, l, r) => { const o = { T, front: 6, r }; teethRound(H.Th, { ...o, of: [H.U], bone: 'head', from: up, to: up, len: (t, i) => l * (1 + .25 * (i % 2)) }); teethRound(H.Th, { ...o, of: [H.J], map: H.jr, bone: 'jaw', up: 1, from: lo, to: lo, r: r * .9, len: (t, i) => l * .85 * (1 + .25 * (i % 2)) }); };
  const paint = (p) => { const l = mul(sub(p, T([0, 0, 0])), 1 / hs), a = fbm(p[0] * 1.1, p[1] * 1.1, p[2] * 1.1), kk = (.72 + .5 * a) * (1 - .26 * smooth(.04, .20, l[1])); return f.face ? f.face(l, kk) : [kk, kk, kk]; }; H.U.paint = H.J.paint = paint; H.U.uv = H.J.uv = () => [0, 0]; H.U.focus = (p) => { const l = mul(sub(p, T([0, 0, 0])), 1 / hs); return 1 + 2.5 * smooth(-.05, .15, l[2]); };
  return H;
}
const nose = (H, c, r = .034) => H.S((X, q) => { H.U.add(H.T.ball(X(c), r), 'head', H.k(.03)); H.U.cut(H.T.egg(X([c[0] + r * .35, c[1], c[2] + r * .95]), [r * .5, r * .42, r * .9], [q * .5, 1, 0]), H.k(.012)); });

// ---------- black and gold: a broad angry face like a bull's, curled horns, fins at the cheeks, two long fangs ----------
function metalHead(B, f, T) {
  const H = start(B, f, T, { throat: .125 }), { U, J, M, k, t, e } = H;
  U.add(T.egg([0, .03, -.12], [.20, .17, .22]), 'head', 0).add(T.limb([0, .03, 0], [0, -.015, .25], .165, .115, [[0, 1, 0], .86]), 'head', k(.08)).add(T.egg([0, -.02, .29], [.115, .085, .09]), 'head', k(.05)).add(T.limb([0, .15, -.06], [0, .055, .27], .055, .035), 'head', k(.05));
  e([.065, -.070, .28], [.062, .055, .085], .03); e([.175, -.04, -.03], [.085, .15, .15], .06); e([.10, .13, -.02], [.10, .07, .12], .05);
  t([[.03, .095, .20], [.10, .130, .165], [.19, .165, .06], [.235, .165, -.06], [.21, .14, -.20]], [.034, .048, .058, .056, .045], .035, 10); t([[.215, .02, .0], [.195, -.05, .10], [.13, -.055, .22]], [.040, .042, .032], .035); t([[.21, -.10, -.06], [.18, -.16, .04], [.12, -.13, .20]], [.045, .042, .03], .04);
  // folds across the forehead and the bridge of the nose
  for (let i = 0; i < 4; i++) t([[0, .155 - .024 * i, .02 + .062 * i], [.05, .160 - .024 * i, .01 + .06 * i], [.10, .150 - .012 * i, -.02 + .05 * i]], [.016, .015, .008], .014, 6);
  nose(H, [.048, .022, .365], .036); U.cut(T.egg([0, -.125, .16], [.10, .045, .22]), k(.03)); H.eye([.122, .070, .150], .034, .55);
  H.jt([[.17, -.12, -.16], [.15, -.16, .0], [.10, -.155, .16], [0, -.155, .29]], [.05, .05, .042, .044], .035, 10); J.add(T.egg(H.jr([0, -.175, .08]), [.10, .035, .20], H.up), 'jaw', k(.06)).cut(T.egg(H.jr([0, -.115, .10]), [.075, .035, .18], H.up), k(.02));
  M.add(T.tube([[0, -.13, -.08], [0, -.125, .10], [0, -.115, .25]].map(H.jr), [.06, .058, .02], { n: 8, flat: [[0, 1, 0], .42] }), 'jaw', 0).add(T.egg([0, -.092, .14], [.10, .022, .20]), 'head', 0).add(T.egg([0, -.11, -.13], [.13, .07, .07]), 'head', k(.03));
  H.tooth([.088, -.095, .315], .215, .020, false, .018); for (const [x, z, l] of [[.030, .372, .035], [.062, .355, .045], [.112, .22, .05], [.122, .14, .04]]) H.tooth([x, -.105, z], l, .010); for (const [x, z] of [[.025, .315], [.058, .295], [.085, .24]]) H.tooth([x, -.130, z], .05, .010, true); H.front([-.085, .29], [-.150, .27], .050, .011);
  // the fins at the cheeks
  H.S((X, q) => { const w = [['head', 1]]; fin(B, 'fan', [[-.02, .075, .035, .30], [-.045, .055, .10, .36], [-.075, .035, .14, .345], [-.105, .015, .155, .30], [-.13, -.005, .15, .22]].map(([y0, , , l], i) => { const a = .16 - i * .30; return { p: [T(X([.19, y0, -.02 + .012 * i])), T(X([.19 + l * .62 * Math.cos(a), y0 + l * .5 * Math.sin(a) + .01, -.07 - .01 * i])), T(X([.19 + l * 1.25 * Math.cos(a), y0 + l * 1.25 * Math.sin(a), -.15 - .01 * i]))], w }; }), { scallop: .42 }); });
  hornsOf(B, f, T, H.jr);
}
export const RAM = [{ p: [[.13, .10, -.14], [.27, .095, -.16], [.41, .16, -.16], [.475, .31, -.13], [.42, .46, -.10], [.30, .50, -.07], [.205, .43, -.045], [.185, .36, -.03]], r: [.080, .090, .084, .070, .052, .034, .018, .003], n: 24 }];
// a brush of pale hair under the chin
export const BEARD = Array.from({ length: 14 }, (_, i) => { const a = (i - 6.5) / 6.5, l = .15 + .04 * ((i * 5) % 3); return { p: [[a * .095, -.165, .27 - .10 * a * a], [a * .10, -.165 - l * .6, .30 - .10 * a * a], [a * .105 + .008 * ((i * 3) % 3 - 1), -.165 - l, .285 - .10 * a * a]], r: [.022, .016, .002], mid: 1, jaw: 1 }; });

// ---------- red: heavy brows that run back into horns, cheeks drawn out to points, tusks and a long spike on the chin ----------
function redHead(B, f, T) {
  const H = start(B, f, T), { U, J, M, k, t, e } = H;
  U.add(T.egg([0, .02, -.13], [.17, .14, .22]), 'head', 0).add(T.limb([0, .015, -.02], [0, -.030, .40], .142, .076, [[0, 1, 0], .84]), 'head', k(.07)).add(T.egg([0, -.018, .455], [.092, .072, .080]), 'head', k(.05)).add(T.limb([0, .055, .12], [0, .022, .40], .034, .026), 'head', k(.03));
  // the brows: low and close together over the nose, high and far apart behind, one ridge all the way out into the horn
  t([[.030, .072, .250], [.090, .112, .185], [.165, .158, .090], [.235, .186, -.050], [.290, .186, -.190]], [.032, .050, .062, .066, .056], .026, 14, [[-.55, 1, 0], .72]); e([.09, .125, -.06], [.15, .066, .16], .06); U.add(T.egg([0, .105, .04], [.10, .055, .12]), 'head', k(.05));
  for (let i = 0; i < 6; i++) { const u = i / 5; t([[.075 + .150 * u, .158 + .078 * u, .175 - .27 * u], [.130 + .165 * u, .140 + .060 * u, .175 - .27 * u]], [.017, .012], .012, 4); }
  t([[.10, -.03, .08], [.20, -.035, .0], [.295, -.020, -.10], [.385, .012, -.215]], [.090, .090, .062, .006], .06, 10, [[.6, 0, 1], .55]); t([[.145, -.085, -.02], [.135, -.085, .12], [.100, -.085, .32], [.045, -.088, .50]], [.045, .038, .030, .026], .03, 10);
  t([[.075, .015, .20], [.080, .0, .30], [.075, -.015, .40]], [.030, .026, .024], .03, 6); nose(H, [.048, .004, .505], .034); U.cut(T.egg([0, -.128, .22], [.080, .045, .32]), k(.03)); H.eye([.112, .064, .150], .033, .85);
  H.jt([[.15, -.10, -.17], [.135, -.140, .0], [.098, -.140, .22], [0, -.140, .465]], [.050, .050, .038, .040], .035, 10); J.add(T.egg(H.jr([0, -.168, .14]), [.088, .030, .30], H.up), 'jaw', k(.05)).cut(T.egg(H.jr([0, -.110, .18]), [.062, .030, .26], H.up), k(.02));
  M.add(T.tube([[0, -.12, -.10], [0, -.115, .12], [0, -.105, .37]].map(H.jr), [.055, .050, .014], { n: 8, flat: [[0, 1, 0], .42] }), 'jaw', 0).add(T.egg([0, -.092, .20], [.082, .020, .30]), 'head', 0).add(T.egg([0, -.10, -.15], [.12, .07, .07]), 'head', k(.03));
  for (let i = 0; i < 10; i++) { const u = i / 9; H.tooth([.118 - .082 * u * u, -.104, .02 + .50 * u], i === 7 ? .085 : .040, i === 7 ? .013 : .009); if (i < 9) H.tooth([.100 - .070 * u * u, -.124, .02 + .42 * u], .038, .008, true); } H.front([-.070, .46], [-.140, .445], .046, .0105);
  hornsOf(B, f, T, H.jr);
}

// ---------- green: a beak, knobs over the eyes and a shock of hair ----------
function greenHead(B, f, T) {
  const H = start(B, f, T, { throat: .125 }), { U, J, M, k, t, e } = H;
  U.add(T.egg([0, .03, -.11], [.19, .17, .22]), 'head', 0).add(T.limb([0, .035, .02], [0, -.03, .30], .150, .095, [[1, 0, 0], .92]), 'head', k(.09)).add(T.limb([0, .13, -.04], [0, .045, .30], .055, .042), 'head', k(.05));
  e([.135, .150, .06], [.070, .060, .085], .035); e([.195, .13, -.06], [.060, .062, .085], .04); e([.165, -.06, -.03], [.085, .135, .15], .06); t([[.03, .080, .20], [.09, .105, .185], [.17, .125, .10]], [.028, .040, .045], .03); t([[.19, .0, .02], [.16, -.06, .13], [.10, -.07, .26]], [.042, .040, .03], .035);
  // warts and folds
  for (let i = 0; i < 16; i++) { const a = i * 2.4, u = (i + .5) / 16; H.S((X) => U.add(T.ball(X([.06 + .12 * Math.abs(Math.sin(a)), .10 + .06 * Math.cos(a * 1.7) - .05 * u, .02 + .26 * u - .10 * Math.abs(Math.sin(a))]), .022 + .010 * Math.cos(a)), 'head', k(.02))); }
  nose(H, [.045, .025, .300], .026); U.cut(T.egg([0, -.115, .14], [.085, .04, .24]), k(.03)); H.eye([.125, .068, .135], .032, .5);
  H.jt([[.155, -.11, -.16], [.135, -.15, .0], [.09, -.145, .17], [0, -.145, .28]], [.05, .05, .038, .040], .035, 10); J.add(T.egg(H.jr([0, -.165, .08]), [.09, .035, .20], H.up), 'jaw', k(.06)).cut(T.egg(H.jr([0, -.108, .11]), [.066, .032, .18], H.up), k(.02));
  M.add(T.tube([[0, -.12, -.10], [0, -.115, .08], [0, -.110, .26]].map(H.jr), [.055, .050, .015], { n: 8, flat: [[0, 1, 0], .42] }), 'jaw', 0).add(T.egg([0, -.085, .12], [.085, .022, .22]), 'head', 0).add(T.egg([0, -.10, -.15], [.12, .07, .07]), 'head', k(.03));
  for (let i = 0; i < 4; i++) { H.tooth([.112 - .010 * i, -.092, .06 + .07 * i], .035, .009); H.tooth([.098 - .010 * i, -.122, .05 + .065 * i], .035, .009, true); }
  hornsOf(B, f, T, H.jr);
}
const BEAK = [{ p: [[0, -.035, .27], [0, -.040, .355], [0, -.095, .420], [0, -.235, .425]], r: [.088, .092, .066, .004], mid: 1, n: 12, flat: [[0, 0, 1], .85] }, { p: [[0, -.145, .20], [0, -.155, .28], [0, -.150, .345]], r: [.060, .046, .004], mid: 1, jaw: 1, n: 8 }];
const HAIR = Array.from({ length: 34 }, (_, i) => { const r = i % 7 - 3, z = -.16 + .055 * (i / 7 | 0), h = .24 + .035 * ((i * 11) % 5), x = r * .034; return { p: [[x, .12, z], [x * 1.25, .13 + h * .55, z - .015], [x * 1.75 + .014 * ((i * 5) % 3 - 1), .14 + h - .012 * r * r, z - .05]], r: [.024, .017, .002], mid: 1, n: 5 }; });

// ---------- ice: a wedge with a high crown, cheeks drawn back to points and a horn on the nose ----------
function iceHead(B, f, T) {
  const H = start(B, f, T), { U, J, M, k, t } = H;
  U.add(T.egg([0, .01, -.10], [.165, .14, .23]), 'head', 0).add(T.limb([0, .02, .0], [0, -.045, .46], .135, .062, [[0, 1, 0], .86]), 'head', k(.09)).add(T.egg([0, -.045, .49], [.075, .055, .075]), 'head', k(.04));
  // the crown: a keel that rises towards the neck
  U.add(T.tube([[0, .035, .34], [0, .100, .16], [0, .20, -.04], [0, .30, -.23]], [.035, .052, .060, .012], { n: 10, flat: [[1, 0, 0], .62] }), 'head', k(.09)); t([[.035, .035, .26], [.10, .090, .10], [.15, .13, -.08], [.17, .15, -.24]], [.026, .042, .048, .030], .05, 10);
  t([[.11, -.03, .02], [.20, -.06, -.07], [.28, -.09, -.15], [.345, -.12, -.23]], [.100, .085, .052, .005], .08, 10, [[.25, 1, .1], .62]); t([[.145, -.085, -.06], [.130, -.085, .12], [.095, -.095, .30], [.045, -.092, .48]], [.045, .038, .030, .024], .035, 10);
  H.S((X, q) => U.cut(T.egg(X([.215, .010, -.085]), [.035, .024, .040], [q * .6, 1, 0]), k(.02)));
  nose(H, [.040, -.030, .535], .026); U.cut(T.egg([0, -.130, .20], [.080, .045, .32]), k(.03)); H.eye([.122, .022, .110], .032, .35);
  H.jt([[.145, -.095, -.17], [.130, -.140, .0], [.095, -.140, .22], [0, -.135, .46]], [.048, .048, .036, .034], .035, 10); J.add(T.egg(H.jr([0, -.165, .13]), [.085, .028, .29], H.up), 'jaw', k(.05)).cut(T.egg(H.jr([0, -.108, .18]), [.062, .030, .26], H.up), k(.02));
  M.add(T.tube([[0, -.12, -.10], [0, -.112, .10], [0, -.100, .37]].map(H.jr), [.055, .050, .012], { n: 8, flat: [[0, 1, 0], .42] }), 'jaw', 0).add(T.egg([0, -.092, .20], [.080, .020, .30]), 'head', 0).add(T.egg([0, -.10, -.15], [.12, .07, .07]), 'head', k(.03));
  for (let i = 0; i < 9; i++) { const u = i / 8; H.tooth([.115 - .080 * u * u, -.108, .02 + .50 * u], i === 7 ? .16 : i === 5 ? .09 : .045, i === 7 ? .015 : .010); if (i < 8) H.tooth([.10 - .072 * u * u, -.122, .02 + .42 * u], i === 6 ? .10 : .042, i === 6 ? .013 : .009, true); } H.front([-.080, .49], [-.135, .44], .044, .010);
  hornsOf(B, f, T, H.jr);
}

// ---------- crane: a long bill that hooks down at the tip, a knob on the nose, a crest that runs back to a point ----------
function craneHead(B, f, T) {
  const H = start(B, f, T), { U, J, M, k, t } = H, C = f.headCell;
  U.add(T.egg([0, .02, -.12], [.165, .145, .22]), 'head', 0).add(T.limb([0, .02, .0], [0, .020, .20], .135, .085), 'head', k(.08)); t([[.04, .085, .19], [.11, .095, .13], [.165, .075, .01], [.17, .05, -.12]], [.022, .034, .038, .025], .035, 9); t([[.13, -.05, .06], [.17, -.055, -.06], [.21, -.065, -.18], [.255, -.075, -.31]], [.070, .085, .060, .005], .06, 9, [[.6, 0, 1], .6]);
  H.eye([.125, .035, .115], .030, .5); U.cut(T.egg([0, -.12, .10], [.09, .04, .20]), k(.03));
  // the bill, the lower half longer than the upper one
  const Bi = B.piece('bill', { cell: C * .8, slot: 'bill', tris: [2200, 460], k: k(.03), soft: k(.03) }); Bi.add(T.tube([[0, .035, .10], [0, .035, .26], [0, .015, .42], [0, -.005, .575]], [.095, .070, .052, .046], { n: 12, flat: [[0, 1, 0], .78] }), 'head'); for (const q of [-1, 1]) Bi.add(T.tube([[q * .075, -.02, .12], [q * .055, -.02, .30], [q * .035, -.03, .54]], [.030, .026, .022], { n: 9 }), 'head').cut(T.egg([q * .045, .035, .40], [.016, .012, .050]), k(.01));
  for (const q of [-1, 1]) Bi.add(T.tube([[q * .145, -.10, -.14], [q * .115, -.145, .02], [q * .080, -.155, .22], [q * .045, -.150, .42], [0, -.135, .60]].map(H.jr), [.040, .050, .044, .042, .050], { n: 14 }), 'jaw'); Bi.add(T.tube([[0, -.165, .10], [0, -.165, .34], [0, -.140, .60], [0, -.175, .675], [0, -.270, .690], [0, -.400, .655]].map(H.jr), [.045, .044, .050, .052, .034, .004], { n: 18 }), 'jaw'); Bi.paint = (p) => { const l = mul(sub(p, T([0, 0, 0])), 1 / T.s), v = .78 + .4 * fbm(p[0] * 2, p[1] * 2, p[2] * 2), d = smooth(.30, .02, l[2]) * .30; return [v * (1 - d), v * (1 - d), v * (1 - d)]; };
  const Kn = B.piece('knob', { cell: C * .7, slot: 'knob', tris: [700, 160], k: k(.03) }); Kn.add(T.egg([0, .004, .605], [.062, .064, .082]), 'head').add(T.egg([0, .038, .545], [.050, .044, .075]), 'head'); Kn.warp = (x, y, z, d) => Math.abs(d) < k(.03) ? k(.045) * (fbm(x * 5, y * 5, z * 5) - .5) : 0; Kn.paint = (p) => { const v = .65 + .7 * fbm(p[0] * 3, p[1] * 3, p[2] * 3); return [v, v, v]; };
  // the crest: cream in front, red in the middle, cream again at the point
  const Cr = B.piece('crest', { cell: C * .85, slot: 'horn', tris: [2000, 420], k: k(.03) }); Cr.add(T.tube([[0, .085, .235], [0, .165, .13], [0, .205, -.03], [0, .220, -.20], [0, .245, -.40], [0, .285, -.62]], [.040, .100, .125, .098, .052, .004], { n: 20, flat: [[0, 1, 0], .52] }), 'head'); for (const q of [-1, 1]) Cr.add(T.tube([[q * .05, .105, .215], [q * .125, .125, .10], [q * .150, .130, -.06], [q * .105, .170, -.24]], [.020, .034, .034, .012], { n: 12 }), 'head'); Cr.paint = (p) => { const l = mul(sub(p, T([0, 0, 0])), 1 / T.s), v = .72 + .5 * fbm(p[0] * 2, p[1] * 2, p[2] * 2), w = .035 * Math.sin(l[0] * 40), r = smooth(.075, .035, l[2] + w) * smooth(-.27, -.21, l[2] + w); const e = Math.max(r, smooth(.125, .100, l[1]) * smooth(.24, .16, l[2]) * .9); return [v * (1 - .58 * e), v * (1 - .97 * e), v * (1 - .95 * e)]; };
  /* the floor of the mouth and the back of the throat, so that one does not see through */ M.add(T.limb(H.jr([0, -.148, -.12]), H.jr([0, -.146, .32]), .115, .045, [[0, 1, 0], .2]), 'jaw', k(.02), [.42, .36, .38]).add(T.egg([0, -.12, -.09], [.115, .11, .05]), 'head', k(.03), [.42, .36, .38]); M.add(T.tube([[0, -.125, -.08], [0, -.120, .14], [0, -.112, .40]].map(H.jr), [.050, .042, .012], { n: 8, flat: [[0, 1, 0], .42] }), 'jaw', 0).add(T.egg([0, -.045, .22], [.055, .018, .26]), 'head', 0).add(T.egg([0, -.09, -.13], [.11, .06, .07]), 'head', k(.03));
  H.tooth([.070, -.125, .17], .115, .016, true); H.tooth([.042, -.120, .43], .080, .012, true); for (let i = 0; i < 4; i++) H.tooth([.072 - .008 * i, -.035, .16 + .085 * i], .035, .009);
  J.add(T.egg(H.jr([0, -.135, -.02]), [.11, .040, .14], H.up), 'jaw', k(.05)); hornsOf(B, f, T, H.jr);
}

const face = (c) => ({ face: { c, kind: 'scale', grain: .22, like: 'scale' } });
export const metal = (name) => classic(name, { headOf: metalHead, gape: .20, headTilt: .22, slots: { fan: { c: '#9c9caa', kind: 'horn', grain: .25, rough: .7 }, ...face('#3c3b38') }, face: (l, k) => { const m = k * (1 + .9 * smooth(.10, .32, l[2]) * smooth(.06, -.02, l[1])); return [m, m, m]; }, horns: RAM, extra: { beard: BEARD } });
export const red = (name, o) => classic(name, { headOf: redHead, headTilt: .22, gape: .15, slots: { scale: { c: '#4d120e', kind: 'scale', grain: .22 }, face: { c: '#4d120e', kind: 'scale', grain: .30, like: 'scale' } }, horns: [
  { p: [[.270, .186, -.150], [.335, .190, -.290], [.390, .188, -.430], [.440, .196, -.600]], r: [.050, .046, .032, .003], n: 10, flat: [[0, 1, 0], .8] },
  { p: [[.056, .020, .420], [.080, .070, .435], [.092, .125, .420]], r: [.024, .018, .003] }, { p: [[0, .035, .330], [0, .070, .365], [0, .105, .385]], r: [.026, .020, .003], mid: 1 },
  { jaw: 1, p: [[.108, -.130, .180], [.138, -.070, .195], [.142, .030, .175]], r: [.026, .021, .003] }, { jaw: 1, p: [[.085, -.130, .310], [.110, -.080, .320], [.112, -.010, .305]], r: [.020, .016, .003] },
  { p: [[0, -.160, .430], [0, -.250, .455], [0, -.415, .420]], r: [.042, .034, .003], mid: 1, jaw: 1 }], ...o });
export const green = (name) => classic(name, { headOf: greenHead, headTilt: .30, slots: face('#3a3e16'), extraTris: [1700, 420], extra: { crest: HAIR }, horns: [...BEAK,
  { p: [[.13, .09, -.17], [.30, .10, -.23], [.47, .13, -.20], [.60, .22, -.12], [.66, .33, -.05]], r: [.070, .066, .052, .032, .004], n: 14 },
  { p: [[.17, -.08, -.03], [.275, -.13, .03], [.325, -.06, .11], [.285, .065, .155], [.225, .105, .165]], r: [.050, .054, .046, .024, .003], n: 14 }] });
export const ice = (name) => classic(name, { headOf: iceHead, headTilt: .20, slots: face('#4a909c'), horns: [{ p: [[0, -.03, .47], [0, .17, .490], [0, .47, .460]], r: [.048, .036, .003], mid: 1 }, { p: [[.09, .11, -.18], [.22, .23, -.38], [.40, .42, -.66]], r: [.062, .046, .003], n: 10 }, ...[0, 1, 2, 3].map((i) => ({ p: [[0, .05 - .13 * i, -.28 - .07 * i], [0, .09 - .14 * i, -.48 - .06 * i], [0, .10 - .15 * i, -.68 + .01 * i]], r: [.046, .034, .003], mid: 1 }))] });
export const crane = (name) => classic(name, { headOf: craneHead, headTilt: .16, gape: .20, slots: { bill: { c: '#a39a8c', kind: 'horn', grain: .5, rough: .5 }, knob: { c: '#5c0b09', kind: 'wet' }, ...face('#1a1b1b') }, horns: [] });
export const blue = (name) => classic(name, { snout: 1.18, skull: 1.18, headTilt: .22, slots: face('#113f5e'), teeth: .5, horns: [{ p: [[.07, .03, .36], [.18, .08, .44], [.25, .26, .50], [.23, .54, .47]], r: [.044, .040, .029, .003], n: 11 }, ...[[.10, .30], [.0, .46], [-.10, .58], [-.20, .52], [-.30, .36]].map(([z, h]) => ({ p: [[0, .10, z], [0, .11 + h * .55, z - .03 - h * .08], [0, .11 + h, z - .06 - h * .30]], r: [.036, .026, .003], mid: 1 }))],
  flesh: ({ U, T, k, S }) => { U.add(T.egg([0, -.015, .50], [.120, .072, .085]), 'head', k(.05)); S((X) => U.add(T.egg(X([.140, .085, -.17]), [.080, .085, .14]), 'head', k(.05)).add(T.egg(X([.165, -.07, -.10]), [.075, .110, .16]), 'head', k(.05))); } });
export const buffalo = (name) => classic(name, { neck: [[0, 9.9, 5.2], [0, 12.4, 7.6], [0, 15.2, 8.6], [0, 18.0, 9.0], [0, 19.9, 10.2]], neckR: [2.2, 1.85, 1.50, 1.30, 1.22, 1.25], head: [0, 20.7, 12.6], headLen: 8.4, headCell: .062, snout: .74, wide: 1.75, skull: 1.32, eyeAt: [[.135, .075, .135], .030, .5], headTilt: .10, gape: .56, needles: 15, needleR: .0125, gum: .027, teeth: .80, rings: 2.2, slots: { ...face('#0f3a5c'), horn: { c: '#4a4e4e', kind: 'horn', grain: 1.6 } }, horns: [{ p: [[.05, .15, -.13], [.22, .14, -.24], [.42, .17, -.27], [.57, .30, -.22], [.60, .47, -.14], [.53, .58, -.09]], r: [.080, .088, .074, .054, .030, .004], n: 18 }],
  flesh: ({ U, T, k, S }) => S((X) => { U.add(T.egg(X([.118, -.030, .150]), [.050, .052, .120]), 'head', k(.05)); U.add(T.tube([[.02, .125, .13], [.13, .165, .07], [.25, .170, -.03], [.33, .155, -.12]].map(X), [.030, .045, .040, .010], { n: 9, flat: [[0, 1, 0], .6] }), 'head', k(.03)).add(T.tube([[.13, -.07, .04], [.23, -.055, -.02], [.33, -.02, -.10]].map(X), [.05, .055, .008], { n: 8, flat: [[0, 1, 0], .6] }), 'head', k(.05)); }) });
export const stag = (name) => classic(name, { snout: .78, skull: 1.22, eyeAt: [[.108, .068, .150], .032, .6], headTilt: .24, slots: face('#1e1f20'), horns: [{ p: [[.11, .11, -.16], [.28, .165, -.20], [.47, .175, -.22], [.56, .27, -.24], [.66, .42, -.25]], r: [.050, .044, .038, .028, .003], n: 14 }, { p: [[.45, .17, -.22], [.60, .165, -.23], [.75, .185, -.24]], r: [.032, .026, .003] }, { p: [[.065, .13, -.18], [.105, .25, -.26], [.19, .32, -.31], [.36, .37, -.36]], r: [.044, .038, .030, .003], n: 12 }, { p: [[.19, .31, -.31], [.20, .42, -.34], [.185, .55, -.36]], r: [.028, .022, .003] }],
  flesh: ({ U, T, k, S }) => S((X) => U.add(T.tube([[.10, -.08, .06], [.20, -.075, -.03], [.29, -.05, -.13]].map(X), [.070, .065, .008], { n: 8, flat: [[.3, 0, 1], .6] }), 'head', k(.05)).add(T.tube([[.02, .115, .14], [.12, .160, .06], [.22, .175, -.05]].map(X), [.030, .042, .026], { n: 8 }), 'head', k(.03))) });
