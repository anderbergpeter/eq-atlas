// floor plans of the game's Skyshrine at the two levels, and where its walk-through and unseen faces are
import { T } from './skyc.mjs'; import fs from 'node:fs';
const x0 = 100, x1 = 950, z0 = -900, z1 = -250, step = 4, nx = Math.round((x1 - x0) / step), nz = Math.round((z1 - z0) / step);
const F = Array.from({ length: nx * nz }, () => []);
for (const t of T) { if (!t.solid) continue; const [a, b, c] = t.v; const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; const n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx], l = Math.hypot(...n); if (!l || Math.abs(n[1]) / l < .6) continue;
  const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (!d) continue;
  for (let i = Math.max(0, Math.floor((Math.min(a[0], b[0], c[0]) - x0) / step)); i < nx && x0 + (i + .5) * step <= Math.max(a[0], b[0], c[0]); i++) for (let j = Math.max(0, Math.floor((Math.min(a[2], b[2], c[2]) - z0) / step)); j < nz && z0 + (j + .5) * step <= Math.max(a[2], b[2], c[2]); j++) {
    const x = x0 + (i + .5) * step, z = z0 + (j + .5) * step; const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, l3 = 1 - l1 - l2; if (l1 < -.001 || l2 < -.001 || l3 < -.001) continue; F[j * nx + i].push(l1 * a[1] + l2 * b[1] + l3 * c[1]); } }
export const floorsAt = (x, z) => F[Math.floor((z - z0) / step) * nx + Math.floor((x - x0) / step)] || [];
export const grid = { x0, x1, z0, z1, step, nx, nz, F };
// svg-free raster: write what the page needs to draw
const walls = (L) => { const out = []; for (const t of T) { const P = []; for (let k = 0; k < 3; k++) { const a = t.v[k], b = t.v[(k + 1) % 3]; if ((a[1] - L) * (b[1] - L) < 0) { const f = (L - a[1]) / (b[1] - a[1]); P.push([a[0] + (b[0] - a[0]) * f, a[2] + (b[2] - a[2]) * f]); } } if (P.length === 2 && P.some((p) => p[0] > x0 && p[0] < x1 && p[1] > z0 && p[1] < z1)) out.push([...P[0], ...P[1], !t.solid ? 1 : (!t.tex || t.method === 0) ? 2 : 0].map(Math.round)); } return out; };
fs.writeFileSync('qa/quest/pics/client.json', JSON.stringify({ x0, z0, step, nx, nz, floors: F.map((l) => l.map(Math.round)), w15: walls(15), w45: walls(45) }));
const odd = {}; for (const t of T) if (!t.solid && !/water/.test(t.tex)) { const c = [0, 1, 2].map((i) => Math.round((t.v[0][i] + t.v[1][i] + t.v[2][i]) / 3 / 10) * 10); const k = t.tex + ' @' + c.join(','); odd[k] = (odd[k] || 0) + 1; }
console.log('walk-through faces (not water):', Object.keys(odd).join(' ; '));
