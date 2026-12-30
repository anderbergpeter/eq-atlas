import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, cap = Q.world('lakeofillomen', [0, 262, 0])[1]; const L = () => Q.local('lakeofillomen', [W.p.x, W.p.y, W.p.z]).map(Math.round); const out = []; await Q.stand('lakeofillomen', [-3370, 225, 2510]); await Q.draw(2500);
  for (let t = 0; t < 5 && L()[0] > -3500; t++) { const p = await Q.plan(Q.world('lakeofillomen', [-3855, 225, 2520]), { D: 5, max: 150000, cap }); const trail = []; let n = 0, last = ''; const f = await Q.follow(p.path, { step: () => { if (n++ % 12 === 0) { const l = L(); if (l[0] > -3600) trail.push(l.join(' ') + (W.ground ? '' : ' a')); } } }); out.push('try ' + t + ' ' + f.r + ' @' + L() + ' loft ' + W.loft + '\\n  ' + trail.join(' | ')); }
  return out.join('\\n'); })()`));
P.done();
