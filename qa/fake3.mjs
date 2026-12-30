import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/', w = parseWLD(openS3D(EQ + 'velketor.s3d').get('velketor.wld')), c = {};
for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; if (m.solid[t] || !mt?.tex) continue; const meth = mt.method & 0xff; if (meth === 1) continue; const V = [0, 1, 2].map((q) => m.idx[t * 3 + q] * 3).map((i) => [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]); const k = mt.tex + ' ' + meth + ' ' + [0, 1, 2].map((i) => Math.round((V[0][i] + V[1][i] + V[2][i]) / 3 / 20) * 20).join(','); c[k] = (c[k] || 0) + 1; }
console.log(Object.entries(c).map((e) => e.join(' x')).join('\n'));
