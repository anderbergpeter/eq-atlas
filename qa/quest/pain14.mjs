import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, out = []; await Q.stand('paineel', [-470, -102, -640]); W.yaw = -Math.PI / 2; W._look(0); await Q.draw(2500);
  for (let z = -610; z >= -670; z -= 10) { let s = z + ' '; for (let x = -500; x <= -320; x += 12) { const w = Q.world('paineel', [x, -20, z]); W.gather(w[0], w[2], 16); const f = W.floor(w[0], w[2], w[1] + 40); s += f < -1e8 ? '    .' : String(Math.round(f - 16)).padStart(5); } out.push(s); }
  let t = []; for (let i = 0; i < 60; i++) { await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + 30, W.p.y, W.p.z]], { frames: 2 }); const q = Q.pos(); t.push(q.local.map(Math.round).join() + (q.ground ? 'g' : '')); if (q.zone !== 'paineel' || q.local[0] > -360) break; } out.push('holding forward: ' + t.join(' | '));
  for (const stopAt of [-440, -425, -405]) { await Q.stand('paineel', [-470, -102, -640]); for (let i = 0; i < 60 && Q.pos().local[0] < stopAt; i++) await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + 30, W.p.y, W.p.z]], { frames: 2 }); const r = Q.pos().local.map(Math.round).join(); await Q.frames(120); const q = Q.pos(); out.push('let go at ' + r + ' -> ' + q.zone + ' ' + q.local.map(Math.round) + (q.ground ? ' on ground' : ' in air')); }
  return out.join('\\n'); })()`));
P.done();
