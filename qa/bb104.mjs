import fs from 'node:fs';
import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.sleep(3000); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`JSON.stringify(atlas.exits.filter((e) => /blackburrow/.test(e.a + e.b) && /qeytoqrg/.test(e.a + e.b)).map((e) => ({ a: e.a, b: e.b, p: [e.x, e.y, e.z].map(Math.round) })))`));
console.log(await P.ev(`(async () => { const e = atlas.exits.find((e) => e.a === 'qeytoqrg' && e.b === 'blackburrow'); if (!e) return 'no exit'; const out = [];
  for (const [dx, dz] of [[120, 0], [-120, 0], [0, 120], [0, -120]]) { await Q.stand('qeytoqrg', [e.x + dx, e.y, e.z + dz], { world: true }); const s = Q.pos(); const g = await Q.go([e.x, e.y, e.z], { D: 6, max: 12000, tries: 2 }); out.push({ from: [dx, dz], r: g.r, left: g.left, dy: g.dy, mode: atlas.mode, zin: atlas.zoneIn }); if (g.r === 'zoned' || atlas.mode === 'under') break; }
  if (atlas.mode === 'under') { await Q.idle(); const q = atlas.walk.p; out.push({ inside: [q.x, q.y, q.z].map(Math.round), exits: atlas.walk._exits().map((x) => ({ to: x.b, p: [x.x, x.y, x.z].map(Math.round) })) }); const x = atlas.walk._exits().find((x) => x.b === 'qeytoqrg' || x.a === 'qeytoqrg'); if (x) { const g = await Q.go([x.x, x.y, x.z], { D: 4, max: 12000, tries: 2 }); out.push({ back: g.r, mode: atlas.mode, left: g.left }); } }
  return JSON.stringify(out); })()`));
await P.shot('bb'); P.done();
