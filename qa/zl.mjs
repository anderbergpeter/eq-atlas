import { lines } from '../atlas/tools/eq/gates.mjs';
for (const z of ['highpass', 'eastkarana', 'kithicor']) for (const g of lines(z)) if (/NTP/.test(g.n)) console.log(z, g.n, 'box', g.b.map(Math.round).join(' '));
