// from each place under the streets: how high does one get on foot (or swimming)? node up.mjs zone
import fs from 'node:fs'; import { page } from './lib.mjs';
const zone = process.argv[2], J = (f) => JSON.parse(fs.readFileSync('atlas/named/' + f));
const all = [...J('vendors.json').vendors, ...J('named.json').named].filter((v) => v.zone === zone && v.loc[2] < -10).map((v) => ({ name: v.name, p: [-v.loc[1], v.loc[2], -v.loc[0]] }));
const spots = []; for (const v of all) if (!spots.some((s) => Math.hypot(s.p[0] - v.p[0], s.p[2] - v.p[2]) < 90 && Math.abs(s.p[1] - v.p[1]) < 20)) spots.push(v);
const P = await page(); const t0 = Date.now();
console.log(zone, 'spots', spots.length);
for (const s of spots) {
  if (Date.now() - t0 > 540000) break;
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = ${JSON.stringify(zone)}, at = ${JSON.stringify(s.p)}; await Q.stand(z, at, { wait: 800 }); const st = Q.pos().local;
    await Q.plan(Q.world(z, [at[0], 300, at[2]]), { D: 4, max: 12000, tol: 1, ytol: 1 }); let top = -1e9, tp = null, low = 1e9; for (const [X, Z, Y] of Q.reached) { const l = Q.local(z, [X, Y, Z]); if (l[1] > top) { top = l[1]; tp = l; } low = Math.min(low, l[1]); }
    return { stood: st.map(Math.round).join(), n: Q.reached.length, top: Math.round(top), topAt: tp && tp.map(Math.round).join(), low: Math.round(low) }; })()`);
  console.log(s.name, s.p.map(Math.round).join(), JSON.stringify(r));
}
P.done();
