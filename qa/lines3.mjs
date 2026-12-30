import { lines } from '../atlas/tools/eq/gates.mjs'; import fs from 'node:fs';
const P = JSON.parse(fs.readFileSync(new URL('../atlas/tools/eq/places.json', import.meta.url)));
const g = JSON.parse(fs.readFileSync(new URL('../atlas/data/gates.json', import.meta.url)));
for (const z of ['wakening', 'chardok']) { console.log(z, 'place', JSON.stringify(P[z])); console.log(JSON.stringify(lines(z)).slice(0, 1500)); }
