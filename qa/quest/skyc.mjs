// read the game's own Skyshrine: which floors lie where between the pool hall and the bank (local, never published)
import { openS3D, parseWLD } from '../../atlas/tools/eq/s3d.mjs'; import fs from 'node:fs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/';
const a = openS3D(EQ + 'skyshrine.s3d'), w = parseWLD(a.get('skyshrine.wld'));
export const T = [];
for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const v = [0, 1, 2].map((q) => { const i = m.idx[t * 3 + q] * 3; return [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]; }); const mt = m.mats[m.pmat[t]]; T.push({ v, solid: m.solid[t], tex: mt?.tex || '', method: mt?.method }); }
let O = []; if (a.has('objects.wld')) O = parseWLD(a.get('objects.wld')).instances().map((i) => ({ name: i.name, p: [-i.y, i.z, -i.x] }));
export const objects = O;
if (process.argv[1].endsWith('skyc.mjs')) {
  console.log('triangles', T.length, 'not solid', T.filter((t) => !t.solid).length, 'invisible but solid', T.filter((t) => t.solid && (!t.tex || t.method === 0)).length);
  const near = (p) => p[0] > 150 && p[0] < 900 && p[2] > -900 && p[2] < -250 && p[1] < 80 && p[1] > -10;
  const cnt = {}; for (const t of T) if (t.v.some(near)) { const k = (t.tex || '-') + (t.solid ? '' : ' (walk-through)') + (t.method === 0 ? ' (unseen)' : ''); cnt[k] = (cnt[k] || 0) + 1; } console.log(Object.entries(cnt).sort((x, y) => y[1] - x[1]).map(([k, n]) => k + ':' + n).join('  '));
  console.log('objects near', O.filter((o) => near(o.p)).map((o) => o.name + '@' + o.p.map(Math.round).join(',')).join(' '));
}
