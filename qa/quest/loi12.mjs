import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(() => { const Q = window.Q, W = atlas.walk; window.L = () => Q.local('lakeofillomen', [W.p.x, W.p.y, W.p.z]).map(Math.round); window.leg = async (p) => { await Q.draw(600); const f = await Q.follow([[W.p.x, W.p.y, W.p.z], Q.world('lakeofillomen', p)], { frames: 900 }); return p[0] + ',' + p[2] + (f.r === 'there' ? ' ok' : ' ' + f.r + ' @' + L()); }; })()`);
for (let n = 0; n < 2; n++) console.log('round', n + 1, await P.ev(`(async () => { const out = []; await Q.stand('lakeofillomen', [-3370, 225, 2510]); await Q.draw(2500);
  for (const p of [[-3320, 225, 2505], [-3300, 225, 2482], [-3380, 225, 2482], [-3500, 225, 2490], [-3600, 225, 2505], [-3700, 225, 2520], [-3855, 225, 2520], [-3700, 225, 2520], [-3600, 225, 2505], [-3500, 225, 2490], [-3380, 225, 2482], [-3300, 225, 2482], [-3320, 225, 2505], [-3370, 225, 2510]]) out.push(await leg(p)); return out.join(' ; ') + ' | end ' + L() + ' ground ' + atlas.walk.ground; })()`));
await P.ev('Q.draw(2500)'); await P.shot('loi-round');
P.done();
