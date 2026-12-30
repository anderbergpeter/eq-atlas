// walls of two zones at head height laid on each other (B turned as fitw found): red = first, green = second, yellow = both
import fs from 'node:fs'; import { tris, png } from './client.mjs';
const list = JSON.parse(fs.readFileSync(new URL('./fitw.json', import.meta.url))).filter((v) => v.s >= .8 && v.spread <= 8);
const turn = (x, z, r) => [[x, z], [-z, x], [-x, -z], [z, -x]][r];
for (const v of list) {
  const W = 400, R = 150, k = W / (2 * R), img = Buffer.alloc(W * W * 3, 20), hit = new Uint8Array(W * W);
  const put = (x, z, bit) => { const i = Math.round((x + R) * k), j = Math.round((z + R) * k); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (i + a >= 0 && j + b >= 0 && i + a < W && j + b < W) hit[(j + b) * W + i + a] |= bit; };
  const draw = (zone, p, y, rot, bit) => { for (const t of tris(zone)) { const lo = Math.min(t[0][1], t[1][1], t[2][1]), hi = Math.max(t[0][1], t[1][1], t[2][1]); if (y < lo || y > hi || hi - lo < 1) continue; const s = []; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if ((a[1] - y) * (b[1] - y) < 0) { const f = (y - a[1]) / (b[1] - a[1]); s.push([a[0] + (b[0] - a[0]) * f - p[0], a[2] + (b[2] - a[2]) * f - p[2]]); } } if (s.length < 2) continue; const n = Math.ceil(Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1])) || 1; for (let m = 0; m <= n; m++) { let x = s[0][0] + (s[1][0] - s[0][0]) * m / n, z = s[0][1] + (s[1][1] - s[0][1]) * m / n; if (bit === 2) [x, z] = turn(x, z, (4 - rot) % 4); if (Math.abs(x) < R && Math.abs(z) < R) put(x, z, bit); } } };
  draw(v.a, v.pa, v.pa[1] + v.h, 0, 1); draw(v.b, v.q, v.q[1] + v.h, v.rot / 90, 2);
  for (let i = 0; i < W * W; i++) if (hit[i]) { const c = [null, [210, 80, 60], [60, 180, 80], [240, 220, 70]][hit[i]]; img[i * 3] = c[0]; img[i * 3 + 1] = c[1]; img[i * 3 + 2] = c[2]; }
  for (let a = -4; a <= 4; a++) for (const [x, y] of [[W / 2 + a, W / 2], [W / 2, W / 2 + a]]) { const i = (y * W + x) * 3; img[i] = img[i + 1] = img[i + 2] = 255; }
  png(new URL(`./pics/fit/w-${v.a}-${v.b}.png`, import.meta.url), W, W, img);
}
console.log(list.map((v) => `fit/w-${v.a}-${v.b}.png`).join(' '));
