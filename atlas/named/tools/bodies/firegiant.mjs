// A fire giant, as King Tranix and his court in Nagafen's Lair: a block of a man, as broad at the waist as at the breast, on short thick legs, with great
// fists and splayed feet; a wide pleated turban over the brow, black brows that stand out like horns, a moustache that hangs past the mouth, and only a
// knotted green cloth round the hips. gear: `sword`.
import { add, sub, mul, norm, lerp, clamp, smooth, ball, egg, limb, tube, frame, noise } from '../sculpt.mjs';
import { giant, X, both } from './giantkit.mjs';
import { over } from './folkkit.mjs';
import { face } from './parts.mjs';
import { fb, wear, faceTone } from './wearkit.mjs';
export default () => {
  const B = giant('firegiant', { m: 1.30, w: 1.22, headS: 1.36, head: [0, 5.60, .34], tilt: .06, drop: .42, J: { hip: [.50, 2.92, 0], knee: [.70, 1.66, .14], ankle: [.80, .42, -.06], sh: [1.24, 4.80, .0], el: [1.66, 3.80, -.06], wr: [1.84, 2.94, .34] }, slots: {
    skin: { c: '#54322b', kind: 'skin', grain: 2 }, turban: { c: '#a69c7a', kind: 'cloth', grain: 1.6 }, cap: { c: '#5a1a12', kind: 'cloth', grain: 1.6 }, beard: { c: '#121010', kind: 'hair' }, eye: { c: '#ffc21e', kind: 'glow' }, cloth: { c: '#4a5016', kind: 'cloth', grain: 1.4 }, belt: { c: '#2a1a12', kind: 'leather' }, metal: { c: '#8a8d92', kind: 'horn', rough: .35 }, nail: { c: '#3a2218', kind: 'horn' } } }), T = B.T, J = B.J; B.reach = 8;
  const S = B.piece('body', { cell: .034, slot: 'skin', tris: [13500, 2800], soft: .05, k: .05 }), N = B.piece('nails', { cell: .020, slot: 'nail', tris: [1200, 260], k: 0 }); B.trunk(S, .05); B.arms(S, .09); B.legs(S, .10); B.hands(S, N, 1.30, 1.62, [1.70, 1.70], 0, { fist: true }); B.feet(S, N, 1.74, 1.46); N.paint = () => [1, 1, 1];
  // the trunk: ribs, belly and hips in one broad block, and a heavy breast that hangs a little over it
  S.add(egg([0, 3.62, .10], [1.02, .74, .66]), 'spine', .20).add(egg([0, 3.10, .04], [.96, .48, .60]), 'root', .20).add(egg([0, 3.42, .34], [.70, .52, .44]), 'spine', .22).cut(egg([0, 3.36, .80], [.045, .055, .07]), .04).add(limb([0, 4.86, .06], [0, 5.40, .24], .46, .42), 'neck', .14);
  for (const q of [-1, 1]) S.add(egg([q * .46, 4.50, .36], [.54, .36, .30], frame([q * .22, 1, -.22])), 'chest', .07).add(limb([q * .16, 5.14, -.04], [q * 1.08, 4.88, -.06], .32, .32), 'chest', .16).add(egg([q * .80, 4.10, .02], [.34, .72, .46], frame([q * .06, 1, 0])), 'chest', .16);
  // the lower arm is as thick as the upper one, and so is the calf
  both((q, z) => { const e = X(q, J.el), w = X(q, J.wr), k = X(q, J.knee), a = X(q, J.ankle), c = norm(sub(w, e)); S.add(egg(lerp(e, w, .36), [.32, .52, .32], frame(c)), 'farm' + z, .08).add(limb(lerp(e, w, .5), w, .27, .215), 'farm' + z, .08).add(limb(k, a, .32, .27), 'shin' + z, .10).add(egg(add(lerp(k, a, .34), [0, 0, -.08]), [.33, .44, .34]), 'shin' + z, .08); });
  // dull red: pale on breast and belly, dark on the shoulders and in the furrows
  const skin = (p) => { const v = .60 + .50 * fb(p, 2.4), bel = smooth(1.15, .3, Math.abs(p[0])) * smooth(2.7, 3.2, p[1]) * smooth(5.0, 4.5, p[1]) * smooth(.1, .5, p[2]), sh = .30 * smooth(.95, 1.25, Math.abs(p[0])) * smooth(4.2, 4.6, p[1]); return [v * (1 + .42 * bel - sh), v * (1 + .62 * bel - sh), v * (1 + .58 * bel - sh)]; }; S.paint = skin;
  // the cloth: a band round the hips, a broad flap in front with folds that run to the knot, and one behind
  const C = B.piece('loincloth', { cell: .026, slot: 'cloth', tris: [4200, 820], soft: .06, k: .03 }), top = (x, z) => 3.30 - .10 * smooth(.2, .9, Math.abs(x)) * (z > 0 ? -1 : 0), low = (x, z) => 2.40 + (z > 0 ? 1.05 : .95) * Math.max(0, Math.abs(x) - .16) ** 1.15;
  over(C, S, .045, (x, y, z) => Math.max(y - top(x, z), Math.min(3.10, low(x, z)) - y, Math.abs(x) - 1.16) * .8); C.add((x, y, z) => { const w = .52 * smooth(2.25, 3.25, y) + .10; return Math.max(Math.abs(z - (.60 + .16 * smooth(2.3, 3.2, y))) - .035 - .02 * Math.sin(x * 22 / (w + .3)), Math.abs(x) - w, 2.34 + .10 * Math.sin(x * 9) - y, y - 3.24) * .7; }, 'root', .03).add(egg([.10, 3.20, .86], [.15, .10, .09]), 'root', .03).add(limb([.16, 3.16, .86], [.34, 2.86, .80], .06, .035), 'root', .02);
  C.warp = (x, y, z, d) => Math.abs(d) < .12 ? .020 * Math.sin(Math.atan2(x - .08, 3.42 - y) * 13 + (z < 0 ? 2 : 0)) * smooth(1.2, .5, Math.abs(x)) + .014 * Math.sin(y * 24 + 3 * noise(x * 2, y, z * 2)) * smooth(.5, 1, Math.abs(x)) : 0;
  C.paint = (p) => { const v = (.58 + .6 * fb(p, 3)) * (1 + .22 * Math.sin(Math.atan2(p[0] - .08, 3.42 - p[1]) * 13)); return [v, v, v * .95]; };
  // ---------- the head ----------
  const H = B.piece('head', { cell: .0165, slot: 'skin', tris: [7200, 1300], soft: .03 }), E = B.piece('eyes', { cell: .009, slot: 'eye', tris: [700, 100], k: 0 }); face(H, E, T, { brow: 2.0, jaw: 1.42, cheek: 1.35, nose: 1.15, noseW: 1.45, ear: 1.0, point: .4, open: .0150, slant: 1.35, eye: .045, lip: 1.1, gaunt: 0 });
  H.paint = faceTone(T, (p) => mul(skin(p), .92), { hollow: .60, line: 0, brows: 0, lip: [.85, .62, .60] }); E.paint = () => [1, 1, 1];
  // brows that stand out past the temples, and a moustache down both sides of the chin
  const D = B.piece('beard', { cell: .0155, slot: 'beard', tris: [3000, 560], soft: .03, k: .02 }); for (const q of [-1, 1]) D.add(T.tube([[q * .028, .050, .385], [q * .110, .100, .385], [q * .215, .150, .315], [q * .325, .235, .270]], [.026, .042, .036, .004], { n: 14 }), 'head').add(T.tube([[q * .006, -.185, .375], [q * .085, -.195, .362], [q * .160, -.275, .305], [q * .182, -.400, .275], [q * .172, -.500, .275]], [.032, .048, .052, .044, .008], { n: 18 }), 'head');
  D.warp = (x, y, z, d) => Math.abs(d) < .08 ? .0035 * Math.sin(x * 160 + y * 14) : 0; D.uv = (p) => [p[0] * 2, p[1]]; D.paint = wear(8, .7, .8);
  // the turban: a wide thick wrap that rests on the brow and hangs to the ears; its pleats spread from the middle of the forehead
  const F = B.piece('turban', { cell: .020, slot: 'turban', tris: [9000, 1700], soft: .05, k: .05 }), loc = (x, y, z) => { const p = mul(sub([x, y, z], T([0, 0, 0])), 1 / T.s); return p; }, ang = (p) => Math.atan2(p[0], p[1] - .02);
  const pl = (p) => { const a = ang(p) + .10 * Math.sin(p[2] * 5); return 1 - Math.abs(Math.sin(a * 14)) ** .6; };
  F.add((x, y, z) => { const p = loc(x, y, z), sag = .16 * smooth(.25, .62, Math.abs(p[0])), dy = p[1] - .315 + sag, e = Math.hypot(p[0] / .620, dy / (dy > 0 ? .315 : .215), (p[2] + .02) / .470), d = (e - 1) * .30; return Math.max(d, .125 - .13 * smooth(.2, .5, Math.abs(p[0])) - .10 * smooth(.1, -.3, p[2]) - p[1]) * T.s * .9; }, 'head', 0);
  F.warp = (x, y, z, d) => { if (Math.abs(d) > .16) return 0; const p = loc(x, y, z); return T.s * .020 * pl(p) * smooth(.08, .24, Math.hypot(p[0], p[1] - .02)); };
  F.uv = (p) => { const l = loc(...p); return [ang(l) * .8, Math.hypot(l[0], l[1]) * 1.2]; }; F.paint = (p) => { const l = loc(...p), v = (.62 + .50 * smooth(.15, .55, Math.hypot(l[0], l[1]))) * (1 - .34 * pl(l) ** 2) * (.84 + .3 * fb(p, 2)); return [v, v * .99, v * .95]; };
  const Q = B.piece('cap', { cell: .022, slot: 'cap', tris: [700, 140], soft: .04, k: .03 }); Q.add(T.egg([0, .555, -.06], [.30, .125, .26]), 'head', 0).add(T.tube([[0, .63, -.06], [0, .70, -.06], [.01, .765, -.065]], [.055, .030, .004], { n: 6 }), 'head'); Q.paint = wear(4, .7, .6);
  // a broad sword
  { const w = X(-1, J.wr), d = norm(sub(w, X(-1, J.el))), g = add(w, add(mul(d, .46), [.05, 0, .10])), a = norm([.30, .22, .93]), b = norm([0, .97, -.22]), n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], at = (u, v = 0) => add(g, add(mul(a, u), mul(b, v))), dt = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2];
    const W = B.piece('grip', { cell: .020, slot: 'belt', tris: [500, 120], k: 0, part: 'sword' }), A = B.piece('blade', { cell: .017, slot: 'metal', tris: [1700, 340], k: 0, part: 'sword' }); W.add(limb(at(-.32), at(.22), .052, .046), 'handR').add(ball(at(-.36), .080), 'handR'); A.add((x, y, z) => { const p = sub([x, y, z], g), u = dt(p, a), v = dt(p, b), t = dt(p, n), h = .125 * clamp((2.5 - u) / .34); return Math.max(.22 - u, u - 2.5, Math.abs(v) - h, Math.abs(t) - .038 * (1 - .75 * Math.abs(v) / .125) + .010 * smooth(.04, .0, Math.abs(v))) * .8; }, 'handR', 0).add(limb(at(.23, -.30), at(.23, .30), .055, .055), 'handR'); A.paint = wear(5, .6, .7); W.paint = wear(8, .6, .8); }
  return B;
};
