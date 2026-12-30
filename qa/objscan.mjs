// every placed object whose upright faces the game marks as passable: a wall one walks through
import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs'; import fs from 'node:fs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/', Z = Object.keys(JSON.parse(fs.readFileSync('qa/zonenames.json')));
for (const z of Z) { let I, M; try { I = parseWLD(openS3D(EQ + z + '.s3d').get('objects.wld')).instances(); M = parseWLD(openS3D(EQ + z + '_obj.s3d').get(z + '_obj.wld')).meshes(); } catch { continue; }
  const names = [...new Set(I.map((i) => i.name))];
  for (const n of names) { const ms = M.filter((m) => m.name.toLowerCase().startsWith(n.toLowerCase() + '_') || m.name.toLowerCase() === n.toLowerCase()); let pass = 0, all = 0; const tex = new Set(); const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
    for (const m of ms) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; if (!mt?.tex || (mt.method & 0xff) !== 1) continue; all++; if (m.solid[t]) continue; pass++; tex.add(mt.tex); for (let q = 0; q < 3; q++) { const i = m.idx[t * 3 + q] * 3; for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], m.pos[i + k]); mx[k] = Math.max(mx[k], m.pos[i + k]); } } }
    if (!pass || pass / all < .9) continue; const size = mx.map((v, k) => v - mn[k]), inst = I.filter((i) => i.name === n), s = inst[0].scale || 1, tall = size[2] * s, wide = Math.max(size[0], size[1]) * s, thin = Math.min(size[0], size[1]) * s;
    if (tall >= 9 && wide >= 8 && thin <= 4) console.log(z, n, 'x' + inst.length, Math.round(wide) + 'x' + Math.round(tall), [...tex].slice(0, 3).join(','), inst.slice(0, 4).map((i) => [-i.y, i.z, -i.x].map(Math.round).join(' ')).join(' ; ')); } }
