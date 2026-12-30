import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs'; import fs from 'node:fs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/';
for (const z of ['cabwest', 'cabeast']) { const a = openS3D(EQ + z + '.s3d'), w = parseWLD(a.get(z + '.wld'));
  const mats = new Set(); const F = []; for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; if (mt?.tex === 'holo.bmp') { mats.add(JSON.stringify(mt)); const V = [0, 1, 2].map((q) => m.idx[t * 3 + q] * 3).map((i) => [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]); F.push(V); } }
  const r = [0, 1, 2].map((k) => [Math.round(Math.min(...F.flat().map((p) => p[k]))), Math.round(Math.max(...F.flat().map((p) => p[k])))]);
  console.log(z, F.length, 'x', r[0], 'y', r[1], 'z', r[2], [...mats].join(' '));
  const b = a.get('holo.bmp'); if (b) { fs.writeFileSync('qa/holo.bmp', b); console.log('holo.bmp', b.length, b.readInt32LE(18), 'x', b.readInt32LE(22), b.readUInt16LE(28), 'bpp'); } }
