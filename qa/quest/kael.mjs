// Eastern Wastes <-> Kael: the winding way, walked both ways; a height picture of it first
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const E = await P.ev(`atlas.exits.filter((e) => (e.a === 'eastwastes' && e.b === 'kael') || (e.a === 'kael' && e.b === 'eastwastes')).map((e) => [e.a, Math.round(e.x), Math.round(e.y), Math.round(e.z), e.k || ''])`);
console.log('exits', JSON.stringify(E));
const a = E.find((e) => e[0] === 'eastwastes'), b = E.find((e) => e[0] === 'kael');
if (a && b) {
  console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, a = ${JSON.stringify(a.slice(1, 4))}, b = ${JSON.stringify(b.slice(1, 4))}; await Q.stand('eastwastes', a, { world: true, wait: 6000 }); await Q.frames(90); window.A = [W.p.x, W.p.y, W.p.z]; const out = ['start ' + window.A.map(Math.round).join() + ' zone ' + atlas.zoneAt(W.p.x, W.p.z)]; const go = async (t) => { const r = await Q.go([t[0], null, t[2]], { D: 6, max: 120000, tries: 3 }); return r.r + ' at ' + [W.p.x, W.p.y, W.p.z].map(Math.round).join() + ' ' + atlas.mode + ' zone ' + atlas.zoneAt(W.p.x, W.p.z) + ' short ' + Math.round(Math.hypot(W.p.x - t[0], W.p.z - t[2])); }; out.push('to Kael: ' + await go(b)); out.push('back: ' + await go(window.A)); return out.join(' | '); })()`));
}
P.done();
