// Out of every house somebody lives in, and back in again, with the real walking code. node qa/quest/houses.mjs <zone> [from] [count]
import fs from 'node:fs';
import { page } from './lib.mjs';
const [zone, from = 0, count = 99] = process.argv.slice(2);
const J = (f) => JSON.parse(fs.readFileSync('atlas/named/' + f));
const all = [...J('vendors.json').vendors, ...J('named.json').named].filter((v) => v.zone === zone && v.loc?.length > 2).map((v) => ({ name: v.name, p: [-v.loc[1], v.loc[2], -v.loc[0]] }));
const spots = []; for (const v of all) if (!spots.some((s) => Math.hypot(s.p[0] - v.p[0], s.p[2] - v.p[2]) < 25 && Math.abs(s.p[1] - v.p[1]) < 10)) spots.push(v);
const P = await page(); await P.size(1000, 640);
if ((await P.ev('!!window.Q')) !== true) { await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8')); }
const out = `qa/quest/house-${zone}.jsonl`;
for (const s of spots.slice(+from, +from + +count)) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, s = ${JSON.stringify(zone)}, at = ${JSON.stringify(s.p)};
    const st = await Q.stand(s, at); const home = [W.p.x, W.p.y, W.p.z];
    if (Math.abs(st.local[1] - at[1]) > 8) return { r: 'stood elsewhere', st: st.local };
    let p = null, far = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = await Q.plan([home[0] + dx * 80, null, home[2] + dz * 80], { D: 3, max: 2500, tol: 20 });
      const f = Math.hypot(q.end[0] - home[0], q.end[2] - home[2]); if (f > far) { far = f; p = q; } if (f > 55) break; }
    if (far < 35) return { r: 'no way out planned', far: Math.round(far), reached: Q.reached.length };
    const o = await Q.follow(p.path, { frames: 3000 }); const outAt = Q.pos();
    const b = o.r === 'there' ? await Q.go(home, { D: 3, max: 4000, tries: 3 }) : null;
    return { r: o.r === 'there' && b.r === 'there' ? 'ok' : 'FAIL', far: Math.round(far), out: o.r, outAt: outAt.local, outEv: o.ev.slice(0, 3), back: b && { r: b.r, left: b.left, dy: b.dy, at: b.at?.local, ev: b.log.flatMap((l) => l.ev || []).slice(0, 3) } }; })()`);
  const line = JSON.stringify({ name: s.name, p: s.p.map(Math.round), ...(typeof r === 'object' ? r : { r }) });
  fs.appendFileSync(out, line + '\n'); if (r?.r !== 'ok') console.log(line);
}
console.log(zone, 'spots', spots.length);
P.done();
