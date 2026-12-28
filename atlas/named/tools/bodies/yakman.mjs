// A yak man of the Great Divide, as Yaka Razorhoof: the body of a minotaur with brown wool on hips, shoulders and hands, bare tan arms and belly, a broad
// shaggy head with short horns and small ears, and a staff with a blade of blue ice.
import minotaur from './minotaur.mjs';
import { add, sub, mul, norm, lerp, clamp, smooth, ball, egg, limb, tube, ring, frame, noise } from '../sculpt.mjs';
import { X, both } from './brutekit.mjs';
import { hand } from './parts.mjs';
import { fb, wear, cuff } from './wearkit.mjs';
import { fur } from './furkit.mjs';
import { down, ready } from './gripkit.mjs';
export default () => {
  const B = minotaur({ hold: { body: { h: .058, want: [-.05, .985, .16], lean: .5, carry: ready(-.95) } } }); B.name = 'yakman'; const T = B.T, J = B.J; B.pieces = B.pieces.filter((p) => !['horns', 'wraps'].includes(p.name)); Object.assign(B.slots, { skin: { c: '#7c4a2e', kind: 'skin', grain: 2 }, fur: { c: '#3a2012', kind: 'hair', grain: 2.6 }, hide: { c: '#3a2014', kind: 'skin', grain: 2.4 }, horn: { c: '#5c5044', kind: 'horn' }, hoof: { c: '#2c2420', kind: 'horn' }, wrap: { c: '#2c1e14', kind: 'leather', grain: 1.4 } }); B.slots.ice = { c: '#5f8aa8', kind: 'wet' }; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i]));
  // wool over the forehead, the cheeks and the chin, and gauntlets of it on the hands
  const W = B.piece('wool', { cell: .026, slot: 'fur', tris: [6400, 1200], soft: .05, k: .05 }), lock = (a, b, c, r, bone) => W.add(T.tube([a, b, c], [r, r * .85, .008], { n: 9 }), bone);
  W.add(T.egg([0, .33, -.02], [.285, .150, .285]), 'head').add(T.egg([0, .12, -.22], [.33, .36, .26]), 'head'); for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; lock([u * .20, .42 - .06 * u * u, .10], [u * .25, .36 - .06 * u * u, .27 - .06 * u * u], [u * .27, .17 - .05 * (i & 1), .315 - .10 * u * u], .062, 'head'); } for (const q of [-1, 1]) for (let i = 0; i < 6; i++) lock([q * .24, .12 - .06 * i, .02 + .05 * i], [q * (.31 - .012 * i), -.06 - .06 * i, .05 + .055 * i], [q * (.27 - .02 * i), -.28 - .045 * i, .05 + .06 * i], .070, i > 2 ? 'jaw' : 'head'); for (let i = 0; i < 5; i++) lock([(i - 2) * .045, -.34, .40], [(i - 2) * .055, -.47, .42], [(i - 2) * .05, -.66 + .03 * (i & 1), .38], .055, 'jaw'); W.cut(T.egg([0, .02, .52], [.19, .17, .30]), .03);
  for (const q of [-1, 1]) for (let i = 0; i < 9; i++) { const s = X(q, J.sh), a = -1.5 + i * .42; W.add(tube([add(s, [q * -.10, .34, 0]), add(s, [q * (.10 + .28 * Math.cos(a)), .20, .36 * Math.sin(a)]), add(s, [q * (.10 + .34 * Math.cos(a)), -.22 - .10 * (i & 1), .40 * Math.sin(a)])], [.20, .17, .02], { n: 8 }), 'uarm' + (q > 0 ? 'L' : 'R'), .06); }
  both((q, z) => { const e = X(q, J.el), w = X(q, J.wr), d = norm(sub(w, e)); W.add(limb(lerp(e, w, .58), add(w, mul(d, .10)), .275, .235), 'farm' + z, .05); if (q > 0) W.add(egg(add(w, mul(d, .30)), [.225, .27, .27], frame(d)), 'hand' + z, .08); else { const G = B.grip.bodyR; W.add(egg(add(w, add(mul(G.d, .15), mul(G.n, -.05))), [.215, .235, .150], frame(G.d, G.a)), 'hand' + z, .08); } }); fur(W, 12, .05, { lo: .40, hi: 1.15 });
  const N = B.piece('horns', { cell: .020, slot: 'horn', tris: [1700, 340], k: .01 }); for (const q of [-1, 1]) N.add(T.tube([[q * .19, .30, -.06], [q * .38, .33, -.05], [q * .49, .44, .0], [q * .47, .60, .05]], [.085, .080, .058, .005], { n: 18 }), 'head'); N.paint = (p) => { const v = .55 + .8 * fb(p, 5); return [v, v, v]; };
  // the staff in the right hand, with a forked blade of ice
  { const G = B.grip.bodyR, { a, at } = G, fl = [G.n, .35], St = B.piece('staff', { cell: .022, slot: 'wrap', tris: [1500, 300], k: .01 }), I = B.piece('ice', { cell: .024, slot: 'ice', tris: [2200, 420], k: .03 }); St.add(limb(at(-down(G, .14)), at(2.1), .058, .055), 'handR'); for (const u of [1.9, 2.05, -.35, .35]) St.add(ring(at(u), a, .060, .022), 'handR'); St.paint = wear(6, .5, .9);
    I.add(limb(at(2.05), at(3.15), .13, .010, fl), 'handR'); for (const q of [-1, 1]) I.add(tube([at(2.15), at(2.35, q * .30), at(2.80, q * .52)], [.13, .12, .008], { n: 10, flat: fl }), 'handR').add(tube([at(2.15), at(2.02, q * .22), at(1.80, q * .38)], [.10, .08, .006], { n: 8, flat: fl }), 'handR'); I.warp = (x, y, z, d) => Math.abs(d) < .06 ? .022 * (noise(x * 9, y * 6, z * 9) - .5) : 0; I.paint = (p) => { const v = .55 + .9 * noise(p[0] * 7, p[1] * 5, p[2] * 7); return [v, v, v * 1.05]; }; }
  return B;
};
