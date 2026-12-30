// for every walked passage: how the two zones' own files lie on each other at the line, against where the atlas puts them
// node fit.mjs [a,b ...]   -> qa/fit.json (one entry per pair and direction of the zone point table)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { tris } from './client.mjs'; import { lines } from '../atlas/tools/eq/gates.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), R = (p) => JSON.parse(fs.readFileSync(path.join(HERE, '..', p), 'utf8'));
const graph = []; { const r = (o) => { if (o && o.from_zone && o.to_zone) graph.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(r); }; r(R('atlas/data/zone_graph.json')); }
const edges = R('atlas/data/zones.json').edges, places = R('atlas/tools/eq/places.json');
const cache = new Map(), load = (z) => { if (!cache.has(z)) { let T = null, L = []; try { T = tris(z); L = lines(z); } catch {} if (T) for (const t of T) { const u = [0, 1, 2].map((i) => t[1][i] - t[0][i]), v = [0, 1, 2].map((i) => t[2][i] - t[0][i]); const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; t.flat = Math.abs(n[1]) / (Math.hypot(...n) || 1); } cache.set(z, T && { T, L }); } return cache.get(z); };
const CELL = 2, W = 90, S = 2 * W + 1, NONE = -1e9; // window of 362 units round the line
// height of the floor nearest y in every cell round (cx, cz)
function grid(T, cx, y, cz) {
  const g = new Float32Array(S * S).fill(NONE), x0 = cx - W * CELL, z0 = cz - W * CELL;
  for (const t of T) { if (t.flat < .6) continue; const a = t[0], b = t[1], c = t[2];
    const X0 = Math.max(0, Math.ceil((Math.min(a[0], b[0], c[0]) - x0) / CELL)), X1 = Math.min(S - 1, Math.floor((Math.max(a[0], b[0], c[0]) - x0) / CELL)); if (X1 < X0) continue;
    const Z0 = Math.max(0, Math.ceil((Math.min(a[2], b[2], c[2]) - z0) / CELL)), Z1 = Math.min(S - 1, Math.floor((Math.max(a[2], b[2], c[2]) - z0) / CELL)); if (Z1 < Z0) continue;
    const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue;
    for (let j = Z0; j <= Z1; j++) for (let i = X0; i <= X1; i++) { const px = x0 + i * CELL, pz = z0 + j * CELL, u = ((b[2] - c[2]) * (px - c[0]) + (c[0] - b[0]) * (pz - c[2])) / d, v = ((c[2] - a[2]) * (px - c[0]) + (a[0] - c[0]) * (pz - c[2])) / d; if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue;
      const h = u * a[1] + v * b[1] + (1 - u - v) * c[1]; if (Math.abs(h - y) > 45) continue; const k = j * S + i; if (g[k] === NONE || Math.abs(h - y) < Math.abs(g[k] - y)) g[k] = h; } }
  return g;
}
const turn = (dx, dz, r) => [[dx, dz], [-dz, dx], [-dx, -dz], [dz, -dx]][r];
function point(o, side, L) {
  const x = o[side + '_x'], z = -o[side + '_y'], y = o[side + '_z']; if (!isFinite(x) || Math.abs(x) > 20000 || Math.abs(z) > 20000) return null;
  let box = null, best = 80; for (const g of L) { if (!/NTP/.test(g.n)) continue; const b = g.b, d = Math.hypot(Math.max(b[0] - x, 0, x - b[3]), Math.max(b[2] - z, 0, z - b[5])) + (y >= b[1] - 20 && y <= b[4] + 20 ? 0 : 1); if (d < best) { best = d; box = b; } }
  return { x, y, z, box };
}
function fit(o) {
  const A = load(o.from_zone), B = load(o.to_zone); if (!A || !B) return { err: 'no file' };
  const pa = point(o, 'from', A.L), pb = point(o, 'to', B.L); if (!pa || !pb) return { err: 'no point' };
  // the floor at the line: in the box where there is one, else at the table's height
  const floorAt = (Z, p) => { const y = p.box && !(p.y >= p.box[1] - 20 && p.y <= p.box[4] + 20) ? p.box[1] + 4 : p.y; const g = grid(Z.T, p.x, y, p.z); let best = null, bd = 1e9; for (let r = 0; r < 14 && best === null; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const h = g[(W + j) * S + W + i]; if (h !== NONE && Math.abs(h - y) < bd) { bd = Math.abs(h - y); best = h; } } return best ?? y; };
  const ya = floorAt(A, pa), yb = floorAt(B, pb), ga = grid(A.T, pa.x, ya, pa.z), gb = grid(B.T, pb.x, yb, pb.z);
  const RAD = 30, near = []; for (let j = -RAD; j <= RAD; j++) for (let i = -RAD; i <= RAD; i++) if (i * i + j * j <= RAD * RAD) near.push([i, j]); // 60 units round the line
  const D = 50; let best = { s: -1 }; const scores = [];
  for (let rot = 0; rot < 4; rot++) {
    const rel = near.map(([i, j]) => [i, j, ...turn(i, j, rot)]);
    for (let dz = -D; dz <= D; dz++) for (let dx = -D; dx <= D; dx++) { // B point for A point pa + c is pb + turn(c) + d
      let un = 0; const hist = new Map();
      for (const [i, j, u, v] of rel) { const a = ga[(W + j) * S + W + i], b = gb[(W + v + dz) * S + W + u + dx]; if (a === NONE && b === NONE) continue; un++; if (a === NONE || b === NONE) continue; const k = Math.round(((b - yb) - (a - ya)) / 3); hist.set(k, (hist.get(k) || 0) + 1); }
      let top = 0, tk = 0; for (const [k, n] of hist) { const m = n + (hist.get(k - 1) || 0) + (hist.get(k + 1) || 0); if (m > top) { top = m; tk = k; } }
      const s = un > 60 ? top / un : 0; if (s > .5) scores.push([s, rot, dx, dz]); if (s > best.s) best = { s, rot, dx, dz, tk, un };
    }
  }
  // how far from the best another shift is that does nearly as well (a flat plain fits everywhere)
  let spread = 0; for (const [s, rot, dx, dz] of scores) if (s > best.s - .06) spread = Math.max(spread, rot !== best.rot ? 999 : Math.hypot(dx - best.dx, dz - best.dz) * CELL);
  const byTable = [Math.round(pa.x - pb.x), Math.round(pa.z - pb.z), Math.round(ya - yb)];
  // where A's point pa lies in B: q = pb + d. So B = turn(A - pa) + q
  const q = [pb.x + best.dx * CELL, yb + best.tk * 3, pb.z + best.dz * CELL];
  const r = { byTable, score: +best.s.toFixed(3), rot: best.rot * 90, spread: Math.round(spread), cells: best.un, pa: [pa.x, Math.round(ya), pa.z].map(Math.round), pb: q.map(Math.round), table: [pb.x, Math.round(yb), pb.z].map(Math.round), boxA: !!pa.box };
  // B's own place as the game has it, in A's coordinates (only without a turn)
  if (best.rot === 0) r.want = [Math.round(pa.x - q[0]), Math.round(pa.z - q[2]), Math.round(ya - q[1])]; // off(B) - off(A), y(B) - y(A)
  const PA = places[o.from_zone], PB = places[o.to_zone]; if (PA && PB) r.have = [Math.round(PB[0] - PA[0]), Math.round(PB[1] - PA[1]), Math.round(PB[2] - PA[2])];
  if (r.want && r.have) r.err = undefined, r.off = [r.have[0] - r.want[0], r.have[1] - r.want[1], r.have[2] - r.want[2]];
  return r;
}
const only = process.argv.slice(2), out = [];
const walked = new Set(edges.filter((e) => e.kind === 'line').map((e) => e.a + ',' + e.b));
for (const o of graph) {
  const k = o.from_zone + ',' + o.to_zone; if (only.length ? !only.includes(k) : !(walked.has(k) || walked.has(o.to_zone + ',' + o.from_zone))) continue;
  const r = { id: o.id, a: o.from_zone, b: o.to_zone, ...fit(o) }; out.push(r); console.log(JSON.stringify(r));
}
if (!only.length) fs.writeFileSync(path.join(HERE, 'fit.json'), JSON.stringify(out));
