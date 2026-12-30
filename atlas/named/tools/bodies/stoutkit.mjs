// Makes a short, broad figure with a great head out of a grown one, as the dwarves, the halflings and the gnomes of the game are drawn: the shins come down
// (`legs` [y0, y1, D]: what is between y0 and y1 gives D), the body is `wide` times broader and `deep` times deeper, and all above the neck (`neck`, a height on the
// grown body) is `head` times larger, in width `face` times. The clothes follow, since every field is asked where the point was on the grown body.
import { smooth } from '../sculpt.mjs';
export const stout = (B, { legs: [y0, y1, D] = [.5, 2.3, 0], wide = 1, deep = wide, head = 1, face = head, neck = 5.35, foot = 1 }) => {
  const n1 = neck - D, m = .30, // the head grows over a short way, m, so that nothing breaks at the neck
    up = (t) => t <= 0 ? t : t < m ? t + (head - 1) * t * t / (2 * m) : t * head - (head - 1) * m / 2, down = (t) => { if (t <= 0 || head === 1) return t; const e = m + (head - 1) * m / 2; return t < e ? (Math.sqrt(1 + 2 * (head - 1) * t / m) - 1) * m / (head - 1) : (t + (head - 1) * m / 2) / head; },
    G = (Y) => { const y = n1 + down(Y - n1); return y < y0 ? y : y < y1 - D ? y0 + (y - y0) * K0 : y + D; }, K0 = (y1 - y0) / (y1 - D - y0), F = (y) => { const t = y < y0 ? y : y < y1 ? y0 + (y - y0) / K0 : y - D; return n1 + up(t - n1); };
  const across = (y, k) => { const b = foot + (k - foot) * smooth(.3, 2.6, y); return b + (face - b) * smooth(neck - .35, neck + .25, y); }, back = (x, Y, z) => { const y = G(Y); return [x / across(y, wide), y, z / across(y, deep)]; };
  const at = (f) => f && ((p, ...a) => f(back(...p), ...a)), xyz = (f) => f && ((x, y, z, ...a) => { const p = back(x, y, z); return f(p[0], p[1], p[2], ...a); });
  B.pieces = B.pieces.map((P) => Object.assign(Object.create(Object.getPrototypeOf(P)), P, { p: P.p.map((e) => ({ ...e, f: xyz(e.f), bone: typeof e.bone === 'function' ? xyz(e.bone) : e.bone })) }));
  for (const P of B.pieces) { P.warp = xyz(P.warp); for (const n of ['paint', 'uv', 'focus', 'hide']) if (P[n]) P[n] = at(P[n]); }
  for (const b of B.bones) { const [x, y, z] = b.at; b.at = [x * across(y, wide), F(y), z * across(y, deep)]; } return B; };
