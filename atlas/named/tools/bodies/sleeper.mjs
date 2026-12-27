// Kerafyrm, the Sleeper: a long low serpent of a dragon made of light, with a golden crest round the head.
import { dragon } from './dragonkit.mjs';
const crest = []; for (let i = 0; i < 6; i++) { const a = -.35 + i * .36, c = Math.cos(a), s = Math.sin(a), l = .92 + .26 * Math.sin(i * 1.1 + .5); crest.push({ p: [[.13 * c, .03 + .10 * s, -.18], [(.13 + .30 * l) * c, .03 + (.10 + .30 * l) * s, -.26 - .22 * l], [(.13 + .52 * l) * c, .06 + (.10 + .50 * l) * s, -.42 - .55 * l]], r: [.052, .046, .003], n: 8 }); }
export default () => dragon('sleeper', {
  slots: { scale: { c: '#3f78c8', kind: 'energy', grain: .62 }, belly: { c: '#7fb0e8', kind: 'energy' }, wing: { c: '#6f8fd0', kind: 'energy', grain: .34, thin: 1 }, wbone: { c: '#f0c8c4', kind: 'energy', grain: .8 }, horn: { c: '#e8a92a', kind: 'energy', grain: 1.0 }, claw: { c: '#d8343c', kind: 'energy', grain: 1 }, ridge: { c: '#9cc6f2', kind: 'energy', grain: .8 }, mouth: { c: '#d8283a', kind: 'energy', grain: .9 }, tooth: { c: '#f4f6ff', kind: 'horn', grain: .2, rough: .25 }, eye: { c: '#fff2b0', kind: 'glow' } },
  cell: .21, headCell: .062, far: .8, reach: 54,
  back: [[0, 11.4, -10.5], [0, 11.9, -5], [0, 12.0, 0], [0, 12.6, 5], [0, 13.9, 9.0]], neck: [[0, 13.9, 9.0], [0, 17.0, 13.2], [0, 20.4, 16.4], [0, 22.6, 20.2], [0, 22.2, 24.4]], neckR: [2.7, 2.2, 1.85, 1.6, 1.45, 1.4],
  tail: [[0, 11.4, -10.5], [.6, 10.2, -16.5], [2.4, 7.0, -23.5], [5.8, 3.4, -30], [11, 1.6, -35], [17, 1.0, -37], [23, .7, -35.5]], tailR: [2.7, 2.2, 1.75, 1.3, .9, .5, .14],
  mass: [[[0, 12.2, 5.4], [3.3, 3.7, 5.0], 'chest'], [[0, 11.7, -1.5], [2.8, 3.0, 6.4], 'belly'], [[0, 11.4, -9.4], [2.9, 3.0, 4.2], 'root'], [[0, 14.2, 5.0], [2.5, 1.9, 3.6], 'chest']], bellyW: 3.2, flank: [2.7, 12.4, -9.4], limb: 1.28,
  fore: [[3.2, 11.8, 6.6], [6.2, 7.4, 4.6], [6.3, 3.4, 7.6], [7.0, .5, 8.8]], hind: [[2.8, 11.2, -9.6], [6.0, 7.8, -5.8], [5.8, 4.0, -11.2], [6.6, .5, -9.6]],
  head: [0, 22.4, 26.4], headLen: 10.4, headTilt: .22, skull: .94, gape: .30, teeth: 1.1,
  horns: [...crest, { p: [[0, .05, .50], [0, .11, .62], [0, .13, .78]], r: [.036, .026, .003], mid: 1 }, { p: [[0, -.18, .42], [0, -.27, .40], [0, -.36, .33]], r: [.028, .020, .003], mid: 1, jaw: 1 }],
  wing: { r: 1.45, arm: [[2.4, 15.4, 4.0], [13, 25.5, -1.5], [25, 36.5, 3.5]], f: [[51, 34, -9], [47.5, 20.5, -20], [34, 12.8, -26], [18, 12.4, -22]], bow: [[2.4, 3.4, 1.2], [2.0, 4.0, -.4], [.7, 4.0, -1.2], [-.4, 3.4, -.8]], sag: -1.9 },
  ridge: 40, ridgeH: 1.1, angle: .95,
});
