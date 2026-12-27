// The undead jailers of Karnor's Castle: a great hunched iksar without skin, raw red brown muscle from the snout to the tail, a rag round the hips.
import { add, sub, mul, lerp, clamp, smooth, ball, egg, limb, tube, noise } from '../sculpt.mjs';
import { brute, X, both } from './brutekit.mjs';
import { fb } from './wearkit.mjs';
import { iksarHead } from './iksarkit.mjs';
export default () => {
  const TL = [[0, 3.05, -.25], [0, 2.50, -.80], [0, 1.70, -1.30], [.04, .92, -1.90], [.14, .42, -2.70], [.30, .24, -3.50], [.46, .32, -4.15]], B = brute('iksar-flayed', { head: [0, 5.42, 1.02], headS: 1.12, tilt: .16, J: { sh: [1.04, 4.98, .16], el: [1.48, 3.86, .02], wr: [1.52, 2.72, .62], hip: [.44, 3.00, 0], knee: [.76, 1.76, .42], ankle: [.82, .44, -.08] }, rig: { neck: ['chest', [0, 5.10, .30]], head: ['neck', [0, 5.36, .74]], jaw: ['head', [0, 5.32, 1.0]], tail1: ['root', [0, 2.9, -.42]], tail2: ['tail1', [0, 1.70, -1.30]], tail3: ['tail2', [.14, .42, -2.70]] }, slots: {
    flesh: { c: '#482519', kind: 'skin', grain: 1.7, rough: .5 }, horn: { c: '#7a6448', kind: 'horn' }, eye: { c: '#e8b030', kind: 'wet' }, rag: { c: '#3c2015', kind: 'cloth' } } }), T = B.T, J = B.J;
  const S = B.piece('body', { cell: .032, slot: 'flesh', tris: [12500, 2700], soft: .05, k: .05 }), N = B.piece('nails', { cell: .016, slot: 'horn', tris: [3000, 520], k: 0 }); B.trunk(S, .02); B.arms(S, .015); B.legs(S); B.hands(S, N, .94, 1.45, [.85, .75], .14); B.feet(S, N, 1.36, 1.25); S.add(limb([0, 5.02, .15], [0, 5.36, .82], .46, .30), (x, y, z) => { const t = smooth(.2, .75, z); return { neck: t, chest: 1 - t }; }, .15);
  const tb = (x, y, z) => { const a = smooth(-.35, -.85, z), b = smooth(-1.1, -1.7, z), c = smooth(-2.3, -3.1, z); return { root: 1 - a, tail1: a * (1 - b), tail2: a * b * (1 - c), tail3: a * b * c }; }; S.add(tube(TL, [.40, .36, .30, .24, .17, .10, .02], { n: 26 }), tb, .18); S.keep((x, y) => -y, 0);
  // strands of muscle, dark between, pale where a sinew crosses
  const strand = (p) => noise(Math.abs(p[0]) * 9 + p[2] * 7, p[1] * 1.3, p[2] * 5), tone = (p) => { const s = strand(p), v = .28 + .55 * fb(p, 3) + .85 * smooth(.35, .7, s), w = smooth(.76, .86, noise(p[0] * 4 + 5, p[1] * 2.2, p[2] * 4)) * .7; return [v * (1 + .7 * w), v * (1 + 1.6 * w), v * (1 + 1.7 * w)]; }; S.warp = (x, y, z, d) => Math.abs(d) < .1 ? .050 * (.5 - strand([x, y, z])) : 0; S.paint = tone;
  const H = B.piece('head', { cell: .017, slot: 'flesh', tris: [6200, 1150], soft: .03 }), E = B.piece('eyes', { cell: .011, slot: 'eye', tris: [260, 60], k: 0 }); iksarHead(H, E, N, T, { open: .07, spikes: .30, crest: .35, snout: 1.08 }); H.warp = (x, y, z, d) => Math.abs(d) < .06 ? .016 * (.5 - strand([x, y, z])) : 0; H.paint = tone; E.paint = () => [1, 1, 1]; N.paint = (p) => { const v = .6 + .7 * fb(p, 6); return [v, v, v]; };
  const K = B.piece('rag', { cell: .030, slot: 'rag', tris: [3200, 660], soft: .05 }); B.skirt(K, 3.34, (a) => 1.72 + 1.0 * Math.abs(Math.sin(a)) ** .7 + .09 * Math.sin(a * 13), .60, .80, .026, .035, 11); K.cut((x, y, z) => Math.max(Math.abs(x) - .24, z + .15, y - 3.05), .02); K.paint = (p) => { const v = .5 + .9 * fb(p, 4); return [v, v, v]; };
  return B;
};
