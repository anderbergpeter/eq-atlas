// read the game client (read only): faces of one or more zones, atlas zone axes [x, y, z] = [-wldY, wldZ, -wldX]; node geo-dump.mjs out.json zone...
import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs'; import fs from 'node:fs';
const EQ = process.env.EQ_DIR || 'C:/Program Files (x86)/Sony/EverQuest/', [out, ...zones] = process.argv.slice(2);
const F = [];
for (const z of zones) { const a = openS3D(EQ + z + '.s3d'), w = parseWLD(a.get(z + '.wld'));
  for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; const V = [0, 1, 2].map((q) => m.idx[t * 3 + q] * 3).map((i) => [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]); F.push([(mt?.tex || '').replace('.bmp', ''), ...V.flat().map((v) => Math.round(v * 10) / 10), z]); } }
fs.writeFileSync(out, JSON.stringify(F));
const t = {}; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const f of F) { t[f[0]] = (t[f[0]] || 0) + 1; for (let i = 0; i < 9; i++) { mn[i % 3] = Math.min(mn[i % 3], f[1 + i]); mx[i % 3] = Math.max(mx[i % 3], f[1 + i]); } }
console.log(F.length, 'min', mn, 'max', mx); console.log(Object.entries(t).sort((a, b) => b[1] - a[1]).slice(0, 25).map((e) => e.join(' ')).join(', '));
