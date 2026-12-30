import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 640, deviceScaleFactor: 1, mobile: false }); await P.go();
const added = process.argv[2].split(',');
const res = JSON.parse(await P.ev(`(async () => { const A = atlas, M = A.mobs, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)), out = [], t0 = Date.now();
  for (const id of ${JSON.stringify(added)}) { const e = M.list.find((x) => x.id === id); if (!e) { out.push([id, 'NOT IN LIST']); continue; } if (Date.now() - t0 > 380000) break; W.stop(); A.rig.setFree(false); await M.go(e); for (let k = 0; k < 120 && (A.busy || A.rig.anim); k++) await s(100); await s(1500); const f = M.out.get(e); if (!f) { out.push([id, e.zone, 'NOT OUT']); continue; } const p = f.pos; for (let k = 0; k < 300 && !W.gather(p.x, p.z, 8); k++) await s(10); const fl = W.floor(p.x, p.z, p.y + 3), land = W.land ? W.land(p.x, p.z, p.y) : -1e9, roof = W.over(p.x, p.z, p.y + 1)[0]; const g = Math.max(fl, land); out.push([id, e.zone, g < -1e8 ? 'no floor' : Math.round((p.y - g) * 10) / 10, Math.round((roof - p.y - f.h) * 10) / 10, Math.round(f.h * 10) / 10, W.water(p) > p.y + f.h ? 'under water' : '']); }
  return JSON.stringify(out); })()`));
console.log(res.map((r) => r.join(' ')).join('\n'));
P.done();
