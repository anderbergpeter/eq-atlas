import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const z0 of [-640, -634, -646]) console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, out = ['start z ${z0}']; await Q.stand('paineel', [-470, -102, ${z0}]); let last = Q.pos().local, lastG = null;
  for (let i = 0; i < 400; i++) { await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + 30, W.p.y, W.p.z]], { frames: 4 }); const q = Q.pos().local; if (q[1] > last[1] + 8 || q[1] < last[1] - 4) out.push(last.map(Math.round) + ' => ' + q.map(Math.round)); if (W.ground) lastG = q; last = q; if (q[1] < -300) break; }
  out.push('last on ground ' + lastG.map(Math.round) + ', end ' + last.map(Math.round)); return out.slice(0, 14).join('\\n'); })()`));
P.done();
