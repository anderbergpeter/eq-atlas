// A wyvern, as Ikatiar the Venom: it stands on two strong legs, has wings for arms and a sting at the end of the tail.
import { dragon } from './dragonkit.mjs';
import { smooth, noise, tube } from '../sculpt.mjs';
export default () => dragon('wyvern', {
  slots: { scale: { c: '#5e3a1f', kind: 'scale', grain: .26 }, belly: { c: '#8a7350', kind: 'belly', grain: 1.7 }, wing: { c: '#8a5b4c', kind: 'wing', grain: .5 }, horn: { c: '#4a3626', kind: 'horn', grain: 1.0 }, claw: { c: '#b8a888', kind: 'horn', grain: .3 }, ridge: { c: '#2e1c10', kind: 'horn', grain: .4 }, mouth: { c: '#8e2a26', kind: 'wet' }, tooth: { c: '#e4dcc4', kind: 'horn', grain: .2, rough: .3 }, eye: { c: '#ffb02a', kind: 'glow' } },
  cell: .15, headCell: .042, far: .56, reach: 36,
  back: [[0, 9.4, -4.2], [0, 10.4, -2.2], [0, 11.8, -.2], [0, 13.6, 1.6], [0, 15.4, 2.8]], neck: [[0, 15.4, 2.8], [0, 17.2, 4.0], [0, 18.8, 4.6], [0, 20.2, 5.0], [0, 21.0, 6.4]], neckR: [2.4, 1.9, 1.5, 1.25, 1.12, 1.1],
  tail: [[0, 9.4, -4.2], [-.2, 7.6, -8.0], [-1.0, 4.8, -12.6], [-2.8, 2.6, -17.4], [-5.8, 2.0, -21.4], [-9.4, 3.0, -24.0], [-12.2, 5.2, -24.6]], tailR: [2.2, 1.65, 1.2, .82, .55, .36, .26],
  mass: [[[0, 13.2, 1.5], [3.3, 3.4, 2.9], 'chest', [0, 1, .45]], [[0, 11.0, -.4], [2.5, 2.9, 2.8], 'belly', [0, 1, .5]], [[0, 9.6, -3.3], [2.6, 2.5, 3.0], 'root'], [[0, 15.2, .9], [3.0, 1.7, 2.1], 'chest']], bellyW: 2.5, flank: [2.1, 10.6, -4.0], limb: 1.30, soft: 1.4,
  fore: null, hind: [[2.2, 9.4, -2.6], [3.9, 6.0, 1.0], [3.5, 3.4, -3.0], [3.9, .5, -.6]],
  head: [0, 21.4, 7.9], gorge: .05, headLen: 5.4, headTilt: .18, skull: 1.05, gape: .30, teeth: 1.2,
  horns: [{ p: [[.13, .09, -.20], [.19, .14, -.40], [.23, .15, -.62]], r: [.056, .042, .003] }, { p: [[.165, .01, -.24], [.24, .02, -.38], [.29, .04, -.52]], r: [.040, .028, .003] }, { p: [[0, .11, -.10], [0, .20, -.22], [0, .24, -.40]], r: [.034, .026, .003], mid: 1 }],
  wing: { r: 1.15, arm: [[2.9, 14.8, 1.0], [6.6, 11.8, -1.0], [9.4, 12.2, 2.4]], f: [[18.5, 7.0, -.6], [16.0, 2.8, -5.0], [11.2, 1.6, -7.6], [6.4, 3.0, -8.0]], bow: [[1.0, 2.4, .6], [.9, 2.2, -.2], [.3, 1.8, -.6], [-.1, 1.4, -.4]], sag: -.6 },
  ridge: 34, ridgeH: 1.0, angle: .72,
  // the sting
  more: (B, { Cl }) => { Cl.add(tube([[-12.1, 5.1, -24.6], [-13.4, 6.6, -24.4], [-13.7, 8.4, -23.4], [-13.0, 9.9, -21.9]], [.34, .52, .30, .02], { n: 9 }), 'tail6'); },
  // tiger stripes over the back
  shade: (p, u, v, k) => { const w = noise(p[0] * .5, p[1] * .5, p[2] * .5), s = smooth(.70, .40, v + .10 * Math.sin(u * 2.6)) * smooth(-.05, .30, Math.sin(u * 3.3 + 3.4 * w + .55 * Math.abs(p[0]))), a = k * (1.2 - 1.14 * s); return [a, a * (1 - .08 * s), a * (1 - .10 * s)]; },
});
