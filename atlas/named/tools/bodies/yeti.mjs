// A yeti, as Halara of the iceberg in Timorous Deep: the great ape of the holgresh without wings, in long white fur, with a bare tan face and breast.
import holgresh from './holgresh.mjs';
import { smooth, noise } from '../sculpt.mjs';
export default () => {
  const B = holgresh(); B.name = 'yeti'; B.pieces = B.pieces.filter((p) => !/^wing/.test(p.name)); B.reach = 7; delete B.slots.wing; B.slots.fur = { c: '#b8b2a8', kind: 'hair', grain: 2.0 }; B.slots.skin = { c: '#7a4c34', kind: 'skin', grain: 2.2 }; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i])); const by = (n) => B.pieces.find((p) => p.name === n), F = by('body'), P = by('skin');
  // the bare breast and belly: a shield of skin with a ragged edge, where the fur lies flat
  const bare = (x, y, z) => { const e = .10 * (noise(x * 9, y * 3, 5) - .5); return Math.max(Math.abs(x) - (.30 + .34 * smooth(3.5, 4.1, y)) + e, y - 4.62 + e, 3.10 - y + .4 * Math.abs(x) + e, .02 - z); };
  F.warp = (x, y, z, d) => Math.abs(d) < .22 ? .105 * (noise(x * 12, y * 2.6, z * 12) - .55) * smooth(-.02, .12, bare(x, y, z)) : 0; F.paint = (p) => { const v = .66 + .55 * noise(p[0] * 12, p[1] * 2.6, p[2] * 12); return [v, v * .985, v * .96]; };
  P.add((x, y, z) => { const b = bare(x, y, z); return b > .3 ? b : Math.max(b * .8, F.d(x, y, z) - .022); }, (x, y, z) => Object.fromEntries(F.skin(x, y, z).w), 0); P.tris = [P.tris[0] + 3000, P.tris[1] + 600];
 return B;
};
