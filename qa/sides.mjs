// for each catalogued wall: is it painted from both sides (faces turned both ways), and does it have a face right behind it?
import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs'; import fs from 'node:fs';
const EQ = 'C:/Program Files (x86)/Sony/EverQuest/', G = JSON.parse(fs.readFileSync('qa/hidden.json')).filter((g) => g.kind === 'opaque'), res = { both: 0, one: 0 }, per = {};
for (const z of [...new Set(G.map((g) => g.z))]) { const w = parseWLD(openS3D(EQ + z + '.s3d').get(z + '.wld')); const F = [];
  for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; const [p, q, r] = [0, 1, 2].map((k) => m.idx[t * 3 + k] * 3).map((i) => [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]), u = q.map((v, i) => v - p[i]), v = r.map((x, i) => x - p[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...n); if (!L) continue; F.push({ c: [0, 1, 2].map((i) => (p[i] + q[i] + r[i]) / 3), n: n.map((x) => x / L), solid: m.solid[t], seen: !!(mt?.tex && (mt.method & 0xffff) !== 0 && !mt.invisible) }); }
  for (const g of G.filter((x) => x.z === z)) { const inside = F.filter((f) => !f.solid && f.seen && Math.abs(f.n[1]) <= .6 && [0, 1, 2].every((i) => f.c[i] >= g.mn[i] - 1 && f.c[i] <= g.mx[i] + 1)); let paired = 0; for (const f of inside) if (inside.some((h) => h !== f && h.n[0] * f.n[0] + h.n[2] * f.n[2] < -.8 && Math.hypot(h.c[0] - f.c[0], h.c[1] - f.c[1], h.c[2] - f.c[2]) < 30)) paired++;
    const two = paired > inside.length * .5; g.two = two; res[two ? 'both' : 'one']++; } }
fs.writeFileSync('qa/hidden2.json', JSON.stringify(G));
console.log(res, 'large or door-sized, one-sided:', G.filter((g) => !g.two && g.w * g.h >= 400).length, 'of', G.filter((g) => g.w * g.h >= 400).length);
console.log(G.filter((g) => g.z === 'feerrott').map((g) => g.mn.join(' ') + ' two-sided ' + g.two));
