// the slopes at both ends of the tunnel under the pool, in the game
import { T } from './skyc.mjs';
for (const [name, x0, x1, z0, z1] of [['west end', 225, 265, -538, -518], ['east end', 376, 404, -538, -500]]) {
  console.log(name); const seen = new Set();
  for (const t of T) { const c = [0, 1, 2].map((i) => (t.v[0][i] + t.v[1][i] + t.v[2][i]) / 3); if (c[0] < x0 || c[0] > x1 || c[2] < z0 || c[2] > z1 || c[1] < -20 || c[1] > 25) continue; const [a, b, d] = t.v, u = b.map((v, i) => v - a[i]), w = d.map((v, i) => v - a[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
    const s = `${t.tex} ${t.solid ? '' : 'walk-through '}slope ${Math.round(Math.acos(Math.min(1, Math.abs(n[1] / l))) * 180 / Math.PI)} deg  ` + t.v.map((p) => '(' + p.map(Math.round).join(',') + ')').join(' '); seen.add(s); }
  console.log([...seen].join('\n'));
}
