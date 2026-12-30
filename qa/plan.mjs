// floor plan of one storey seen from above: node plan.mjs zone x z floorY [radius] [out.png]   (local coordinates)
// grey = floor of this storey, blue = only floor further down (darker = deeper), red = nothing at all, black = walls
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { mesh } from './karnor-gaps.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [zone, cx, cz, h, R = 130, out = 'plan.png'] = process.argv.slice(2).map((v, i) => i > 0 && i < 5 ? +v : v);
const { tris } = mesh(zone); const Z = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'atlas', 'open', 'world.json'))).zones[zone];
const S = 1000 / (2 * R), N = 1000, X0 = Z.off[0] + cx - R, Z0 = Z.off[1] + cz - R, Y = Z.y + h;
const top = new Float64Array(N * N).fill(-1e9), wall = new Uint8Array(N * N);
for (const t of tris) { if (t.kind === 1 || t.kind === 9) continue; const [a, b, c] = t.p;
  const u = [0, 1, 2].map((i) => b[i] - a[i]), v = [0, 1, 2].map((i) => c[i] - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n); if (!l) continue;
  const p = t.p.map((q) => [(q[0] - X0) * S, q[1], (q[2] - Z0) * S]);
  if (Math.abs(n[1]) / l > .65) {
    const [A, B, C] = p, d = (B[2] - C[2]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[2] - C[2]); if (Math.abs(d) < 1e-9) continue;
    for (let j = Math.max(0, Math.floor(Math.min(A[2], B[2], C[2]))); j <= Math.min(N - 1, Math.max(A[2], B[2], C[2])); j++) for (let i = Math.max(0, Math.floor(Math.min(A[0], B[0], C[0]))); i <= Math.min(N - 1, Math.max(A[0], B[0], C[0])); i++) {
      const x = i + .5, z = j + .5, l1 = ((B[2] - C[2]) * (x - C[0]) + (C[0] - B[0]) * (z - C[2])) / d, l2 = ((C[2] - A[2]) * (x - C[0]) + (A[0] - C[0]) * (z - C[2])) / d, l3 = 1 - l1 - l2; if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const y = l1 * A[1] + l2 * B[1] + l3 * C[1]; if (y < Y + 4 && y > top[j * N + i]) top[j * N + i] = y; }
  } else {
    const lo = Math.min(a[1], b[1], c[1]), hi = Math.max(a[1], b[1], c[1]); if (!(hi > Y + 2.5 && lo < Y + 5)) continue;
    for (const [P, Q] of [[p[0], p[1]], [p[1], p[2]], [p[2], p[0]]]) { const m = Math.ceil(Math.hypot(Q[0] - P[0], Q[2] - P[2])) || 1; for (let s = 0; s <= m; s++) { const i = Math.floor(P[0] + (Q[0] - P[0]) * s / m), j = Math.floor(P[2] + (Q[2] - P[2]) * s / m); if (i >= 0 && j >= 0 && i < N && j < N) wall[j * N + i] = 1; } }
  }
}
const raw = Buffer.alloc((N * 3 + 1) * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i, y = top[k]; let c = [220, 40, 40];
  if (y > -1e8) { const d = Y - y; c = d < 4 ? [200 - Math.round(d * 8), 200 - Math.round(d * 8), 195] : [40, 90, Math.max(70, 230 - Math.round(d))]; }
  if (wall[k]) c = [0, 0, 0];
  if (Math.hypot(i - N / 2, j - N / 2) < 6) c = [255, 210, 0];
  raw.set(c, j * (N * 3 + 1) + 1 + i * 3); }
const crc = (b) => zlib.crc32(b) >>> 0, chunk = (t, d) => { const o = Buffer.alloc(12 + d.length); o.writeUInt32BE(d.length, 0); o.write(t, 4); d.copy(o, 8); o.writeUInt32BE(crc(o.subarray(4, 8 + d.length)), 8 + d.length); return o; };
const ih = Buffer.alloc(13); ih.writeUInt32BE(N, 0); ih.writeUInt32BE(N, 4); ih[8] = 8; ih[9] = 2;
fs.writeFileSync(path.join(HERE, 'pics', out), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ih), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
console.log('wrote', out, `pixel = ${(1 / S).toFixed(2)} units; left edge x=${cx - R}, top edge z=${cz - R}`);
