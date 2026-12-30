import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/', z = process.argv[2] || 'velketor';
const I = parseWLD(openS3D(EQ + z + '.s3d').get('objects.wld')).instances();
const o = openS3D(EQ + z + '_obj.s3d'), w = parseWLD(o.get(z + '_obj.wld'));
const M = w.meshes(); const names = [...new Set(I.map((i) => i.name))].filter((n) => /wall|door|fake/i.test(n));
for (const n of names) { const ms = M.filter((m) => m.name.toLowerCase().startsWith(n.toLowerCase())); const c = {}; for (const m of ms) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; const k = `${mt?.tex} m${mt ? mt.method & 0xff : '-'} ${m.solid[t] ? 'SOLID' : 'pass'}`; c[k] = (c[k] || 0) + 1; }
  console.log(n, I.filter((i) => i.name === n).map((i) => [-i.y, i.z, -i.x].map(Math.round).join(' ')).join(' ; '), JSON.stringify(c)); }
