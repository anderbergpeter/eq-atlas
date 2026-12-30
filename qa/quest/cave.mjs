import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'qrg', A = window.atlas; const out = [];
  await Q.stand(z, [25, 0, -145]); out.push(['pool', Q.pos().local.map(Math.round), Q.pos().swim]);
  for (const [x, zz] of [[146, -234], [354, -230], [438, -154], [518, -138], [350, -470], [162, -570]]) { const [X, , Z] = Q.world(z, [x, 0, zz]); await Q.gather(X, Z, 6); const Y = A.W.zones[z].y; const floors = []; for (const h of [10, -4, -18, -32, -46]) { const f = W.floor(X, Z, Y + h) - Y; if (f > -500 && !floors.includes(Math.round(f))) floors.push(Math.round(f)); } out.push([x, zz, floors, Math.round(W.land(X, Z, Y) - Y)]); }
  return out; })()`);
for (const l of r) console.log(JSON.stringify(l)); P.done();
