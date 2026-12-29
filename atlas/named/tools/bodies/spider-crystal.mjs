// The crystal spiders of Velketor's Labyrinth: cut out of clear ice with clouds in it. Broad legs with flat sides that
// rise high over a small low body, a hindpart cut like a gem with a deep blue core, and a small face of dark facets.
// Every side is a flat sheet of its own, so that the edges stay sharp and one sees through to the sides behind.
import { Body, add, sub, mul, norm, cross, dot, len, lerp, noise } from '../sculpt.mjs';

/** a cut stone along a row of sections { c: middle, x, z: axes across, r: how wide [x, z], w: bones }; n sides, uneven by j */
function cut(S, n, j, seed, tint = [1, 1, 1]) {
  const at = (s, i) => { const k = (i % n + n) % n, a = (k + .5 + j * (noise(k * 1.7, seed, 3.1) - .5)) / n * Math.PI * 2, q = 1 + j * .5 * (noise(k * 2.3, seed, 8.7) - .5); return add(s.c, add(mul(s.x, Math.cos(a) * s.r[0] * q), mul(s.z, Math.sin(a) * s.r[1] * q))); };
  const v = [], t = []; for (let q = 0; q < S.length - 1; q++) { const A = S[q], B = S[q + 1], ax = sub(B.c, A.c); for (let i = 0; i < n; i++) { const P = [at(A, i), at(A, i + 1), at(B, i + 1), at(B, i)]; let N = cross(sub(P[2], P[0]), sub(P[3], P[1])); if (len(N) < 1e-7) continue; N = norm(N); const m = mul(add(add(P[0], P[1]), add(P[2], P[3])), .25), out = sub(m, add(A.c, mul(ax, dot(sub(m, A.c), ax) / (dot(ax, ax) || 1)))); const flip = dot(N, out) < 0; if (flip) N = mul(N, -1);
    const o = v.length, U = [[-1, -1], [1, -1], [1, 1], [-1, 1]]; P.forEach((p, k) => v.push({ p, n: N, uv: U[k], w: k < 2 ? A.w : B.w, c: tint })); if (flip) t.push(o, o + 2, o + 1, o, o + 3, o + 2); else t.push(o, o + 1, o + 2, o, o + 2, o + 3); } }
  return { v, t };
}
const join = (L) => { const v = [], t = []; for (const m of L) { const o = v.length; v.push(...m.v); for (const i of m.t) t.push(i + o); } return { v, t }; };
/** sections along a line in a plane: s is the direction across that plane; at a bend the cut halves the angle */
const along = (P, R, W, s, flat = .78) => P.map((c, i) => { const a = norm(sub(c, P[i - 1] || sub(mul(c, 2), P[i + 1]))), b = norm(sub(P[i + 1] || sub(mul(c, 2), P[i - 1]), c)), T = norm(add(a, b)), z = norm(cross(T, s)); return { c, x: s, z, r: [R[i] * flat, R[i] / Math.max(.5, dot(T, a))], w: W[i] }; });
/** sections straight across the body; [z, y, half width, half height, lean] */
const across = (L, w) => L.map(([z, y, a, b, lean = 0]) => ({ c: [0, y, z], x: [1, 0, 0], z: norm([0, 1, lean]), r: [a, b], w: typeof w === 'function' ? w(z) : w }));

