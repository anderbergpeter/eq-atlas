// open slots in the floors of a zone's buildings: a place with no floor between floors of the same height, and no wall standing in it
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ATLAS = path.join(HERE, '..', 'atlas');
export function mesh(z) {
  const b = zlib.gunzipSync(fs.readFileSync(path.join(ATLAS, 'open', 's', z + '.bin'))); const hl = b.readUInt32LE(0), H = JSON.parse(b.subarray(8, 8 + hl).toString()); let o = 8 + hl; const tris = [];
  const rd = (n, put) => { const end = o + 4 + b.readUInt32LE(o); let p = o + 4, q = 0; for (let i = 0; i < n; i++) { let s = 0, w = 0, c; do { c = b[p++]; w |= (c & 127) << s; s += 7; } while (c > 127); q = q + (w >>> 1 ^ -(w & 1)) | 0; put(i, q); } o = end; };
  for (const [nv, ni, tag] of [[...H.main, 'main'], [...H.prop, 'prop']]) { const P = new Float64Array(nv * 3), M = new Int32Array(nv), I = new Uint32Array(ni); for (let k = 0; k < 3; k++) rd(nv, (i, v) => { P[i * 3 + k] = v / (H.fine ? 64 : 16); }); for (let k = 0; k < 2; k++) rd(nv, () => {}); rd(nv, (i, v) => { M[i] = v; }); rd(ni, (i, v) => { I[i] = v; }); for (let t = 0; t < ni; t += 3) tris.push({ p: [0, 1, 2].map((k) => [P[I[t + k] * 3], P[I[t + k] * 3 + 1], P[I[t + k] * 3 + 2]]), layer: M[I[t]] & 255, kind: M[I[t]] >> 12 & 15, tag }); }
  return { H, tris };
}
if (process.argv[1] && path.basename(process.argv[1]) === 'karnor-gaps.mjs') {
  const zone = process.argv[2] || 'karnor', S = 1; const { tris } = mesh(zone); const Z = JSON.parse(fs.readFileSync(path.join(ATLAS, 'open', 'world.json'))).zones[zone];
  const floors = new Map(), walls = new Map(); const add = (m, k, v) => { let l = m.get(k); if (!l) m.set(k, l = []); l.push(v); };
  for (const t of tris) { const [a, b, c] = t.p; if (t.kind === 1 || t.kind === 9) continue; const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (!l) continue; const up = Math.abs(n[1]) / l;
    const x0 = Math.floor(Math.min(a[0], b[0], c[0]) / S), x1 = Math.ceil(Math.max(a[0], b[0], c[0]) / S), z0 = Math.floor(Math.min(a[2], b[2], c[2]) / S), z1 = Math.ceil(Math.max(a[2], b[2], c[2]) / S);
    if (up > .65) { const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue; for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const x = (i + .5) * S, z = (j + .5) * S; const l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d, l3 = 1 - l1 - l2; if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue; add(floors, i + ',' + j, l1 * a[1] + l2 * b[1] + l3 * c[1]); } }
    else { const lo = Math.min(a[1], b[1], c[1]), hi = Math.max(a[1], b[1], c[1]); const e = [[a, b], [b, c], [c, a]]; const seen = new Set(); for (const [p, q] of e) { const len = Math.hypot(q[0] - p[0], q[2] - p[2]), n2 = Math.ceil(len / (S * .5)) || 1; for (let s = 0; s <= n2; s++) { const k = Math.floor((p[0] + (q[0] - p[0]) * s / n2) / S) + ',' + Math.floor((p[2] + (q[2] - p[2]) * s / n2) / S); if (!seen.has(k)) { seen.add(k); add(walls, k, [lo, hi]); } } } } }
  const at = (i, j, lo, hi) => (floors.get(i + ',' + j) || []).some((y) => y >= lo && y <= hi);
  const walled = (i, j, h) => (walls.get(i + ',' + j) || []).some(([lo, hi]) => hi > h + 2.5 && lo < h + 5);
  const holes = new Map();
  for (const [k, l] of floors) { const [i, j] = k.split(',').map(Number); for (const h of l) for (const [di, dj] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
    // step off this floor: is there nothing under the foot, and floor of the same height again a few steps on?
    if (at(i + di, j + dj, h - 4, h + 3)) continue; let far = 0; for (let s = 2; s <= 9; s++) { if (walled(i + di * (s - 1), j + dj * (s - 1), h)) break; if (at(i + di * s, j + dj * s, h - 1.5, h + 1.5)) { far = s; break; } } if (!far) continue;
    for (let s = 1; s < far; s++) { const hk = (i + di * s) + ',' + (j + dj * s) + ',' + Math.round(h / 4); if (!walled(i + di * s, j + dj * s, h)) holes.set(hk, { i: i + di * s, j: j + dj * s, h, wide: far - 1 }); } } }
  // gather touching cells into places
  const seen = new Set(), places = [];
  for (const [k, c] of holes) { if (seen.has(k)) continue; const q = [c], cells = []; seen.add(k); while (q.length) { const n = q.pop(); cells.push(n); for (let di = -2; di <= 2; di++) for (let dj = -2; dj <= 2; dj++) for (let dh = -1; dh <= 1; dh++) { const m = (n.i + di) + ',' + (n.j + dj) + ',' + (Math.round(n.h / 4) + dh); if (holes.has(m) && !seen.has(m)) { seen.add(m); q.push(holes.get(m)); } } }
    const x = cells.map((c) => c.i * S), z = cells.map((c) => c.j * S); places.push({ cells: cells.length, x: Math.round((Math.min(...x) + Math.max(...x)) / 2 - Z.off[0]), z: Math.round((Math.min(...z) + Math.max(...z)) / 2 - Z.off[1]), y: Math.round(cells[0].h - Z.y), long: Math.round(Math.max(Math.max(...x) - Math.min(...x), Math.max(...z) - Math.min(...z))), wide: Math.max(...cells.map((c) => c.wide)) }); }
  places.sort((a, b) => b.cells - a.cells);
  console.log(`${zone}: ${tris.length} triangles, ${places.length} places with an open slot; local x, floor y, z:`);
  for (const p of places.slice(0, +process.argv[3] || 30)) console.log(`  (${p.x}, ${p.y}, ${p.z})  ${p.cells} squares, ${p.long} long, up to ${p.wide} wide`);
  fs.writeFileSync(path.join(HERE, `gaps-${zone}.json`), JSON.stringify(places));
}
