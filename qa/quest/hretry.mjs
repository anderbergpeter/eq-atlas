import fs from 'node:fs'; import { page } from './lib.mjs';
const zones = process.argv.slice(2); const P = await page();
for (const z of zones) for (const s of fs.readFileSync(`qa/quest/house-${z}.jsonl`, 'utf8').trim().split('\n').map(JSON.parse).filter((r) => r.r === 'FAIL')) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = ${JSON.stringify(z)}, at = ${JSON.stringify(s.p)}; let best = 0, how = null; const t0 = Date.now();
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { await Q.stand(z, at, { wait: 100 }); const h = [W.p.x, W.p.y, W.p.z]; await Q.go([h[0] + dx * 70, null, h[2] + dz * 70], { D: 2.5, max: 2500, tries: 3, tol: 15, frames: 2500 }); const d = Math.hypot(W.p.x - h[0], W.p.z - h[2]); if (d > best) { best = d; how = [dx, dz]; } if (d > 45 && !how.back) { const b = await Q.go(h, { D: 2.5, max: 5000, tries: 4 }); how.back = b.r === "there" ? "back" : "NOT back, left " + b.left + " dy " + b.dy; } if (d > 45 || Date.now() - t0 > 40000) break; }
    return Math.round(best) + " " + (how && how.back || ""); })()`);
  console.log(z, s.name, s.p.join(), 'gets', r);
}
P.done();
