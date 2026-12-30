import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, T = atlas.terrain; const F = () => Q.local('frontiermtns', [W.p.x, W.p.y, W.p.z]).map(Math.round); const gy = (x, z) => { const w = Q.world('frontiermtns', [x, 0, z]); return Math.round(T.height(w[0], w[2]) - Q.world('frontiermtns', [0, 0, 0])[1]); };
  const out = [];
  for (const z of [1700, 2000, 2600, 2800]) { await Q.stand('frontiermtns', [3900, gy(3900, z) + 6, z]); await Q.draw(800); const a = F(); const f = await Q.follow([[W.p.x, W.p.y, W.p.z], Q.world('frontiermtns', [2300, 0, z])], { frames: 9000 }); out.push('west z ' + z + ': ' + a + ' -> ' + f.r + ' ' + F() + ' zone ' + Q.pos().zone); }
  return out.join('\\n'); })()`));
await P.ev(`(async () => { const Q = window.Q; await Q.stand('lakeofillomen', [-4960, 225, 2513]); await Q.draw(3000); await Q.eye('lakeofillomen', [-4985, 233, 2505], [-5015, 229, 2513]); await Q.draw(3000); })()`); await P.shot('loi-chancellor');
P.done();
