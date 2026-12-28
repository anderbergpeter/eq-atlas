// A pegasus, as Quillmane and the Keeper of Souls: a white stallion that rears, heavy of breast and neck, with a flowing mane and the broad wings of a great bird.
import { horse } from './horsekit.mjs';
import { plane, wingRig, feathered, plume } from './wingkit.mjs';
export default () => {
  const arm = [[0, 0], [1.25, 1.05], [2.75, 1.25], [4.1, 2.35]]; let W;
  const B = horse('pegasus', { rear: .52, drop: .35, wind: 1, slots: { feather: { c: '#a69ca6', kind: 'cloth', grain: 1.2 } }, rig: (G) => { const S = G([0, 4.95, .85]); W = [1, -1].map((q) => plane([q * .46, S[1], S[2]], q, .40, -.022)); return { ...wingRig('L', W[0], arm), ...wingRig('R', W[1], arm) }; } });
  const Fe = B.piece('wings', { cell: .031, slot: 'feather', tris: [25000, 4200], soft: .04, k: 0 }), Q = [[1, 'L'], [-1, 'R']].flatMap(([q, z], i) => feathered(Fe, W[i], z, { arm, prim: 12, sec: 12, ter: 6, len: [3.7, 2.9, 1.9], tip: .95, mid: -.95, end: -1.65, r: .195, th: .25, armR: .23, gap: .075, long: true })); Fe.paint = plume(Q, (t, r) => r === 0 ? [.94 - .16 * t, .92 - .17 * t, .95 - .14 * t] : r === 1 ? [.88 + .10 * t, .87 + .10 * t, .90 + .08 * t] : [.99, .98, 1.0]); return B;
};
