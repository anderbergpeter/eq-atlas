import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, cap = Q.world('lakeofillomen', [0, 262, 0])[1]; const L = () => Q.local('lakeofillomen', [W.p.x, W.p.y, W.p.z]).map(Math.round); const leg = async (x, z) => (await Q.follow([[W.p.x, W.p.y, W.p.z], Q.world('lakeofillomen', [x, 225, z])], { frames: 700 })).r; const out = [];
  await Q.stand('lakeofillomen', [-3370, 225, 2510]); await Q.draw(2500);
  for (let t = 0; t < 5 && L()[0] > -3700; t++) { const p = await Q.plan(Q.world('lakeofillomen', [-3855, 225, 2520]), { D: 5, max: 150000, cap }); await Q.follow(p.path, {}); }
  out.push('inside @' + L());
  for (const z of [2466, 2472, 2476, 2482, 2490, 2500, 2512, 2524, 2536]) { if (L()[0] > -3470) { for (let t = 0; t < 4 && L()[0] > -3600; t++) { const p = await Q.plan(Q.world('lakeofillomen', [-3700, 225, 2515]), { D: 5, max: 150000, cap }); await Q.follow(p.path, {}); } }
    await leg(-3500, 2495); await leg(-3465, z); const a = L(); const r = await leg(-3300, z); out.push('lane ' + z + ': from ' + a[0] + ',' + a[2] + ' -> ' + r + ' @' + L()); }
  return out.join('\\n'); })()`));
P.done();
