// 0.1.155 on the public site, Greater Faydark in the original look: walking Kelethin's platforms, every step of Graphics, the button
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const L = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => D[v.id] && v.zone === 'gfaydark').map((v) => [v.id, D[v.id].slice(0, 3)]);
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720);
await P.ev('localStorage.clear()'); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
await P.ev(`(async () => { const Q = window.Q; await Q.stand('gfaydark', ${JSON.stringify(L.find((v) => v[0] === 'aleena-lightleaf')[1])}); await Q.frames(200); })()`);
// platform people, spread over the city
const spots = await P.ev(`(() => { const Q = window.Q, W = atlas.walk, F = ${JSON.stringify(L)}.map(([id, l]) => { const p = Q.world('gfaydark', l); while (!W.gather(p[0], p[2], 4)); return { id, p, up: Math.round(p[1] - W.land(p[0], p[2])) }; }).filter((q) => q.up > 30); const pick = []; for (const q of F) if (pick.every((o) => Math.hypot(o.p[0] - q.p[0], o.p[2] - q.p[2]) > 90)) pick.push(q); window.UP = pick; return pick.map((q) => q.id + ':' + q.up); })()`);
console.log('platform places', spots.length, spots.join(' '));
const t0 = Date.now(); let done = 0, there = 0; const bad = [];
console.log(await P.ev(`(async () => { window.S = () => { const W = atlas.walk; const s = { fall: 0, low: 1e9, top: W.p.y, run: 0 }; s.step = () => { if (!W.ground && !W.swim) { if (!s.run++) s.top = W.p.y; s.fall = Math.max(s.fall, s.top - W.p.y); } else s.run = 0; s.low = Math.min(s.low, W.p.y - W.land(W.p.x, W.p.z)); }; return s; }; return 'ok'; })()`));
for (let i = 0; i + 1 < spots.length; i++) {
  if (Date.now() - t0 > 380000) { console.log('time, stopped at leg', i, 'of', spots.length - 1); break; }
  const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, a = window.UP[${i}], b = window.UP[${i + 1}]; W.p.set(a.p[0], a.p[1] + .5, a.p[2]); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.from = null; while (!W.gather(a.p[0], a.p[2], 30)); await Q.frames(40); const start = Math.round(W.p.y - a.p[1]); const s = window.S(); const g = await Q.go([b.p[0], b.p[1], b.p[2]], { D: 4, max: 30000, tries: 4, step: s.step }); return { a: a.id, b: b.id, start, r: g.r, fall: Math.round(s.fall), lowest: Math.round(s.low), at: [W.p.x, W.p.y, W.p.z].map(Math.round), left: Math.round(Math.hypot(W.p.x - b.p[0], W.p.z - b.p[2])), dy: Math.round(W.p.y - b.p[1]) }; })()`);
  done++; if (typeof r === 'string') { console.log(r.slice(0, 200)); continue; }
  if (r.r === 'there' && r.fall < 20) there++; else { bad.push(r); console.log('leg', JSON.stringify(r)); }
}
console.log('legs walked', done, 'arrived without a fall', there, 'other', bad.length);
P.done();
