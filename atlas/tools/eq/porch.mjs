// The gate from the Lake of Ill Omen to West Cabilis. The game has it in the wall of the city at the far east of the zone. Here the Swamp of No Hope lies there, 150 feet lower, and no zone moves for it: so the
// same gate stands a second time where the lake's own land ends, 2,400 feet farther west, on the plain before the ridge. The wall, the gate, the passage behind it and the figures before it are the game's own faces,
// cut out and set down; ours are only the ends of the wall, which go into the hill and the ridge, the walls that close either leg of the passage where the city's turns a corner, and the slopes round the floor.
// Behind the gate one goes over into the city's copy of the same passage, in either leg (LINKS in js/walk.js).
import { K } from './classify.mjs';
/** how far it is set over, in the zone's own feet: east, up, south */
export const SHIFT = [-2423, 41.5, 105], FLOOR = 35;
const MADE = /^(cabwal|cabplaster)/, PAVED = /^kurfloor3\./, FIGURES = /^(kustat3p2|kupedast1|kurbrazier100)$/;
/** what is taken of the walls: x0, x1, z0, z1. Between them the blind stubs behind the wall are left out */
const WALLS = [[6515, 6642, -6900, -6647], [6515, 6616, -6647, -6586], [6515, 6860, -6586, -6200], [6860, 6884, -6342, -6200], [6884, 6927, -6317, -6200], [6927, 6985, -6342, -6200]];
const C = [6668, -6409], E = [156 / 235.19, 176 / 235.19], N = [-E[1], E[0]], at = (a, o) => [C[0] + E[0] * a + N[0] * o, C[1] + E[1] * a + N[1] * o];
/** the floor: behind the gate, and a square before it */
const WITHIN = [[6600, -6584], [6652, -6584], [6856, -6386], [6856, -6310], [6755, -6310.8], [6600, -6485.7]], BEFORE = [at(-75, 0), at(85, 0), at(85, 118), at(-75, 118)];
const planes = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } s = Math.sign(s); return p.map((a, i) => { const b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / l * s, (b[0] - a[0]) / l * s]; return [n[0], n[1], -(n[0] * a[0] + n[1] * a[1])]; }); };
const box = ([x0, x1, z0, z1]) => planes([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
/** the part of a face inside, its corners as shares of the three it had */
function clip(v, P) { let w = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]; const X = (q) => q[0] * v[0][0] + q[1] * v[1][0] + q[2] * v[2][0], Z = (q) => q[0] * v[0][2] + q[1] * v[1][2] + q[2] * v[2][2]; for (const [a, b, c] of P) { const d = w.map((q) => a * X(q) + b * Z(q) + c), o = []; for (let i = 0; i < w.length; i++) { const j = (i + 1) % w.length; if (d[i] >= -1e-4) o.push(w[i]); if (d[i] > 1e-4 && d[j] < -1e-4 || d[i] < -1e-4 && d[j] > 1e-4) { const f = d[i] / (d[i] - d[j]); o.push(w[i].map((e, k) => e + (w[j][k] - e) * f)); } } if (o.length < 3) return null; w = o; } return w; }
const BODY = [box([6505, 6652, -6900, -6586]), planes([[6505, -6586], [6505, -6470], [6735, -6195], [6860, -6195], [6860, -6386], [6650, -6586]]), box([6860, 6985, -6342, -6210]), planes(BEFORE)];
/** does this spot of the lake's zone lie in the wall, the passage or the square before the gate? No tree stands there */
export const within = (x, z) => BODY.some((P) => P.every(([a, b, c]) => a * (x - SHIFT[0]) + b * (z - SHIFT[2]) + c > 0));
export function porch(meshes, inst) {
  const M = { pos: [], uv: [], col: [], idx: [], pmat: [], solid: [], mats: [] }, mats = new Map(), host = {}, [dx, dy, dz] = SHIFT, W = WALLS.map(box), F = [WITHIN, BEFORE].map(planes); let model = null;
  const mat = (mt) => { if (!mats.has(mt.tex)) mats.set(mt.tex, M.mats.push({ ...mt, ledge: true, cls: { k: K.STRUCT, made: true } }) - 1); return mats.get(mt.tex); };
  const put = (x, y, z, u, v, c) => { M.pos.push(-(z + dz), -(x + dx), y + dy); M.uv.push(u, v); M.col.push(c); return M.pos.length / 3 - 1; };
  for (const m of meshes) for (let t = 0; t < m.pmat.length; t++) { const mt = m.mats[m.pmat[t]], wall = MADE.test(mt?.tex || ''), floor = PAVED.test(mt?.tex || ''); if (!wall && !floor) continue; const I = [0, 1, 2].map((q) => m.idx[t * 3 + q]), v = I.map((i) => [-m.pos[i * 3 + 1], m.pos[i * 3 + 2], -m.pos[i * 3]]);
    if (v.every((p) => p[0] < 6515) || v.every((p) => p[0] > 6990) || v.every((p) => p[2] < -6905) || v.every((p) => p[2] > -6195)) continue; const c = (i) => m.col ? m.col[i] : 3758096384;
    const g = (v[1][2] - v[0][2]) * (v[2][0] - v[0][0]) - (v[1][0] - v[0][0]) * (v[2][2] - v[0][2]) /* the client turns what one sees away from its normal: a floor one stands on has this below nought */;
    if (floor && !(g < -1 && v.every((p) => Math.abs(p[1] - FLOOR) < .6))) continue; model ||= m; host[floor ? 'floor' : mt.tex.replace(/\..*/, '')] ||= { mt, c: c(I[0]) };
    if (wall && v.every((p) => p[0] > 6609 && p[0] < 6677 && p[2] > -6648 && p[2] < -6612 && p[1] < 200)) continue; if (wall && v.every((p) => p[0] > 6883 && p[0] < 6928 && p[2] < -6316 && p[1] < 200)) continue;
    for (const P of wall ? W : F) { const w = clip(v, P); if (!w) continue; const k = w.map((q) => { const s = (f) => q[0] * f(0) + q[1] * f(1) + q[2] * f(2); let b = 0; for (let e = 1; e < 3; e++) if (q[e] > q[b]) b = e; return put(s((e) => v[e][0]), floor ? FLOOR : s((e) => v[e][1]), s((e) => v[e][2]), s((e) => m.uv[I[e] * 2]), s((e) => m.uv[I[e] * 2 + 1]), c(I[b])); }); for (let e = 1; e < k.length - 1; e++) { M.idx.push(k[0], k[e], k[e + 1]); M.pmat.push(mat(mt)); M.solid.push(1); } } }
  if (!model || !host.floor || !host.cabwal2p) throw new Error('lakeofillomen: the gate of Cabilis is not where it was');
  /** a flat piece of ours, seen from the side `to` */ const quad = (q, to, h, uv) => { const u = q[1].map((e, i) => e - q[0][i]), w = q[2].map((e, i) => e - q[0][i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], p = n[0] * to[0] + n[1] * to[1] + n[2] * to[2] > 0 ? [...q].reverse() : q, k = p.map((c) => put(...c, ...uv(c), h.c)); for (let e = 1; e < k.length - 1; e++) { M.idx.push(k[0], k[e], k[e + 1]); M.pmat.push(mat(h.mt)); M.solid.push(1); } };
  const up = (s) => (c) => [c[s] / 64, c[1] / 64], flat = (c) => [c[0] / 32, c[2] / 32], w = host.cabwal2p, f = host.floor;
  quad([[6546, 24, -6899], [6614, 24, -6899], [6614, 281, -6899], [6546, 281, -6899]], [0, 0, -1], w, up(0)); quad([[6984, 24, -6315], [6984, 24, -6250], [6984, 281, -6250], [6984, 281, -6315]], [1, 0, 0], w, up(2)); // the ends of the wall
  const shut = (x0, z0, x1, z1, k, s) => { const H = 203, T = 5, o = k ? [0, 0, T * s] : [T * s, 0, 0], a = [x0, FLOOR - 9, z0], b = [x1, FLOOR - 9, z1], hi = (p) => [p[0], H, p[2]], on = (p) => p.map((e, i) => e + o[i]), e = k ? 0 : 2; quad([a, b, hi(b), hi(a)], o.map((q) => -q), w, up(e)); quad([on(a), on(b), hi(on(b)), hi(on(a))], o, w, up(e)); quad([hi(a), hi(b), hi(on(b)), hi(on(a))], [0, 1, 0], w, flat); };
  shut(6613, -6570, 6646, -6570, 1, -1); shut(6825, -6346, 6825, -6314, 0, 1);
  const A = [[-75, 0], [-75, 118], [85, 118], [85, 0]], O = [[-89, 0], [-89, 132], [99, 132], [99, 0]], P3 = ([a, o], y) => { const p = at(a, o); return [p[0], y, p[1]]; }; for (let i = 0; i < 3; i++) quad([P3(A[i], FLOOR), P3(A[i + 1], FLOOR), P3(O[i + 1], FLOOR - 9), P3(O[i], FLOOR - 9)], [0, 1, 0], f, flat); // slopes down to the grass
  const own = { ...model, name: 'CABPORCH', mats: M.mats, pos: Float32Array.from(M.pos), uv: Float32Array.from(M.uv), idx: Uint32Array.from(M.idx), pmat: Uint16Array.from(M.pmat), solid: Uint8Array.from(M.solid), col: Uint32Array.from(M.col) }; delete own.nor; meshes.push(own);
  for (const p of inst.filter((q) => FIGURES.test(q.name) && -q.y > 6600 && -q.y < 6700 && -q.x > -6420 && -q.x < -6300)) inst.push({ ...p, x: p.x - dz, y: p.y - dx, z: p.z + dy, bore: true });
  return M.pmat.length; }
