import { T } from './erud-geo.mjs';
const B = {};
for (const f of T) { if (!/cityflr/.test(f.tex)) continue; const c = [0, 1, 2].map((k) => (f.V[0][k] + f.V[1][k] + f.V[2][k]) / 3); if (c[0] < 100 || c[0] > 360 || c[2] < 1180 || c[2] > 1600) continue; const k = Math.floor(c[2] / 40) * 40; const g = (B[k] ||= { x0: 1e9, x1: -1e9, y0: 1e9, y1: -1e9, n: 0 }); g.n++; for (const p of f.V) { g.x0 = Math.min(g.x0, p[0]); g.x1 = Math.max(g.x1, p[0]); g.y0 = Math.min(g.y0, p[1]); g.y1 = Math.max(g.y1, p[1]); } }
for (const [z, g] of Object.entries(B).sort((a, b) => a[0] - b[0])) console.log('z', z, 'x', Math.round(g.x0), Math.round(g.x1), 'y', Math.round(g.y0), Math.round(g.y1), 'faces', g.n);
