// A sea dragon, as Lord Koi`Doken, Faydedar and Kelorek`Dar: the maw of a deep sea fish with a light on a stalk, a
// sail along the back, webbed flippers and a long tail that ends in a fin.
import { dragon, fin, longer } from './dragonkit.mjs';
import { rows } from './teethkit.mjs';
import { add, sub, mul, norm, lerp, clamp, smooth, fbm, limb, tube, egg, noise } from '../sculpt.mjs';

function anglerHead(B, f, T) {
  T = longer(T, 1.16, 1.06); // a long shovel of a snout, round in front
  const s = T.s, k = (v) => v * s, c = f.headCell, U = B.piece('head', { cell: c, slot: 'scale', tris: [4600, 920], k: k(.06), soft: k(.05) }), J = B.piece('jaw', { cell: c, slot: 'scale', tris: [1500, 320], k: k(.06), soft: k(.05) }), M = B.piece('mouth', { cell: c * 1.2, slot: 'mouth', tris: [700, 160], k: k(.04), soft: k(.04) }), Th = rows((n, o) => B.piece(n, o), { cell: c * .5, slot: 'tooth', tris: [2300, 460], k: 0, soft: .02 }), E = B.piece('eyes', { cell: c * .6, slot: 'eye', tris: [160, 50], k: 0 }), S = B.piece('stalk', { cell: c * .7, slot: 'ridge', tris: [320, 90], k: k(.01) }), G = B.piece('light', { cell: c * .7, slot: 'light', tris: [140, 50], k: 0 });
  const g = f.gape, pv = f.jawAt, jr = (p) => { const y = p[1] - pv[1], z = p[2] - pv[2]; return [p[0], pv[1] + y * Math.cos(g) - z * Math.sin(g), pv[2] + y * Math.sin(g) + z * Math.cos(g)]; };
  // skull: a high back, heavy brows, a blunt snout with a hard lip
  U.add(T.egg([0, .10, -.16], [.285, .245, .33]), 'head', 0).add(T.egg([0, .12, .08], [.225, .165, .29]), 'head', k(.12)).add(T.egg([0, .06, .33], [.165, .095, .17]), 'head', k(.10)).add(T.limb([0, .27, -.32], [0, .19, .30], .055, .030), 'head', k(.08));
  for (const q of [-1, 1]) { const t = (a, r, kk = .05, n = 9) => U.add(T.tube(a.map((p) => [q * p[0], p[1], p[2]]), r, { n }), 'head', k(kk)); t([[.29, -.06, -.26], [.285, -.055, -.02], [.235, -.03, .22], [.13, -.01, .41], [0, -.005, .475]], [.055, .048, .042, .042, .046], .05, 12); t([[.10, .19, .26], [.19, .25, .10], [.265, .23, -.08], [.26, .15, -.26]], [.030, .052, .054, .035]); t([[.27, .02, -.08], [.31, .0, -.26], [.26, -.02, -.42]], [.05, .07, .05], .06); t([[.235, .16, .02], [.32, .15, -.16], [.44, .21, -.30], [.52, .36, -.37], [.50, .54, -.36]], [.050, .095, .088, .055, .004], .07, 16); U.cut(T.egg([q * .255, .140, .12], [.095, .080, .110]), k(.05)); U.add(T.ball([q * .20, .135, .095], .076), 'head', k(.015)); U.cut(T.egg([q * .272, .135, .110], [.050, .040, .056]), k(.01)); E.add(T.ball([q * .206, .135, .098], .0655), 'head', 0); U.cut(T.egg([q * .055, .115, .47], [.018, .013, .035]), k(.015)); for (let i = 0; i < 4; i++) U.cut(T.egg([q * (.315 - .012 * i), -.02, -.24 - .055 * i], [.05, .13, .010], [0, 1, .25]), k(.012)); }
  for (const q of [-1, 1]) U.add(T.egg([q * .150, .035, .22], [.105, .040, .21]), 'head', k(.05)); // from the snout out to the lip, under the eye
  U.cut(T.egg([0, -.11, .16], [.185, .10, .38]), k(.04));
  // the lower jaw stands out in front of the upper one
  for (const q of [-1, 1]) { const t = (a, r, kk) => J.add(T.tube(a.map((p) => jr([q * p[0], p[1], p[2]])), r, { n: 12 }), 'jaw', k(kk)); t([[.285, -.10, -.26], [.29, -.15, -.02], [.24, -.15, .26], [.145, -.13, .47], [0, -.12, .56]], [.060, .062, .052, .050, .056], .04); t([[.27, -.20, -.24], [.23, -.25, .02], [.13, -.24, .30], [0, -.20, .50]], [.05, .06, .055, .05], .08); }
  J.add(T.egg(jr([0, -.24, .06]), [.21, .055, .36], [0, Math.cos(g), Math.sin(g)]), 'jaw', k(.08)); J.cut(T.egg(jr([0, -.13, .13]), [.19, .07, .36], [0, Math.cos(g), Math.sin(g)]), k(.03));
  M.add(T.egg(jr([0, -.175, .10]), [.17, .035, .32]), 'jaw', 0).add(T.tube([[0, -.15, -.18], [0, -.125, .05], [0, -.135, .24], [0, -.10, .36]].map(jr), [.085, .085, .065, .02], { n: 9, flat: [[0, 1, 0], .45] }), 'jaw', k(.03)).add(T.egg([0, -.045, .12], [.18, .022, .30]), 'head', 0).add(T.egg([0, -.11, -.24], [.23, .15, .09]), 'head', k(.05));
  U.add(T.limb([-.225, pv[1] - .02, pv[2] - .075], [.225, pv[1] - .02, pv[2] - .075], .105), 'head', k(.04)); // hide behind the throat, or the red shows from the back
  // the floor of the mouth right out to the lip, and the throat round about the axis that the jaw turns on, so that it stays shut however wide the jaw opens
  const DK = [.42, .36, .38]; M.add(T.limb(jr([0, -.185, -.02]), jr([0, -.165, .40]), .235, .130, [[0, 1, 0], .13]), 'jaw', k(.03), DK).add(T.limb(jr([-.150, -.170, -.14]), jr([.150, -.170, -.14]), .13, .13, [[0, 1, 0], .28]), 'jaw', k(.03), DK).add(T.limb([-.185, pv[1], pv[2]], [.185, pv[1], pv[2]], .100), 'head', k(.03), DK).add(T.egg([0, -.08, -.055], [.275, .200, .105]), 'head', k(.03), DK); // the last: a wall in front of the end of the neck
  // needles: long, thin, and never two alike
  const on = (L, t) => { const p = clamp(t) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(p)); return lerp(L[i], L[i + 1], p - i); }, hi = [[.272, -.085, -.12], [.265, -.085, .02], [.215, -.06, .22], [.12, -.04, .40], [.018, -.035, .47]], lo = [[.275, -.10, -.12], [.28, -.12, .02], [.235, -.12, .25], [.14, -.10, .46], [.02, -.085, .555]];
  for (const q of [-1, 1]) { for (let i = 0; i < 12; i++) { const a = on(hi, (i + .5) / 12), w = noise(i * 3.1, 1.7, q * 2.2), l = (.10 + .10 * w) * (.75 + .5 * i / 12); Th.add(T.tube([[q * a[0], a[1] + .02, a[2]], [q * (a[0] + .016), a[1] - l * .5, a[2] + .012], [q * (a[0] + .004), a[1] - l, a[2] - .006]], [.0135, .0095, .0012], { n: 5 }), 'head'); } for (let i = 0; i < 13; i++) { const a = on(lo, (i + .5) / 13), w = noise(i * 2.3, 5.1, q * 1.4), l = (.13 + .13 * w) * (.75 + .5 * i / 13); Th.add(T.tube([[a[0], a[1] - .02, a[2]], [a[0] + .018, a[1] + l * .5, a[2] + .010], [a[0] + .002, a[1] + l, a[2] - .016]].map((p) => jr([q * p[0], p[1], p[2]])), [.0150, .0105, .0012], { n: 5 }), 'jaw'); } }
  S.add(T.tube([[0, .27, -.02], [0, .46, .06], [0, .58, .22], [0, .54, .38], [0, .44, .46]], [.036, .024, .019, .016, .020], { n: 16 }), 'head'); G.add(T.ball([0, .395, .48], .062), 'head', 0);
  U.uv = J.uv = S.uv = () => [0, 0]; U.paint = J.paint = (p) => { const l = mul(sub(p, T([0, 0, 0])), 1 / s), a = .74 + .5 * fbm(p[0] * .9, p[1] * .9, p[2] * .9), d = smooth(-.05, .28, l[1]); return [a * (1.12 - .42 * d), a * (1.10 - .30 * d), a * (.95 + .25 * d)]; };
}

