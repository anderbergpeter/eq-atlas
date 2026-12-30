// the game's own zone geometry, read from the installed client, drawn without a browser.
// node qa/client.mjs map <zone> <x0> <z0> <x1> <z1> <out.png>         (atlas zone-local coordinates, north up as drawn: -z up)
// node qa/client.mjs view <zone> <ex,ey,ez> <tx,ty,tz> <out.png>
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { fileURLToPath } from 'node:url';
import { openS3D, parseWLD } from '../atlas/tools/eq/s3d.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), EQ = 'C:/Program Files (x86)/Sony/EverQuest/';
export function tris(zone) {
  const a = openS3D(EQ + zone + '.s3d'), w = parseWLD(a.get(zone + '.wld')), out = [];
  const tint = new Map(), colour = (n) => { if (!tint.has(n)) { let c = null; try { const b = n && a.get(n); if (b && b.toString('latin1', 0, 2) === 'BM' && b.readUInt16LE(28) === 8) { const at = b.readUInt32LE(10), pal = 14 + b.readUInt32LE(14), s = [0, 0, 0]; let k = 0; for (let i = at; i < b.length; i += 7, k++) { const p = pal + b[i] * 4; s[0] += b[p + 2]; s[1] += b[p + 1]; s[2] += b[p]; } c = s.map((v) => v / k); } } catch {} tint.set(n, c); } return tint.get(n); };
  for (const m of w.meshes()) for (let k = 0; k < m.idx.length / 3; k++) {
    const t = []; for (let j = 0; j < 3; j++) { const i = m.idx[k * 3 + j] * 3; t.push([-m.pos[i + 1], m.pos[i + 2], -m.pos[i]]); }
    const mat = m.mats[m.pmat[k]]; t.solid = m.solid[k]; t.tex = String(mat?.tex || mat?.name || '').toLowerCase(); t.rgb = colour(mat?.tex && String(mat.tex).toLowerCase()); t.hidden = !!mat?.invisible; out.push(t);
  }
  return out;
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export function png(file, W, H, rgb) {
  const crc = (b) => { let c = ~0; for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (0xEDB88320 & -(c & 1)); } return ~c >>> 0; };
  const chunk = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), c = Buffer.alloc(4); l.writeUInt32BE(d.length); c.writeUInt32BE(crc(b)); return Buffer.concat([l, b, c]); };
  const raw = Buffer.alloc((W * 3 + 1) * H); for (let y = 0; y < H; y++) rgb.copy(raw, y * (W * 3 + 1) + 1, y * W * 3, (y + 1) * W * 3);
  const h = Buffer.alloc(13); h.writeUInt32BE(W, 0); h.writeUInt32BE(H, 4); h[8] = 8; h[9] = 2;
  fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', h), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]));
}
// screen triangle with depth
function fill(buf, z, W, H, p, col) {
  const [a, b, c] = p; const x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))), y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
  const d = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(d) < 1e-9) return;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const u = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / d, v = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / d, w = 1 - u - v; if (u < -1e-4 || v < -1e-4 || w < -1e-4) continue;
    const dz = u * a[2] + v * b[2] + w * c[2], i = y * W + x; if (dz >= z[i]) continue; z[i] = dz; buf[i * 3] = col[0]; buf[i * 3 + 1] = col[1]; buf[i * 3 + 2] = col[2];
  }
}
export function view(T, eye, to, file, W = 800, H = 500, fov = 75) {
  const f = unit(sub(to, eye)), r = unit(cross(f, [0, 1, 0])), u = cross(r, f), k = (H / 2) / Math.tan(fov * Math.PI / 360);
  const buf = Buffer.alloc(W * H * 3, 0), z = new Float64Array(W * H).fill(Infinity); for (let i = 0; i < W * H; i++) { buf[i * 3] = 40; buf[i * 3 + 1] = 46; buf[i * 3 + 2] = 70; }
  for (const t of T) {
    if (t.hidden) continue;
    const n = unit(cross(sub(t[1], t[0]), sub(t[2], t[0]))), flat = Math.abs(n[1]), shade = .45 + .55 * Math.abs(dot(n, unit([.4, .8, .3])));
    const base = t.rgb ? t.rgb.map((c) => Math.min(255, c * 1.5 + 12)) : /agua|water|wat\d|^w\d|fall/.test(t.tex) ? [60, 150, 200] : flat > .7 ? [150, 112, 70] : [135, 135, 140];
    // into the eye's frame, cut at the near plane
    const cam = t.map((p) => { const d = sub(p, eye); return [dot(d, r), dot(d, u), dot(d, f)]; });
    const poly = []; for (let i = 0; i < 3; i++) { const a = cam[i], b = cam[(i + 1) % 3]; if (a[2] > 1) poly.push(a); if ((a[2] > 1) !== (b[2] > 1)) { const s = (1 - a[2]) / (b[2] - a[2]); poly.push([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, 1]); } }
    if (poly.length < 3) continue;
    const scr = poly.map((p) => [W / 2 + p[0] / p[2] * k, H / 2 - p[1] / p[2] * k, -1 / p[2]]);
    for (let i = 1; i + 1 < scr.length; i++) { const dist = (cam[0][2] + cam[1][2] + cam[2][2]) / 3, fog = Math.max(.35, 1 - Math.max(0, dist) / 1800); fill(buf, z, W, H, [scr[0], scr[i], scr[i + 1]], base.map((c) => Math.round(c * shade * fog))); }
  }
  png(file, W, H, buf);
}
// from above: the lowest floor that has room over it, coloured by height
export function map(T, x0, z0, x1, z1, file, W = 800, top = false) {
  const H = Math.round(W * (z1 - z0) / (x1 - x0)), k = W / (x1 - x0); const buf = Buffer.alloc(W * H * 3, 20), z = new Float64Array(W * H).fill(Infinity);
  const floors = T.filter((t) => { const n = unit(cross(sub(t[1], t[0]), sub(t[2], t[0]))); t.flat = Math.abs(n[1]); t.sh = .5 + .5 * Math.abs(dot(n, unit([.5, .7, .4]))); return t.flat > .6 && t.some((p) => p[0] > x0 - 200 && p[0] < x1 + 200 && p[2] > z0 - 200 && p[2] < z1 + 200); });
  let lo = 1e9, hi = -1e9; for (const t of floors) if (t.some((p) => p[0] > x0 && p[0] < x1 && p[2] > z0 && p[2] < z1)) for (const p of t) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  for (const t of floors) { const m = (t[0][1] + t[1][1] + t[2][1]) / 3, s = (m - lo) / (hi - lo || 1); const col = /agua|water|wat\d|fall/.test(t.tex) ? [50, 140, 220] : [60 + 190 * s, 110 + 40 * Math.sin(s * 3.14), 190 - 150 * s].map((c) => Math.round(Math.max(0, Math.min(255, c * t.sh)))); fill(buf, z, W, H, t.map((p) => [(p[0] - x0) * k, (p[2] - z0) * k, top ? -p[1] : m]), col); }
  // a grid every 200
  const line = (x, y) => { if (x >= 0 && y >= 0 && x < W && y < H) { const i = (y * W + x) * 3; buf[i] = Math.min(255, buf[i] + 70); buf[i + 1] = Math.min(255, buf[i + 1] + 70); buf[i + 2] = Math.min(255, buf[i + 2] + 70); } };
  for (let gx = Math.ceil(x0 / 200) * 200; gx < x1; gx += 200) for (let y = 0; y < H; y += 3) line(Math.round((gx - x0) * k), y);
  for (let gz = Math.ceil(z0 / 200) * 200; gz < z1; gz += 200) for (let x = 0; x < W; x += 3) line(x, Math.round((gz - z0) * k));
  png(file, W, H, buf); return { lo: Math.round(lo), hi: Math.round(hi) };
}
if (process.argv[1] && path.basename(process.argv[1]) === 'client.mjs') {
  const [cmd, zone, ...a] = process.argv.slice(2), T = tris(zone), P = (s) => s.split(',').map(Number);
  if (cmd === 'view') view(T, P(a[0]), P(a[1]), path.join(HERE, 'pics', a[2]));
  else console.log(JSON.stringify(map(T, +a[0], +a[1], +a[2], +a[3], path.join(HERE, "pics", a[4]), 800, a[5] === "top")), T.length, "triangles");
}
