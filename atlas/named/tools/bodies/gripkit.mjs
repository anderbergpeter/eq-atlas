// How a hand holds something. The hand comes first: from the wrist and the way the thing should point it works out where the
// handle lies in the palm, closes the fingers round it and lays the thumb over them. What is held is then built on that handle.
import { add, sub, mul, dot, cross, norm, lerp, egg, ball, limb, ring, rotX, rotY, rotZ, frame, clamp, smooth, noise } from '../sculpt.mjs';
const X = (q, p) => { const r = p.R && q < 0 ? p.R : p; return [q < 0 && p.R ? r[0] : q * r[0], r[1], r[2]]; };
const back = (p, [x, y, z]) => rotX(rotY(rotZ(p, -z), -y), -x); // undoes the turn a bone makes

/** The grip of hand q, S long. want: where the thumb's end of the handle points, h: how thick the handle is, r: how thick the hand;
 *  carry: how the upper arm and the forearm are turned while it is held, [u, f] in radians; want is meant in that pose. */
export function grip(B, q, S, o = {}) {
  const f = { r: 1, h: .036, want: [q * .10, .60, .80], carry: null, lean: .42, palm: [-q, -.05, -.25], ...o }, z = q > 0 ? 'L' : 'R', w = f.w || X(q, B.J.wr), e = f.e || X(q, B.J.el), fd = norm(sub(w, e));
  let a = norm(f.want); if (f.carry) a = back(back(a, f.carry[0]), f.carry[1]); if (B.stood) a = B.stood.back('hand' + z, a); // and the pose that the body stands in
  // a wrist bends only so far: the handle never comes closer to the line of the forearm than this
  const s = dot(a, fd), k = clamp(s, -f.lean, f.lean), p = norm(sub(a, mul(fd, s))); a = norm(add(mul(p, Math.sqrt(1 - k * k)), mul(fd, k)));
  const d = norm(sub(fd, mul(a, dot(fd, a)))); let n = cross(a, d); if (dot(n, f.palm) < 0) n = mul(n, -1);
  const r = f.r, hs = f.h / S, W = add(w, mul(fd, .05 * S)), cn = (f.bony ? .03 : .052 * r) + hs, cd = f.bony ? .40 : .37, at = (x, y, t = 0) => add(W, mul(add(add(mul(d, x), mul(a, y)), mul(n, t)), S)), c = at(cd, 0, cn), half = S * (f.bony ? .16 : .135 + .058 * r);
  const G = { c, a, b: mul(d, -1), n, d, h: f.h, S, q, z, bone: 'hand' + z, half, part: f.part, at: (t, b = 0, m = 0) => add(c, add(add(mul(a, t), mul(d, -b)), mul(n, m))) };
  { const [U, F] = f.carry || [[0, 0, 0], [0, 0, 0]], sh = f.s || (B.J && X(q, B.J.sh)) || e, turn = (p, o, r) => add(o, rotZ(rotY(rotX(sub(p, o), r[0]), r[1]), r[2])); const st = B.stood, on = (n, p) => st ? st.point(n + z, p) : p, e1 = on('farm', e), s1 = on('uarm', sh); G.world = (p) => turn(turn(on('hand', p), e1, F), s1, U); }
  G.loc = (x, y, zz) => { const v = [x - c[0], y - c[1], zz - c[2]]; return [dot(v, a), -dot(v, d), dot(v, n)]; };
  G.draw = (P, N, g = {}) => { const H = G.bone, m = { nail: g.nail || 0, claw: g.claw || 1 }, T = (R, x, y, v) => at(cd + x * R, v, cn + y * R);
    if (f.bony) for (let i = 0; i < 7; i++) P.add(ball(at(.02 + .06 * (i & 1), -.09 + .03 * i, .01 * (i % 3 - 1)), .042 * S), H, .01);
    else P.add(limb(sub(W, mul(fd, .16 * S)), at(.06, 0, 0), .090 * S * r, .098 * S * r), H, S * .05).add(egg(at(.22, 0, .005), [.205 * S, .235 * S, .080 * S * r], frame(d, a)), H, S * .07).add(egg(at(.17, .115, .055), [.105 * S, .11 * S, .070 * S * r], frame(add(d, mul(a, .35)), a)), H, S * .06).add(egg(at(.17, -.11, .035), [.12 * S, .08 * S, .062 * S * r], frame(d, a)), H, S * .06).add(limb(at(cd, -.105, cn), at(cd, .105 + .055 * Math.max(0, r - 1), cn), f.h + .046 * S * r), H, S * .02).add(limb(at(.33, -.11, .02 * r), at(.33, .11 + .055 * Math.max(0, r - 1), .02 * r), .050 * S * r), H, S * .03); if (!f.bony && r > 1.4) P.add(egg(at(.27, .13, cn * .9), [.17 * S, .10 * S, .11 * S], frame(d, a)), H, S * .03); // a big fist leaves no gap behind the thumb
    if (!f.bony && r > 1.7) P.add(egg(at(cd - .02, .11, cn + .16), [.12 * S, .09 * S, .13 * S], frame(d, a)), H, S * .03);
    for (let i = 0; i < 4; i++) { const v = (.125 - i * .083) * .95, fr = f.bony ? .024 : .050 * r * [.97, 1.02, .97, .85][i], R = hs + fr * .93, K = at(.43 - [.015, 0, .012, .045][i], v * .97, -.004), A = T(R, 1.42, .30, v), C = T(R, .52, 1.12, v), D = T(R, -.72, .80, v * .96);
      if (f.bony) { P.add(limb(at(.12, v * .75), K, .026 * S, .03 * S), H, .006); for (const [s0, s1, t] of [[K, A, .027], [A, C, .023], [C, D, .019]]) P.add(limb(s0, lerp(s0, s1, .92), t * S * 1.15, t * S * .85), H, .004); }
      else P.add(limb(lerp(at(.2, v * .8), K, .2), K, .054 * S * r, .060 * S * fr / .05), H, S * .03).add(limb(K, A, 1.06 * fr * S, 1.02 * fr * S), H, S * .012).add(limb(A, C, 1.0 * fr * S, .94 * fr * S), H, S * .012).add(limb(C, D, .94 * fr * S, .76 * fr * S), H, S * .012);
      if (m.nail && N) { const l = norm(sub(D, C)), o1 = add(lerp(C, D, .8), mul(n, fr * S * .62)); N.add(limb(o1, add(o1, mul(add(mul(l, .9), mul(n, -.15)), S * Math.min(m.nail, .11))), .026 * r * S * m.claw, .004, [n, .5]), H, .004); } }
    const R = hs + .047 * r, tr = f.bony ? .028 : .054 * r, t0 = at(.10, .135, .03), t1 = f.bony ? T(R, -1.3, .9, .16) : T(R, -1.25, 1.0, .165), y = (R * 1.1 + (f.bony ? .024 : .046 * r) + tr * .80) / R, t2 = T(R, -.05, y, .125), t3 = T(R, 1.0, y - .32, .070);
    for (const [s0, s1, r0, r1] of [[t0, t1, 1.25, 1.06], [t1, t2, 1.04, .98], [t2, t3, .98, .74]]) P.add(limb(s0, f.bony ? lerp(s0, s1, .92) : s1, tr * r0 * S, tr * r1 * S), H, f.bony ? .005 : S * .02);
    if (m.nail && N) { const l = norm(sub(t3, t2)), o1 = add(lerp(t2, t3, .75), mul(n, tr * S * .55)); N.add(limb(o1, add(o1, mul(l, S * Math.min(m.nail + .03, .16))), .028 * r * S * m.claw, .004, [n, .5]), H, .004); } return P; };
  return G;
}

