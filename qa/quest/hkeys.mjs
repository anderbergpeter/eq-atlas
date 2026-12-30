import fs from 'node:fs'; import { page } from './lib.mjs';
const [zone, ...names] = process.argv.slice(2); const P = await page();
const rows = fs.readFileSync(`qa/quest/house-${zone}.jsonl`, 'utf8').trim().split('\n').map(JSON.parse);
for (const n of names) {
  const s = rows.find((r) => r.name === n);
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, at = ${JSON.stringify(s.p)}, z = ${JSON.stringify(zone)}; const out = [];
    for (let k = 0; k < 8; k++) { await Q.stand(z, at, { wait: k ? 100 : 2000 }); const [X, Y, Z] = Q.world(z, at); let f = W.floor(X, Z, Y + 6); if (f < Y - 30) f = W.land(X, Z, Y); W.p.set(X, f + .3, Z); W.v.set(0, 0, 0); W.safe = W.p.clone(); await Q.frames(15);
      W.yaw = k * Math.PI / 4; await Q.frames(200, ['KeyW']); const l = Q.local(z, [W.p.x, W.p.y, W.p.z]); out.push([Math.round(Math.hypot(l[0] - at[0], l[2] - at[2])), Math.round(l[1])]); }
    return out; })()`);
  console.log(n, JSON.stringify(s.p), 'dist,y per 45deg', JSON.stringify(r));
}
P.done();
