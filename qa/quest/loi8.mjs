import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, out = []; const L = () => Q.local('lakeofillomen', [W.p.x, W.p.y, W.p.z]).map(Math.round);
  for (const z of [2455, 2465, 2475, 2482, 2490, 2500, 2510, 2520, 2535, 2550]) { await Q.stand('lakeofillomen', [-3350, 225, z]); const a = L(); const f = await Q.follow([[W.p.x, W.p.y, W.p.z], Q.world('lakeofillomen', [-3470, 225, z])], { frames: 500 }); out.push('lane z ' + z + ': start ' + a + ' -> ' + f.r + ' ' + L()); }
  return out.join('\\n'); })()`));
await P.ev(`(async () => { await Q.stand('lakeofillomen', [-3350, 225, 2490]); atlas.walk.yaw = Math.PI / 2; atlas.walk.pitch = -.12; atlas.walk._look(0); await Q.draw(3500); })()`); await P.shot('loi-gate');
await P.ev(`(async () => { await Q.eye('lakeofillomen', [-3300, 265, 2560], [-3420, 225, 2485]); await Q.draw(3500); })()`); await P.shot('loi-gate-above');
P.done();
