// How a body stands. It is sculpted upright and even, which is easy to dress; before it is written its bones are set in a pose, so that the
// weight rests on one leg, the shoulders lean the other way and the arms hang bent. The feet are placed on the ground and the knees follow.
import { add, sub, mul, dot, cross, norm, len, rotX, rotY, rotZ, clamp } from '../sculpt.mjs';
const euler = ([x, y, z]) => (p) => rotZ(rotY(rotX(p, x), y), z), rows = (f) => { const c = [f([1, 0, 0]), f([0, 1, 0]), f([0, 0, 1])]; return [0, 1, 2].map((r) => [c[0][r], c[1][r], c[2][r]]); };
const turn = (M, p) => [dot(M[0], p), dot(M[1], p), dot(M[2], p)], times = (A, B) => { const c = [0, 1, 2].map((k) => turn(A, [B[0][k], B[1][k], B[2][k]])); return [0, 1, 2].map((r) => [c[0][r], c[1][r], c[2][r]]); }, I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
/** the shortest turn that lays a along b */
const arc = (a, b) => { a = norm(a); b = norm(b); const v = cross(a, b), c = dot(a, b), k = 1 / Math.max(1e-6, 1 + c); return [[c + v[0] * v[0] * k, v[0] * v[1] * k - v[2], v[0] * v[2] * k + v[1]], [v[1] * v[0] * k + v[2], c + v[1] * v[1] * k, v[1] * v[2] * k - v[0]], [v[2] * v[0] * k - v[1], v[2] * v[1] * k + v[0], c + v[2] * v[2] * k]]; };
/** pose: bone -> [x, y, z] in radians; hips: how far the hips move; stepL, stepR: [x, z, yaw] how far a foot moves and turns, stayL...: leave the legs alone */
export function stand(bones, pose) {
  const W = new Map(), by = new Map(bones.map((b) => [b.n, b])), at = (n) => by.get(n)?.at, put = (n, R, from, to) => W.set(n, { R, from, to }), go = (n, p) => { const w = W.get(n); return add(turn(w.R, sub(p, w.from)), w.to); };
  const legs = !pose.legless && at('thighL') && at('footL'); let hips = [...(pose.hips || [0, 0, 0])]; const root = bones[0].n;
  const leg = (z) => { const q = z === 'L' ? 1 : -1, s = pose['step' + z] || [0, 0, 0], H = go(root, at('thigh' + z)), K0 = at('shin' + z), A0 = at('foot' + z), A = [A0[0] + q * s[0], A0[1], A0[2] + s[1]], l1 = len(sub(K0, at('thigh' + z))), l2 = len(sub(A0, K0)); return { z, q, s, H, K0, A0, A, l1, l2, d: len(sub(A, H)) }; };
  put(root, rows(euler(pose[root] || [0, 0, 0])), at(root), add(at(root), hips)); if (legs) for (let i = 0; i < 60 && ['L', 'R'].some((z) => { const l = leg(z); return l.d > (l.l1 + l.l2) * .9985; }); i++) { hips[1] -= .012; put(root, W.get(root).R, at(root), add(at(root), hips)); }
  if (legs) for (const z of 'LR') { const l = leg(z), yaw = l.q * l.s[2], u = norm(sub(l.A, l.H)), d = Math.min(l.d, (l.l1 + l.l2) * .9995), a = (l.l1 ** 2 - l.l2 ** 2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l.l1 ** 2 - a * a)), rest = sub(l.K0, add(at('thigh' + z), mul(sub(l.A0, at('thigh' + z)), .5))); let pole = norm(add(rotY([l.q * (pose.knees ?? .22), 0, 1], yaw), mul(rest, .6))); pole = norm(sub(pole, mul(u, dot(pole, u)))); const K = add(add(l.H, mul(u, a)), mul(pole, h));
    const part = (from, to, y) => { const Y = rows((p) => rotY(p, y)); return times(arc(turn(Y, from), to), Y); }; put('thigh' + z, part(sub(l.K0, at('thigh' + z)), sub(K, l.H), yaw * .5), at('thigh' + z), l.H); put('shin' + z, part(sub(l.A0, l.K0), sub(l.A, K), yaw * .85), l.K0, K); put('foot' + z, rows((p) => rotY(p, yaw)), l.A0, l.A); }
  for (const b of bones) if (!W.has(b.n)) { const P = W.get(b.p) || { R: I, from: [0, 0, 0], to: [0, 0, 0] }; put(b.n, pose[b.n] ? times(P.R, rows(euler(pose[b.n]))) : P.R, b.at, add(turn(P.R, sub(b.at, P.from)), P.to)); }
  return { W, point: go, turn: (n, v) => turn(W.get(n).R, v), back: (n, v) => { const R = W.get(n).R; return [0, 1, 2].map((k) => R[0][k] * v[0] + R[1][k] * v[1] + R[2][k] * v[2]); } };
}
/** ways to stand; q swaps left and right */
export const flip = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => { const n = /[LR]$/.test(k) ? k.slice(0, -1) + (k.endsWith('L') ? 'R' : 'L') : k; return [n, !Array.isArray(v) ? v : k === 'hips' ? [-v[0], v[1], v[2]] : k.startsWith('step') ? v : [v[0], -v[1], -v[2]]]; }));
export const EASY = { hips: [-.055, -.02, .02], root: [0, -.10, .035], spine: [.02, .03, -.030], chest: [-.02, .06, -.045], neck: [.05, .02, .02], head: [-.02, .10, .015], uarmL: [.03, 0, .035], farmL: [-.34, .10, -.06], uarmR: [.10, 0, -.045], farmR: [-.40, -.10, .06], stepL: [.10, .20, .26], stepR: [.02, -.12, .16] };
export const READY = { hips: [0, -.13, .02], root: [.05, -.16, 0], spine: [.07, .05, 0], chest: [.05, .08, 0], neck: [-.08, .02, 0], head: [-.08, .04, 0], uarmL: [-.02, 0, .10], farmL: [-.62, .20, -.10], uarmR: [.12, 0, -.12], farmR: [-.55, -.20, .10], stepL: [.16, .30, .20], stepR: [.12, -.26, .34] };
export const GRACE = { hips: [.050, -.01, .01], root: [0, .10, -.045], spine: [0, -.03, .045], chest: [-.03, -.06, .055], neck: [.04, -.02, -.02], head: [0, -.10, -.03], uarmL: [.05, 0, .03], farmL: [-.30, .06, -.02], uarmR: [.02, 0, -.02], farmR: [-.36, -.08, .05], stepL: [-.03, -.04, .10], stepR: [.06, .20, .30] };
/** under a gown or a long robe the feet stay close, or the legs would come through the cloth */
export const DRESS = { ...GRACE, stepL: [-.02, -.01, .08], stepR: [.01, .05, .16] };
export const ROBED = { ...EASY, stepL: [.02, .05, .14], stepR: [0, -.03, .10] };
/** a brute: the legs wide, the back bent and one shoulder lower than the other */
export const BRUTE = { hips: [.03, -.06, .02], root: [.03, -.12, .025], spine: [.05, .03, -.03], chest: [.08, .08, -.07], neck: [-.03, .03, .03], head: [-.10, .12, .03], uarmL: [.04, 0, .07], farmL: [-.42, .18, -.08], uarmR: [.12, 0, -.12], farmR: [-.55, -.18, .08], stepL: [.08, .20, .16], stepR: [.05, -.16, .26] };
/** a goblin: crouched, one arm lifted to the side */
export const CROUCH = { hips: [0, -.24, -.06], root: [.16, -.18, .04], spine: [.10, .05, -.04], chest: [.12, .10, -.06], neck: [-.10, .04, 0], head: [-.22, .10, .04], uarmL: [-.10, 0, .42], farmL: [-.75, .30, -.20], uarmR: [.18, 0, -.10], farmR: [-.55, -.25, .10], stepL: [.14, .26, .25], stepR: [.10, -.24, .34], knees: .45 };
