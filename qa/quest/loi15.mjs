import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; const L = () => Q.local('lakeofillomen', [W.p.x, W.p.y, W.p.z]).map(Math.round); const out = [];
  await Q.stand('lakeofillomen', [-3350, 225, 2475]); await Q.draw(3000);
  for (let z = 2436; z <= 2564; z += 8) { await Q.stand('lakeofillomen', [-3350, 225, z]); await Q.draw(200); const a = L(); const f = await Q.follow([[W.p.x, W.p.y, W.p.z], Q.world('lakeofillomen', [-3470, 225, z])], { frames: 600 }); out.push('z' + z + (Math.abs(a[2] - z) > 3 || a[1] > 232 ? '(start ' + a + ')' : '') + ' ' + (f.r === 'there' ? 'ok' : f.r + '@' + L())); }
  return out.join(' ; '); })()`));
for (const [name, from, to] of [['ramp1', [-3330, 262, 2420], [-3420, 230, 2500]], ['ramp2', [-3372, 232, 2488], [-3450, 232, 2488]], ['ramp3', [-3372, 232, 2468], [-3450, 232, 2468]]]) { await P.ev(`(async () => { await Q.eye('lakeofillomen', ${JSON.stringify(from)}, ${JSON.stringify(to)}); await Q.draw(2500); })()`); await P.shot('loi-' + name); }
P.done();
