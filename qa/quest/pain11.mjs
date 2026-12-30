import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const [name, start, goal] of [['upper town (Duriek) down to the shaft foot', [100, 16, -905], [-470, -102, -640]], ['shaft foot up to the upper town', [-470, -102, -640], [100, 16, -905]]]) {
  console.log(name, await P.ev(`(async () => { const Q = window.Q; await Q.stand('paineel', ${JSON.stringify(start)}); const from = Q.pos().local.map(Math.round); const g = await Q.go(Q.world('paineel', ${JSON.stringify(goal)}), { D: 5, max: 120000, drop: 90 }); await Q.idle(); const q = Q.pos(); return JSON.stringify({ from, r: g.r, left: g.left, dy: g.dy, now: [q.zone, ...q.local.map(Math.round)], ends: (g.log || []).map((l) => (l.plan || 'nopath') + ':' + (l.r || l.noPath) + (l.at?.local ? '@' + l.at.local.map(Math.round) : '')) }); })()`));
}
P.done();
