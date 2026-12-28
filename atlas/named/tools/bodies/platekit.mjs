// Plate armour for any of the two-legged bodies: it follows the flesh (or what is worn over it) at a small distance, piece by piece.
import { add, sub, mul, norm, lerp, smooth, egg, limb, ring, frame } from '../sculpt.mjs';
import { X, both } from './giantkit.mjs';
import { over } from './folkkit.mjs';
import { fb, wear, line } from './wearkit.mjs';
/** S: what it follows ({ d, skin }); top and waist: heights of the breastplate; w: its half width; pad: size of the shoulder plates; part: the gear that shows it; slots plate and edge */
export function plates(B, S, o = {}) {
  const J = B.J, f = { top: 5.36, waist: 3.95, w: .56, pad: .27, g: .055, part: 'plate', lames: 3, neck: .20, legs: true, cell: .024, ...o }, P = B.piece('plate', { cell: f.cell, slot: 'plate', tris: [11000, 2100], soft: .05, k: .02, part: f.part }), E = B.piece('plateedge', { cell: .016, slot: 'edge', tris: [4200, 780], k: 0, part: f.part });
  // dark stuff under it, up to the neck, the wrists and the ankles
  const U = B.piece('plateunder', { cell: f.cell * 1.3, slot: 'under', tris: [5200, 1000], soft: .06, part: f.part }), wy = (Math.max(J.wr[1], (J.wr.R || J.wr)[1])) + .06, wx = Math.min(J.wr[0], J.el[0]) - .30; over(U, S, .022, (x, y, z) => Math.max(-.62 - z, y - f.top - .10 + .35 * Math.max(0, Math.abs(x) - f.neck), J.ankle[1] + .10 - y, Math.abs(x) > wx && y < J.sh[1] - 1 ? wy - y : -1)); U.paint = wear(5, .55, .8);
  over(P, S, f.g + .02, (x, y, z) => Math.max(f.waist - y, y - f.top + (z > 0 ? .8 * Math.max(0, f.neck - Math.abs(x)) : .05), Math.abs(x) - f.w - .05 * smooth(f.top - .4, f.top - 1, y)));
  for (let i = 0; i < f.lames; i++) { const y = f.waist - .02 - i * .17; over(P, S, f.g + .03 + .012 * i, (x, yy) => Math.max(Math.abs(yy - y + .05 * smooth(.35, 0, Math.abs(x))) - .092, Math.abs(x) - f.w * 1.35)); }
  // along a limb: from t0 to t1 of the way from a to b, no farther than r from its middle
  const along = (a, b, t0, t1, r, g) => { const u = sub(b, a), l2 = u[0] * u[0] + u[1] * u[1] + u[2] * u[2]; over(P, S, g, (x, y, z) => { const p = [x - a[0], y - a[1], z - a[2]], t = (p[0] * u[0] + p[1] * u[1] + p[2] * u[2]) / l2; return Math.max((t0 - t) * Math.sqrt(l2), (t - t1) * Math.sqrt(l2), Math.hypot(p[0] - u[0] * t, p[1] - u[1] * t, p[2] - u[2] * t) - r) * .85; }); };
  both((q, z) => { const s = X(q, J.sh), e = X(q, J.el), w = X(q, J.wr), h = X(q, J.hip), k = X(q, J.knee), a = X(q, J.ankle), R = f.pad;
    for (let i = 0; i < 3; i++) { const c = add(lerp(s, e, .02 + .17 * i), [q * (.05 - .015 * i), .06, 0]), G = egg(c, [R * (1.06 - .09 * i), R * .95, R * (1.10 - .08 * i)], frame([q * -.30, 1, 0])); P.add((x, y, z2) => Math.max(Math.abs(G(x, y, z2) - .02) - .024, c[1] - R * .25 - y), i ? 'uarm' + z : (x, y) => ({ chest: .4, ['uarm' + z]: .6 }), 0); }
    along(s, e, .52, .86, R * 1.4, f.g * .8); along(e, w, .10, .92, R * 1.4, f.g * .8); P.add(egg(add(e, [q * .02, 0, -.04]), [R * .60, R * .62, R * .62]), 'farm' + z, .03); if (f.legs) { along(h, k, .20, .86, R * 1.8, f.g); along(k, a, .10, .88, R * 1.5, f.g * .9); P.add(egg(add(k, [0, .02, R * .28]), [R * .72, R * .80, R * .66]), 'shin' + z, .03); }
    const cut = (A, C, t, bone, n) => { const c = lerp(A, C, t), d = norm(sub(C, A)); let r = .04; const sd = norm([d[1], -d[0], 0]); while (r < .5 && S.d(...add(c, mul(sd, r))) < f.g) r += .01; /* from the middle outwards, or it would find the hip beside the arm */ E.add(ring(c, d, r, n), bone); }; cut(e, w, .92, 'farm' + z, .024); cut(e, w, .16, 'farm' + z, .022); if (f.legs) cut(k, a, .86, 'shin' + z, .026); });
  P.paint = (p) => { const v = .60 + .72 * fb(p, 4), r = smooth(.55, .75, fb(p, 7, 3)); return [v * (1 - .25 * r), v * (1 - .32 * r), v * (1 - .38 * r)]; }; const t = f.top, w0 = f.waist;
  for (const pts of [[[-f.w * .62, t - .06], [-f.w * .34, t - .20], [0, t - .27], [f.w * .34, t - .20], [f.w * .62, t - .06]], [[-f.w * .85, w0 + .06], [-f.w * .4, w0 + .01], [0, w0 - .04], [f.w * .4, w0 + .01], [f.w * .85, w0 + .06]], [[0, t - .27], [0, (t + w0) / 2], [0, w0 - .04]]]) E.add(line(P, pts, .021, { k: 5 }), 'chest'); E.paint = wear(6, .8, .5); return P;
}
