import { page } from './lib.mjs';
const P = await page();
for (const at of JSON.parse(process.argv[2])) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'skyfire', at = ${JSON.stringify(at)}; const out = [];
    for (let k = 0; k < 8; k++) { await Q.stand(z, at, { wait: k ? 100 : 3000 }); const yaw = k * Math.PI / 4; let top = -1e9; for (let i = 0; i < 80; i++) { W.yaw = yaw + [0, 0, 0, .8, 0, -.8][i % 6]; await Q.frames(10, i % 4 === 3 ? ['KeyW', 'Space'] : ['KeyW', 'ShiftLeft']); top = Math.max(top, Q.local(z, [W.p.x, W.p.y, W.p.z])[1]); } const l = Q.local(z, [W.p.x, W.p.y, W.p.z]); out.push([Math.round(Math.hypot(l[0] - at[0], l[2] - at[2])), Math.round(top)]); if (top > at[1] + 420) break; }
    return out; })()`);
  console.log(at.join(), JSON.stringify(r)); await P.ev('window.atlas.walk.pitch = .5; window.atlas.walk._look(0)'); await P.sleep(2000); await P.shot('pitk' + at[0]);
}
P.done();
