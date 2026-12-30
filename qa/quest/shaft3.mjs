import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(640, 360); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const [name, from, to] of [['left shaft', [105, -27, -1015], [95, 54, -1015]], ['right shaft', [273, -13, -1015], [283, 54, -1015]]]) console.log(name, await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('cabeast', ${JSON.stringify(from)}, { wait: 3000 }); await Q.frames(60); const at = Q.pos().local.map(Math.round).join(); const t = Q.world('cabeast', ${JSON.stringify(to)}); const r = await Q.go(t, { D: 3, max: 90000, tries: 4 }); return 'from ' + at + ': ' + r.r + ' at ' + Q.local('cabeast', [W.p.x, W.p.y, W.p.z]).map(Math.round).join(); })()`));
P.done();
