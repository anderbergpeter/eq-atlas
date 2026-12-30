import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const id of ['a-drunkard', 'merchant-legweien', 'merchant-weaolanae', 'merchant-lanin', 'merchant-neaien', 'regren', 'merchant-kweili', 'gallin-woodwind', 'barkeep-manlawen', 'merchant-muvien', 'barkeep-uulianu', 'merchant-laedar', 'merchant-tananie']) {
  const r = await P.ev(`(async () => { const A = atlas, M = A.mobs, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = M.list.find((x) => x.id === '${id}'); W.stop(); A.rig.setFree(false); await M.go(e); for (let k = 0; k < 60 && (A.busy || A.rig.anim); k++) await s(100); await s(2500); const f = M.out.get(e), p = f?.pos || e.at; for (let k = 0; k < 300 && !W.gather(p.x, p.z, 8); k++) await s(10); const fl = W.floor(p.x, p.z, p.y + 3), roof = W.over(p.x, p.z, p.y + 1)[0]; return { out: !!f, local: Q.local('gfaydark', [p.x, p.y, p.z]).map(Math.round).join(), floor: fl < -1e8 ? 'none' : Math.round((p.y - fl) * 10) / 10, head: Math.round((roof - p.y) * 10) / 10, h: Math.round((f?.h || 0) * 10) / 10 }; })()`);
  console.log(id, JSON.stringify(r)); await P.shot('kel-' + id);
}
P.done();
