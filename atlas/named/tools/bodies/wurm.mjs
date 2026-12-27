// A great wurm, as Dagarn the Destroyer: a dragon without wings, long in the body, with a ruff of horns behind the head.
import { dragon } from './dragonkit.mjs';
import { smooth } from '../sculpt.mjs';
const ruff = []; for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const a = -.75 + i * .52 + r * .26, c = Math.cos(a), s = Math.sin(a), l = r ? .72 : 1; if (c < .08) continue; ruff.push({ p: [[.13 * c, .02 + .11 * s, -.20 - .07 * r], [(.13 + .17 * l) * c, .02 + (.11 + .17 * l) * s, -.34 - .10 * r], [(.13 + .30 * l) * c, .02 + (.11 + .34 * l) * s, -.62 - .10 * r]], r: [.046, .036, .003], n: 9 }); }
export default () => dragon('wurm', {
  slots: { scale: { c: '#4a2314', kind: 'scale', grain: .20 }, belly: { c: '#6d4a2a', kind: 'belly', grain: 1.35 }, horn: { c: '#b39468', kind: 'horn', grain: 1.1 }, claw: { c: '#c8b48c', kind: 'horn', grain: .3 }, ridge: { c: '#7a4c28', kind: 'horn', grain: .4 }, mouth: { c: '#8e2a26', kind: 'wet' }, tooth: { c: '#e0d6ba', kind: 'horn', grain: .2, rough: .3 }, eye: { c: '#ffd23a', kind: 'glow' } },
  cell: .19, headCell: .05, far: .72, reach: 44,
  back: [[0, 7.8, -10.5], [0, 8.5, -6], [0, 8.8, -1], [0, 9.4, 4], [0, 11.2, 7.4]], neck: [[0, 11.2, 7.4], [0, 15.0, 10.6], [0, 19.6, 11.6], [0, 24.2, 11.6], [0, 27.4, 13.2]], neckR: [3.2, 2.7, 2.25, 1.85, 1.55, 1.45],
  tail: [[0, 7.8, -10.5], [-.4, 6.4, -16.5], [-2.2, 3.8, -23], [-5.8, 2.0, -28.5], [-11, 1.2, -32], [-17, .8, -32.5], [-22, .6, -30]], tailR: [2.9, 2.4, 1.85, 1.35, .9, .5, .15],
  mass: [[[0, 9.0, 4.6], [3.4, 3.7, 4.6], 'chest'], [[0, 8.3, -2.2], [3.1, 3.2, 6.2], 'belly'], [[0, 7.9, -9.2], [3.1, 3.1, 4.4], 'root'], [[0, 11.4, 4.6], [2.6, 1.9, 3.4], 'chest']], bellyW: 3.4, flank: [3, 9, -9], limb: 1.28, soft: 1.8,
  fore: [[3.2, 8.6, 5.6], [5.8, 5.8, 3.8], [5.4, 2.7, 6.2], [5.8, .5, 7.0]], hind: [[2.9, 7.8, -9.6], [5.7, 5.8, -6.4], [5.1, 3.1, -11.2], [5.6, .5, -9.8]], wing: null,
  head: [0, 28.0, 15.3], headLen: 7.0, headTilt: .20, skull: 1.08, gape: .26, teeth: 1.2, rings: 1.4,
  horns: [...ruff, { p: [[.105, .105, .02], [.13, .20, -.05], [.14, .29, -.17]], r: [.030, .022, .003] }, { p: [[0, .05, .46], [0, .13, .50], [0, .22, .48]], r: [.036, .026, .003], mid: 1 }, { p: [[.10, -.17, .16], [.13, -.24, .12], [.14, -.31, .05]], r: [.026, .018, .003], jaw: 1 }],
  ridge: 46, ridgeH: 1.9, angle: .95,
  shade: (p, u, v, k) => { const s = smooth(.62, .10, v) * (.5 + .5 * Math.sin(u * 1.15 + .5 * Math.sin(u * .37))) ** 1.5, a = k * (1.12 - .55 * s); return [a * (1 + .05 * s), a * (1 - .10 * s), a * (1 - .16 * s)]; },
});