export default () => dragon('seadragon', {
  slots: { scale: { c: '#242e17', kind: 'scale', grain: .22 }, belly: { c: '#56552f', kind: 'belly', grain: 1.5 }, wing: { c: '#263c48', kind: 'wing', grain: .5, stain: ['#3a4418', .6] }, ridge: { c: '#2c3519', kind: 'skin', grain: .4 }, claw: { c: '#b8b48a', kind: 'horn', grain: .3 }, mouth: { c: '#7a2a2c', kind: 'wet' }, tooth: { c: '#d8d6b8', kind: 'horn', grain: .2, rough: .28 }, eye: { c: '#e0281c', kind: 'glow' }, light: { c: '#ffe23a', kind: 'glow' } },
  cell: .19, headCell: .062, far: .75, reach: 42, headOf: anglerHead, flipper: true, jawAt: [0, -.10, -.26],
  back: [[0, 3.6, -9.5], [0, 4.4, -6], [0, 5.8, -2.4], [0, 8.4, .8], [0, 11.6, 2.8]], neck: [[0, 11.6, 2.8], [0, 14.6, 4.0], [0, 17.6, 4.2], [0, 20.2, 4.4], [0, 22.0, 5.8]], neckR: [3.5, 3.1, 2.75, 2.5, 2.35, 2.3],
  tail: [[0, 3.6, -9.5], [.8, 2.7, -14.5], [3.4, 2.0, -19.5], [7.6, 1.6, -23.5], [12.8, 1.3, -25.5], [18, 1.1, -25], [22.4, 1.0, -22]], tailR: [3.0, 2.5, 1.9, 1.45, 1.0, .65, .3],
  mass: [[[0, 9.2, 1.8], [3.7, 4.2, 3.6], 'chest', [0, 1, .5]], [[0, 5.4, -3.2], [3.6, 3.6, 5.0], 'belly'], [[0, 3.7, -8.6], [3.2, 3.0, 4.4], 'root']], bellyW: 3.8, bellyUp: .14, flank: [3, 5, -8], limb: 1.2, soft: 1.9, wing: null, hind: null,
  fore: [[3.4, 9.8, 2.6], [7.0, 7.0, 3.2], [8.2, 3.6, 6.6], [8.8, 1.3, 8.6]],
  head: [0, 22.8, 8.4], headLen: 11.4, headTilt: .16, gape: .46, ridge: 24, ridgeH: .5, angle: .95,
  more: (B, { P, line }) => {
    // the sail on the back, the smaller one on the tail, the fin at its end
    const ray = (i, h, b, lean = .5) => { const p = line[i], n = line[Math.min(line.length - 1, i + 1)], g = norm(sub(n, p)), up = Math.abs(g[1]) > .98 ? [0, 0, -1] : norm(sub([0, 1, 0], mul(g, g[1]))), root = add(p, mul(up, .5)), e = add(add(root, mul(up, h)), mul(g, -h * lean)); return { p: [root, add(lerp(root, e, .5), mul(g, h * .08)), e], w: [[b, 1]] }; };
    const N = line.length, tl = 25, bk = 11, put = (R) => { fin(B, 'wing', R, { scallop: .34 }); for (const r of R) B.pieces.find((x) => x.name === 'spokes').add(tube(r.p, [.20, .13, .03], { n: 7 }), r.w[0][0]); };
    B.piece('spokes', { cell: .10, slot: 'ridge', tris: [1500, 380], soft: .2, k: .02 }).uv = () => [0, 0];
    put([[tl + 1, 5.0, 'root'], [tl + 3, 8.2, 'belly'], [tl + 5, 10.8, 'chest'], [tl + 7, 12.6, 'chest'], [tl + 9, 13.4, 'chest'], [tl + bk + 1, 12.8, 'neck1'], [tl + bk + 4, 10.8, 'neck2'], [tl + bk + 8, 7.8, 'neck3'], [tl + bk + 12, 4.6, 'neck4']].map(([i, h, b]) => ray(i, h, b, .35)));
    put([[6, 2.2, 'tail5'], [9, 3.4, 'tail4'], [13, 4.0, 'tail3'], [17, 3.4, 'tail2'], [20, 2.2, 'tail1']].map(([i, h, b]) => ray(i, h, b)));
    const e = line[0], d = norm(sub(line[0], line[2])), up = [0, 1, 0]; put([[1.25, 5.2], [.75, 6.0], [.25, 4.2], [-.12, 4.6]].map(([a, l]) => { const v = add(mul(d, Math.cos(a)), mul(up, Math.sin(a))), z = add(line[1], mul(v, l)); if (z[1] < .15) z[1] = .15; return { p: [line[1], add(lerp(line[1], z, .5), mul(up, .3)), z], w: [['tail6', 1]] }; }));
    // flippers: a webbed hand flat on the ground; and a fin behind each cheek and at the hips
    for (const [q, z] of [[1, 'L'], [-1, 'R']]) { const x = (p) => [q * p[0], p[1], p[2]], w = [8.5, 1.9, 7.6];
      put([[-.85, 3.6], [-.35, 5.4], [.15, 6.0], [.65, 5.4], [1.15, 3.8]].map(([a, l]) => { const t = [w[0] + Math.sin(a + .45) * l, .22, w[2] + Math.cos(a + .45) * l]; return { p: [x(w), x([(w[0] + t[0]) / 2, 1.35, (w[2] + t[2]) / 2]), x(t)], w: [['fft' + z, 1]] }; }));
      if (z === 'L') B.pieces.find((x) => x.name === 'head').warp = undefined;
      const H0 = [2.6, 3.4, -9.0]; put([[.35, 4.4], [-.1, 5.4], [-.5, 4.6]].map(([a, l]) => { const t = [H0[0] + l * .75, Math.max(.3, H0[1] + l * Math.sin(a) - 1.4), H0[2] - l * (.55 - a * .3)]; return { p: [x(H0), x(add(lerp(H0, t, .5), [0, .6, 0])), x(t)], w: [['root', 1]] }; })); }
  },
  shade: (p, u, v, k) => { const s = smooth(.52, .14, v), t = smooth(.45, .75, noise(p[0] * .35, p[1] * .35, p[2] * .35)), a = k * (1.05 - .30 * s - .22 * t * (1 - s)); return [a * (1 - .15 * s), a, a * (1 + .30 * s)]; },
});
