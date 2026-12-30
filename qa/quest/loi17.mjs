import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(() => { const Q = window.Q, W = atlas.walk; window.L = () => Q.local('lakeofillomen', [W.p.x, W.p.y, W.p.z]).map(Math.round); window.walkTo = async (goal, cap) => { const log = []; for (let t = 0; t < 6; t++) { const p = await Q.plan(Q.world('lakeofillomen', goal), { D: 5, max: 150000, cap: cap && Q.world('lakeofillomen', [0, cap, 0])[1] }); const f = await Q.follow(p.path, {}); await Q.idle(); log.push((p.ok ? 'full' : 'short ' + p.short) + ' ' + f.r + ' @' + L() + (f.ev?.length ? ' ' + JSON.stringify(f.ev.slice(0, 2).map((e) => e.fell ? { fell: e.fell } : e.jump && { jump: e.jump })) : '')); if (Math.hypot(L()[0] - goal[0], L()[2] - goal[2]) < 25 || p.path.length < 3) break; } await Q.draw(2500); return log.join(' ; ') + ' | ground ' + W.ground; }; })()`);
await P.ev(`(async () => { await Q.stand('lakeofillomen', [-3252, 225, 1650]); await Q.draw(3000); })()`);
console.log('outside the north mouth', await P.ev('L().join()'), await P.ev('Q.pos().ground')); await P.ev(`(async () => { await Q.eye('lakeofillomen', [-3252, 215, 1640], [-3252, 185, 1760]); await Q.draw(2500); })()`); await P.shot('loi-mouth2');
await P.ev(`(async () => { await Q.stand('lakeofillomen', [-3252, 225, 1650]); await Q.draw(1500); })()`);
console.log('mouth -> hall', await P.ev(`walkTo([-4990, 225, 2513], 262)`));
console.log('hall -> mouth', await P.ev(`walkTo([-3252, 180, 1650], 262)`)); await P.shot('loi-mouth2-out');
P.done();
