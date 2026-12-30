// a picture of every exactly determined pair that the atlas has wrong: red = first zone, green = second, yellow = both; white/blue = zone lines
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const R = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url))), rows = R('./fit-rows.json'), fit = R('./fit.json');
fs.mkdirSync(new URL('./pics/fit/', import.meta.url), { recursive: true }); const made = [];
for (const v of rows) { if (v.gated || !v.exact || v.dist <= 12 && Math.abs(v.off[2]) <= 8) continue;
  const f = fit.filter((r) => r.a === v.a && r.b === v.b && r.score >= .8 && r.spread <= 8 && r.rot === 0).sort((p, q) => q.score - p.score)[0] || null;
  const g = f || fit.filter((r) => r.a === v.b && r.b === v.a && r.score >= .8 && r.spread <= 8 && r.rot === 0).sort((p, q) => q.score - p.score)[0];
  // line point in the first zone's coordinates
  const p = f ? f.pa : [g.pa[0] - g.want[0], g.pa[1] - g.want[2], g.pa[2] - g.want[1]];
  const file = `fit/${v.a}-${v.b}.png`; const r = spawnSync('node', ['qa/overlay.mjs', v.a, v.b, v.want[0], v.want[1], p[0] - 150, p[2] - 150, p[0] + 150, p[2] + 150, file].map(String), { env: { ...process.env, DY: String(v.want[2]), LO: String(p[1] - 25), HI: String(p[1] + 25) }, encoding: 'utf8' });
  if (r.status) console.log(v.key, r.stderr.slice(0, 200)); else made.push(file);
}
console.log(made.join(' '));
