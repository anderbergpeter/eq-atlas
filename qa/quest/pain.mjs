import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, A = atlas; await Q.stand('paineel', [-470, 0, -640]); const W = A.walk; const e = W._exits().find((e) => e.a === 'paineel' && e.b === 'paineel'); return JSON.stringify({ gates: e.gates.map((g) => ({ box: g.box && [...Q.local('paineel', g.box.slice(0, 3)), ...Q.local('paineel', g.box.slice(3))].map(Math.round), to: g.to && g.to.map((v) => Math.round(v)), keys: Object.keys(g).join() })) }); })()`));
await P.shot('pain-start'); P.done();
