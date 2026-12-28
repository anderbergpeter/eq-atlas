// Wings that fold right in against the body, and open to their full width. Where each bone of a wing has to point is written down here once for each
// kind of wing; how far it must turn for that is worked out from the body itself, so a body that is sculpted anew needs nothing done to it.
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// x: out to the side, y: up, z: forwards. arm, forearm, then the first and the last finger, or the hand of a wing with feathers
export const POSE = {
  hide: { fold: { arm: [.36, .46, -.81], fore: [.10, .42, .90], tips: [[.10, -.26, -.96], [.02, -.64, -.77]] }, open: { arm: [.76, .62, -.20], fore: [.90, .43, .02], tips: [[.985, .12, .10], [.30, -.93, -.22]] } },
  back: { fold: { arm: [.34, .55, -.76], fore: [.10, .90, -.42], tips: [[.10, -.90, -.42], [-.06, -.98, -.05]] }, open: { arm: [.78, .60, -.18], fore: [.88, .46, -.10], tips: [[.96, .26, -.06], [.30, -.93, -.22]] } },
  /* the wings of an angel */ upright: { fold: { arm: [.30, .80, -.52], fore: [.12, .10, -.99], hand: [.04, -.68, -.73] }, open: { arm: [.82, .55, -.16], fore: [.94, .32, -.10], hand: [.97, .22, -.05] } },
  feather: { fold: { arm: [.30, .50, -.81], fore: [.06, .10, -.99], hand: [.02, -.28, -.96] }, open: { arm: [.82, .55, -.16], fore: [.94, .32, -.10], hand: [.97, .22, -.05] } },
};
const frame = (d, n) => { const a = norm(d), c = norm(cross(a, n)), b = cross(c, a); return [a, b, c]; };
/** the matrix that turns frame a into frame b: rows of 3 */
const turn = (a, b) => { const m = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m.push(a[0][c] * b[0][r] + a[1][c] * b[1][r] + a[2][c] * b[2][r]); return m; };
const TxM = (a, b) => { const m = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) m.push(a[r] * b[c] + a[r + 3] * b[c + 3] + a[r + 6] * b[c + 6]); return m; };
/** a turn as an axis whose length is the angle: any part of it is a turn on the way there */
const vec = (m) => { const a = Math.acos(Math.max(-1, Math.min(1, (m[0] + m[4] + m[8] - 1) / 2))), s = norm([m[7] - m[5], m[2] - m[6], m[3] - m[1]]); return s.map((v) => v * a); };
/** the angles about x, y and z, as Rig.r takes them */
const euler = (v, f) => { const a = Math.hypot(...v) * f; if (a < 1e-5) return [0, 0, 0]; const [x, y, z] = norm(v), s = Math.sin(a), c = Math.cos(a), k = 1 - c, m0 = c + x * x * k, m3 = y * x * k + z * s, m6 = z * x * k - y * s, m7 = z * y * k + x * s, m8 = c + z * z * k; return [Math.atan2(m7, m8), Math.asin(Math.max(-1, Math.min(1, -m6))), Math.atan2(m3, m0)]; };

/** for a model: how far each bone of its wings turns to be folded and to be open, or null when it has none to fold */
export function wingPoses(M) {
  const at = new Map(M.bones.map((b) => [b.n, b.at])), W = at.get('wingL'), E = at.get('wforeL'); if (!W || !E) return null;
  const fing = at.has('wf1L'), H = at.get(fing ? 'wf1L' : 'wtipL'); if (!H) return null;
  // where the fingers end: what is farthest out of all that follows them
  const L = M.lods[Math.min(1, M.lods.length - 1)], P = L.at.aP.array, I = L.at.aB.array, V = L.at.aW.array, q = M.scale / 32767, end = (n) => { const b = M.bones.findIndex((e) => e.n === n), best = [0, 0, 0]; let far = 0; for (let i = 0; i < L.n; i++) for (let k = 0; k < 4; k++) if (I[i * 4 + k] === b && V[i * 4 + k] > 150) { const p = [P[i * 4] * q, P[i * 4 + 1] * q, P[i * 4 + 2] * q], d = Math.hypot(...sub(p, H)); if (d > far) { far = d; best.splice(0, 3, ...p); } } return far ? sub(best, H) : null; };
  const names = fing ? ['wf1', 'wf2', 'wf3', 'wf4'] : ['wtip'], tips = names.map((n) => end(n + 'L')); if (tips.some((t) => !t)) return null;
  const upright = at.has('uarmL'), S = POSE[fing ? upright ? 'back' : 'hide' : upright ? 'upright' : 'feather'], a0 = sub(E, W), f0 = sub(H, E), n0 = fing ? norm(cross(tips[0], tips[3])) : norm(cross(a0, f0)), out = {};
  for (const k of ['fold', 'open']) {
    const T = S[k], t = fing ? names.map((_, i) => { const u = i / 3; return norm([0, 1, 2].map((c) => T.tips[0][c] * (1 - u) + T.tips[1][c] * u)); }) : [T.hand], n = fing ? norm(cross(T.tips[0], T.tips[1])) : T.n || norm(cross(T.arm, T.fore)), o = out[k] = {};
    const A = turn(frame(a0, n0), frame(T.arm, n)), F = turn(frame(f0, n0), frame(T.fore, n)); o.wing = vec(A); o.wfore = vec(TxM(A, F)); names.forEach((m, i) => { o[m] = vec(TxM(F, turn(frame(tips[i], n0), frame(t[i], n)))); });
  }
  return out;
}
/** folds the wings by f and opens them by o, each 0 to 1; f may differ from side to side */
export function setWings(B, fL, fR = fL, o = 0) { const P = B.wings; if (!P) return; for (const [k, l, r] of [['fold', fL, fR], ['open', o, o]]) for (const n in P[k]) { if (l) B.r(n + 'L', ...euler(P[k][n], l)); if (r) { const e = euler(P[k][n], r); B.r(n + 'R', e[0], -e[1], -e[2]); } } }
