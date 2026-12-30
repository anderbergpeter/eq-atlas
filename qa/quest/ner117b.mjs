import { page } from './lib.mjs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go();
for (const id of ['cannix', 'goblin-runner', 'a-barbed-bone-skeleton-unrest', 'a-skeletal-monk-unrest', 'noxhil-v-sek', 'giz-dinree', 'lil-honeybugger', 'quester-dunden', 'a-samhain', 'crusader-swiftmoon']) {
  const r = await P.ev(`(async () => { const A = atlas, M = A.mobs, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = M.list.find((x) => x.id === '${id}'); W.stop(); A.rig.setFree(false); await M.go(e); for (let k = 0; k < 120 && (A.busy || A.rig.anim); k++) await s(100); await s(6000); const f = M.out.get(e); if (!f) return 'NOT OUT ' + JSON.stringify([e.loc, e.open, e.low]); const p = f.pos; for (let k = 0; k < 300 && !W.gather(p.x, p.z, 8); k++) await s(10); const g = Math.max(W.floor(p.x, p.z, p.y + 3), W.land(p.x, p.z, p.y)); return g < -1e8 ? 'no floor' : (p.y - g).toFixed(1); })()`);
  console.log(id, r); await P.shot('n117-' + id);
}
P.done();
