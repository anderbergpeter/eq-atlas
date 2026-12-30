import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const id of ['goblin-runner', 'lil-honeybugger', 'lil-honeybugger']) {
  console.log(id, await P.ev(`(async () => { const A = atlas, M = A.mobs, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = M.list.find((x) => x.id === '${id}'); W.stop(); A.rig.setFree(false); await M.go(e); for (let k = 0; k < 120 && (A.busy || A.rig.anim); k++) await s(100); await s(7000); const f = M.out.get(e), p = f.pos; return JSON.stringify({ z: e.zone, loc: e.loc, y: p.y, land: W.land(p.x, p.z, p.y), floor: W.floor(p.x, p.z, p.y + 3), floor8: W.floor(p.x, p.z, p.y - .5), water: W.water(p) }); })()`)); await P.shot('g-' + id);
}
P.done();
