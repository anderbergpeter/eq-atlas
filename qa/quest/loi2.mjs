import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const [name, start, goal] of [['yard to hall', [-3370, 225, 2510], [-4990, 225, 2513]], ['hall back to yard', null, [-3370, 225, 2510]]]) {
  console.log(name, await P.ev(`(async () => { const Q = window.Q; ${start ? `await Q.stand('lakeofillomen', ${JSON.stringify(start)});` : ''} const from = Q.pos().local.map(Math.round); const g = await Q.go(Q.world('lakeofillomen', ${JSON.stringify(goal)}), { D: 6, max: 150000 }); await Q.idle(); await Q.draw(3000); const q = Q.pos(); return JSON.stringify({ from, r: g.r, left: g.left, dy: g.dy, total: g.total, now: [q.zone, ...q.local.map(Math.round)], ground: q.ground, ends: (g.log || []).map((l) => (l.plan || 'nopath') + ':' + (l.r || l.noPath) + (l.at?.local ? '@' + l.at.local.map(Math.round) : '')) }); })()`));
  await P.shot('loi-' + name.replace(/ /g, '_'));
}
P.done();
