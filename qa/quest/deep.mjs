import { page } from './lib.mjs';
const P = await page();
for (const [zone, at] of JSON.parse(process.argv[2])) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = ${JSON.stringify(zone)}; await Q.stand(z, ${JSON.stringify(at)}, { wait: 800 });
    const flood = async () => { await Q.plan(Q.world(z, [${at[0]}, 400, ${at[2]}]), { D: 4, max: 12000, tol: 1, ytol: 1 }); return Q.reached.map(([X, Z, Y]) => Q.local(z, [X, Y, Z])); };
    const a = await flood(); let low = a[0]; for (const l of a) if (l[1] < low[1]) low = l; await Q.stand(z, low, { wait: 800 }); const st = Q.pos(); const b = await flood();
    return { lowest: low.map(Math.round).join(), stands: (st.local || []).map(Math.round).join(), swim: st.swim, n: b.length, top: Math.round(Math.max(...b.map((l) => l[1]))) }; })()`);
  console.log(zone, at.join(), JSON.stringify(r)); await P.shot('deep-' + zone);
}
P.done();
