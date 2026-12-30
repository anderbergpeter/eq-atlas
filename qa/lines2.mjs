import fs from 'node:fs';
const g = JSON.parse(fs.readFileSync(new URL('../atlas/data/gates.json', import.meta.url)));
for (const k of Object.keys(g)) if (/^(wakening,skyshrine|skyshrine,wakening|chardok,burningwood|burningwood,chardok)/.test(k)) console.log(k, JSON.stringify(g[k]));
