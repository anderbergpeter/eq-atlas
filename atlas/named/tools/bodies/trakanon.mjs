// Trakanon of Old Sebilis: gaunt and rotting. A long thin neck, long jaws crammed with needles, black ringed horns,
// quills down the neck, torn wings, raw flesh along the nape and the bare bone in one of the forearms.
import { dragon } from './dragonkit.mjs';
import { smooth, add, sub, mul, norm, lerp, limb, ball } from '../sculpt.mjs';
const ARM = [[2.9, 8.3, 4.8], [6.0, 6.3, 3.0], [5.8, 2.7, 6.0], [6.2, .5, 7.0]];
export default () => dragon('trakanon', {
  slots: { scale: { c: '#2b382e', kind: 'scale', grain: .24, stain: ['#56181f', -.9] }, belly: { c: '#2b413d', kind: 'belly', grain: 2.3 }, wing: { c: '#86a29a', kind: 'wing', grain: .4, holes: .36 }, horn: { c: '#2a2530', kind: 'horn', grain: 1.1 }, claw: { c: '#0e0d0f', kind: 'horn', grain: .3 }, ridge: { c: '#1d3f3c', kind: 'horn', grain: .4 }, mouth: { c: '#8a1a2a', kind: 'wet' }, tooth: { c: '#d9b9bb', kind: 'horn', grain: .2, rough: .3 }, eye: { c: '#4ad4f4', kind: 'glow' }, wbone: { c: '#34482f', kind: 'scale', grain: .24 }, bone: { c: '#c09a80', kind: 'bone', grain: .6 } },
  cell: .16, headCell: .052, far: .72, reach: 50,
  back: [[0, 7.4, -9.0], [0, 7.9, -5], [0, 8.1, -1], [0, 8.8, 3.0], [0, 9.7, 5.6]], neck: [[0, 9.7, 5.6], [0, 11.2, 9.4], [0, 13.6, 13.0], [0, 16.3, 16.2], [0, 18.2, 19.8], [0, 18.3, 23.6]], neckR: [2.1, 1.5, 1.18, 1.02, .98, 1.08],
  tail: [[0, 7.4, -9.0], [.6, 6.4, -14.5], [2.4, 4.0, -21], [5.8, 2.0, -27], [11, 1.1, -31.5], [17, .8, -33.5], [22.5, .6, -32.5]], tailR: [1.9, 1.45, 1.05, .72, .46, .28, .10],
  mass: [[[0, 8.4, 3.4], [2.65, 3.1, 3.9], 'chest'], [[0, 7.9, -2.2], [1.95, 2.15, 5.0], 'belly'], [[0, 7.5, -7.8], [2.1, 2.2, 3.6], 'root'], [[0, 10.0, 3.0], [2.0, 1.5, 3.2], 'chest']], bellyW: 2.6, bellyUp: .10, flank: [2.0, 8.6, -7.6], limb: .92, soft: 1.3,
  fore: ARM, hind: [[2.2, 7.6, -8.2], [5.4, 6.8, -4.6], [4.9, 3.5, -9.8], [5.4, .5, -8.4]],
  head: [0, 18.5, 26.0], headLen: 7.6, headTilt: .14, snout: 1.42, needles: 24, needleR: .0085, teeth: 1.15, gape: .40, rings: 1.6,
  // out from the brow, down past the cheeks and up again at the tips
  horns: [{ p: [[.05, .13, -.10], [.21, .15, -.20], [.39, .08, -.34], [.52, .02, -.48], [.60, .10, -.60], [.57, .26, -.64], [.49, .36, -.60]], r: [.074, .082, .070, .056, .042, .024, .004], n: 22 }],
  wing: { r: 1.15, arm: [[2.6, 11.0, 2.4], [10.4, 17.0, -2.8], [18.6, 23.0, 1.0]], f: [[35, 19.5, -8], [32.5, 10.5, -17], [23.5, 6.6, -21.5], [13, 6.8, -19]], bow: [[1.8, 2.6, .9], [1.5, 3.0, -.3], [.5, 2.8, -.9], [-.3, 2.4, -.6]], sag: -1.3 },
  more: (B, { P, Ri, line }) => {
    // quills down the neck, as tall as the neck is thick
    const nk = line.slice(-20), N = 9; for (let i = 0; i < N; i++) { const t = .20 + .74 * i / (N - 1), j = Math.min(nk.length - 2, Math.floor(t * nk.length)), g = norm(sub(nk[j + 1], nk[j])), up = [0, g[2], -g[1]], h = 2.0 + 1.1 * Math.sin(Math.PI * (.25 + .6 * t)), a = add(nk[j], mul(up, .7)), m = add(add(a, mul(up, h * .6)), mul(g, -h * .30)), e = add(add(a, mul(up, h)), mul(g, -h * .75)), b = 'neck' + Math.min(5, 1 + Math.floor(t * 5)); Ri.add(limb(a, m, .20, .26, [[1, 0, 0], .32]), b, .06).add(limb(m, e, .26, .03, [[1, 0, 0], .32]), b, .06); }
    // the flesh is gone from the left forearm, only the bones are left there
    const [, e, w] = ARM, c = lerp(e, w, .52); P.cut(ball(c, 1.12), .10); const Bo = B.piece('barebone', { cell: .06, slot: 'bone', tris: [260, 80], k: .05, soft: .1 }); for (const q of [-.22, .22]) { const o = [q, 0, q * .5]; Bo.add(limb(add(lerp(e, w, .08), o), add(c, o), .24, .15), 'floL').add(limb(add(c, o), add(lerp(e, w, .95), o), .15, .22), 'floL'); }
  },
  ridge: 34, ridgeH: .8, angle: .80,
  shade: (p, u, v, k) => { const s = smooth(.42, .12, v) * (.6 + .4 * Math.sin(u * .9) ** 2), a = k * (1 - .45 * s); return [a, a * (1 + .06 * s), a * (1 - .05 * s)]; },
});
