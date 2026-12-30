import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(() => { const Q = window.Q; return JSON.stringify(atlas.mobs.list.filter((e) => e.zone === 'paineel' && e.at).map((e) => [e.id, ...Q.local('paineel', [e.at.x, e.at.y, e.at.z]).map(Math.round)]).sort((a, b) => b[2] - a[2]).filter((_, i) => i % 4 === 0)); })()`));
P.done();
