import { page } from './lib.mjs';
const [zone, x, y, z] = process.argv.slice(2); const P = await page();
const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, s = ${JSON.stringify(zone)}, t = [${x},${y},${z}], out = [];
  for (const [dx, dz] of [[0,0],[20,0],[-20,0],[0,20],[0,-20],[40,0],[-40,0],[0,40],[0,-40]]) { const from = [t[0] + dx, t[1] - 20, t[2] + dz]; await Q.stand(s, from, { wait: 100 }); if (Q.pos().local[1] > t[1] - 8) continue;
    await Q.plan(Q.world(s, t), { D: 2.5, max: 6000, tol: 3, ytol: 4, drop: 10 }); let top = -1e9, at = null; for (const [X, Z, Y] of Q.reached) { const l = Q.local(s, [X, Y, Z]); if (Math.hypot(l[0] - t[0], l[2] - t[2]) < 50 && l[1] > top) { top = l[1]; at = l.map(Math.round); } }
    out.push([dx, dz, Q.pos().local[1], 'top', Math.round(top), at]); if (top > t[1] - 5) break; }
  return out; })()`);
console.log(zone, x, y, z, JSON.stringify(r)); P.done();
