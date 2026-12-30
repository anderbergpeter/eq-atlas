// does a change in castle.mjs close the slot at the castle's entrance? runs karnor() on the client's own mesh, changes nothing on disk in atlas/
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), T = path.join(HERE, '..', 'atlas', 'tools', 'eq');
const imp = (f) => import(pathToFileURL(path.join(T, f)));
const { openS3D, parseWLD } = await imp('s3d.mjs'), { classify, K } = await imp('classify.mjs');
const EQ = process.env.EQ_DIR || 'C:/Program Files (x86)/Sony/EverQuest/';
const load = () => { const a = openS3D(EQ + 'karnor.s3d'), w = parseWLD(a.get('karnor.wld')); const meshes = w.meshes(); for (const m of meshes) for (const mt of m.mats) if (mt) mt.cls = mt.method === 0 ? { k: K.SKIP } : classify(mt.tex); return meshes; };
const src = fs.readFileSync(path.join(T, 'castle.mjs'), 'utf8');
const OLD = 'if (x1 <= -272) return null;', NEW = 'if (x1 <= -272 && !(n[1] > .9 && y1 < 1 && x1 > -284.5)) return null;';
if (!src.includes(OLD)) throw new Error('castle.mjs has changed');
const fixed = path.join(HERE, 'castle-fixed.mjs'); fs.writeFileSync(fixed, src.replace(OLD, NEW).replace("from './classify.mjs'", `from '${pathToFileURL(path.join(T, 'classify.mjs'))}'`));
for (const [name, mod] of [['as it is', await imp('castle.mjs')], ['with the change', await import(pathToFileURL(fixed))]]) {
  const meshes = load(); mod.karnor(meshes);
  const tris = []; for (const m of meshes) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; if (!mt?.cls || mt.cls.k === K.SKIP) continue; const v = [0, 1, 2].map((q) => m.idx[t * 3 + q]); if (v[0] === v[1]) continue; tris.push(v.map((i) => [-m.pos[i * 3 + 1], m.pos[i * 3 + 2], -m.pos[i * 3]])); }
  const floor = (X, Z) => tris.some(([a, b, c]) => { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) return false; const l1 = ((b[2] - c[2]) * (X - c[0]) + (c[0] - b[0]) * (Z - c[2])) / d, l2 = ((c[2] - a[2]) * (X - c[0]) + (a[0] - c[0]) * (Z - c[2])) / d, l3 = 1 - l1 - l2; if (l1 < -1e-5 || l2 < -1e-5 || l3 < -1e-5) return false; const y = l1 * a[1] + l2 * b[1] + l3 * c[1]; return y > -3 && y < 2; });
  // the passage: from the end of the outer hall (x -284.5) inward, between the two jambs
  let holes = 0, all = 0; const rows = [];
  for (let z = -50; z <= 12; z += 1) { let n = 0; for (let x = -284.3; x <= -268; x += .5) { all++; if (!floor(x + .013, z + .017)) { n++; holes++; } } if (n) rows.push(z); }
  console.log(`${name}: ${holes} of ${all} points in the passage have no floor` + (rows.length ? `, between z ${rows[0]} and ${rows.at(-1)}` : ''));
}
fs.unlinkSync(fixed);
