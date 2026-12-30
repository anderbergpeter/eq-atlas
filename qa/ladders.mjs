// read the game client (read only): ladders of a zone, as objects or as faces with a ladder picture. node qa/ladders.mjs crushbone
import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs';
const EQ = process.env.EQ_DIR || 'C:/Program Files (x86)/Sony/EverQuest/', z = process.argv[2];
const a = openS3D(EQ + z + '.s3d'), w = parseWLD(a.get(z + '.wld'));
const inst = a.has('objects.wld') ? parseWLD(a.get('objects.wld')).instances() : [];
console.log('objects', inst.filter((i) => /lad|ldr|bridge|log/i.test(i.name)).map((i) => ({ n: i.name, x: Math.round(-i.y), z: Math.round(-i.x), y: Math.round(i.z) })));
const found = {};
for (const m of w.meshes()) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]]; if (!/lad|ldr|bridge|wood|log|rope/i.test(mt?.tex || '')) continue; const V = [0, 1, 2].map((q) => m.idx[t * 3 + q] * 3).map((i) => [-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]); const c = [0, 1, 2].map((k) => (V[0][k] + V[1][k] + V[2][k]) / 3); const L = (found[mt.tex] ||= []); let g = L.find((g) => Math.hypot(g.c[0] - c[0], g.c[2] - c[2]) < 40); if (!g) L.push(g = { c, n: 0, lo: 1e9, hi: -1e9 }); g.n++; for (const v of V) { g.lo = Math.min(g.lo, v[1]); g.hi = Math.max(g.hi, v[1]); } }
for (const [k, L] of Object.entries(found)) console.log(k, L.length, L.slice(0, 24).map((g) => `(${Math.round(g.c[0])},${Math.round(g.c[2])}) y ${Math.round(g.lo)}..${Math.round(g.hi)} n${g.n}`).join(' '));
