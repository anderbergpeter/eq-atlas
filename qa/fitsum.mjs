import fs from 'node:fs';
const R = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url))), fit = R('./fit.json'), ex = R('./exits.json'), gates = R('../atlas/data/gates.json'), places = R('../atlas/tools/eq/places.json');
const kind = (z) => ex.z[z]?.kind || '?', gated = (a, b) => Object.keys(gates).some((k) => k.startsWith(a + ',' + b + ',') || k.startsWith(b + ',' + a + ','));
const best = new Map();
for (const r of fit) { if (r.err && !r.byTable) continue; if (!r.byTable) continue; const key = [r.a, r.b].sort().join('|'), flip = r.a > r.b;
  const exact = r.score >= .8 && r.spread <= 8 && r.rot === 0 && r.want;
  const want = exact ? r.want : r.byTable; if (!r.have) continue; const v = { key, a: flip ? r.b : r.a, b: flip ? r.a : r.b, exact: !!exact, score: r.score, rot: r.rot, spread: r.spread, want: want.map((x) => (flip ? -x : x)), have: r.have.map((x) => (flip ? -x : x)) };
  v.off = v.have.map((x, i) => x - v.want[i]); v.dist = Math.round(Math.hypot(v.off[0], v.off[1]));
  const list = best.get(key) || []; list.push(v); best.set(key, list); }
const rows = [...best.values()].map((l) => l.sort((p, q) => (q.exact - p.exact) || (q.score - p.score) || (p.dist - q.dist))[0]);
for (const v of rows) { v.kinds = kind(v.a) + '/' + kind(v.b); v.gated = gated(v.a, v.b); }
rows.sort((p, q) => q.dist - p.dist); fs.writeFileSync(new URL('./fit-rows.json', import.meta.url), JSON.stringify(rows));
const show = (title, f) => { const l = rows.filter(f); console.log('## ' + title + ' (' + l.length + ')'); for (const v of l) console.log(`${v.a}|${v.b} ${v.exact ? 'EXACT' : 'table'}${v.rot ? ' rot' + v.rot + ' s' + v.score + ' sp' + v.spread : ''} off=${v.off.join(',')} d=${v.dist} want=${v.want.join(',')}`); };
show('open seamless, exact, wrong by >12', (v) => !v.gated && v.exact && (v.dist > 12 || Math.abs(v.off[2]) > 8));
show('open seamless, exact, right', (v) => !v.gated && v.exact && v.dist <= 12 && Math.abs(v.off[2]) <= 8);
show('open seamless, not determined by geometry, >150 off by the zone table', (v) => !v.gated && !v.exact && v.dist > 150);
console.log('open seamless not determined and within 150:', rows.filter((v) => !v.gated && !v.exact && v.dist <= 150).map((v) => v.key + ':' + v.dist).join(' '));
console.log('gated (zoning) pairs', rows.filter((v) => v.gated).length, 'of which exact geometry fits', rows.filter((v) => v.gated && v.exact).length);
