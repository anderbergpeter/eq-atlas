import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(() => { const Q = window.Q, W = atlas.walk; window.L = () => Q.local('lakeofillomen', [W.p.x, W.p.y, W.p.z]).map(Math.round); window.leg = async (p) => { await Q.draw(300); const f = await Q.follow([[W.p.x, W.p.y, W.p.z], Q.world('lakeofillomen', p)], { frames: 900 }); return f.r; }; })()`);
console.log(await P.ev(`(async () => { const out = []; await Q.stand('lakeofillomen', [-3370, 225, 2510]); await Q.draw(2500);
  for (const p of [[-3320, 225, 2505], [-3300, 225, 2482], [-3380, 225, 2482]]) await leg(p);
  for (const z of [2448, 2458, 2468, 2478, 2486, 2496, 2506, 2516, 2526, 2536, 2546, 2556, 2566]) { await leg([-3375, 225, z]); const a = L(); const r = await leg([-3470, 225, z]); out.push('z ' + z + ': ' + a[0] + ',' + a[2] + ' -> ' + L() + ' ' + r); if (L()[0] < -3450) break; }
  return out.join('\\n'); })()`));
for (const [name, from, to] of [['blockW', [-3380, 231, 2493], [-3480, 231, 2493]], ['blockN', [-3360, 236, 2460], [-3420, 225, 2510]]]) { await P.ev(`(async () => { await Q.eye('lakeofillomen', ${JSON.stringify(from)}, ${JSON.stringify(to)}); await Q.draw(2500); })()`); await P.shot('loi-' + name); }
P.done();
