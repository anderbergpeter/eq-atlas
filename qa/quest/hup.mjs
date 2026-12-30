import fs from 'node:fs'; import { page } from './lib.mjs';
const [zone, list] = process.argv.slice(2); const P = await page();
for (const [name, from, to] of JSON.parse(list)) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = ${JSON.stringify(zone)}; await Q.stand(z, ${JSON.stringify(from)}); const h = Q.world(z, ${JSON.stringify(to)}); const g = await Q.go(h, { D: 2.5, max: 9000, tries: 3 }); return { r: g.r, left: g.left, dy: g.dy, at: Q.pos().local }; })()`);
  console.log(name, JSON.stringify(r));
}
P.done();
