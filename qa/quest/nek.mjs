// from the exits of the ravine out to people far inside both zones and back
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const L = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => D[v.id] && ['ecommons', 'nektulos'].includes(v.zone)).map((v) => [v.id, v.zone, D[v.id].slice(0, 3)]);
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(() => { const Q = window.Q, L = ${JSON.stringify(L)}, ex = { ecommons: [-17944, -22468], nektulos: [-18053, -22557] }; return Object.keys(ex).map((z) => { const l = L.filter((v) => v[1] === z).map((v) => { const w = Q.world(z, v[2]); return { id: v[0], w: w.map(Math.round), d: Math.round(Math.hypot(w[0] - ex[z][0], w[2] - ex[z][1])) }; }).sort((a, b) => a.d - b.d); return z + ': ' + l.slice(0, 8).map((q) => q.id + ' ' + q.w + ' (' + q.d + ')').join(' | '); }).join('\\n'); })()`));
P.done();
