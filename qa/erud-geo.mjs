// read the game client (read only): faces of erudnext round a point, atlas zone axes [x, y, z] = [-wldY, wldZ, -wldX]
import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs'; import fs from 'node:fs';
const EQ = process.env.EQ_DIR || 'C:/Program Files (x86)/Sony/EverQuest/';
const a = openS3D(EQ + 'erudnext.s3d'), w = parseWLD(a.get('erudnext.wld'));
const T = [];
for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; const V = [0, 1, 2].map((q) => m.idx[t * 3 + q] * 3).map((i) => [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]); T.push({ V, tex: mt?.tex || '' , solid: m.solid ? m.solid[t] : undefined }); }
const inst = a.has('objects.wld') ? parseWLD(a.get('objects.wld')).instances().map((i) => ({ n: i.name, x: Math.round(-i.y), y: Math.round(i.z), z: Math.round(-i.x) })) : [];
export { T, inst };
