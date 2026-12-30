import fs from 'node:fs';
import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const E = { a: ['qey2hh1', [-67030, 90, -25602]], a2: ['qeytoqrg', [-67220, 90, -25820]], c: ['qeynos2', [-69588, 21, -23284]], c2: ['qeytoqrg', [-69842, 95, -24163]], d: ['qeytoqrg', [-69740, 89, -29600]], d2: ['qrg', [-69650, 92, -29760]] };
for (const [from, to] of process.argv.slice(2).map((s) => s.split('>'))) {
  const r = await P.ev(`(async () => { await Q.stand('${E[from][0]}', ${JSON.stringify(E[from][1])}, { world: true }); const s = Q.pos(); const g = await Q.go(${JSON.stringify(E[to][1])}, { D: 8, max: 25000, tol: 14, ytol: 40 }); return JSON.stringify({ start: s.zone + ' ' + s.world, end: Q.pos().zone + ' ' + Q.pos().world, mode: atlas.mode, left: Math.round(Math.hypot(atlas.walk.p.x - (${E[to][1][0]}), atlas.walk.p.z - (${E[to][1][2]}))), go: JSON.stringify(g).slice(0, 200) }); })()`);
  console.log(from, '>', to, r); await P.shot('cross-' + from + to);
}
P.done();
