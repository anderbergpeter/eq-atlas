import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, out = [];
  const climb = async () => { await Q.stand('paineel', [-470, -102, -640]); let n = 0; for (; n < 200; n++) { const q = Q.pos(); if (q.zone !== 'paineel' || (q.local[1] > -30 && q.ground)) break; await Q.follow([[W.p.x, W.p.y, W.p.z], [W.p.x + 30, W.p.y, W.p.z]], { frames: 2 }); } await Q.frames(30); return Q.pos(); };
  let q = await climb(); out.push('climbed, let go: ' + q.local.map(Math.round) + (q.ground ? ' ground' : ' air'));
  const g = await Q.go(Q.world('paineel', [100, 16, -905]), { D: 4, max: 120000 }); await Q.idle(); q = Q.pos(); out.push('to the upper town: ' + JSON.stringify({ r: g.r, left: g.left, dy: g.dy, now: [q.zone, ...q.local.map(Math.round)], ends: (g.log || []).map((l) => (l.plan || 'nopath') + ':' + (l.r || l.noPath) + (l.at?.local ? '@' + l.at.local.map(Math.round) : '')) }));
  return out.join('\\n'); })()`));
await P.shot('pain-up3'); P.done();
