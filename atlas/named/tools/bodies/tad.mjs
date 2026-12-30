// A froglok tad of the swamp: half a tadpole still, a broad flat head with a wide mouth and eyes on top, two small front legs, and behind them nothing but a long tail with a fin
// above and below. Olive green with darker blotches, pale beneath.
import { Body, clamp, smooth, ball, egg, limb, tube, noise } from '../sculpt.mjs';
import { fb } from './wearkit.mjs';
export default () => {
  const rig = { root: [null, [0, .62, .55]], head: ['root', [0, .70, 1.35]], jaw: ['head', [0, .52, 1.55]], tail1: ['root', [0, .58, -.35]], tail2: ['tail1', [0, .52, -1.2]], tail3: ['tail2', [0, .46, -2.05]], tail4: ['tail3', [0, .42, -2.85]] };
  for (const [q, z] of [[1, 'L'], [-1, 'R']]) { rig['uarm' + z] = ['root', [q * .55, .56, .75]]; rig['farm' + z] = ['uarm' + z, [q * 1.12, .62, .62]]; rig['hand' + z] = ['farm' + z, [q * 1.24, .10, .98]]; }
  const B = new Body('tad', rig, { skin: { c: '#36431b', kind: 'wet', grain: 1.6, rough: .42 }, fin: { c: '#2e3a18', kind: 'wet', grain: 1.6 }, eye: { c: '#c89a30', kind: 'wet' }, mouth: { c: '#6a2c28', kind: 'wet' } }); B.reach = 4.6; B.far = .09; B.farTris = 520; B.aoR = .4; B.angle = 1.0;
  const cuts = [[-.35, 'tail1'], [-1.2, 'tail2'], [-2.05, 'tail3'], [-2.85, 'tail4']], bn = (x, y, z) => { const h = smooth(1.05, 1.6, z), w = { root: 1 - h, head: h }; let last = 'root'; for (const [at, n] of cuts) { const t = smooth(at + .25, at - .25, z); if (t <= 0) break; w[n] = w[last] * t; w[last] *= 1 - t; last = n; } return w; };
  const mouth = (x, z) => .60 + .05 * Math.cos(x * 4) - .03 * smooth(1.8, 2.7, z), P = B.piece('body', { cell: .026, slot: 'skin', tris: [11000, 2100], soft: .05, k: .06 });
  P.add(tube([[0, .60, 2.62], [0, .64, 2.30], [0, .68, 1.75], [0, .68, 1.15], [0, .66, .55], [0, .62, 0], [0, .56, -.7], [0, .50, -1.5], [0, .44, -2.4], [0, .40, -3.4]], [.30, .56, .78, .74, .76, .62, .38, .24, .15, .05], { n: 60, flat: [[0, 1, 0], .60] }), (x, y, z) => { const w = bn(x, y, z), j = smooth(1.5, 1.85, z) * smooth(.02, -.05, y - mouth(x, z)); return j > 0 ? { head: (w.head || 0) * (1 - j), root: (w.root || 0) * (1 - j), jaw: j } : w; }, 0);
  P.cut((x, y, z) => Math.max(Math.abs(y - mouth(x, z)) - .012 - .012 * smooth(1.8, 2.7, z), 1.62 - z + .35 * Math.abs(x)) * .7, .015);
  for (const [q, z] of [[1, 'L'], [-1, 'R']]) {
    P.add(egg([q * .40, .98, 1.72], [.19, .17, .22]), 'head', .10).cut(ball([q * .13, .78, 2.60], .030), .02);
    P.add(limb([q * .55, .56, .75], [q * 1.12, .62, .62], .200, .135), (x) => { const t = smooth(.45, .75, q * x); return { root: 1 - t, ['uarm' + z]: t }; }, .12).add(limb([q * 1.12, .62, .62], [q * 1.24, .12, .98], .140, .090), 'farm' + z, .05).add(egg([q * 1.27, .075, 1.08], [.13, .065, .16]), 'hand' + z, .06);
    for (const a of [-.65, -.2, .25, .7]) { const s = Math.sin(a + q * .25), c = Math.cos(a + q * .25), o = [q * 1.27, .07, 1.10]; P.add(tube([o, [o[0] + s * .20, .075, o[2] + c * .20], [o[0] + s * .36, .045, o[2] + c * .36]], [.050, .036, .044], { n: 10 }), 'hand' + z, .025); }
  }
  P.keep((x, y) => .012 - y, 0);
  P.paint = (p) => { const u = smooth(.35, .80, p[1] - .12 * smooth(0, -3, p[2]) * -1), n = noise(p[0] * 3.2 + 4, p[1] * 3.2, p[2] * 3.2), b = smooth(.54, .64, n), v = (.80 + .45 * fb(p, 4)) * (1 - .50 * b * u), w = 1 - u; return [v * (1 + .95 * w), v * (1 + .70 * w), v * (1 + 1.05 * w)]; };
  const F = B.piece('fins', { cell: .020, slot: 'fin', tris: [3000, 620], soft: .05, k: 0 }), mid = (z) => .62 + .06 * z; F.add((x, y, z) => { const t = clamp((.35 - z) / 4.1), h = .52 * Math.max(0, Math.sin(Math.min(1, t * 1.02) * 3.1416)) ** .55 * (1 - .25 * t) + .04 * Math.abs(Math.sin(z * 9)) * t, d = Math.abs(y - mid(z)); return Math.max(Math.abs(x) - .014 - .024 * clamp(1 - d / .5) - .006 * Math.sin((y * .5 - z) * 38), (d - h) * .75, z - .30, -3.78 - z, .03 - y) * .8; }, bn); F.paint = (p) => { const v = (.72 + .55 * fb(p, 5)) * (1 - .4 * smooth(.54, .64, noise(p[0] * 3 + 4, p[1] * 4, p[2] * 4))), e = smooth(.1, .5, Math.abs(p[1] - mid(p[2]))); return [v * (1 + .3 * e), v * (1 + .3 * e), v * (1 + .1 * e)]; };
  const M = B.piece('mouth', { cell: .030, slot: 'mouth', tris: [400, 100], k: .02 }); M.add(limb([0, .60, 1.75], [0, .575, 2.42], .42, .30, [[0, 1, 0], .06]), 'jaw'); M.paint = () => [1, 1, 1];
  const E = B.piece('eyes', { cell: .013, slot: 'eye', tris: [900, 160], k: 0 }); for (const q of [-1, 1]) E.add(ball([q * .475, 1.055, 1.80], .135), 'head'); E.paint = (p) => Math.hypot((p[1] - 1.125) * 1.7, p[2] - 1.82) < .075 ? [.02, .02, .02] : [1, 1, 1]; return B;
};
