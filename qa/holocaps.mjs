// big upright holo sheets: where they are and which zone line lies near
import fs from 'node:fs'; import { lines } from '../atlas/tools/eq/gates.mjs';
const H = JSON.parse(fs.readFileSync('qa/holo-all.json'));
for (const [z, v] of Object.entries(H)) { if (!v.faces) continue; const groups = [];
  for (const f of v.faces) { const [a, b, c] = f, u = b.map((q, i) => q - a[i]), w = c.map((q, i) => q - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], L = Math.hypot(...n); if (!(L / 2 > 300 && Math.abs(n[1]) / L < .3)) continue;
    const mn = [0, 1, 2].map((i) => Math.min(a[i], b[i], c[i])), mx = [0, 1, 2].map((i) => Math.max(a[i], b[i], c[i])); const g = groups.find((g) => [0, 1, 2].every((i) => mn[i] <= g.mx[i] + 4 && mx[i] >= g.mn[i] - 4)); if (g) { g.mn = g.mn.map((q, i) => Math.min(q, mn[i])); g.mx = g.mx.map((q, i) => Math.max(q, mx[i])); } else groups.push({ mn, mx }); }
  if (!groups.length) continue; const ln = lines(z).filter((l) => /DRNTP|NTP/.test(l.n));
  for (const g of groups) { const c = [0, 1, 2].map((i) => (g.mn[i] + g.mx[i]) / 2); let near = 1e9; for (const l of ln) { const d = Math.hypot(...[0, 2].map((i) => Math.max(l.b[i] - c[i], 0, c[i] - l.b[i + 3]))); near = Math.min(near, d); } console.log(z, 'x', g.mn[0], g.mx[0], 'y', g.mn[1], g.mx[1], 'z', g.mn[2], g.mx[2], 'nearest zone line', Math.round(near)); } }
