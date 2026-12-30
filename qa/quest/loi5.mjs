import { page } from './lib.mjs'; import fs from 'node:fs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const walk = async (name, goal, cap = 262) => { console.log(name, await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; const cap = Q.world('lakeofillomen', [0, ${cap}, 0])[1]; const out = []; let tries = 0;
  for (; tries < 5; tries++) { const p = await Q.plan(Q.world('lakeofillomen', ${JSON.stringify(goal)}), { D: 5, max: 150000, cap }); const f = await Q.follow(p.path, {}); await Q.idle(); const l = Q.pos().local; out.push((p.ok ? 'full' : 'short ' + p.short) + ' ' + f.r + ' @' + l.map(Math.round)); if (Math.hypot(l[0] - ${goal[0]}, l[2] - ${goal[2]}) < 25) break; if (p.path.length < 3) break; }
  await Q.draw(3500); const q = Q.pos(); return out.join(' ; ') + ' | zone ' + q.zone + ' ground ' + q.ground + ' loft ' + W.loft; })()`)); await P.shot('loi-' + name.replace(/ /g, '_')); };
await P.ev(`Q.stand('lakeofillomen', [-3370, 225, 2510])`);
await walk('yard to tunnel end', [-3855, 225, 2520]);
await walk('tunnel to hall', [-4990, 225, 2513]);
await walk('hall to western tunnel', [-4100, 225, 2500]);
await walk('tunnel back to yard', [-3370, 225, 2510]);
P.done();