export default () => {
  const X = (q, p) => [q * p[0], p[1], p[2]], both = (g) => { g(1, 'L'); g(-1, 'R'); };
  // hip, knee, the far side of the knee, ankle, claw
  const LG = [[1.02, .46, 1.06], [.50, .20, 1.0], [-.22, -.06, .97], [-.92, -.30, 1.10]].map(([a, z, k]) => { const s = Math.cos(a), c = Math.sin(a), at = (r, y) => [.12 * s + r * s, y, z + r * c]; return [at(.10, .98), at(1.02 * k, 2.52 * k), at(1.40 * k, 2.46 * k), at(2.62 * k, .66), at(3.30 * k, .03)]; });
  const rig = { root: [null, [0, 1.1, 0]], tail: ['root', [0, 1.15, -.35]], head: ['root', [0, 1.05, .50]], fangL: ['head', [.09, .92, .98]], fangR: ['head', [-.09, .92, .98]] }; both((q, z) => LG.forEach((L, i) => { rig['la' + i + z] = ['root', X(q, L[0])]; rig['lb' + i + z] = ['la' + i + z, X(q, lerp(L[1], L[2], .5))]; rig['lc' + i + z] = ['lb' + i + z, X(q, L[3])]; }));
  const B = new Body('spider-crystal', rig, { ice: { c: '#9be2ff', kind: 'crystal' }, core: { c: '#1d52c4', kind: 'crystal', from: 1 }, fang: { c: '#b7a2ea', kind: 'crystal', from: .4 }, eye: { c: '#0a1a3e', kind: 'crystal', from: 2 } }); B.reach = 5; B.angle = .55;
  const mix = (a, b, k) => [[a, 1 - k], [b, k]].filter((e) => e[1] > 0), one = (b) => [[b, 1]];
  // the core first, then what lies round it: glass is drawn in this order
  B.sheet('core', 'body', (l) => cut(across([[-.42, 1.24, .05, .06], [-.64, 1.42, .22, .24, .3], [-1.08, 1.72, .32, .40, .4], [-1.58, 1.98, .24, .32, .5], [-2.02, 2.20, .02, .03, .6]], one('tail')), l > 1 ? 4 : 6, .3, 5));
  B.sheet('ice', 'body', (l) => join([
    // the hindpart: broad and high behind, with a point at the end
    cut(across([[-.26, 1.10, .10, .11], [-.48, 1.24, .46, .40, .25], [-.92, 1.52, .80, .66, .35], [-1.38, 1.78, .80, .68, .45], [-1.84, 2.02, .50, .46, .55], [-2.24, 2.26, .02, .02, .6]], one('tail')), l > 1 ? 6 : 10, .35, 11),
    // chest and head
    cut(across([[-.34, 1.10, .06, .06], [-.18, 1.09, .30, .20], [.18, 1.07, .38, .25], [.48, 1.06, .27, .21], [.60, 1.05, .20, .17]], one('root')), l > 1 ? 6 : 8, .3, 21),
    cut(across([[.46, 1.06, .16, .15], [.58, 1.06, .27, .23], [.84, 1.06, .27, .22], [1.02, 1.03, .20, .165], [1.075, 1.01, .12, .10]], one('head')), l > 1 ? 6 : 8, .2, 31),
    // the feelers beside the mouth: broad above, a hook below
    ...[1, -1].map((q) => { const z = q > 0 ? 'L' : 'R', P = [[.18, 1.00, .78], [.32, 1.04, 1.02], [.36, .82, 1.26], [.28, .46, 1.34]].map((p) => X(q, p)); return cut(along(P, [.05, .13, .105, .004], P.map((_, i) => i < 2 ? one('head') : mix('head', 'fang' + z, .4)), norm([1, 0, -q * .35]), .8), l > 1 ? 4 : 6, .3, 41 + q); }),
    // the legs: thin at the hip, broadest at the knee, then down to a long claw
    ...[1, -1].flatMap((q) => LG.map((g, i) => { const z = q > 0 ? 'L' : 'R', [a, b, b2, c, d] = g.map((p) => X(q, p)), A = 'la' + i + z, K = 'lb' + i + z, C = 'lc' + i + z, s = norm(cross(sub(b, a), sub(d, a)));
      const P = [a, lerp(a, b, .12), b, b2, lerp(b2, c, .55), c, lerp(c, d, .22), d], R = [.02, .085, .215, .225, .185, .125, .075, .003], W = [mix('root', A, .5), one(A), mix(A, K, .35), mix(A, K, .65), one(K), mix(K, C, .5), one(C), one(C)]; return cut(along(P, R, W, s), l > 1 ? 4 : 6, .35, 60 + i * 7 + q * 3); })),
  ]));
  B.sheet('fang', 'body', (l) => join([1, -1].map((q) => { const z = q > 0 ? 'L' : 'R', P = [[.075, .97, .98], [.085, .88, 1.08], [.075, .74, 1.10], [.045, .60, 1.05]].map((p) => X(q, p)); return cut(along(P, [.045, .075, .05, .003], P.map(() => one('fang' + z)), [1, 0, 0], .9), l > 1 ? 4 : 5, .2, 81 + q); })));
  // the face: two large square eyes, two slanting ones above them, four small ones below. Only their outsides, so that they do not show from behind
  B.sheet('eye', 'body', () => join([1, -1].flatMap((q) => [[.078, 1.075, 1.064, .040, .044, 0, .3], [.155, 1.135, 1.005, .017, .050, -.55, .9], [.044, .975, 1.092, .019, .016, 0, .1], [.110, .985, 1.070, .019, .016, .2, .4]].map(([x, y, z, a, b, turn, side]) => { const n = norm([q * side, .12, 1]), u = norm(cross([0, 1, 0], n)), h = cross(n, u), t = q * turn, X1 = add(mul(u, Math.cos(t)), mul(h, Math.sin(t))), Z1 = add(mul(h, Math.cos(t)), mul(u, -Math.sin(t))), c = [q * x, y, z], S = (k, d) => ({ c: add(c, mul(n, d)), x: X1, z: Z1, r: [a * 1.41 * k, b * 1.41 * k], w: one('head') }); return cut([S(1, -.012), S(.80, .012), S(.45, .024), S(.02, .028)], 8, 0, 1); }))));
  return B;
};
