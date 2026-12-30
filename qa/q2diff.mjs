import fs from 'node:fs'; import zlib from 'node:zlib';
function tris(file) { const U = zlib.gunzipSync(fs.readFileSync(file)), hl = U.readUInt32LE(0), H = JSON.parse(U.subarray(8, 8 + hl)); let o = 8 + hl; const out = [];
  const rd = (n, put) => { const end = o + 4 + U.readUInt32LE(o); let p = o + 4, q = 0; for (let i = 0; i < n; i++) { let k = 0, w = 0, c; do { c = U[p++]; w |= (c & 127) << k; k += 7; } while (c > 127); q = q + (w >>> 1 ^ -(w & 1)) | 0; put(i, q); } o = end; };
  for (const [nv, ni] of [H.main, H.prop]) { const P = new Float32Array(nv * 3), M = new Uint16Array(nv), I = new Uint32Array(ni); for (let k = 0; k < 3; k++) rd(nv, (i, v) => P[i * 3 + k] = v / (H.fine ? 64 : 16)); for (let k = 0; k < 2; k++) rd(nv, () => {}); rd(nv, (i, v) => M[i] = v); rd(ni, (i, v) => I[i] = v);
    for (let t = 0; t < ni; t += 3) out.push({ v: [0, 1, 2].map((q) => Array.from(P.subarray(I[t + q] * 3, I[t + q] * 3 + 3))), m: M[I[t]] }); } return out; }
const key = (t) => t.v.map((p) => p.map((c) => Math.round(c)).join()).sort().join('|');
const old = new Set(tris('qa/q2-old.bin').map(key)); const add = tris('atlas/open/s/qeynos2.bin').filter((t) => !old.has(key(t)));
const layout = null; const C = [];
for (const t of add) { const c = [0, 1, 2].map((k) => (t.v[0][k] + t.v[1][k] + t.v[2][k]) / 3); let g = C.find((g) => Math.hypot(g.x - c[0], g.z - c[2]) < 50); if (!g) C.push(g = { x: c[0], z: c[2], n: 0, lo: 1e9, hi: -1e9 }); g.n++; g.lo = Math.min(g.lo, c[1]); g.hi = Math.max(g.hi, c[1]); }
console.log(add.length, C.sort((a, b) => b.n - a.n).slice(0, 14).map((g) => [Math.round(g.x), Math.round(g.z), g.n, Math.round(g.lo), Math.round(g.hi)]));
