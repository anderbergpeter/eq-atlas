import { page } from './lib.mjs';
const P = await page();
const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, A = window.atlas, z = 'skyfire', Zs = A.W.zones[z]; await Q.stand(z, [-782, 200, 3342], { wait: 4000 });
  const S = 80, H = {}; const at = (i, k) => { const key = i + ',' + k; if (!(key in H)) { const l = W.land(Zs.off[0] + i * S, Zs.off[1] + k * S, 1e4); H[key] = l < -1e8 ? null : l - Zs.y; } return H[key]; };
  const pits = []; for (let i = -70; i <= 70; i++) for (let k = -70; k <= 70; k++) { const h = at(i, k); if (h == null) continue; const ring = [[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,-2],[2,-2],[-2,2]].map(([a, b]) => at(i + a, k + b)).filter((v) => v != null); if (ring.length < 8) continue; const d = Math.min(...ring) - h; if (d > 30) pits.push([Math.round(d), i * S, Math.round(h), k * S]); }
  pits.sort((a, b) => b[0] - a[0]); const out = []; for (const p of pits) if (!out.some((q) => Math.hypot(q[1] - p[1], q[3] - p[3]) < 500)) out.push(p); return { n: pits.length, out: out.slice(0, 6) }; })()`);
console.log(JSON.stringify(r)); P.done();
