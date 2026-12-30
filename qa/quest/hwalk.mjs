import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8')); await P.ev('document.getElementById("qahide")?.remove()');
for (const n of process.argv.slice(2)) {
  const r = await P.ev(`(async () => { const a = window.atlas, Q = window.Q, e = a.mobs.list.find((m) => m.name === ${JSON.stringify(n)}); if (!e) return 'no such'; a.walk.stop(); a.rig.setFree(false); if (a.mode !== 'world') await a.leave(); await a.mobs.go(e); await Q.draw(7000); return { zone: e.zone, loc: e.loc }; })()`);
  await P.shot('v-' + n.split(' ').join('-'));
  const w = await P.ev(`(async () => { const a = window.atlas, Q = window.Q; await a.walk.start(); await Q.draw(5000); const p = Q.pos(); return [p.zone, p.local, p.ground, p.swim]; })()`);
  await P.shot('w-' + n.split(' ').join('-'));
  console.log(n, JSON.stringify(r), 'walk', JSON.stringify(w)); await P.ev('window.atlas.walk.stop()');
}
P.done();
