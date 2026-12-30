// the pale wall top and its walls: find faces in a box
import { T, inst } from './erud-geo.mjs';
const box = [-300, 400, 1150, 1500];
const inb = (f) => f.V.some((p) => p[0] > box[0] && p[0] < box[1] && p[2] > box[2] && p[2] < box[3]);
const F = T.filter(inb); const by = {};
for (const f of F) { const [a, b, c] = f.V, u = b.map((v, i) => v - a[i]), v = c.map((q, i) => q - a[i]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; const flat = Math.abs(n[1] / l) > .7 ? 'flat' : 'wall'; const k = f.tex + ' ' + flat; const g = (by[k] ||= { n: 0, y0: 1e9, y1: -1e9, x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }); g.n++; for (const p of f.V) { g.x0 = Math.min(g.x0, p[0]); g.x1 = Math.max(g.x1, p[0]); g.y0 = Math.min(g.y0, p[1]); g.y1 = Math.max(g.y1, p[1]); g.z0 = Math.min(g.z0, p[2]); g.z1 = Math.max(g.z1, p[2]); } }
for (const [k, g] of Object.entries(by).sort((p, q) => q[1].n - p[1].n)) console.log(k, g.n, 'x', Math.round(g.x0), Math.round(g.x1), 'y', Math.round(g.y0), Math.round(g.y1), 'z', Math.round(g.z0), Math.round(g.z1));
console.log('objects', JSON.stringify(inst.filter((i) => i.x > box[0] && i.x < box[1] && i.z > box[2] && i.z < box[3]).map((i) => [i.n, i.x, i.y, i.z])).slice(0, 900));
