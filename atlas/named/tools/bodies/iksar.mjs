// An iksar without armour, a lean upright lizard man with spikes behind the jaws, a long tail and a cloth round the hips. The ghosts of Karnor's
// Castle use it too, with ghost in their look. gear: `plate` (a suit of plate, as High Scale Kirn).
import { add, lerp, smooth, limb, tube } from '../sculpt.mjs';
import { giant, X, both } from './giantkit.mjs';
import { fb, wear, belt } from './wearkit.mjs';
import { iksarHead, scaly } from './iksarkit.mjs';
import { plates } from './platekit.mjs';
export default () => {
  const TL = [[0, 3.18, -.20], [0, 2.72, -.62], [0, 1.95, -1.05], [.04, 1.10, -1.55], [.12, .50, -2.25], [.24, .26, -2.95], [.38, .30, -3.55]], B = giant('iksar', { m: .52, w: .80, headS: .96, head: [0, 5.86, .26], tilt: .06, J: { hip: [.29, 3.25, 0], knee: [.46, 1.86, .18], ankle: [.50, .36, -.10], sh: [.72, 5.02, .0], el: [1.06, 4.00, -.12], wr: [1.16, 3.10, .26] }, rig: { tail1: ['root', [0, 3.0, -.36]], tail2: ['tail1', [0, 1.95, -1.05]], tail3: ['tail2', [.12, .50, -2.25]] }, slots: {
    skin: { c: '#4a5a34', kind: 'scale', grain: 1.9 }, eye: { c: '#d8a020', kind: 'wet' }, horn: { c: '#9a8f74', kind: 'horn' }, cloth: { c: '#3a2e22', kind: 'cloth' }, belt: { c: '#241810', kind: 'leather' }, plate: { c: '#3c0c0a', kind: 'horn', rough: .42, grain: 3 }, under: { c: '#17120f', kind: 'cloth', grain: 1.6 }, edge: { c: '#2a1c18', kind: 'horn', rough: .4 } } }), T = B.T, J = B.J, sc = scaly(.55, .6, 15);
  const P = B.piece('body', { cell: .029, slot: 'skin', tris: [10500, 2300], soft: .05 }), N = B.piece('nails', { cell: .013, slot: 'horn', tris: [3000, 500], k: 0, soft: .02 }); B.trunk(P); B.arms(P); B.legs(P); B.hands(P, N, .74, 1.05, [.7, .8], .14, { claw: 1.4, spread: .10 }); B.feet(P, N, 1.20, 1.10); P.add(limb([0, 4.95, -.10], [0, 5.52, .04], .29, .225), 'neck', .18);
  const tb = (x, y, z) => { const a = smooth(-.30, -.65, z), b = smooth(-.9, -1.4, z), c = smooth(-1.9, -2.6, z); return { root: 1 - a, tail1: a * (1 - b), tail2: a * b * (1 - c), tail3: a * b * c }; }; P.add(tube(TL, [.32, .29, .24, .19, .13, .08, .012], { n: 26 }), tb, .16); P.keep((x, y) => -y, 0);
  P.paint = (p, n) => { const c = sc(p), f = (p[2] > .10 && Math.abs(p[0]) < .30 && p[1] > 3.2 && p[1] < 5.5) || (p[2] < -.6 && n[1] < -.35) ? 1.45 : 1; return c.map((v) => v * f); };
  const back = (y) => { let z = -1.2; while (z < .2 && P.d(0, y, z) > 0) z += .01; return z; }; for (let i = 0; i < 8; i++) { const y = 5.40 - i * .25, z = back(y), l = .15 + .06 * Math.sin(i / 7 * Math.PI); N.add(tube([[0, y, z + .04], [0, y + .06, z - l * .6], [0, y + l * .6, z - l]], [.050, .034, .004], { n: 6, flat: [[1, 0, 0], .6] }), y > 4.2 ? 'chest' : y > 3.6 ? 'spine' : 'root'); }
  const H = B.piece('head', { cell: .0135, slot: 'skin', tris: [5600, 1000], soft: .03 }), E = B.piece('eyes', { cell: .009, slot: 'eye', tris: [260, 60], k: 0 }); iksarHead(H, E, N, T, { open: .03, spikes: 1.1, crest: .5, snout: 1.0 }); H.paint = sc; E.paint = () => [1, 1, 1]; N.paint = wear(6, .7, .5);
  const K = B.piece('cloth', { cell: .028, slot: 'cloth', tris: [3000, 620], soft: .05 }); B.skirt(K, 3.62, (a) => 2.62 + .34 * Math.abs(Math.sin(a)) + .05 * Math.sin(a * 13), .47, .64, .024, .03, 11); K.cut((x, y, z) => Math.max(Math.abs(x) - .17, z + .12, y - 3.30), .02); K.paint = wear(4, .5, .9);
  const L = B.piece('belt', { cell: .022, slot: 'belt', tris: [900, 200], k: 0 }); belt(L, 3.58, .485, .075, .030, .80); L.paint = wear(5, .55, .9);
  plates(B, P, { top: 5.36, waist: 3.86, w: .60, pad: .25, neck: .24 }); return B;
};
