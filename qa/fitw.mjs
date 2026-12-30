// the joins the floors could not decide: lay the two zones' walls on each other (a cut at head height round the line)
import fs from 'node:fs'; import { tris } from './client.mjs';
const R = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url))), rows = R('./fit-rows.json'), fit = R('./fit.json');
const cache = new Map(), load = (z) => { if (!cache.has(z)) cache.set(z, tris(z)); return cache.get(z); };
const CELL = 2;
function cut(T, cx, cz, y, rad) { // cells (relative to cx,cz) where a wall crosses the height y
  const out = new Set();
  for (const t of T) { const lo = Math.min(t[0][1], t[1][1], t[2][1]), hi = Math.max(t[0][1], t[1][1], t[2][1]); if (y < lo || y > hi || hi - lo < 1) continue; if (Math.min(t[0][0], t[1][0], t[2][0]) > cx + rad || Math.max(t[0][0], t[1][0], t[2][0]) < cx - rad || Math.min(t[0][2], t[1][2], t[2][2]) > cz + rad || Math.max(t[0][2], t[1][2], t[2][2]) < cz - rad) continue;
    const p = []; for (let i = 0; i < 3; i++) { const a = t[i], b = t[(i + 1) % 3]; if ((a[1] - y) * (b[1] - y) < 0) { const k = (y - a[1]) / (b[1] - a[1]); p.push([a[0] + (b[0] - a[0]) * k, a[2] + (b[2] - a[2]) * k]); } } if (p.length < 2) continue;
    const l = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), n = Math.ceil(l / 1.5) || 1; for (let s = 0; s <= n; s++) { const x = p[0][0] + (p[1][0] - p[0][0]) * s / n - cx, z = p[0][1] + (p[1][1] - p[0][1]) * s / n - cz; if (Math.abs(x) <= rad && Math.abs(z) <= rad) out.add(Math.round(x / CELL) + ',' + Math.round(z / CELL)); } }
  return [...out].map((s) => s.split(',').map(Number));
}
const turn = (x, z, r) => [[x, z], [-z, x], [-x, -z], [z, -x]][r];
const res = [];
for (const v of rows.filter((v) => !v.gated && !v.exact)) {
  let best = null;
  for (const r of fit.filter((f) => (f.a === v.a && f.b === v.b) || (f.a === v.b && f.b === v.a))) {
    if (!r.pa) continue; const A = load(r.a), B = load(r.b);
    const RAD = 60, D = 100; // units
    for (const h of [6, 20]) {
      const wa = cut(A, r.pa[0], r.pa[2], r.pa[1] + h, RAD); if (wa.length < 25) continue;
      const all = cut(B, r.table[0], r.table[2], r.table[1] + h, RAD + D + 4); if (all.length < 25) continue;
      const near = new Set(); for (const [x, z] of all) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) near.add((x + i) * 4096 + z + j);
      const am = new Set(); for (const [x, z] of wa) for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) am.add((x + i) * 4096 + z + j);
      for (let rot = 0; rot < 4; rot++) { const rel = wa.map(([x, z]) => turn(x, z, rot));
        for (let dz = -D / CELL; dz <= D / CELL; dz++) for (let dx = -D / CELL; dx <= D / CELL; dx++) { let hit = 0; for (const [x, z] of rel) if (near.has((x + dx) * 4096 + z + dz)) hit++; const fa = hit / rel.length; if (fa < .75) continue;
          // and the other way: B's walls inside the same circle
          let n = 0, got = 0; for (const [x, z] of all) { const u = x - dx, w = z - dz; if (Math.abs(u) > RAD / CELL || Math.abs(w) > RAD / CELL) continue; n++; const [p, q] = turn(u, w, (4 - rot) % 4); if (am.has(p * 4096 + q)) got++; }
          const fb = n ? got / n : 0, s = 2 * fa * fb / (fa + fb || 1);
          if (!best || s > best.s + 1e-9) best = { s, rot: rot * 90, dx, dz, h, r, na: wa.length, others: [] }; if (best && s > best.s - .03 && s > .8) best.others.push([rot * 90, dx, dz]); } }
    }
  }
  if (!best) { console.log(v.key, 'no walls'); continue; }
  const { r } = best, spread = Math.max(0, ...best.others.map(([rt, x, z]) => (rt !== best.rot ? 999 : Math.hypot(x - best.dx, z - best.dz) * CELL)));
  const q = [r.table[0] + best.dx * CELL, r.table[2] + best.dz * CELL]; let want = [Math.round(r.pa[0] - q[0]), Math.round(r.pa[2] - q[1]), Math.round(r.pa[1] - r.table[1])]; if (r.a !== v.a) want = want.map((x) => -x);
  const off = v.have.map((x, i) => x - want[i]), out = { a: r.a, b: r.b, pa: r.pa, q: [q[0], r.table[1], q[1]].map(Math.round), h: best.h, key: v.key, s: +best.s.toFixed(2), spread: Math.round(spread), rot: best.rot, want, off, d: Math.round(Math.hypot(off[0], off[1])) }; res.push(out); console.log(JSON.stringify(out));
}
fs.writeFileSync(new URL('./fitw.json', import.meta.url), JSON.stringify(res));
