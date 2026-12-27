// A wyvern, as Ikatiar the Venom: it stands on two strong legs, has wings for arms and a sting at the end of the tail.
import { dragon } from './dragonkit.mjs';
import { smooth, noise, tube } from '../sculpt.mjs';
export default () => dragon('wyvern', {
  slots: { scale: { c: '#5e3a1f', kind: 'scale', grain: .26 }, belly: { c: '#8a7350', kind: 'belly', grain: 1.7 }, wing: { c: '#8a5b4c', kind: 'wing', grain: .5 }, horn: { c: '#4a3626', kind: 'horn', grain: 1.0 }, claw: { c: '#b8a888', kind: 'horn', grain: .3 }, ridge: { c: '#2e1c10', kind: 'horn', grain: .4 }, mouth: { c: '#8e2a26', kind: 'wet' }, tooth: { c: '#e4dcc4', kind: 'horn', grain: .2, rough: .3 }, eye: { c: '#ffb02a', kind: 'glow' } },
  cell: .15, headCell: .042, far: .56, reach: 36,
  back: [[0, 9.4, -4.2], [0, 10.4, -2.2], [0, 11.8, -.2], [0, 13.6, 1.6], [0, 15.4, 2.8]], neck: [[0, 15.4, 2.8], [0, 17.6, 4.4], [0, 19.6, 5.0], [0, 21.4, 5.4], [0, 22.4, 7.0]], neckR: [2.2, 1.7, 1.35, 1.15, 1.02, 1.0],
  tail: [[0, 9.4, -4.2], [-.2, 7.6, -8.0], [-1.0, 4.8, -12.6], [-2.8, 2.6, -17.4], [-5.8, 2.0, -21.4], [-9.4, 3.0, -24.0], [-12.2, 5.2, -24.6]], tailR: [2.2, 1.65, 1.2, .82, .55, .36, .26],
  mass: [[[0, 13.0, 1.7], [2.7, 3.2, 2.9], 'chest', [0, 1, .45]], [[0, 11.0, -.4], [2.4, 2.8, 2.9], 'belly', [0, 1, .5]], [[0, 9.6, -3.3], [2.5, 2.5, 3.0], 'root'], [[0, 15.0, .9], [2.1, 1.5, 2.0], 'chest']], bellyW: 2.7, flank: [2.1, 10.6, -4.4], limb: 1.16, soft: 1.4,
  fore: null, hind: [[2.2, 9.4, -2.6], [3.9, 6.0, 1.0], [3.5, 3.4, -3.0], [3.9, .5, -.6]],
  head: [0, 22.8, 8.5], headLen: 4.9, headTilt: .18, skull: 1.05, gape: .30, teeth: 1.2,
  horns: [{ p: [[.13, .09, -.20], [.19, .14, -.40], [.23, .15, -.62]], r: [.056, .042, .003] }, { p: [[.165, .01, -.24], [.24, .02, -.38], [.29, .04, -.52]], r: [.040, .028, .003] }, { p: [[0, .11, -.10], [0, .20, -.22], [0, .24, -.40]], r: [.034, .026, .003], mid: 1 }],
  wing: { r: 1.15, arm: [[2.3, 14.4, 1.4], [7.4, 13.0, -1.4], [12.6, 15.4, 2.0]], f: [[26.5, 9.6, -4.0], [23.0, 4.6, -10.0], [15.8, 2.8, -12.6], [8.4, 4.0, -11.0]], bow: [[1.0, 2.8, .8], [.9, 2.6, -.2], [.3, 2.2, -.6], [-.1, 1.8, -.4]], sag: -.8 },
  ridge: 34, ridgeH: 1.0, angle: .72,
  // the sting
  more: (B, { Cl }) => { Cl.add(tube([[-12.1, 5.1, -24.6], [-13.4, 6.6, -24.4], [-13.7, 8.4, -23.4], [-13.0, 9.9, -21.9]], [.34, .52, .30, .02], { n: 9 }), 'tail6'); },
  // tiger stripes over the back
  shade: (p, u, v, k) => { const w = noise(p[0] * .5, p[1] * .5, p[2] * .5), s = smooth(.62, .46, v) * smooth(-.1, .45, Math.sin(u * 1.45 + 2.6 * w + .5 * Math.abs(p[0]))), a = k * (1.2 - 1.1 * s); return [a, a * (1 - .08 * s), a * (1 - .10 * s)]; },
});
