// every zone's place as the game joins them: exact where the two files share a corridor, else by the zone table; loops show where it does not close
import fs from 'node:fs';
const R = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url))), rows = R('./fit-rows.json'), places = R('../atlas/tools/eq/places.json'), ex = R('./exits.json'), gates = R('../atlas/data/gates.json');
const err = rows.filter((v) => v.exact).map((v) => Math.round(Math.hypot(v.want[0], v.want[1])));
const open = rows.filter((v) => !v.gated);
const kind = (z) => ex.z[z]?.kind, SURF = (v) => kind(v.a) === 'surface' && kind(v.b) === 'surface';
// tree: exact joins first, then joins by the table that agree with the atlas best; the Rathe Mountains - Feerrott join is left for last (the user's choice for the slack)
const slack = 'feerrott|rathemtn';
// the joins decided by the walls, checked by eye
const walls = R('./fitw.json'), good = new Set(['firiona|lakeofillomen', 'eastwastes|greatdivide', 'cabwest|lakeofillomen', 'swampofnohope|trakanon', 'cabwest|warslikswood', 'cabeast|fieldofbone', 'cauldron|unrest', 'lavastorm|nektulos', 'crushbone|gfaydark', 'lakerathe|southkarana', 'feerrott|rathemtn', 'dreadlands|karnor']);
for (const v of open) { const w = good.has(v.key) && walls.find((q) => q.key === v.key); if (w) { v.walls = true; v.want = w.want; v.off = w.off; v.dist = w.d; } }
// the builder's own verified rigid groups stay as they are
const RIGID = [[['freportw', 0, 0], ['freportn', 616, -640], ['freporte', 560, 528], ['ecommons', -2392, 0], ['commons', -9096, 0], ['nro', 1608, 6000], ['oasis', 1608, 10432], ['sro', 1608, 13880]], [['cabeast', 0, 0], ['cabwest', 0, 0]], [['qeynos', 0, 0], ['qeynos2', 440, -616]], [['felwithea', 0, 0], ['felwitheb', -112, -104]]];
const rigid = RIGID.flatMap((g) => g.slice(1).map((m) => ({ key: [g[0][0], m[0]].sort().join('|'), a: g[0][0], b: m[0], rigid: true, want: [m[1] - g[0][1], m[2] - g[0][2], places[m[0]][2] - places[g[0][0]][2]] })));
const order = [...rigid, ...open.filter((v) => v.exact), ...open.filter((v) => !v.exact && v.walls && v.key !== slack), ...open.filter((v) => !v.exact && !v.walls && v.key !== slack).sort((p, q) => p.dist - q.dist), ...open.filter((v) => v.key === slack)];
const parent = {}, find = (z) => (parent[z] === undefined || parent[z] === z ? (parent[z] = z) : (parent[z] = find(parent[z])));
const tree = [], loops = [];
for (const v of order) { const a = find(v.a), b = find(v.b); if (a === b) loops.push(v); else { parent[a] = b; tree.push(v); } }
const pos = {}; const comps = [];
for (const root of ['freportw', 'gfaydark', 'tox', 'fieldofbone', 'eastwastes', ...Object.keys(parent)]) { if (pos[root] || !places[root] || !(root in parent)) continue; pos[root] = [...places[root]]; const q = [root], comp = [root]; while (q.length) { const z = q.shift(); for (const v of tree) { const [o, s] = v.a === z ? [v.b, 1] : v.b === z ? [v.a, -1] : [null]; if (!o || pos[o]) continue; pos[o] = pos[z].map((x, i) => x + s * v.want[i]); q.push(o); comp.push(o); } } comps.push(comp); }
for (const c of comps) { console.log('## group from ' + c[0] + ' (' + c.length + ')'); for (const z of c) { const p = places[z]; const d = p ? pos[z].map((x, i) => Math.round(x - p[i])) : null; if (d && Math.hypot(...d) > 12) console.log(`${z}: ${pos[z].map((x) => Math.round(x * 10) / 10)} (move ${d})`); } }
console.log('## joins that do not close (distance left over)');
for (const v of loops) { if (!pos[v.a] || !pos[v.b]) continue; const gap = pos[v.b].map((x, i) => Math.round(x - pos[v.a][i] - v.want[i])); const d = Math.round(Math.hypot(gap[0], gap[1])); if (d > 40 || Math.abs(gap[2]) > 30) console.log(`${v.a}|${v.b} ${v.rigid ? 'RIGID' : v.exact ? 'EXACT' : v.walls ? 'WALLS' : 'table'} gap=${gap} d=${d}`); }
fs.writeFileSync(new URL('./proposed-places.json', import.meta.url), JSON.stringify(Object.fromEntries(Object.entries(pos).map(([z, p]) => [z, p.map((x) => Math.round(x * 10) / 10)])), null, 1));
