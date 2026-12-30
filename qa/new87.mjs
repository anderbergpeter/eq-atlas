import { execSync } from 'node:child_process';
const a = JSON.parse(execSync('git show 5c422ade~1:atlas/named/named.json', { maxBuffer: 1e8 })), b = JSON.parse(execSync('git show 5c422ade:atlas/named/named.json', { maxBuffer: 1e8 }));
const list = (x) => Array.isArray(x) ? x : x.named || x.mobs || Object.values(x).flat();
const old = new Set(list(a).map((e) => e.id || e.name)); const n = list(b).filter((e) => !old.has(e.id || e.name));
console.log(n.length, n.map((e) => `${e.name}@${e.zone}`).join('; '));
