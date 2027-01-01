// Behind its zone line a corridor of the game ends at a blank wall. Where joints.mjs lets the neighbour's half of the way go on from there,
// that wall stands across it. This takes it out of the finished files of the public edition; run it after open.mjs, a second time does no harm.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { writeSafe } from './write.mjs';
const ROOT = path.resolve(import.meta.dirname, '../..'), TMP = path.join(ROOT, 'world/_tmp');
// the zone, and the box the upright faces of the wall lie in: x, y, z from and to in the zone's own coordinates; and which way the wall looks
const CAPS = [
  ['oggok', [-16, -1, 520, 16, 59, 522], [0, -1]], // to the Feerrott
  // The three parts of Neriak are drawn at once. The two inner ones each have a closed room at their own middle, where one stood while the zone loaded: it lies in the entrance hall of the Foreign Quarter
  ['neriakb', [-15, -1, -15, 15, 29.5, 15]], ['neriakc', [-15, -1, -15, 15, 29.5, 15]],
  ['neriakb', [236.5, -15, -15, 239.5, 11, 15], [1, 0]], ['neriakb', [236.5, -15, -15, 239.5, 11, 15], [-1, 0]], // where its half of the way to the Foreign Quarter ends
];
const L = JSON.parse(fs.readFileSync(path.join(TMP, 'layout.json'))), list = path.join(ROOT, 'open/s/index.json'), index = JSON.parse(fs.readFileSync(list));
for (const z of new Set(CAPS.map((c) => c[0]))) {
  const file = path.join(ROOT, 'open/s', z + '.bin'), U = zlib.gunzipSync(fs.readFileSync(file)), hl = U.readUInt32LE(0), H = JSON.parse(U.subarray(8, 8 + hl)), { off, y } = L[z], own = CAPS.filter((c) => c[0] === z), parts = []; let o = 8 + hl, gone = 0;
  const read = (n, put) => { const from = o, end = o + 4 + U.readUInt32LE(o); let p = o + 4, q = 0; for (let i = 0; i < n; i++) { let k = 0, w = 0, c; do { c = U[p++]; w |= (c & 127) << k; k += 7; } while (c > 127); q = q + (w >>> 1 ^ -(w & 1)) | 0; put?.(i, q); } o = end; return U.subarray(from, end); };
  for (const part of ['main', 'prop']) { const [nv, ni] = H[part], P = new Float32Array(nv * 3), I = new Uint32Array(ni), at = [off[0], y, off[1]];
    for (let k = 0; k < 3; k++) parts.push(read(nv, (i, v) => P[i * 3 + k] = v / (H.fine ? 64 : 16) - at[k])); for (let k = 0; k < 3; k++) parts.push(read(nv)); const old = read(ni, (i, v) => I[i] = v), keep = [];
    for (let t = 0; t < ni; t += 3) { const V = [0, 1, 2].map((q) => P.subarray(I[t + q] * 3, I[t + q] * 3 + 3)), [a, b, c] = V, n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])], l = Math.hypot(...n);
      if (own.some(([, B, w]) => (!w /* whatever way it looks */ || (n[0] * w[0] + n[2] * w[1]) / l > .98) && V.every((p) => p.every((v, k) => v > B[k] && v < B[k + 3])))) gone++; else keep.push(I[t], I[t + 1], I[t + 2]); }
    if (keep.length === ni) { parts.push(old); continue; }
    const out = []; let q = 0; for (const v of keep) { const d = v - q | 0; let w = (d << 1 ^ d >> 31) >>> 0; while (w > 127) { out.push(w & 127 | 128); w >>>= 7; } out.push(w); q = v; } const n = Buffer.alloc(4); n.writeUInt32LE(out.length); parts.push(n, Buffer.from(out)); H[part][1] = keep.length; }
  if (gone) { const hj = Buffer.from(JSON.stringify(H)), pad = Buffer.alloc((4 - hj.length % 4) % 4, 32), h = Buffer.alloc(8); h.writeUInt32LE(hj.length + pad.length); writeSafe(file, zlib.gzipSync(Buffer.concat([h, hj, pad, ...parts]), { level: 9 })); index[z].tris = H.main[1] / 3; index[z].prop = H.prop[1] / 3; }
  console.log(z, gone, 'faces of a wall across the way taken out');
}
writeSafe(list, JSON.stringify(index));
