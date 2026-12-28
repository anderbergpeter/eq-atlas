// The skunks of the Plane of Mischief, as Mister Malodor and the guards of the castle: the low humped body of a rat in black fur, two white stripes down the
// back, a white bushy tail held up, white feet and pink ears.
import rat from './rat.mjs';
import { add, sub, mul, norm, clamp, smooth, tube, egg, noise } from '../sculpt.mjs';
import { fb } from './beastkit.mjs';
export default () => {
  const B = rat(), by = (n) => B.pieces.find((p) => p.name === n), P = by('body'), K = by('bare'), C = by('claws'); B.name = 'skunk'; B.reach = 6; B.pieces = B.pieces.filter((p) => p.name !== 'whiskers' && p.name !== 'teeth');
  B.slots = { fur: { c: '#dcd8ce', kind: 'hair', grain: 3.0 }, pink: { c: '#a89c92', kind: 'skin', grain: 2.4 }, claw: { c: '#d8d0c0', kind: 'horn' }, eye: { c: '#0a0708', kind: 'wet' } }; B.si = new Map(Object.keys(B.slots).map((s, i) => [s, i]));
  const at = [[0, 1.15, -1.85], [0, 1.62, -2.65], [0, 2.18, -3.25], [0, 2.62, -3.85]]; for (let i = 1; i < 5; i++) { const b = B.bones[B.bi.get('tail' + i)]; b.at = at[i - 1]; }
  // the brush in place of the bare tail: long hair that lies along it
  K.p.pop(); /* smaller ears than a rat has */ { const small = (f, q) => (x, y, z) => { const c = [q * .30, 1.80, 1.50]; return f(c[0] + (x - c[0]) / .55, c[1] + (y - c[1]) / .55, c[2] + (z - c[2]) / .55) * .55; }; for (const e of K.p) for (const q of [-1, 1]) if (e.bone === 'head' && e.f(q * .339, 1.905, 1.484) < -.005 && e.f(q * -.339, 1.905, 1.484) > .1) { e.f = small(e.f, q); break; } } const line = [[0, 1.22, -1.60], [0, 1.45, -2.25], [0, 1.95, -2.95], [0, 2.48, -3.55], [0, 2.92, -4.20], [0, 3.06, -4.62]], tb = (x, y, z) => { const g = (a, b) => smooth(a, b, z), a = g(-1.7, -2.0), b = g(-2.4, -2.8), c = g(-3.0, -3.4), d = g(-3.6, -4.0); return { root: 1 - a, tail1: a - b, tail2: b - c, tail3: c - d, tail4: d }; };
  P.add(tube(line, (t) => .20 + .34 * Math.sin(Math.min(1, t * 1.12) * 2.75) ** .9, { n: 26 }), tb, .10); P.tris = [12500, 2500]; const w0 = P.warp; P.warp = (x, y, z, d) => z < -2.0 && Math.abs(d) < .3 ? .16 * (.5 - noise(x * 9, (y - z * .8) * 1.4, (z + y * .8) * 7)) * smooth(-1.9, -2.6, z) : w0(x, y, z, d);
  P.paint = (p) => { const [x, y, z] = p, a = Math.abs(x), v = .62 + .62 * noise(x * 11, y * 5 - z * 2, z * 4), tail = smooth(-1.85, -2.35, z) * smooth(-.30, .05, (y - 1.3) + (z + 1.9) * .55 + .35 * noise(x * 6, y * 3, z * 3)), mid = .05 + .17 * smooth(1.3, .1, z) * smooth(-2.0, -1.4, z), up = smooth(1.55, 1.85, y + .12 * z * (z > 0 ? 1 : 0)), st = up * smooth(.115, .055, Math.abs(a - mid - .02 * fb(p, 3)) - .05 * smooth(1.2, 0, z)) * smooth(2.05, 1.6, z), under = smooth(.75, .45, y) * smooth(1.9, 1.2, a) * .35 * smooth(-1.6, -.9, z); const w = clamp(Math.max(tail, st, under)), k = v * (.010 + .80 * w * w); return [k, k, k * (1 + .10 * (1 - w))]; };
  K.paint = (p) => { const v = .75 + .45 * fb(p, 5), e = p[1] > 1.1 ? 1 : 0; return [v * (1 + .05 * e), v * (1 - .42 * e), v * (1 - .38 * e)]; };
  return B;
};
