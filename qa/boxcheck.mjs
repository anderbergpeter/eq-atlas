// every box of gates.json against the zone lines of the game's own file
import { lines } from '../atlas/tools/eq/gates.mjs'; import fs from 'node:fs';
const P = JSON.parse(fs.readFileSync(new URL('../atlas/tools/eq/places.json', import.meta.url)));
const g = JSON.parse(fs.readFileSync(new URL('../atlas/data/gates.json', import.meta.url)));
const cache = {}; let ok = 0, n = 0; const bad = [];
for (const [key, list] of Object.entries(g)) { const [a, b] = key.split(','); const p = P[a]; if (!p) continue; const L = cache[a] ||= lines(a);
  for (const o of list) { if (!o.box) continue; n++; const B = [o.box[0] - p[0], o.box[1] - p[2], o.box[2] - p[1], o.box[3] - p[0], o.box[4] - p[2], o.box[5] - p[1]];
    const c = [0, 1, 2].map((k) => (B[k] + B[k + 3]) / 2); let best = 1e9, bl = null; for (const l of L) { const d = Math.hypot(...[0, 1, 2].map((k) => Math.max(l.b[k] - c[k], 0, c[k] - l.b[k + 3]))); if (d < best) { best = d; bl = l.b; } }
    if (best < 8) ok++; else bad.push(`${a}>${b} box ${c.map(Math.round)} nearest game line ${bl ? bl.map(Math.round) : 'none'} off ${Math.round(best)}`); } }
console.log(`${ok} of ${n} boxes sit on a game line`); console.log(bad.join('\n'));
