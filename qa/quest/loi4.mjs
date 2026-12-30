import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('lakeofillomen', [-3370, 225, 2510]); const cap = Q.world('lakeofillomen', [0, 262, 0])[1]; const out = [];
  const p = await Q.plan(Q.world('lakeofillomen', [-4990, 225, 2513]), { D: 5, max: 150000, cap }); window.__path = p.path; const L = p.path.map((w) => Q.local('lakeofillomen', w).map(Math.round)); out.push(JSON.stringify({ ok: p.ok, short: p.short, n: L.length, end: L.at(-1), path: L.filter((_, i) => i % 10 === 0).map((a) => a.join(' ')) }));
  const xs = Q.reached.map(([x, y, z]) => Q.local('lakeofillomen', [x, y, z])); const mm = (i) => [Math.round(Math.min(...xs.map((v) => v[i]))), Math.round(Math.max(...xs.map((v) => v[i])))]; out.push('reached ' + xs.length + ' x ' + mm(0) + ' y ' + mm(1) + ' z ' + mm(2)); return out.join('\\n'); })()`));
P.done();