/** a second piece of the same stuff as P, shown only with one gear (`sword`) or only without it (`!sword`) */
export const twin = (B, P, part, o = {}) => { const Q = B.piece(P.name + '-' + part, { cell: P.cell, slot: P.slot, tris: [900, 220], soft: P.soft, k: P.k, part, ...o }); for (const k of ['paint', 'uv', 'warp', 'hide']) Object.defineProperty(Q, k, { get: () => P[k], set() {} }); return Q; };

/** The hand on side q of a body that may hold something. hold: gear -> what grip() takes, `side` (-1 the right hand, 1 the left, 0 both);
 *  the gear `body` is always held. open(P, N) draws the hand when it is empty. The grips are left in B.grip, by gear and side. */
export function hands(B, P, N, q, S, hold, o, open) {
  const L = Object.entries(hold || {}).filter(([, h]) => (h.side ?? -1) === q || h.side === 0), z = q > 0 ? 'L' : 'R', cell = Math.min(P.cell, S * .026); B.grip ||= {}; if (!L.length) return open(P, N || P);
  for (const [g, h] of L) { const G = B.grip[g + z] = grip(B, q, S, { r: o.r, bony: o.bony, ...(o.w && { w: o.w, e: o.e }), ...h, want: typeof h.want === 'function' ? h.want(q) : h.want || [q * .10, .60, .80], part: g }), own = g === 'body', H = own ? P : twin(B, P, g, { cell }); G.draw(H, !N || !o.nail ? null : own ? N : twin(B, N, g, { tris: [260, 60] }), o); h.more?.(H, G); if (h.carry) { const c = (B.carry ||= {})[g] ||= {}; c['uarm' + z] = h.carry[0]; c['farm' + z] = h.carry[1]; } }
  if (!hold.body) { const no = '!' + L.map(([g]) => g).join('|'); open(twin(B, P, no, { cell }), N && o.nail ? twin(B, N, no, { tris: [260, 60] }) : null); }
}
/** the same grip with the other end of the handle up */
export const turned = (G) => ({ ...G, a: mul(G.a, -1), at: (t, b, m) => G.at(-t, b, m), loc: (x, y, z) => { const [a, b, m] = G.loc(x, y, z); return [-a, b, m]; } });
/** how far it is from the hand down to the ground along the handle, less `up` */
export const down = (G, up = .05) => { const c = G.world(G.c), e = G.world(G.at(-1)); return (c[1] - up) / (c[1] - e[1]); };
/** the arm as it is held with a sword: the forearm raised a little */
export const ready = (x = -.38) => [[.06, 0, 0], [x, 0, 0]];

