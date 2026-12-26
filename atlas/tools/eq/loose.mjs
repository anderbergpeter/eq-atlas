// What still hangs free in the air when a zone's buildings are done: parts that touch nothing else and whose lowest point is over the land.
// A boulder or a pillar a little way up is set down; what hangs high, and the flat cards of leaves the game puts between its trees, is left out.
// Only for wild zones: in the towns, and where the game itself lets things float (Skyfire, the City of Mist), nothing is touched.
import fs from 'node:fs'; import path from 'node:path'; import { TMP } from './zones.mjs';
export const LOOSE = new Set('burningwood frontiermtns feerrott tox emeraldjungle cauldron misty lakeofillomen fieldofbone trakanon overthere wakening everfrost warslikswood firiona eastwastes greatdivide kithicor westwastes'.split(' '));
const C = 5, UP = 5, FAR = 45;
let M, h; const land = (x, z) => { if (!h) { M = JSON.parse(fs.readFileSync(path.join(TMP, 'compose.json'))); const b = fs.readFileSync(path.join(TMP, 'h16.bin')); h = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); }
  const X = (x - M.GX0) / 16, Y = (z - M.GZ0) / 16, i = X | 0, j = Y | 0, u = X - i, v = Y - j, o = j * M.GW + i; return (h[o] * (1 - u) + h[o + 1] * u) * (1 - v) + (h[o + M.GW] * (1 - u) + h[o + M.GW + 1] * u) * v; };
/** kits: vertices v (x y z u v each) and indices i. Returns how many parts were lowered and left out */
export function loose(kits) {
  const V = new Map(), par = [], F = []; const find = (a) => { while (par[a] !== a) a = par[a] = par[par[a]]; return a; }, un = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; };
  const key = (a, b, c) => (a + 30000) * 67108864 + (c + 30000) * 1024 + (b + 300);
  for (const [n, k] of kits.entries()) for (let i = 0; i < k.i.length; i += 3) {
    const p = [0, 1, 2].map((q) => { const o = k.i[i + q] * 5; return [k.v[o], k.v[o + 1], k.v[o + 2]]; }), id = par.push(par.length) - 1, u = p[1].map((e, q) => e - p[0][q]), w = p[2].map((e, q) => e - p[0][q]), c = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; let lo = 1e9;
    const N = Math.min(24, Math.ceil(Math.max(Math.hypot(...u), Math.hypot(...w), Math.hypot(...u.map((e, q) => e - w[q]))) / C));
    for (let a = 0; a <= N; a++) for (let b = 0; a + b <= N; b++) { const q = [0, 1, 2].map((e) => p[0][e] + u[e] * a / N + w[e] * b / N); lo = Math.min(lo, q[1] - land(q[0], q[2])); const K = key(...q.map((e) => Math.floor(e / C))), o = V.get(K); if (o === undefined) V.set(K, id); else un(o, id); }
    F.push([n, i, id, lo, p, c]); }
  for (const [k, o] of V) for (const d of [67108864, 1024, 1, 67108865, 67108863, 1025, 1023, 67108864 + 1024, 67108864 - 1024]) { const q = V.get(k + d); if (q !== undefined) un(o, q); }
  const G = new Map(); for (const f of F) { const g = find(f[2]); let e = G.get(g); if (!e) G.set(g, e = { lo: 1e9, f: [], b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9] }); e.lo = Math.min(e.lo, f[3]); e.f.push(f); for (const q of f[4]) for (let i = 0; i < 3; i++) { e.b[i] = Math.min(e.b[i], q[i]); e.b[i + 3] = Math.max(e.b[i + 3], q[i]); } }
  let down = 0, out = 0; const gone = kits.map(() => new Set()), low = kits.map(() => new Map());
  for (const e of G.values()) { if (e.lo <= UP) continue; const w = [3, 4, 5].map((q) => e.b[q] - e.b[q - 3]); const hive = Math.min(w[0], w[2]) > 150; if (hive && Math.max(w[0], w[2]) > 260) continue; /* the wasps' great hive hangs from nothing at all in the game: here it stands in its hollow */ const flat = e.f.length < 12 || Math.min(w[0], w[2]) < 4;
    if (!hive && (e.lo > FAR || flat)) { out++; for (const [n, i] of e.f) gone[n].add(i); } else { down++; for (const [n, i] of e.f) for (let q = 0; q < 3; q++) low[n].set(kits[n].i[i + q], e.lo + (hive ? 34 : 1.5)); } }
  for (const [n, k] of kits.entries()) { for (const [v, d] of low[n]) k.v[v * 5 + 1] -= d; if (gone[n].size) { const I = []; for (let i = 0; i < k.i.length; i += 3) if (!gone[n].has(i)) I.push(k.i[i], k.i[i + 1], k.i[i + 2]); k.i.length = 0; for (const v of I) k.i.push(v); } }
  return [down, out];
}
