// Who is named in the quests but has no figure on the map? node atlas/named/tools/missing.mjs
// Run it whenever quests are added: everyone it lists needs an entry in named.json. The exit code is 1 while someone is missing.
import fs from 'node:fs';
const read = (f) => JSON.parse(fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8')), plain = (s) => s.toLowerCase().replace(/[`'´’]/g, ''); // as js/mobs.js has it
// these need none: who, zone -> why
const NONE = new Map(Object.entries({ 'faelin bloodbriar@burningwood': 'comes only for the last hand-in of the ranger epic, and nobody has written down where', 'guard chirven@freporte': 'the wiki doubts that it is on P99, and gives no place', 'a militia guard@freportw': 'the militia of that city stands there by name', 'a bixie@commons': 'the wiki names the zone but gives no place', 'a black wolf@commons': 'the wiki names the zone but gives no place', 'a spiderling@commons': 'the wiki names the zone but gives no place', 'orc centurion@nro': 'the wiki names the zone but gives no place', 'bronin higginsbot@rivervale': 'he stands in Misty Thicket; in Rivervale nobody has written down where', 'an aviak chick@butcher': 'the ones of Butcherblock are the krag chicks' }));
const have = new Set([...NONE.keys(), ...[...read('named/named.json').named, ...read('named/vendors.json').vendors].map((e) => plain(e.name) + '@' + e.zone)]), miss = new Map();
for (const q of read('data/quests.json')) for (const [zone, who] of Object.entries(q.who || {})) for (const name of Object.keys(who)) if (name && !have.has(plain(name) + '@' + zone)) miss.set(name + ', ' + zone, [...(miss.get(name + ', ' + zone) || []), q.id]);
for (const [who, quests] of [...miss].sort()) console.log(who.padEnd(44), quests.join(', '));
console.log(`${miss.size} of the people and monsters in the quests have no figure`); process.exitCode = miss.size ? 1 : 0;
