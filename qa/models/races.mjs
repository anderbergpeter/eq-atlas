import fs from 'node:fs';
const J = (f) => JSON.parse(fs.readFileSync('atlas/named/' + f)); const all = [...J('named.json').named, ...J('vendors.json').vendors];
const m = {}; for (const e of all) { const o = (m[e.model] ??= { n: 0, r: {}, ex: [] }); o.n++; o.r[e.race] = (o.r[e.race] || 0) + 1; if (o.ex.length < 1) o.ex.push(e.id); }
for (const [k, o] of Object.entries(m).sort()) console.log(k, o.n, Object.entries(o.r).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([r]) => r).join('/'), o.ex[0]);
