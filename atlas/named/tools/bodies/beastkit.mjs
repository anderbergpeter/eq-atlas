// The four-legged beasts: a skeleton with three joints in every leg, paws, and a coat of fur in two colours. A beast is sculpted about four
// feet high at the shoulder; the size in named.json makes the great ones.
import { Body, add, sub, mul, norm, lerp, clamp, smooth, ball, egg, limb, tube, frame, fbm, noise } from '../sculpt.mjs';
export const X = (q, p) => [q * p[0], p[1], p[2]], both = (g) => { g(1, 'L'); g(-1, 'R'); }, fb = (p, s, o = 0) => fbm(p[0] * s + o, p[1] * s, p[2] * s);
/** F and H: shoulder, elbow, wrist and hip, knee, hock of the left legs; the rest are the points where the bones begin */
export function beast(name, o) {
  const rig = { root: [null, o.root], chest: ['root', o.chest], neck: ['chest', o.neck], head: ['neck', o.head], jaw: ['head', o.jaw], tail1: ['root', o.tail[0]], tail2: ['tail1', o.tail[1]], ...o.rig };
  both((q, z) => 'abc'.split('').forEach((n, i) => { rig['f' + n + z] = [i ? 'f' + 'ab'[i - 1] + z : 'chest', X(q, o.F[i])]; rig['h' + n + z] = [i ? 'h' + 'ab'[i - 1] + z : 'root', X(q, o.H[i])]; }));
  const B = new Body(name, rig, o.slots); B.reach = o.reach || 6; B.far = .11; B.farTris = 700; B.aoR = .55; B.angle = .7; return B;
}
/** a dog's paw at a, four toes with claws into C */
export const paw = (P, C, a, yaw, r, bone, L = .2, o = {}) => { const at = (d, t, y) => [a[0] + Math.sin(yaw + t) * d, y, a[2] + Math.cos(yaw + t) * d], h = o.h || .17; P.add(egg([a[0] + Math.sin(yaw) * r * .3, h, a[2] + Math.cos(yaw) * r * .3], [r * 1.02, h, r * 1.15]), bone, .07); for (let i = 0; i < 4; i++) { const t = (i - 1.5) * .40, m = i % 3 ? 1.12 : .98; P.add(limb(at(r * .5, t, h * 1.05), at(r * 1.45 * m, t * .8, h * .72), r * .34, r * .29), bone, .035); C.add(tube([at(r * 1.60 * m, t * .8, h * .85), at(r * 1.60 * m + L * .55, t * .8, h * .75), at(r * 1.60 * m + L, t * .8, .015)], [r * .15, r * .12, .004], { n: 8 }), bone); } };
/** fur that lies backward along the body and downward on the legs: tufts, dark at the root */
export const pelt = (P, a, o = {}) => { const f = { s: 7, lo: .34, hi: 1.15, z: .30, y: .42, calm: () => 1, ...o }, t = (x, y, z) => noise(x * f.s, y * f.s * f.y + .8 * noise(x * 2.4, y * 2.4, z * 2.4), z * f.s * f.z + y * f.s * .20) * .7 + .3 * noise(x * f.s * 2.1, y * f.s * f.y * 2, z * f.s * f.z * 2 + y * f.s * .4); P.warp = (x, y, z, d) => Math.abs(d) < a * 2 ? a * (.52 - t(x, y, z)) * f.calm(x, y, z) : 0; P.uv = f.hang ? (p) => [Math.atan2(p[0], p[2] + .3) * 1.7, p[1] * 1.8 + Math.hypot(p[0], p[2]) * .5] : (p) => [(p[1] - Math.abs(p[0])) * .62 + .16 * noise(p[0] * 3, p[1] * 3, p[2] * 3), (p[2] * .8 - p[1] * .55) * 2.2]; const base = (p) => { const v = f.lo + f.hi * t(...p) * (.62 + .76 * fb(p, 1.6)); return [v, v, v]; }; P.paint = f.tone ? (p) => f.tone(p, base(p)) : base; return P; };
