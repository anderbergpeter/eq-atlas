import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs';
const w = parseWLD(openS3D('C:/Program Files (x86)/Sony/EverQuest/feerrott.s3d').get('feerrott.wld'));
let up = 0, down = 0; const T = [];
for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; const [p, q, r] = [0, 1, 2].map((k) => m.idx[t * 3 + k] * 3).map((i) => [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]), u = q.map((v, i) => v - p[i]), v = r.map((x, i) => x - p[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n); if (!L) continue; const N = n.map((x) => x / L);
  if (Math.abs(N[1]) > .9) N[1] > 0 ? up++ : down++; if (/^thrurock/.test(mt?.tex || '')) T.push({ c: [0, 1, 2].map((i) => Math.round((p[i] + q[i] + r[i]) / 3)), n: N.map((x) => +x.toFixed(2)) }); }
console.log('level faces: normal up', up, 'down', down); for (const t of T) console.log(t.c.join(' '), '| normal', t.n.join(' '));
