import { page } from './lib.mjs';
const [zone, list] = process.argv.slice(2); const P = await page();
for (const [name, at] of JSON.parse(list)) {
  const r = await P.ev(`(async () => { const Q = window.Q, W = window.atlas.walk, z = ${JSON.stringify(zone)}; await Q.stand(z, ${JSON.stringify(at)}); const s = [W.p.x, W.p.y, W.p.z]; await Q.plan([s[0] + 3000, null, s[2]], { D: 2.5, max: 6000, drop: 3 });
    const L = Q.reached.map(([x, z2, y]) => { const l = Q.local(z, [x, y, z2]); return l; }); const ys = L.map((l) => l[1]); const low = L.filter((l) => l[1] < ${JSON.stringify(at)}[1] - 15);
    return { n: L.length, minY: Math.min(...ys), maxY: Math.max(...ys), firstLow: low.slice(0, 3).map((l) => l.map(Math.round)), maxDist: Math.round(Math.max(...L.map((l) => Math.hypot(l[0] - ${JSON.stringify(at)}[0], l[2] - ${JSON.stringify(at)}[2])))) }; })()`);
  console.log(name, JSON.stringify(r));
}
P.done();
