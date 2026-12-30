import fs from 'node:fs'; import { execSync } from 'node:child_process';
const get = (rev, f) => { const j = JSON.parse(execSync(`git show ${rev}:atlas/named/${f}`, { maxBuffer: 1e8 })); return Array.isArray(j) ? j : j.list || j.mobs || j.vendors || Object.values(j).flat(); };
const added = [], moved = [];
for (const f of ['named.json', 'vendors.json']) { const old = new Map(get('716ba963', f).map((e) => [e.id, JSON.stringify(e.loc)])); for (const e of get('cb329c47', f)) { if (!old.has(e.id)) added.push([e.id, e.zone, e.race, f]); else if (old.get(e.id) !== JSON.stringify(e.loc)) moved.push([e.id, e.zone, e.race]); } }
const now = [...get('cb329c47', 'named.json'), ...get('cb329c47', 'vendors.json')];
const ogres = now.filter((e) => /ogre/i.test(e.race || ''));
fs.writeFileSync('qa/quest/ids122.json', JSON.stringify({ added, moved, ogres: ogres.map((e) => [e.id, e.zone]) }));
const by = (l) => { const o = {}; for (const e of l) o[e[1]] = (o[e[1]] || 0) + 1; return JSON.stringify(o); };
console.log('added', added.length, by(added)); console.log('moved', moved.length, by(moved)); console.log('ogres', ogres.length, by(ogres.map((e) => [e.id, e.zone])));
