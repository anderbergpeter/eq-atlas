import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, out = []; await Q.stand('paineel', [-470, -102, -640]);
  for (let i = 0; i < 200 && Q.pos().local[0] < -416; i++) await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + 30, W.p.y, W.p.z]], { frames: 2 }); await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x, W.p.y, W.p.z]], { frames: 20 }); out.push('climbed to ' + Q.pos().local.map(Math.round));
  const g = await Q.go(Q.world('paineel', [100, 16, -905]), { D: 5, max: 120000 }); await Q.idle(); const q = Q.pos(); out.push(JSON.stringify({ r: g.r, left: g.left, dy: g.dy, now: [q.zone, ...q.local.map(Math.round)], ends: (g.log || []).map((l) => (l.plan || 'nopath') + ':' + (l.r || l.noPath) + (l.at?.local ? '@' + l.at.local.map(Math.round) : '')) })); return out.join('\\n'); })()`));
await P.shot('pain-up'); P.done();
