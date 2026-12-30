import fs from 'node:fs';
import { page } from './lib.mjs';
const [zone, ...names] = process.argv.slice(2);
const P = await page(); if ((await P.ev('!!window.Q')) !== true) { await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8')); }
for (const n of names) {
  const rows = fs.readFileSync(`qa/quest/house-${zone}.jsonl`, 'utf8').trim().split('\n').map(JSON.parse); const s = rows.find((r) => r.name === n);
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, at = ${JSON.stringify(s.p)}, z = ${JSON.stringify(zone)};
    await Q.stand(z, at); const [X, Y, Z] = Q.world(z, at); const f = Q.local(z, [X, W.floor(X, Z, Y + 6), Z])[1], l = Q.local(z, [X, W.land(X, Z, Y), Z])[1];
    W.p.set(X, W.floor(X, Z, Y + 6) + .3, Z); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(30); const p = Q.pos(); W.yaw = 0; W.pitch = -.15; W._look(0); await Q.draw(2000);
    return { floor: f, land: l, endsAt: p.local }; })()`);
  console.log(n, JSON.stringify(s.p), JSON.stringify(r)); await P.shot(`h-${zone}-${n.split(' ')[0]}`);
}
P.done();
