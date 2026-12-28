// A unicorn, as Galiel Spirithoof, Lithiniath and Equestrielle: a black stallion with one foreleg lifted and a long twisted golden horn on the brow.
import { horse } from './horsekit.mjs';
import { add, sub, mul, norm, clamp, smooth, tube, noise } from '../sculpt.mjs';
export default () => {
  const B = horse('unicorn', { wind: .35, slots: { coat: { c: '#1f1a11', kind: 'skin', grain: 2.2 }, mane: { c: '#17130f', kind: 'hair', grain: 1.9 }, horn: { c: '#d8a83c', kind: 'horn' } } }), P = B.pieces[0], base = P.paint; P.paint = (q, n, c) => { const u = n ? smooth(.1, .9, n[1]) : 0, v = base(q, n, c); return [v[0] * (1 + 1.2 * u), v[1] * (1 + .95 * u), v[2] * (1 + .4 * u)]; };
  const c = B.hp(.16, 0, .22), d = norm(add(mul(B.hu, 1), mul(B.hd, -.10))), L = 1.75, s = [1, 0, 0], t = [0, d[2], -d[1]];
  const N = B.piece('horn', { cell: .015, slot: 'horn', tris: [2100, 420], soft: .03, k: .012 }); for (let k = 0; k < 2; k++) N.add(tube(Array.from({ length: 34 }, (_, i) => { const u = i / 33, a = u * 26 + k * Math.PI, r = .046 * (1 - u); return add(add(c, mul(d, u * L)), add(mul(s, Math.cos(a) * r), mul(t, Math.sin(a) * r))); }), (u) => .074 * (1 - u) + .004), 'head'); N.paint = (p) => { const u = sub(p, c), k = clamp((u[0] * d[0] + u[1] * d[1] + u[2] * d[2]) / L), v = .75 + .4 * noise(p[0] * 9, p[1] * 9, p[2] * 9); return [v * (.85 + .3 * k), v * (.80 + .35 * k), v * (.7 + .5 * k)]; };
  return B;
};
