// A bat, as the ones of the Faydark: a small furry body, a snub face with a leaf of a nose, tall ears, and wide wings of thin hide held high at the wrist.
// It hangs in the air on its wings.
import { Body, add, clamp, smooth, ball, egg, limb, tube, frame, noise } from '../sculpt.mjs';
import { fb } from './wearkit.mjs';
import { plane, wingRig, bat } from './wingkit.mjs';
import { pelt } from './beastkit.mjs';
export default () => {
  const Y = 3.0, arm = [[0, 0], [.95, .55], [1.75, 1.75]], W = [1, -1].map((q) => plane([q * .34, Y + .42, -.05], q, .16, -.02));
  const rig = { root: [null, [0, Y, 0]], head: ['root', [0, Y + .62, .22]], jaw: ['head', [0, Y + .72, .50]], earL: ['head', [.22, Y + 1.12, .30]], earR: ['head', [-.22, Y + 1.12, .30]], footL: ['root', [.20, Y - .72, .04]], footR: ['root', [-.20, Y - .72, .04]], ...wingRig('L', W[0], arm, 'root'), ...wingRig('R', W[1], arm, 'root') };
  const B = new Body('bat', rig, { fur: { c: '#2c100b', kind: 'hair', grain: 3.0 }, wing: { c: '#300f0e', kind: 'skin', grain: 2 }, claw: { c: '#1c1412', kind: 'horn' }, teeth: { c: '#e0d8c4', kind: 'bone' }, eye: { c: '#5a2410', kind: 'wet' } }); B.reach = 7; B.far = .09; B.farTris = 620; B.aoR = .4; B.angle = .9;
  const tuft = (x, y, z) => noise(x * 11, y * 3.4 + .6 * noise(x * 4, y * 4, z * 4), z * 11), P = B.piece('body', { cell: .022, slot: 'fur', tris: [9000, 1700], soft: .05, k: .08 });
  P.add(egg([0, Y + .16, 0], [.44, .50, .40]), 'root', 0).add(egg([0, Y - .34, -.02], [.33, .48, .31]), 'root', .14).add(egg([0, Y + .52, .12], [.36, .22, .32]), 'root', .12).add(egg([0, Y + .86, .30], [.335, .325, .33]), 'head', .10).add(egg([0, Y + .76, .56], [.17, .14, .17]), 'head', .07).add(egg([0, Y + .665, .53], [.135, .075, .15]), 'jaw', .03);
  for (const [q, z] of [[1, 'L'], [-1, 'R']]) {
    P.add(limb([q * .17, Y - .55, .02], [q * .22, Y - .80, .10], .13, .06), 'root', .08).add(limb([q * .24, Y + .30, -.04], [q * .52, Y + .52, -.07], .19, .10), 'root', .12).add(egg([q * .20, Y + .82, .47], [.10, .08, .09]), 'head', .06);
    // the ears are tall shells, open in front
    P.add(limb([q * .20, Y + 1.04, .28], [q * .37, Y + 1.72, .26], .165, .030, [[q * -.25, 0, 1], .50]), 'ear' + z, .05); P.cut(limb([q * .215, Y + 1.10, .385], [q * .36, Y + 1.62, .335], .105, .014, [[q * -.25, 0, 1], .55]), .025);
    P.cut(egg([q * .145, Y + .93, .615], [.052, .048, .055]), .02).cut(ball([q * .048, Y + .80, .735], .026), .012);
  }
  // the leaf over the nose, and a mouth a little open
  P.add(limb([0, Y + .82, .70], [0, Y + .985, .67], .062, .012, [[0, 0, 1], .45]), 'head', .02).cut((x, y, z) => Math.max(Math.abs(y - Y - .695 + .25 * x * x) - .016, .50 - z, Math.abs(x) - .13) * .8, .012);
  pelt(P, .08, { s: 10, lo: .12, hi: 1.75 }); const hair = P.paint; P.paint = (p, ...a) => { const e = smooth(Y + 1.02, Y + 1.2, p[1]), f = smooth(.58, .72, p[2]) * smooth(Y + .55, Y + .7, p[1]), k = e + f - e * f, v = .75 + .4 * fb(p, 4), h = hair(p, ...a), inn = e * smooth(.30, .36, p[2]); return [1 + .5 * inn, 1 + .1 * inn, 1].map((c, i) => h[i] * (1 - k) + v * c * k); }; const warp = P.warp; if (warp) P.warp = (x, y, z, d) => y > Y + 1.05 || (z > .54 && y > Y + .55) ? 0 : warp(x, y, z, d);
  const M = B.piece('wings', { cell: .026, slot: 'wing', tris: [4600, 900], soft: .1, k: 0 }), Q = B.piece('wingbones', { cell: .024, slot: 'wing', tris: [2800, 560], soft: .06 }), N = B.piece('claws', { cell: .012, slot: 'claw', tris: [700, 140], k: 0 });
  [[1, 'L'], [-1, 'R']].forEach(([q, z], i) => { bat(M, Q, W[i], z, { arm, tips: [[4.7, .75], [4.35, -.95], [3.0, -1.65], [1.55, -1.75]], root: [-.10, -1.05], in: .24, r: .060, th: .020, bow: 0 }); for (const k of [-.045, 0, .045]) { const a = [q * .22 + k * .5, Y - .80, .10], b = [q * .23 + k * 1.5, Y - .93, .15]; P.add(limb(a, b, .030, .020), 'foot' + z, .02); N.add(tube([b, add(b, [0, -.05, .015]), add(b, [0, -.10, -.03])], [.017, .012, .002], { n: 5 }), 'foot' + z, 0); } });
  M.uv = (p) => { const [u, v] = W[p[0] > 0 ? 0 : 1].inv(p); return [Math.atan2(v - 1.75, u - 1.75) * 1.6, Math.hypot(v - 1.75, u - 1.75)]; };
  M.paint = (p) => { const [u, v] = W[p[0] > 0 ? 0 : 1].inv(p), r = Math.hypot(v - 1.75, u - 1.75), a = Math.atan2(v - 1.75, u - 1.75), vein = smooth(.045, .0, Math.abs(Math.sin(a * 13 + 1.6 * noise(u * 2, v * 2, 3)) * .5) * r * .22), k = (.62 + .5 * fb(p, 2.4)) * (1 - .55 * vein); return [k * (1.12 - .08 * r), k, k]; }; Q.paint = (p) => { const v = .72 + .5 * fb(p, 4); return [v, v * .92, v * .9]; };
  const T = B.piece('teeth', { cell: .0075, slot: 'teeth', tris: [240, 60], k: 0 }), E = B.piece('eyes', { cell: .010, slot: 'eye', tris: [260, 60], k: 0 }); for (const q of [-1, 1]) { T.add(limb([q * .058, Y + .715, .675], [q * .055, Y + .632, .690], .018, .003), 'head').add(limb([q * .042, Y + .665, .655], [q * .042, Y + .728, .665], .013, .003), 'jaw'); E.add(ball([q * .143, Y + .93, .600], .040), 'head'); } E.paint = (p) => Math.hypot(Math.abs(p[0]) - .148, p[1] - Y - .93) < .018 ? [.03, .02, .02] : [1, 1, 1]; return B;
};
