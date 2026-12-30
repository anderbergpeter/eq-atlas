// retest: the minnow of North Freeport and the pygmy barracuda of East Cabilis in the water; no branch before Queen Klaknak
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json')), L = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const [id, z] of [['a-minnow', 'freportn'], ['a-pygmy-barracuda', 'cabeast']]) { const k = Object.keys(D).find((k) => k === id || k === id.replace(/^a-/, '')) || Object.keys(D).find((k) => k.endsWith(id.replace(/^a-/, ''))); if (!k) { console.log(id, 'not found'); continue; } const l = D[k].slice(0, 3); console.log(k, JSON.stringify(l), await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('${z}', ${JSON.stringify(l)}, { wait: 5000 }); await Q.frames(60); const p = Q.world('${z}', ${JSON.stringify(l)}), y0 = p[1] - ${l[1]}; while (!W.gather(p[0], p[2], 10)); const v = W.p.clone(); v.set(...p); const w = W.water(v); return 'water surface ' + (w < -1e8 ? 'none' : Math.round(w - y0)) + ', floor ' + Math.round(W.floor(p[0], p[2], p[1] + 2) - y0); })()`)); }
await P.go('#n=queen-klaknak'); await P.sleep(14000); await P.shot('klaknak');
P.done();
