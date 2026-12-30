// walk straight from point to point: node path.mjs <zone> '<json start>' '<json points>' shot
import { page } from './lib.mjs';
const [zone, start, pts, shot] = process.argv.slice(2); const P = await page();
const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = ${JSON.stringify(zone)}; ${start !== 'null' ? `await Q.stand(z, ${start});` : ''} const out = [];
  for (const p of ${pts}) { const t = Q.world(z, p); const f = await Q.follow([[W.p.x, W.p.y, W.p.z], t], { frames: 900 }); const q = Q.pos(); out.push(p.join() + ' -> ' + f.r + ' ' + q.zone + ' ' + (q.local || []).map(Math.round).join()); if (f.r === 'zoned') break; }
  return out; })()`);
console.log(Array.isArray(r) ? r.join('\n') : r); if (shot) await P.shot(shot); P.done();
