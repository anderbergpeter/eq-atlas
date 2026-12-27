// The Eye of Veeshan, a fay drake: a slender purple dragon no larger than a horse, in the air on the wings of a butterfly, black with bands and drops of
// red, orange and yellow.
import { dragon } from './dragonkit.mjs';
import { add, smooth, tube, limb, fbm } from '../sculpt.mjs';
import { plane, sheet } from './wingkit.mjs';
export default () => {
  const B = dragon('faydrake', {
    slots: { scale: { c: '#4c1454', kind: 'scale', grain: .34 }, belly: { c: '#8a5a3c', kind: 'belly', grain: 2.2 }, horn: { c: '#a87c44', kind: 'horn', grain: 1.0 }, claw: { c: '#2a1830', kind: 'horn', grain: .3 }, ridge: { c: '#74208a', kind: 'horn', grain: .4 }, mouth: { c: '#9a3040', kind: 'wet' }, tooth: { c: '#e8e0ca', kind: 'horn', grain: .2, rough: .3 }, eye: { c: '#ffe08a', kind: 'glow' }, black: { c: '#0c0a10', kind: 'cloth', grain: .3 }, red: { c: '#a81420', kind: 'cloth', grain: .3 }, orange: { c: '#c4560c', kind: 'cloth', grain: .3 }, yellow: { c: '#c89418', kind: 'cloth', grain: .3 } },
    cell: .085, headCell: .028, far: .5, reach: 32,
    back: [[0, 9.6, -2.6], [0, 10.5, -1.5], [0, 11.6, -.2], [0, 12.9, .8], [0, 14.2, 1.4]], neck: [[0, 14.2, 1.4], [0, 15.5, 2.2], [0, 16.8, 2.7], [0, 17.9, 3.1], [0, 18.6, 4.0]], neckR: [.88, .68, .54, .46, .42, .46],
    tail: [[0, 9.6, -2.6], [.1, 8.2, -4.4], [.5, 6.6, -6.8], [1.2, 5.6, -9.6], [2.0, 5.6, -12.4], [2.5, 6.6, -14.8], [2.7, 8.0, -16.4]], tailR: [.80, .54, .38, .27, .19, .12, .05],
    mass: [[[0, 12.9, 1.0], [1.10, 1.7, 1.20], 'chest', [0, 1, .4]], [[0, 11.2, -.4], [.84, 1.8, 1.0], 'belly', [0, 1, .6]], [[0, 9.9, -2.1], [.90, 1.1, 1.15], 'root']], bellyW: 1.1, bellyR: 1.7, flank: [.8, 10.3, -2.2], limb: .40, soft: .7,
    fore: [[1.0, 12.7, 1.6], [1.9, 10.7, 1.6], [1.7, 9.3, 3.0], [1.6, 8.1, 3.1]], hind: [[.85, 9.8, -2.1], [1.5, 7.4, -.9], [1.3, 5.0, -2.0], [1.35, 3.6, -1.6]], wing: null,
    head: [0, 18.85, 4.8], headLen: 2.6, headTilt: .16, gape: .06, teeth: .5, skull: 1.0, horns: [{ p: [[.10, .10, -.10], [.17, .30, -.22], [.20, .54, -.24]], r: [.060, .042, .004], n: 10 }, { p: [[.15, .02, -.14], [.26, .10, -.24], [.36, .22, -.28]], r: [.055, .045, .004], n: 8 }], ridge: 26, ridgeH: .28, angle: .62,
    shade: (p, u, v, k) => { const s = smooth(.40, .10, v), a = k * (1 - .25 * s); return [a * (1 + .25 * (1 - s)), a * .9, a]; } });
  const bone = (n, p, at) => { B.bi.set(n, B.bones.length); B.bones.push({ n, p, at }); }, M = B.piece('wings', { cell: .092, slot: 'black', tris: [5200, 1000], soft: .5, k: 0 }), S = { red: B.piece('red', { cell: .075, slot: 'red', tris: [1600, 320], soft: .5, k: 0 }), orange: B.piece('orange', { cell: .075, slot: 'orange', tris: [4200, 800], soft: .5, k: 0 }), yellow: B.piece('yellow', { cell: .075, slot: 'yellow', tris: [2600, 500], soft: .5, k: 0 }) };
  // outline of the two wings: angle and length from the root
  const top = [[1.36, 2], [1.24, 7], [1.08, 11.6], [.92, 14.2], [.76, 15.2], [.60, 14.8], [.44, 13.4], [.26, 11.6], [.06, 9.8], [-.12, 7.2], [-.30, 3]], low = [[.22, 3], [.08, 7.0], [-.12, 9.6], [-.34, 10.8], [-.56, 10.9], [-.78, 9.8], [-.98, 7.8], [-1.16, 5.2], [-1.30, 2.4]], shape = (L, o) => [[0, 0], ...Array.from({ length: 41 }, (_, i) => { const t = i / 40 * (L.length - 1), k = Math.min(L.length - 2, Math.floor(t)), f = t - k, s = f * f * (3 - 2 * f), a = L[k][0] + (L[k + 1][0] - L[k][0]) * f, r = L[k][1] + (L[k + 1][1] - L[k][1]) * s + .18 * Math.sin(i * 1.55); return [o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r]; })];
  for (const [q, z] of [[1, 'L'], [-1, 'R']]) { const at = plane([q * .65, 13.5, .35], q, .50, -.012), low0 = plane([q * .65, 12.9, .10], q, .62, -.012); bone('wing' + z, 'chest', at(0, 0)); bone('wfore' + z, 'wing' + z, at(5, 4)); const bn = (x, y, zz) => { const t = smooth(3.5, 7.5, at.inv([x, y, zz])[0]); return { ['wing' + z]: 1 - t, ['wfore' + z]: t }; };
    M.add(sheet(at, shape(top, [0, 0]), .062), bn).add(sheet(low0, shape(low, [0, 0]), .062), bn); M.add(tube([at(0, 0), at(3.2, 6.4), at(7.4, 11.6), at(10.6, 11.0)], [.30, .22, .14, .05], { n: 12 }), bn);
    const drop = (A, c, a, r0, r1, w0, w1) => S[c].add(limb(A(Math.cos(a) * r0, Math.sin(a) * r0), A(Math.cos(a) * r1, Math.sin(a) * r1), w0, w1, [A.N, .10 / Math.max(w0, w1)]), bn);
    [1.14, .98, .82, .66, .50, .34, .18].forEach((a, i) => { const R = [10.6, 13.0, 14.2, 13.6, 12.4, 11.0, 9.6][i]; drop(at, i < 4 ? 'red' : 'orange', a, R * .20, R * .42, .12, .34); drop(at, 'orange', a + .02, R * .48, R * .70, .36, .24); drop(at, i & 1 ? 'yellow' : 'orange', a, R * .78, R * .84, .26, .20); drop(at, 'yellow', a - .06, R * .92, R * .94, .15, .12); });
    [.04, -.16, -.36, -.56, -.76, -.96].forEach((a, i) => { const R = [7.8, 9.6, 10.5, 10.4, 9.2, 7.2][i]; drop(low0, 'orange', a, R * .28, R * .58, .14, .40); drop(low0, 'yellow', a, R * .68, R * .80, .30, .22); drop(low0, 'yellow', a - .07, R * .92, R * .94, .14, .12); }); }
  M.paint = (p) => { const v = .7 + .5 * fbm(p[0] * .5, p[1] * .5, p[2] * .5); return [v, v, v * 1.1]; }; return B;
};
