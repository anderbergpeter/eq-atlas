import { T } from './skyc.mjs';
for (const t of T) { const m = [0, 1, 2].map((i) => (t.v[0][i] + t.v[1][i] + t.v[2][i]) / 3); if (m[0] < 284 || m[0] > 312 || m[2] < -358 || m[2] > -332 || m[1] < 36 || m[1] > 62) continue; console.log(t.tex, t.solid ? '' : 'walk-through', t.v.map((p) => '(' + p.map((v) => +v.toFixed(1)).join(',') + ')').join(' ')); }
