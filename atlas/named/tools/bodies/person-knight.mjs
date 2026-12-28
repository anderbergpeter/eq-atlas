// A dark elf in full plate, as Ambassador D'Vinn: blue black skin, white hair swept back, a breastplate with a ridge, plates on arms and legs, and a red
// tabard from the belt. gear: `elf`, `sword`, `tabard`.
import { add, sub, mul, norm, lerp, clamp, smooth, ball, egg, limb, tube, ring, frame } from '../sculpt.mjs';
import { man, sweep, over, X, both } from './folkkit.mjs';
import { fb, wear, front, line, belt, boots, cuff, robe, folds } from './wearkit.mjs';
import { ready, sword } from './gripkit.mjs';
export default () => {
  const B = man('person-knight', { hands: false, face: { ear: .85, point: .2, cheek: 1.2, brow: 1.2, slant: .6, jaw: .95, nose: 1.0, noseW: .85, open: .018 }, elf: 1.05, iris: [.62, .10, .08], make: { brows: .3, hollow: .5 }, lip: [.8, .7, .8], slots: {
    skin: { c: '#1e3450', kind: 'skin', grain: 2.6 }, hair: { c: '#c8ccd2', kind: 'hair' }, plate: { c: '#6e6c48', kind: 'horn', rough: .42, grain: 3 }, greave: { c: '#6e6c48', kind: 'horn', rough: .42, grain: 3 }, edge: { c: '#9a946a', kind: 'horn', rough: .34 }, under: { c: '#1a1a1c', kind: 'mail', grain: 1.2 }, cloth: { c: '#7c1210', kind: 'cloth', grain: 1.6 }, leather: { c: '#2c1c12', kind: 'leather' }, steel: { c: '#a4a8ae', kind: 'metal', rough: .3 } },
    hide: (p) => p[1] < 5.1 && !(Math.abs(p[0]) > .66 && p[1] < 3.3) }), J = B.J, S = B.S;
  sweep(B, { back: .62, brow: .20, w: .15 });
  const U = B.piece('under', { cell: .030, slot: 'under', tris: [4200, 900], soft: .06 }); B.trunk(U, .024); B.arms(U, .022); B.legs(U, .024); U.keep((x, y, z) => Math.max(y - 5.58, .3 - y, Math.abs(x) > .74 ? 3.32 - y : -1)); U.paint = wear(4, .7, .5);
  // the breastplate, drawn to a ridge in the middle, and lames below it
  const P = B.piece('plate', { cell: .022, slot: 'plate', tris: [7600, 1500], soft: .05 }), E = B.piece('edges', { cell: .014, slot: 'edge', tris: [4600, 800], k: 0 }); const rid = (P2) => { P2.warp = (x, y, z, d) => z > 0 && d < .2 && d > -.3 && Math.abs(x) < .3 ? -.045 * smooth(.16, 0, Math.abs(x)) : 0; };
  over(P, S, .075, (x, y, z) => Math.max(4.08 - y, y - 5.47 + (z > 0 ? .8 * Math.max(0, .20 - Math.abs(x)) : .05), Math.abs(x) - .60 - .05 * smooth(5.0, 4.4, y))); rid(P);
  for (let i = 0; i < 4; i++) { const y = 4.06 - i * .165; P.add((x, yy, z) => { const h = Math.abs(yy - y + .06 * smooth(.35, 0, Math.abs(x))) - .098, q = (Math.hypot(x / 1.02, (z + .02) / .86) - (.465 + .035 * i) - .10 * (y - yy)) * .84; return Math.max(Math.abs(q) - .022, h); }, i < 2 ? 'spine' : 'root', 0); }
  both((q, z) => { const s = X(q, J.sh), e = X(q, J.el), w = X(q, J.wr), h = X(q, J.hip), k = X(q, J.knee), a = X(q, J.ankle);
    for (let i = 0; i < 3; i++) { const c = add(lerp(s, e, .05 + .17 * i), [q * (.035 - .01 * i), .05, 0]), G = egg(c, [.255 - .022 * i, .235, .265 - .02 * i], frame([q * -.30, 1, 0])); P.add((x, y, z2) => Math.max(Math.abs(G(x, y, z2) - .02) - .022, c[1] - .06 - y), i ? 'uarm' + z : (x, y) => ({ chest: .4, ['uarm' + z]: .6 }), 0); }
    { const u = sub(w, e), l2 = u[0] * u[0] + u[1] * u[1] + u[2] * u[2], sd = q; over(P, S, .050, (x, y, z2) => { const t = ((x - e[0]) * u[0] + (y - e[1]) * u[1] + (z2 - e[2]) * u[2]) / l2; return Math.max(.16 - t, t - .94, sd * -x + .55) * .8; }); } P.add(egg(add(e, [q * .02, 0, -.05]), [.155, .16, .155]), 'farm' + z, .02); E.add(ring(lerp(e, w, .90), norm(sub(w, e)), .132, .022), 'farm' + z).add(ring(lerp(e, w, .18), norm(sub(w, e)), .158, .020), 'farm' + z);
    const L = B['gr'] || (B.gr = B.piece('greaves', { cell: .022, slot: 'greave', tris: [5600, 1100], soft: .05 })); if (q > 0) over(L, S, .056, (x, y, z2) => Math.max(Math.abs(y - 2.62) - .50, Math.abs(x) - .60)), over(L, S, .050, (x, y, z2) => Math.max(Math.abs(y - 1.05) - .68, Math.abs(x) - .8)); L.add(egg(add(k, [0, .01, .06]), [.185, .20, .185]), 'shin' + z, .02).add(egg(lerp(k, a, .32), [.195, .40, .20], frame(sub(k, a))), 'shin' + z, .04); E.add(ring(lerp(h, k, .84), norm(sub(k, h)), .222, .020), 'thigh' + z).add(ring(lerp(k, a, .16), norm(sub(a, k)), .212, .020), 'shin' + z).add(tube([add(k, [0, .10, .235]), add(k, [0, -.10, .235])], .022), 'shin' + z); });
  boots(B.gr, B, { top: .80, r: [.150, .150], L: .96, toe: [.135, .090, .22] }); B.gr.paint = P.paint = (p) => { const v = .62 + .70 * fb(p, 4), r = smooth(.55, .75, fb(p, 7, 3)); return [v * (1 - .25 * r), v * (1 - .32 * r), v * (1 - .38 * r)]; };
  for (const pts of [[[-.36, 5.33], [-.20, 5.16], [0, 5.11], [.20, 5.16], [.36, 5.33]], [[-.50, 4.16], [-.25, 4.10], [0, 4.04], [.25, 4.10], [.50, 4.16]], [[-.34, 4.86], [-.12, 4.62], [0, 4.40], [.12, 4.62], [.34, 4.86]]]) E.add(line(P, pts, .020, { k: 5 }), 'chest'); E.paint = wear(6, .8, .5);
  // gauntlets
  const Ga = B.piece('gauntlets', { cell: .019, slot: 'plate', tris: [3600, 720], soft: .04, k: .02 }); B.hands(Ga, null, .64, 1.18, [.75, 1.0], 0, { hold: { sword: { h: .036, carry: ready() } } }); both((q, z) => { const e = X(q, J.el), w = X(q, J.wr); Ga.add(limb(lerp(e, w, .84), w, .128, .098), 'farm' + z, .03); }); Ga.paint = wear(8, .55, .8);
  const Le = B.piece('belt', { cell: .017, slot: 'leather', tris: [1400, 280], k: 0 }); belt(Le, 3.62, .525, .060, .030, .90); E.add(ring([0, 3.60, .515], [0, 0, 1], .075, .020), 'root');
  const Ta = B.piece('tabard', { cell: .022, slot: 'cloth', tris: [2200, 440], soft: .07, part: 'tabard' }); robe(Ta, { y1: 3.60, y0: 1.60, w: [.54, .64], d: [.52, .60], th: .020, folds: .03, n: 13 }); Ta.keep((x, y, z) => Math.abs(x) - .25 - .04 * smooth(3.4, 1.8, y)); Ta.paint = folds(17, .62, .6, .30);
  sword(B, B.grip.swordR, { L: 2.35, w: .068, guard: .22, tip: .30 });
  return B;
};
