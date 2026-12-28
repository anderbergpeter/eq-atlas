// Cazic Thule, the god of fear, as in the Plane of Fear: a hulk of brown stringy flesh with a bald lump of a head that hangs down before the
// chest, thin spikes on the crown, two great arms with claws as long as a man and two small ones at the waist, short legs, a rag of hide.
import { add, sub, mul, norm, lerp, clamp, smooth, ball, egg, limb, tube, frame, fbm, noise } from '../sculpt.mjs';
import { brute } from './brutekit.mjs';
import { headAt, hand } from './parts.mjs';
import { fb, wear } from './wearkit.mjs';
export default () => {
  const S2 = (q) => [[q * .62, 3.96, .10], [q * 1.10, 3.62, .28], [q * 1.16, 3.06, .74]];
  const B = brute('cazic', { slope: 0, head: [0, 5.42, 1.06], headS: 1.22, tilt: .72, J: { hip: [.46, 2.62, 0], knee: [.74, 1.55, .28], ankle: [.86, .42, -.06], sh: [1.34, 4.94, .05], el: [2.10, 3.66, .02], wr: [2.14, 2.60, .60] },
    rig: Object.fromEntries([[1, 'L'], [-1, 'R']].flatMap(([q, z]) => { const [s, e, w] = S2(q); return [['suarm' + z, ['spine', s]], ['sfarm' + z, ['suarm' + z, e]], ['shand' + z, ['sfarm' + z, w]]]; })),
    slots: { skin: { c: '#372413', kind: 'skin', grain: 1.5 }, nail: { c: '#2c1a10', kind: 'horn', grain: 1 }, hide: { c: '#3e200c', kind: 'leather', grain: 1.4 }, eye: { c: '#e8b43a', kind: 'glow' }, spike: { c: '#24120a', kind: 'horn', grain: 1 } } }), T = B.T, J = B.J;
  // the flesh runs in cords, as roots do
  const cord = (x, y, z) => { const a = noise(x * 2.1 + 5, y * 1.5, z * 2.1), b = noise(x * 4.3, y * 3.1 + 9, z * 4.3); const c = noise(x * 9, y * 5, z * 9 + 3); return Math.max(1 - Math.abs(a * 2 - 1) * 6, (1 - Math.abs(b * 2 - 1) * 5) * .8, (1 - Math.abs(c * 2 - 1) * 4) * .45, 0); };
  const skin = (Q, deep = .055) => { Q.warp = (x, y, z, d) => Math.abs(d) < .3 ? -deep * cord(x, y, z) + .03 * (fbm(x * 3, y * 3, z * 3) - .5) : 0; Q.paint = (p, n) => { const f = B.furrow(Q, p, n), c = cord(...p), a = (.34 + .70 * fb(p, 2.2) + .85 * c) * (1 - .72 * f), g = smooth(.50, .72, fb(p, 1.7, 4)); return [a * (1.0 - .22 * g), a * (.94 + .14 * g + .06 * c), a * (.84 + .05 * c)]; }; };
  const P = B.piece('body', { cell: .034, slot: 'skin', tris: [13000, 3000], soft: .05 }), N = B.piece('nails', { cell: .022, slot: 'nail', tris: [2400, 480], soft: .02, k: .02 }); B.trunk(P); B.arms(P); B.legs(P); for (const q of [-1, 1]) P.add(limb([q * .35, 5.25, .2], [q * 1.25, 5.15, .0], .42, .38), 'chest', .2).add(egg([q * .55, 4.75, .30], [.62, .46, .32]), 'chest', .16);
  P.add(limb([0, 5.0, .15], T([0, .05, -.15]), .50, .40), 'neck', .25); B.hands(P, N, 1.42, 1.75, [.42, .42], .98, { claw: 2.1, spread: .20 }); B.feet(P, N, 1.15, 1.35);
  for (const [q, z] of [[1, 'L'], [-1, 'R']]) { const [s, e, w] = S2(q), d = norm(sub(w, e)); P.add(ball(s, .22), 'spine', .15).add(limb(s, e, .19, .14), 'suarm' + z, .08).add(egg(lerp(s, e, .5), [.17, .27, .17], frame(sub(e, s))), 'suarm' + z, .06).add(limb(e, w, .145, .10), 'sfarm' + z, .06); hand(P, add(w, mul(d, .04)), d, [q * -.3, .6, 1], [-q, -.3, 0], .66, { r: 1.3, curl: .45, bone: 'shand' + z, fing: 'shand' + z, nail: .85, claw: 2, spread: .16, N }); }
  skin(P); P.keep((x, y) => -y, 0);
  // the head: a lump with a heavy brow, a blunt snout that droops like a beak, folds round a wide shut mouth
  const H = B.piece('head', { cell: .021, slot: 'skin', tris: [6500, 1300], soft: .04 }), E = B.piece('eyes', { cell: .010, slot: 'eye', tris: [200, 60], k: 0 });
  H.add(T.egg([0, .20, -.10], [.40, .40, .46]), 'head', 0).add(T.egg([0, .02, .16], [.34, .30, .30]), 'head', .12).add(T.limb([0, .06, .30], [0, -.24, .48], .22, .15), 'head', .12).add(T.egg([0, -.30, .22], [.27, .15, .26]), 'jaw', .10).add(T.tube([[-.30, .12, .24], [-.14, .20, .42], [0, .14, .47], [.14, .20, .42], [.30, .12, .24]], .070, { n: 12 }), 'head', .08);
  for (const q of [-1, 1]) { H.add(T.egg([q * .27, -.04, .20], [.14, .12, .16]), 'head', .08).add(T.egg([q * .30, .28, .02], [.16, .17, .22]), 'head', .10).add(T.tube([[q * .10, -.12, .50], [q * .24, -.20, .36], [q * .30, -.32, .14]], [.06, .055, .04], { n: 7 }), 'head', .05).cut(T.egg([q * .185, .045, .43], [.075, .034, .10]), .03).cut(T.ball([q * .055, -.18, .62], .022), .02); E.add(T.ball([q * .175, .042, .335], .040), 'head', 0); }
  H.cut(T.tube([[-.28, -.31, .16], [-.20, -.285, .36], [0, -.30, .48], [.20, -.285, .36], [.28, -.31, .16]], .017, { n: 14 }), .03); H.add(limb([0, 5.0, .15], T([0, .05, -.2]), .52, .44), 'neck', .2); skin(H, .024);
  const K = B.piece('spikes', { cell: .013, slot: 'spike', tris: [1100, 260], k: 0 }); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = .05 + .021 * i, x = Math.sin(a) * r, z = -.12 + Math.cos(a) * r, b = T([x, .54, z]), h = .46 + .26 * noise(i * 3.1, 1, 1); K.add(limb(b, add(b, [x * .35, h, -.06 + z * .2]), .026, .005), 'head'); }
  const G = B.piece('rag', { cell: .030, slot: 'hide', tris: [2200, 460], soft: .08 }); B.skirt(G, 3.10, (a) => 2.84 - .98 * Math.exp(-((a / .40) ** 4)) - .80 * Math.exp(-(((Math.abs(a) - 3.14) / .55) ** 4)) + .04 * Math.sin(a * 17) + .03 * Math.sin(a * 31), .60, .80, .034, .045, 10); G.paint = wear(3, .55, .8, [1, .96, .9]);
  return B;
};
