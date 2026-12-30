// a camera a little way out from every zone line, on the side one comes from, and what the game's own file shows from there
// node cams.mjs  -> qa/cams.json and qa/pics/cmp/<a>-<b>[-n]-game.png
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { tris, view } from './client.mjs'; import { lines } from '../atlas/tools/eq/gates.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), R = (p) => JSON.parse(fs.readFileSync(path.join(HERE, '..', p), 'utf8')), OUT = path.join(HERE, 'pics', 'cmp'); fs.mkdirSync(OUT, { recursive: true });
const graph = []; { const r = (o) => { if (o && o.from_zone && o.to_zone) graph.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(r); }; r(R('atlas/data/zone_graph.json')); }
const edges = R('atlas/data/zones.json').edges, walked = new Set(edges.filter((e) => e.kind === 'line').flatMap((e) => [e.a + ',' + e.b, e.b + ',' + e.a]));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const ray = (T, o, d) => { let best = 1e9; for (const t of T) { const e1 = sub(t[1], t[0]), e2 = sub(t[2], t[0]), p = cross(d, e2), det = dot(e1, p); if (Math.abs(det) < 1e-7) continue; const s = sub(o, t[0]), u = dot(s, p) / det; if (u < 0 || u > 1) continue; const q = cross(s, e1), v = dot(d, q) / det; if (v < 0 || u + v > 1) continue; const k = dot(e2, q) / det; if (k > .05 && k < best) best = k; } return best; };
const floorNear = (T, x, y, z, up = 8, down = 14) => { const h = ray(T, [x, y + up, z], [0, -1, 0]); return h <= up + down ? y + up - h : null; };
const seen = new Map(), out = [], cache = new Map();
for (const o of graph) {
  const a = o.from_zone, b = o.to_zone; if (!walked.has(a + ',' + b)) continue;
  try {
    if (!cache.has(a)) cache.set(a, { T: tris(a), L: lines(a) }); const { T: all, L } = cache.get(a);
    let x = o.from_x, z = -o.from_y, y = o.from_z; if (!isFinite(x) || Math.abs(x) > 20000 || Math.abs(z) > 20000) continue;
    let box = null, bd = 80; for (const g of L) { if (!/NTP/.test(g.n)) continue; const q = g.b, d = Math.hypot(Math.max(q[0] - x, 0, x - q[3]), Math.max(q[2] - z, 0, z - q[5])) + (y >= q[1] - 20 && y <= q[4] + 20 ? 0 : 1); if (d < bd) { bd = d; box = q; } }
    if (box && !(y >= box[1] - 20 && y <= box[4] + 20)) y = box[1] + 4;
    const key0 = a + '-' + b, prior = seen.get(key0) || []; if (prior.some((p) => Math.hypot(p[0] - x, p[1] - z) < 60)) continue; prior.push([x, z]); seen.set(key0, prior); const key = prior.length > 1 ? key0 + '-' + prior.length : key0;
    const T = all.filter((t) => Math.hypot(t[0][0] - x, t[0][2] - z) < 600 || t.some((p) => Math.abs(p[0] - x) < 200 && Math.abs(p[2] - z) < 200));
    const y0 = floorNear(T, x, y, z, 12, 40) ?? y - 3;
    // flood the floor outwards from the line; the mouth is the first place under open sky, the camera a little beyond it looking back
    const B = 32, grid = new Map(); for (const t of T) { const xs = t.map((p) => p[0]), zs = t.map((p) => p[2]); for (let i = Math.floor(Math.min(...xs) / B); i <= Math.floor(Math.max(...xs) / B); i++) for (let j = Math.floor(Math.min(...zs) / B); j <= Math.floor(Math.max(...zs) / B); j++) { const k = i + ',' + j; (grid.get(k) || grid.set(k, []).get(k)).push(t); } }
    const at = (px, pz) => grid.get(Math.floor(px / B) + ',' + Math.floor(pz / B)) || [];
    const near = (p, q) => { const s = new Set(at(p[0], p[2])); for (const t of at(q[0], q[2])) s.add(t); return [...s]; };
    const free = (p, q) => { const d = sub(q, p), l = Math.hypot(...d); if (l < .01) return true; const u = d.map((v) => v / l); for (let s = 0; s < l; s += 16) { const o = [p[0] + u[0] * s, p[1] + u[1] * s, p[2] + u[2] * s], e = Math.min(16, l - s), o2 = [o[0] + u[0] * e, o[1] + u[1] * e, o[2] + u[2] * e]; if (ray(near(o, o2), o, u) < e) return false; } return true; };
    const open = (p) => ray(at(p[0], p[2]), [p[0], p[1] + 6, p[2]], [0, 1, 0]) > 250;
    const S = 6, start = { x, y: y0, z, d: 0, i: 0, j: 0 }, cells = [start], done = new Set(['0,0,' + Math.round(y0 / 12)]); let mouth = null;
    for (let h = 0; h < cells.length && cells.length < 4000; h++) { const c = cells[h]; if (c.d > 300) break; if (open([c.x, c.y, c.z])) { c.sky = true; if (!mouth) mouth = c; } if (mouth && c.d > mouth.d + 90) break;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + (c.i + di) * S, nz = z + (c.j + dj) * S; const f = floorNear(at(nx, nz), nx, c.y, nz, 6, 12); if (f === null) continue; const k = (c.i + di) + ',' + (c.j + dj) + ',' + Math.round(f / 12); if (done.has(k)) continue; if (!free([c.x, c.y + 5, c.z], [nx, f + 5, nz])) continue; done.add(k); cells.push({ x: nx, y: f, z: nz, d: c.d + S, i: c.i + di, j: c.j + dj }); } }
    const aim = mouth && mouth.d > 0 ? mouth : start; let cam = null, score = -1;
    for (const c of cells) { const flat = Math.hypot(c.x - aim.x, c.z - aim.z); if (flat > 90 || (mouth && aim !== start && !c.sky) || c.d < aim.d) continue; if (flat <= score) continue; if (!free([c.x, c.y + 9, c.z], [aim.x, aim.y + 6, aim.z])) continue; score = flat; cam = c; }
    const best = cam && score > 4 ? { L: score, eye: [cam.x, cam.y + 9, cam.z] } : { L: 0, eye: [x, y0 + 6, z] };
    let look = score > 4 ? aim : { x, y: y0, z };
    // no view from the flood: stand on the side one arrives from and look at the line
    if (!(score > 20)) { const back = graph.find((q) => q.from_zone === b && q.to_zone === a && Math.hypot(q.to_x - x, -q.to_y - z) < 200); let d = back ? [back.to_x - x, -back.to_y - z] : null; if (!d || Math.hypot(...d) < 3) d = [-x, -z]; const l = Math.hypot(...d) || 1, u = [d[0] / l, d[1] / l]; let px = x, pz = z, h = y0, len = 0; for (; len < 60; len += 6) { const nx = px + u[0] * 6, nz = pz + u[1] * 6, f = floorNear(at(nx, nz), nx, h, nz); if (f === null || !free([px, h + 5, pz], [nx, f + 5, nz])) break; px = nx; pz = nz; h = f; } if (len < 12) { px = x + u[0] * 30; pz = z + u[1] * 30; h = floorNear(at(px, pz), px, y0, pz, 30, 40) ?? y0; len = 30; } best.L = Math.max(len, 12); best.eye = [px, h + 9, pz]; look = { x, y: y0, z }; }
    const rec = { key, a, b, line: [look.x, look.y + 7, look.z].map(Math.round), at: [x, y0, z].map(Math.round), eye: best.eye.map(Math.round), len: Math.round(best.L), outdoors: !!(mouth), box: !!box };
    view(T, rec.eye, rec.line, path.join(OUT, key + '-game.png'), 480, 300); out.push(rec);
  } catch (e) { console.log(a, b, String(e).slice(0, 80)); }
}
fs.writeFileSync(path.join(HERE, 'cams.json'), JSON.stringify(out)); console.log(out.length, 'cameras');
