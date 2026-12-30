import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, out = [];
  const up = async () => { await Q.stand('paineel', [-470, -102, -640]); for (let i = 0; i < 200 && Q.pos().local[0] < -416; i++) await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + 30, W.p.y, W.p.z]], { frames: 2 }); };
  for (const [n, dx, dz] of [['+z', 0, 1], ['-z', 0, -1], ['+x+z', 1, 1], ['+x-z', 1, -1], ['-x', -1, 0]]) { await up(); const a = Q.pos().local.map(Math.round); for (let i = 0; i < 12; i++) { await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + dx * 20, W.p.y, W.p.z + dz * 20]], { frames: 10 }); if (Q.zoneHere() !== 'paineel') break; } const q = Q.pos(); out.push(n + ' from ' + a + ' -> ' + q.zone + ' ' + q.local.map(Math.round) + (q.ground ? ' on ground' : ' in air')); }
  await up(); await Q.draw(2000); W.yaw = -Math.PI / 2; W.pitch = -.1; W._look(0); await Q.draw(3000); return out.join('\\n'); })()`));
await P.shot('pain-up2'); P.done();
