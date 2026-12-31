// Is anybody's real country lying under something that was made up? Several zones have hills of their own invention round them (a town in a rock, a
// castle on a mountain). Where such a hill reached over the next zone it won every time the land was built, and the road from Highpass Hold down into
// Kithicor Forest lay under a hundred feet of it for weeks while the seam itself measured right.
//   NORRATH_OPEN=1 node buried.mjs [land_next.bin | land.bin] [zone ...]
// For every pair of zones: how many spots, 16 ft apart, where one has ground from the client, the other only made-up ground, and the finished land is
// more than 20 ft over (buried) or under (cut away) the ground of the client. Spots within 48 ft of what the other zone really draws do not count.
import fs from 'node:fs'; import path from 'node:path';
import { prepZone } from './compose.mjs';
const TMP = path.join(import.meta.dirname, '../../world/_tmp'), GW = 11137, GH = 5633, GX0 = -89088, GZ0 = -45056, S = 16, CELL = 8, FAR = 20, OWN = 6;
const args = process.argv.slice(2), file = args[0]?.endsWith('.bin') ? args.shift() : 'land_next.bin', only = new Set(args);
const L = JSON.parse(fs.readFileSync(path.join(TMP, 'layout.json'))), b = fs.readFileSync(path.join(TMP, file)), N = GW * GH, first = b[N * 4] === 9, land = first ? new Float32Array(b.buffer, b.byteOffset, N) : new Float32Array(b.buffer.slice(b.byteOffset + N * 5, b.byteOffset + N * 9));
const names = Object.keys(L).filter((s) => ['surface', 'ocean'].includes(L[s].kind) && fs.existsSync(path.join(TMP, s + '.v8'))), box = {}, made = [];
const light = (z) => ({ s: z.s, W: z.W, H: z.H, X0: z.X0, Z0: z.Z0, dy: z.dy, cov: z.cov, real: z.real, g: z.g }), all = {};
for (const s of names) { const z = light(prepZone(s)); all[s] = z; box[s] = [z.X0, z.Z0, z.X0 + z.W * CELL, z.Z0 + z.H * CELL]; let n = 0; for (let i = 0; i < z.cov.length; i++) if (z.cov[i] && !z.real[i]) n++; if (n) made.push(s); }
const at = (z, X, Z) => { const x = Math.round((X - z.X0) / CELL), y = Math.round((Z - z.Z0) / CELL); return x < 0 || y < 0 || x >= z.W || y >= z.H ? -1 : y * z.W + x; };
let bad = 0; for (const m of made) for (const s of names) { if (s === m || only.size && !only.has(s) && !only.has(m)) continue; const a = box[m], c = box[s], x0 = Math.max(a[0], c[0]), z0 = Math.max(a[1], c[1]), x1 = Math.min(a[2], c[2]), z1 = Math.min(a[3], c[3]); if (x0 >= x1 || z0 >= z1) continue;
  const M = all[m], Q = all[s]; let shared = 0, over = 0, under = 0, most = 0, where = null;
  for (let j = Math.ceil((z0 - GZ0) / S); j <= (z1 - GZ0) / S; j++) for (let i = Math.ceil((x0 - GX0) / S); i <= (x1 - GX0) / S; i++) { const X = GX0 + i * S, Z = GZ0 + j * S, p = at(Q, X, Z), q = at(M, X, Z); if (p < 0 || q < 0 || !Q.real[p] || Q.cov[p] !== 1) continue;
    let near = false, any = false; for (let v = -OWN; v <= OWN; v++) for (let u = -OWN; u <= OWN; u++) { const k = q + v * M.W + u; if (k < 0 || k >= M.cov.length) continue; if (M.real[k]) near = true; if (M.cov[k]) any = true; } if (near || !any) continue;
    shared++; const d = land[j * GW + i] - Q.g[p] - Q.dy; if (Math.abs(d) <= FAR) continue; if (d > 0) over++; else under++; if (Math.abs(d) > Math.abs(most)) { most = d; where = [X - L[s].off[0], Z - L[s].off[1]]; } }
  if (over + under) { bad += over + under; console.log(`${s} under what is made up round ${m}: ${shared} spots, ${over} buried, ${under} cut away, most ${most.toFixed(0)} ft at loc ${(-where[1]).toFixed(0)}, ${(-where[0]).toFixed(0)}`); } }
console.log(file, 'zones with made-up ground:', made.join(' ')); console.log(bad, 'spots of real country buried or cut away');
