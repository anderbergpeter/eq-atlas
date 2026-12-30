// surfaces of the game's zone at spots, and the width of the way there: node cross.mjs <zone> x,z ...
import { tris } from './client.mjs';
const [zone, ...pts] = process.argv.slice(2), T = tris(zone);
const hit = (o, d) => { const out = []; for (const t of T) { const [a, b, c] = t; const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; const p = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]]; const det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2]; if (Math.abs(det) < 1e-7) continue; const s = [o[0] - a[0], o[1] - a[1], o[2] - a[2]]; const u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) / det; if (u < 0 || u > 1) continue; const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]]; const v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) continue; const k = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; if (k > .01) out.push(k); } return out.sort((x, y) => x - y); };
for (const s of pts) {
  const [x, z] = s.split(',').map(Number); const hs = hit([x, 5000, z], [0, -1, 0]).map((k) => Math.round(5000 - k)); const uniq = [...new Set(hs)];
  const line = uniq.map((floor) => { const o = [x, floor + 6, z]; const w = (d) => { const h = hit(o, d)[0]; return h == null ? '-' : Math.round(h); }; return `${floor}: -x ${w([-1, 0, 0])} +x ${w([1, 0, 0])} -z ${w([0, 0, -1])} +z ${w([0, 0, 1])} up ${w([0, 1, 0])}`; });
  console.log(s, '|', line.slice(0, 6).join(' ; '));
}
