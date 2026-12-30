import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, out = [];
  await Q.stand('paineel', [-657, -42, -1107]); for (const p of [[-685, -42, -1102], [-685, -42, -1059], [-658, -42, -1059], [-658, -41, -1074]]) { const f = await Q.follow([[W.p.x, W.p.y, W.p.z], Q.world('paineel', p)], { frames: 900 }); await Q.idle(); await Q.draw(1000); out.push('after observatory: ' + p.join() + ' -> ' + f.r + ' ' + Q.pos().local.map(Math.round)); }
  for (const [n, dx, dz] of [['+x', 1, 0], ['-x', -1, 0], ['+z', 0, 1], ['-z', 0, -1]]) { await Q.stand('paineel', [-470, -102, -640]); const y0 = Q.pos().local[1]; let top = y0; for (let i = 0; i < 40; i++) { const f = await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + dx * 30, W.p.y, W.p.z + dz * 30]], { frames: 45 }); top = Math.max(top, Q.pos().local[1]); if (f.r === 'zoned') break; } out.push('shaft ' + n + ': from y ' + y0 + ' highest ' + top + ' ends ' + Q.pos().local.map(Math.round)); }
  return out.join('\\n'); })()`));
P.done();
