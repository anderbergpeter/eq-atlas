import { execSync } from 'node:child_process';
const at = (r) => JSON.parse(execSync(`git show ${r}:atlas/named/named.json`, { maxBuffer: 1e8 })); const list = (x) => Array.isArray(x) ? x : x.named || x.mobs || Object.values(x).flat();
const old = new Set(list(at('1c03789a~1')).map((e) => e.id || e.zone + e.name)); const n = list(at('1c03789a')).filter((e) => !old.has(e.id || e.zone + e.name));
console.log(n.length, n.map((e) => `${e.zone}:${e.name}`).join('; '));
