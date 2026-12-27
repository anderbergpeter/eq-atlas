// Fur on a piece: tufts that hang down, darker at the roots.
import { noise, fbm } from '../sculpt.mjs';
export const fur = (P, s = 9, a = .1, o = {}) => { const f = { lo: .45, hi: 1.1, tint: [1, 1, 1], ...o }, t = (x, y, z) => noise(x * s, y * s * .24 + .6 * noise(x * 3, y * 3, z * 3), z * s); P.warp = (x, y, z, d) => Math.abs(d) < a * 1.8 ? a * (.55 - t(x, y, z)) : 0; P.uv = (p) => [(p[0] + p[2]) * .9, p[1]]; P.paint = (p) => { const v = f.lo + f.hi * t(p[0], p[1], p[2]) * (.6 + .8 * fbm(p[0] * 2, p[1] * 2, p[2] * 2)); return f.tint.map((c) => c * v); }; return P; };
