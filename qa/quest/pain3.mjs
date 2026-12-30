import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const G1 = [-525, -120, -913], G2 = [-543, -78, -959], G3 = [-756, -80, -879], G4 = [-658, -40, -1074], G5 = [-658, -40, -1082], G6 = [-217, 44, -483];
const legs = [['shaft to pool plate', [-470, -102, -640], G1], ['lower streets to yard plate', null, G3], ['yard to observatory plate', null, G5], ['observatory back', null, G6], ['yard back to streets', null, G4], ['streets back to pool', null, G2], ['pool back to the shaft foot', null, [-470, -102, -640]]];
for (const [name, start, goal] of legs) {
  const r = await P.ev(`(async () => { const Q = window.Q; ${start ? `await Q.stand('paineel', ${JSON.stringify(start)});` : ''} const from = Q.pos().local; const g = await Q.go(Q.world('paineel', ${JSON.stringify(goal)}), { D: 5, max: 90000 }); await Q.idle(); await Q.draw(2500); const o = { from, r: g.r, left: g.left, dy: g.dy, now: Q.pos().local }; if (g.r === 'failed') o.log = JSON.stringify(g.log).slice(0, 600); return JSON.stringify(o); })()`);
  console.log(name, r); await P.shot('pain-' + name.replace(/ /g, '_'));
}
P.done();
