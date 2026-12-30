// every fish on the public site: is there water over it where it lies
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const L = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => D[v.id] && /fish|piranha|shark|barracuda|swordfish|minnow/i.test(v.race + ' ' + v.id));
const only = ['a-minnow', 'a-piranha-freportn', 'chomper', 'a-large-piranha', 'a-koalindl', 'a-pond-sturgeon', 'a-pygmy-barracuda', 'a-stuffed-barracuda', 'a-royal-fish'];
L.splice(0, L.length, ...L.filter((v) => only.includes(v.id)));
console.log(L.length, 'fish again');
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go('');
const t0 = Date.now();
for (const v of L) {
  if (Date.now() - t0 > 540000) { console.log('time, stopped before', v.id); break; }
  const r = await P.ev(`(async () => { const m = atlas.mobs, e = m.list.find((x) => x.id === ${JSON.stringify(v.id)} && x.zone === ${JSON.stringify(v.zone)}) || m.list.find((x) => x.id === ${JSON.stringify(v.id)}); if (!e) return 'not listed'; m.go(e); let f; for (let i = 0; i < 80; i++) { await new Promise((s) => setTimeout(s, 250)); f = m.out.get(e); if (f && i > 12) break; } if (!f) return 'no figure'; await new Promise((s) => setTimeout(s, 3000)); const p = f.pos, K = atlas.walk; let w; for (let i = 0; i < 6; i++) { K.gather(p.x, p.z, 8); w = K.water(p); if (w > -1e8) break; await new Promise((s) => setTimeout(s, 700)); } const up = p.clone(); up.y += f.h; return w > -1e8 ? (w > 1e5 ? 'in a flooded zone' : 'water ' + (w - p.y - f.h).toFixed(1) + ' over its back') : 'DRY'; })()`);
  console.log(v.id, v.zone, v.race, r); await P.shot(`dry-${v.id}`);
}
P.done();