/** A blade of plain faces with true edges, on the grip G from `from` to `to`. w: half its width, th: half its thickness, tip: how long the point is,
 *  taper: width before the point, bow(t): how far it bends towards the back of the hand, groove: a hollow along the middle, one: only one side is sharp, jag: teeth. */
export function blade(B, G, o = {}) {
  const f = { slot: 'steel', part: G.part, w: .07, th: .017, tip: .28, taper: .84, bow: null, wide: null, groove: true, one: false, jag: 0, seg: 8, v: .9, dv: .10, polish: .85, ...o }, L = f.to - f.from;
  B.sheet(f.slot, f.part, (l) => { const n = Math.max(1, Math.round(f.seg / [1, 2, 4][l])), us = []; for (let i = 0; i <= n; i++) us.push(f.from + (L - f.tip) * i / n); const m = [4, 2, 1][l]; for (let i = 1; i <= m; i++) us.push(f.to - f.tip + f.tip * (i / m)); if (f.jag && !l) for (let i = 0; i < 26; i++) us.push(f.from + (L - f.tip) * (.12 + .86 * i / 26)); us.sort((a, b) => a - b);
    const cut = (u) => { const t = clamp((u - f.from) / L), e = clamp((f.to - u) / f.tip), W = f.w * (f.wide ? f.wide(t) : 1 + (f.taper - 1) * t) * Math.max(.012, Math.pow(e, .72)), th = f.th * (1 - .35 * t) * Math.max(.1, Math.min(1, e * 1.6)), m0 = f.bow ? f.bow(t) : 0, gr = f.groove && !l ? th * (1 - .55 * smooth(.04, .10, t) * smooth(.74, .66, t)) : th, j = f.jag && !l ? f.jag * Math.abs((u * 9 % 1) - .5) * smooth(.1, .3, t) : 0; const side = l ? [[-1, 0], [0, th], [1, 0]] : [[-1, 0], [-.60, th * .86], [-.20, th], [0, gr], [.20, th], [.60, th * .86], [1, 0]]; if (f.one) side[side.length - 1] = [1, th * .6]; return [side.map(([b, h]) => G.at(u, m0 + b * W - (b === -1 ? -j : 0), h)), side.map(([b, h]) => G.at(u, m0 + b * W - (b === -1 ? -j : 0), -h))]; };
    const C = us.map(cut), v = [], t = []; for (const s of [0, 1]) for (let j = 0; j < C[0][0].length - 1; j++) { const o0 = v.length; C.forEach((c, i) => { const p = C[Math.max(0, i - 1)][s], r = C[Math.min(C.length - 1, i + 1)][s], along = sub(lerp(r[j], r[j + 1], .5), lerp(p[j], p[j + 1], .5)); let nn = cross(along, sub(c[s][j + 1], c[s][j])); nn = Math.hypot(...nn) > 1e-9 ? norm(nn) : G.n; if (dot(nn, G.n) * (s ? -1 : 1) < 0) nn = mul(nn, -1); for (const p1 of [c[s][j], c[s][j + 1]]) { const x = f.v + f.dv * (noise(p1[0] * 6, p1[1] * 6, p1[2] * 6) - .5); v.push({ p: p1, n: nn, w: [[G.bone, 1]], uv: [us[i], -f.polish], c: [x, x, x * 1.02] }); } }); for (let i = 0; i < C.length - 1; i++) { const a = o0 + i * 2; if (s) t.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); else t.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } } return { v, t }; });
}
/** A sword on the grip G: handle with a winding, guard, pommel, blade. L: its length from the hand, slot and hilt: stuffs, guard: half the width of the cross */
export function sword(B, G, o = {}) {
  const f = { L: 2, slot: 'steel', hilt: 'leather', metal: null, guard: .19, gr: .030, pommel: .052, cell: .014, droop: 0, ...o }, m = f.metal || f.slot, t0 = G.half + f.gr * .6, H = B.piece('hilt-' + G.part, { cell: f.cell, slot: f.hilt, tris: [520, 110], k: 0, part: G.part }), M = B.piece('guard-' + G.part, { cell: f.cell, slot: m, tris: [620, 130], k: .008, part: G.part });
  const e = -G.half - .035; H.add(limb(G.at(e), G.at(t0), G.h * .94, G.h), G.bone); for (let u = e + .02; u < t0; u += G.h * .62) H.add(ring(G.at(u), add(G.a, mul(G.b, .12)), G.h * .93, G.h * .20), G.bone, .004); H.paint = (p) => { const v = .6 + .7 * noise(p[0] * 9, p[1] * 9, p[2] * 9); return [v, v * .97, v * .92]; };
  M.add(ball(G.at(e - f.pommel * .55), f.pommel), G.bone); if (f.guard) for (const s of [-1, 1]) M.add(limb(G.at(t0), G.at(t0 + f.droop, s * f.guard), f.gr * 1.15, f.gr * .85), G.bone).add(ball(G.at(t0 + f.droop, s * f.guard), f.gr * 1.15), G.bone); M.add(egg(G.at(t0), [G.h * 1.5, f.gr, G.h * 1.25], frame(G.a, G.b)), G.bone); if (f.dish) M.add(egg(G.at(t0), [f.dish, f.gr * .8, f.dish], frame(G.a, G.b)), G.bone); M.paint = (p) => { const v = .75 + .4 * noise(p[0] * 7, p[1] * 7, p[2] * 7); return [v, v, v]; };
  blade(B, G, { ...f, from: t0 + f.gr * .3, to: f.L }); return { t0, e };
}
