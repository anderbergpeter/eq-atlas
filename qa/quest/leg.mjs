// legs of a walk: node leg.mjs <zone> '<json [[name, start|null, goal, opts]]>'
import { page } from './lib.mjs';
const [zone, list] = process.argv.slice(2); const P = await page();
for (const [name, start, goal, opt] of JSON.parse(list)) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = ${JSON.stringify(zone)}; ${start ? `await Q.stand(z, ${JSON.stringify(start)});` : ''} const s = Q.pos().local; const g = await Q.go(Q.world(z, ${JSON.stringify(goal)}), Object.assign({ D: 4, max: 15000, tries: 4, tol: 8 }, ${JSON.stringify(opt || {})})); const p = Q.pos(); return { from: s && s.map(Math.round), r: g.r, at: p.zone + ' ' + (p.local || []).map(Math.round), left: g.left, dy: g.dy, walked: Math.round(g.total), ev: g.log.flatMap((l) => l.ev || []).slice(0, 4).map((e) => JSON.stringify(e).slice(0, 120)) }; })()`);
  console.log(name, JSON.stringify(r)); await P.shot('leg-' + name);
}
P.done();
