// every ladder: walk in to its foot holding forward; does one climb to the top and step off? tried from eight sides
import fs from 'node:fs'; import { page } from './lib.mjs';
const L = JSON.parse(fs.readFileSync('atlas/data/ladders.json')); const zones = process.argv.slice(2);
const P = await page(); await P.size(640, 360); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const t0 = Date.now();
for (const z of zones) {
  if (Date.now() - t0 > 520000) { console.log('time up before', z); break; }
  console.log(z, await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, list = ${JSON.stringify(L[z])}; await Q.stand('${z}', list[0].slice(0, 3), { wait: 4000 }); await Q.frames(60); const out = []; for (let i = 0; i < list.length; i++) { const l = list[i], a = Q.world('${z}', l.slice(0, 3)), b = Q.world('${z}', l.slice(3)); let best = null; for (let k = 0; k < 8; k++) { const dx = Math.sin(k * .785398), dz = Math.cos(k * .785398); while (!W.gather(a[0], a[2], 24)); W.p.set(a[0] + dx * 4, a[1] + 1, a[2] + dz * 4); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.from = null; W.rung = null; W.yaw = Math.atan2(dx, dz); W.pitch = 0; let max = -1e9; for (let n = 0; n < 40; n++) { await Q.frames(9, ['KeyW']); max = Math.max(max, W.p.y); if (!W.rung && W.ground && W.p.y > a[1] + (b[1] - a[1]) * .7) break; } await Q.frames(20); const r = { end: Math.round(W.p.y - b[1]), max: Math.round(max - b[1]), ok: !W.rung && W.ground && W.p.y >= b[1] - 9, k, on: !!W.rung, gr: !!W.ground, off: Math.round(Math.hypot(W.p.x - b[0], W.p.z - b[2])) }; if (!best || r.ok > best.ok || (r.ok === best.ok && r.max > best.max)) best = r; if (r.ok) break; } out.push(best.ok ? 'ok' : '#' + i + ' NOT (rises ' + Math.round(b[1] - a[1]) + ', best ' + best.max + ' of top, ends ' + best.end + ', rung ' + best.on + ', ground ' + best.gr + ', ' + best.off + ' from top, foot ' + l.slice(0, 3).map(Math.round).join() + ')'); } return out.join(' ; '); })()`));
}
P.done();
