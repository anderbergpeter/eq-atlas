import { page } from './lib.mjs';
const P = await page();
for (const [cx, cz] of JSON.parse(process.argv[2])) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, s = 'qeynos2', c = [${cx}, ${cz}], out = [];
    for (const [dx, dz] of [[0, 0], [0, 30], [30, 0], [-30, 0], [0, -30], [0, 60]]) { await Q.stand(s, [c[0] + dx, 0, c[1] + dz], { wait: 1500 }); const st = Q.pos().local; const t = Q.world(s, [c[0], 80, c[1]]);
      await Q.plan(t, { D: 2, max: 5000, tol: 1, ytol: 2, drop: 6 }); let lo = 1e9, hi = -1e9, n = 0; for (const [X, Z, Y] of Q.reached) { const l = Q.local(s, [X, Y, Z]); if (Math.hypot(l[0] - c[0], l[2] - c[1]) < 25) { n++; lo = Math.min(lo, l[1]); hi = Math.max(hi, l[1]); } }
      out.push({ from: st.map(Math.round), n, lo, hi: Math.round(hi) }); if (hi - lo > 25) break; }
    return out; })()`);
  console.log(cx, cz, JSON.stringify(r));
}


await P.ev(`(async () => { await window.Q.eye('qeynos2', [-124, 60, -190], [-124, 25, -280]); return 1; })()`); await P.shot('tower-a');
P.done();
