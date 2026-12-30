// all pairs (game left, atlas right) in sheets of eight, dungeon and city entrances first
import fs from 'node:fs'; import { spawnSync } from 'node:child_process';
const R = (p) => JSON.parse(fs.readFileSync(new URL(p, import.meta.url))), cams = R('./cams.json'), ex = R('./exits.json');
const rank = (c) => { const a = ex.z[c.a]?.kind, b = ex.z[c.b]?.kind; if (a === 'surface' && b === 'under') return 0; if (a === 'surface' && b === 'surface') return 2; if (a === 'under' && b === 'surface') return 1; return 3; };
const list = cams.filter((c) => fs.existsSync(new URL(`./pics/cmp/${c.key}-atlas.jpg`, import.meta.url))).sort((p, q) => rank(p) - rank(q));
const names = [];
for (let i = 0; i * 8 < list.length; i++) { const keys = list.slice(i * 8, i * 8 + 8).map((c) => c.key); const out = `s${String(i).padStart(2, '0')}.jpg`; spawnSync('node', ['../sheet2.mjs', out, '4', '400', '250', ...keys.flatMap((k) => [`cmp/${k}-game.png`, `cmp/${k}-atlas.jpg`])], { cwd: new URL('./pics/', import.meta.url), encoding: 'utf8' }); names.push(out); }
console.log(list.length, names.length, list.filter((c) => rank(c) === 0).length, list.filter((c) => rank(c) === 1).length, list.filter((c) => rank(c) === 2).length);
