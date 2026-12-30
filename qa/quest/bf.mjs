// Butcherblock <-> Greater Faydark: from one zone line's mouth to the other and back, starting on the passage floor
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const E = await P.ev(`atlas.exits.filter((e) => (e.a === 'gfaydark' && e.b === 'butcher') || (e.a === 'butcher' && e.b === 'gfaydark')).map((e) => [e.a, e.x, e.y, e.z])`);
const g = E.find((e) => e[0] === 'gfaydark').slice(1), b = E.find((e) => e[0] === 'butcher').slice(1);
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, g = ${JSON.stringify(g)}, b = ${JSON.stringify(b)}; const toward = (a, c, d) => { const l = Math.hypot(c[0] - a[0], c[2] - a[2]); return [a[0] + (c[0] - a[0]) / l * d, a[1], a[2] + (c[2] - a[2]) / l * d]; };
  const A = toward(g, b, 20), B = toward(b, g, 20), out = []; const stand = async (p) => { await Q.stand('gfaydark', p, { world: true, wait: 4000 }); await Q.frames(90); };
  const go = async (t) => { const r = await Q.go([t[0], null, t[2]], { D: 5, max: 90000, tries: 4 }); return r.r + ' at ' + [W.p.x, W.p.y, W.p.z].map(Math.round).join() + ' short ' + Math.round(Math.hypot(W.p.x - t[0], W.p.z - t[2])); };
  await stand(A); const f = W.floor(W.p.x, W.p.z, g[1] + 30); out.push('floor at the Faydark mouth ' + Math.round(f) + ', land ' + Math.round(W.land(W.p.x, W.p.z, g[1]))); out.push('start ' + [W.p.x, W.p.y, W.p.z].map(Math.round).join() + ' zone ' + atlas.zoneAt(W.p.x, W.p.z)); out.push('toward Butcherblock: ' + await go(B)); out.push('zone ' + atlas.zoneAt(W.p.x, W.p.z)); out.push('back to Faydark: ' + await go(A)); out.push('zone ' + atlas.zoneAt(W.p.x, W.p.z)); return out.join(' | '); })()`));
P.done();
