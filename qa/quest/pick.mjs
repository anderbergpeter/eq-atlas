import fs from 'node:fs';
const J = (f) => JSON.parse(fs.readFileSync(f));
const I = J('qa/quest/pics/orig-index.json'), D = J('atlas/data/named.json'), Zr = J('atlas/data/zones.json');
const Z = new Map(Object.entries(Zr.zones));
const all = [...J('atlas/named/vendors.json').vendors, ...J('atlas/named/named.json').named].filter((v) => D[v.id] && I.who[v.id] && I.bodies[I.who[v.id][0]] && v.zone !== 'gfaydark');
const cont = (v) => Z.get(v.zone)?.cont || '?';
const WANT = { antonica: 11, odus: 4, faydwer: 6, kunark: 7, velious: 7, planes: 5 };
const used = new Set(), zones = new Set(), pick = [];
// one of each body, robes where there are some, no zone twice
let h = 7; const rnd = () => (h = (h * 48271) % 2147483647) / 2147483647;
const pool = all.map((v) => [rnd() - (I.who[v.id][1] >= 10 && I.who[v.id][1] <= 16 ? .25 : 0), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
for (const [c, n] of Object.entries(WANT)) { let got = 0; for (const strict of [true, false]) for (const v of pool) { if (got >= n) break; const body = I.who[v.id][0]; if (!cont(v).toLowerCase().startsWith(c.slice(0, 5)) || zones.has(v.zone) || used.has(strict ? body : body + I.who[v.id][1])) continue; used.add(body); used.add(body + I.who[v.id][1]); zones.add(v.zone); pick.push({ id: v.id, zone: v.zone, race: v.race, cls: v.class, body, dress: I.who[v.id][1], cont: cont(v) }); got++; } if (got < n) console.log('only', got, 'for', c); }
console.log([...new Set(all.map(cont))].join(','));
console.log(pick.length, pick.map((p) => `${p.id}[${p.zone} ${p.race}/${p.cls} ${p.body}${p.dress}]`).join(' '));
fs.writeFileSync('qa/quest/pics/pick.json', JSON.stringify(pick));
