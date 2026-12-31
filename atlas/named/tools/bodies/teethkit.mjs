// Teeth that go all the way round a snout. Each one is rooted in the jaw as it was sculpted: its place is looked up in the solid, so none hangs loose in the air.
import { add, tube } from '../sculpt.mjs';

/** Te: the piece that gets the teeth. of: the pieces that make up the jaw. T: the head (or null). map: a turn of the jaw, if it was built open.
 *  up: 1 for teeth of the lower jaw, else -1. from, to: [y, z] of a line inside the jaw close to its rim, from the back to where the curve of the snout begins.
 *  side: teeth along each side; front: teeth round the tip. len(t, i): length, t 0 at the back .. 1 in the middle of the front; r: thickness at the root */
export function teethRound(Te, { of, T = null, map = (p) => p, bone, up = -1, from, to, side = 0, front = 6, len, r = .012, inset, out = .10, wide = .5 }) {
  const W = T || Object.assign((p) => p, { s: 1 }), s = W.s, P = (p) => W(map(p)), D = (p) => { const q = P(p); let d = 1e9; for (const o of of) d = Math.min(d, o.d(...q)); return d; }, st = .004, all = [];
  const one = (c, dir, t, i, round) => {
    let R = wide; while (R > 0 && D(add(c, [dir[0] * R, 0, dir[1] * R])) > 0) R -= st; if (R <= 0) return;
    const l = len(t, i), w = Math.min(r * Math.min(1.35, Math.max(.8, Math.sqrt(l / len(1, 0)))), round ? R * Math.PI / front * .36 : 1), /* those round the tip leave a gap between them */ ins = inset ?? w * 1.25; let k = R - ins, a = [c[0] + dir[0] * k, c[1], c[2] + dir[1] * k]; if (D(a) > 0) { k = R - ins * .4; a = [c[0] + dir[0] * k, c[1], c[2] + dir[1] * k]; }
    let y = 0; while (y < .3 && D([a[0], a[1] + up * y, a[2]]) < 0) y += st; const e = [a[0], a[1] + up * y, a[2]], q = (h, o) => P([e[0] + dir[0] * o * l, e[1] + up * h, e[2] + dir[1] * o * l]);
    all.push([e, l]); Te.add(tube([q(-Math.min(y + ins * .5, w * 1.6), 0), q(l * .5, out), q(l, -out * .3)], [w * s, w * .70 * s, w * .08 * s], { n: 7 }), bone, 0);
  };
  for (const q of [-1, 1]) for (let i = 0; i < side; i++) { const t = i / side; one([0, from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t], [q, 0], t * .7, i); }
  for (let j = 0; j < front; j++) { const a = ((j + .5) / front - .5) * Math.PI, c = Math.abs(j - (front - 1) / 2); one([0, to[0], to[1]], [Math.sin(a), Math.cos(a)], .7 + .3 * (1 - c / (front / 2)), side + Math.floor(front / 2 - c), true); }
  if (all.length < side * 2 + front) console.log('teethRound: only', all.length, 'of', side * 2 + front, Te.name, bone);
}

/** the teeth of the two jaws as two things: where an upper and a lower one cross at rest they would else grow together, and be drawn out to threads when the mouth opens.
 *  Takes parts like one piece does; piece: (name, options) => a piece of the body, with the triangles for both */
export function rows(piece, o) {
  const half = { ...o, tris: o.tris.map((n) => Math.ceil(n / 2)) }, hi = piece('teeth', half), lo = piece('teeth low', half);
  const both = { name: 'teeth', add(s, bone, ...a) { (bone === 'jaw' ? lo : hi).add(s, bone, ...a); return both; } }; return both;
}
