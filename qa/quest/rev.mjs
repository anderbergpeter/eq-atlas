// a passage the planner does not find: follow the path of the other direction backwards
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const load = (f) => fs.existsSync(f) ? fs.readFileSync(f, 'utf8').trim().split('\n').filter(Boolean).map(JSON.parse) : [];
const all = ['qa/entr.jsonl.0128', 'qa/entr-0165.jsonl', 'qa/entr138.jsonl'].flatMap((f) => load(f).map((r) => ({ ...r, f })));
for (const [a, b, fwd] of [['burningwood', 'frontiermtns'], ['burningwood', 'skyfire'], ['burningwood', 'dreadlands'], ['swampofnohope', 'firiona']]) {
  // the newest record of the way back that arrived, with its path
  const Z = fwd ? a : b, back = all.filter((r) => r.a === (fwd ? a : b) && r.b === (fwd ? b : a) && (r.walk?.r === 'there' || r.walk?.at?.zone === a) && r.walk?.traj?.length > 5).pop();
  if (!back) { console.log(a, b, 'no arrived path of the way back'); continue; }
  console.log(a, '>', b, 'along', back.f, back.walk.traj.length, 'points:', await P.ev(`(async (tr) => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas, W = A.walk, z = A.W.zones['${Z}']; const pts = tr.map((p) => [p[0] + z.off[0], p[1] + z.y, p[2] + z.off[1]]).reverse(); if (${!!fwd}) pts.reverse(); const thin = [pts[0]]; for (const p of pts) if (Math.hypot(p[0] - thin.at(-1)[0], p[2] - thin.at(-1)[2]) > 7) thin.push(p); thin.push(pts.at(-1)); await Q.stand('${a}' === '${Z}' && ${!!fwd} ? '${a}' : '${b}', thin[0], { world: true, wait: 2500 }); const g = W._gate; W._gate = () => {}; const r = await Q.follow(thin, { frames: 60000 }); W._gate = g; const goal = thin.at(-1), left = Math.round(Math.hypot(W.p.x - goal[0], W.p.z - goal[2])), dy = Math.round(W.p.y - goal[1]); return r.r + ' walked ' + r.walked + ', left ' + left + ' dy ' + dy + ' now ' + JSON.stringify(Q.pos()) + ' ' + JSON.stringify(r.ev.slice(0, 4)); })(${JSON.stringify(back.walk.traj)})`));
}
P.done();
