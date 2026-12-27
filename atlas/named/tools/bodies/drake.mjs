// A drake, as Eashen of the Sky: small, slender and light, twice as tall as a man, hanging in the air on wings much too large for it.
import { dragon } from './dragonkit.mjs';
import { smooth } from '../sculpt.mjs';
export default () => dragon('drake', {
  slots: { scale: { c: '#102a52', kind: 'scale', grain: .30 }, belly: { c: '#4c5874', kind: 'belly', grain: 2.2 }, wing: { c: '#143a6c', kind: 'wing', grain: .6 }, horn: { c: '#c79a3c', kind: 'horn', grain: 1.0 }, claw: { c: '#c8c0a8', kind: 'horn', grain: .3 }, ridge: { c: '#0f2c5c', kind: 'horn', grain: .4 }, mouth: { c: '#9a3040', kind: 'wet' }, tooth: { c: '#e8e0ca', kind: 'horn', grain: .2, rough: .3 }, eye: { c: '#ffd86a', kind: 'glow' } },
  cell: .085, headCell: .028, far: .5, reach: 32,
  back: [[0, 9.6, -2.6], [0, 10.6, -1.5], [0, 11.9, -.4], [0, 13.4, .5], [0, 14.9, 1.0]], neck: [[0, 14.9, 1.0], [0, 16.2, 1.9], [0, 17.5, 2.5], [0, 18.7, 2.9], [0, 19.5, 3.9]], neckR: [1.0, .80, .64, .54, .49, .52],
  tail: [[0, 9.6, -2.6], [.2, 8.0, -4.6], [.8, 6.0, -7.4], [2.0, 4.6, -10.8], [3.4, 4.4, -14.4], [4.4, 5.6, -17.6], [4.8, 7.2, -19.8]], tailR: [.92, .62, .42, .29, .19, .12, .05],
  mass: [[[0, 13.4, .7], [1.22, 1.9, 1.32], 'chest', [0, 1, .3]], [[0, 11.5, -.5], [.95, 2.0, 1.12], 'belly', [0, 1, .5]], [[0, 9.9, -2.1], [1.02, 1.2, 1.25], 'root']], bellyW: 1.25, bellyR: 1.85, flank: [.9, 10.4, -2.4], limb: .46, soft: .7, droop: .55,
  // the forearms are held up in front of the chest, claws out
  fore: [[1.1, 13.5, 1.4], [2.45, 12.3, 1.2], [2.35, 13.75, 2.7], [2.2, 14.25, 3.45]], hand: { pitch: .30, roll: .65, droop: .30, hook: 1.25, spread: 1.35, size: 1.2, yaw: -.10 }, hind: [[.95, 9.8, -2.1], [1.75, 7.2, -.5], [1.5, 4.5, -1.8], [1.6, 2.9, -1.3]],
  head: [0, 19.75, 4.7], headLen: 2.6, headTilt: .22, gape: .10, teeth: .7, skull: 1.05,
  // two short ears, nothing more
  horns: [{ p: [[.11, .08, -.10], [.17, .23, -.15], [.20, .42, -.20]], r: [.082, .060, .004], n: 10 }],
  wing: { r: .55, arm: [[.85, 14.4, .1], [4.9, 16.6, -1.6], [9.8, 20.2, .3]], f: [[18.0, 6.8, 1.0], [15.6, 8.4, -2.6], [10.8, 8.4, -4.4], [5.4, 9.0, -4.6]], bow: [[1.5, 1.5, .3], [.9, .9, -.3], [.4, .8, -.5], [-.1, .7, -.4]], sag: -.5 },
  ridge: 30, ridgeH: .30, angle: .62,
  shade: (p, u, v, k) => { const s = smooth(.40, .10, v), a = k * (1 - .40 * s); return [a, a, a * (1 + .10 * s)]; },
});
