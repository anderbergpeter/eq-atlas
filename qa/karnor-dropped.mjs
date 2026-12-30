// which faces near the passage does "if (x1 <= -272) return null" throw away although they reach past the end of the hall?
import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), T = path.join(HERE, '..', 'atlas', 'tools', 'eq'); const imp = (f) => import(pathToFileURL(path.join(T, f)));
const { openS3D, parseWLD } = await imp('s3d.mjs');
const a = openS3D('C:/Program Files (x86)/Sony/EverQuest/karnor.s3d'), meshes = parseWLD(a.get('karnor.wld')).meshes(), seen = {};
for (const m of meshes) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; if (!mt?.tex || mt.method === 0) continue; const v = [0, 1, 2].map((q) => m.idx[t * 3 + q]).map((i) => [-m.pos[i * 3 + 1], m.pos[i * 3 + 2], -m.pos[i * 3]]);
  const [x, y, z] = [0, 1, 2].map((k) => [Math.min(...v.map((p) => p[k])), Math.max(...v.map((p) => p[k]))]); if (!(x[1] <= -272 && x[1] > -284.5) || z[0] > 25 || z[1] < -60) continue;
  const u = [0, 1, 2].map((i) => v[1][i] - v[0][i]), w = [0, 1, 2].map((i) => v[2][i] - v[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1;
  const k = `${mt.tex} faces ${n.map((c) => Math.round(-c / l)).join(',')}`, s = (seen[k] ||= { n: 0, x: [1e9, -1e9], y: [1e9, -1e9], z: [1e9, -1e9] }); s.n++; for (const [key, r] of [['x', x], ['y', y], ['z', z]]) s[key] = [Math.min(s[key][0], r[0]), Math.max(s[key][1], r[1])]; }
for (const [k, s] of Object.entries(seen)) console.log(k.padEnd(34), s.n, 'x', s.x.map(Math.round).join('..'), 'y', s.y.map(Math.round).join('..'), 'z', s.z.map(Math.round).join('..'));
