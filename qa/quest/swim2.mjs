// a flood through the water in three directions, with the walker's own walls, floors and ceilings: swim.mjs '<starts>'
import { page } from './lib.mjs';
const P = await page();
for (const at of JSON.parse(process.argv[2])) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = 'qrg', D = 2.5; await Q.stand(z, ${JSON.stringify(at)}, { wait: 1200 }); const s = [W.p.x, W.p.y, W.p.z]; const v = W.p.clone();
    const seen = new Set(['0,0,0']), q = [[0, 0, 0]]; let box = [1e9,-1e9,1e9,-1e9,1e9,-1e9], pool = false, dry = 0; const T = Q.world(z, [25, 0, -145]);
    for (let n = 0; n < q.length && n < 60000; n++) { const [i, j, k] = q[n], x = s[0] + i * D, y = s[1] + j * D, zz = s[2] + k * D; const l = Q.local(z, [x, y, zz]); for (let c = 0; c < 3; c++) { box[c * 2] = Math.min(box[c * 2], l[c]); box[c * 2 + 1] = Math.max(box[c * 2 + 1], l[c]); }
      if (!pool && Math.hypot(x - T[0], zz - T[2]) < 90) pool = true;
      v.set(x, y, zz); const wet = W.water(v) > y; if (!wet) dry++; if (n % 500 === 499) await new Promise((r) => setTimeout(r, 0));
      for (const [a, b, c] of [[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]]) { const key = (i+a) + ',' + (j+b) + ',' + (k+c); if (seen.has(key)) continue; const X = x + a * D, Y = y + b * D, Z = zz + c * D; if (Y > s[1] + 60) continue; await Q.gather((x + X) / 2, (zz + Z) / 2, D + 3);
        if (b === 0 && (W.cross(x, zz, X, Z, y + 1) || W.cross(x, zz, X, Z, y + 4))) continue; const f = Math.max(W.floor(X, Z, Y + 2), W.land(X, Z, Y)); if (b <= 0 && f > Y + .5 && f > -1e8) continue; if (b > 0 && W.over(x, zz, y + .4)[0] < Y + 3) continue; if (W.empty(X, Z, Y + 2.8)) continue;
        v.set(X, Y, Z); const w2 = W.water(v) > Y - 4; if (!w2 && !(Math.abs(Y - f) < D + 1)) continue; seen.add(key); q.push([i+a, j+b, k+c]); } }
    return { n: seen.size, reachesPool: pool, x: box.slice(0,2).map(Math.round), y: box.slice(2,4).map(Math.round), z: box.slice(4).map(Math.round) }; })()`);
  console.log(at.join(), JSON.stringify(r));
}
P.done();
