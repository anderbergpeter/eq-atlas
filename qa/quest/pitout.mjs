import { page } from './lib.mjs';
const P = await page();
for (const at of JSON.parse(process.argv[2])) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'skyfire', at = ${JSON.stringify(at)}; await Q.stand(z, at, { wait: 3000 }); const s = Q.pos(); await Q.plan(Q.world(z, [at[0], 2000, at[2]]), { D: 8, max: 9000, tol: 1, ytol: 1, greed: 3 }); const L = Q.reached.map(([X, Zz, Y]) => Q.local(z, [X, Y, Zz]));
    return { stands: s.local.map(Math.round).join(), n: L.length, top: Math.round(Math.max(...L.map((l) => l[1]))), far: Math.round(Math.max(...L.map((l) => Math.hypot(l[0] - at[0], l[2] - at[2])))) }; })()`);
  console.log(at.join(), JSON.stringify(r)); await P.shot('pit' + at[0]);
}
P.done();
