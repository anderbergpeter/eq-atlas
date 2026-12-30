// Kelethin: from one platform person to the next, always starting by being stood properly on the platform; up from the ground too
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const L = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => D[v.id] && v.zone === 'gfaydark' && D[v.id][1] > 50).map((v) => [v.id, D[v.id].slice(0, 3)]);
const P = await page(); await P.size(640, 360); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
const pick = []; for (const q of L) if (pick.every((o) => Math.hypot(o[1][0] - q[1][0], o[1][2] - q[1][2]) > 130)) pick.push(q);
console.log('platform places', pick.length, pick.map((p) => p[0] + ':' + Math.round(p[1][1])).join(' '));
await P.ev(`(async () => { await window.Q.stand('gfaydark', ${JSON.stringify(pick[0][1])}, { wait: 5000 }); await window.Q.frames(120); })()`);
const t0 = Date.now(); let ok = 0, n = 0;
for (let i = 0; i + 1 < pick.length && Date.now() - t0 < 500000; i++) {
  const [a, pa] = pick[i], [b, pb] = pick[i + 1];
  const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', ${JSON.stringify(pa)}, { wait: 600 }); await Q.frames(40); const s = Q.pos().local; const t = Q.world('gfaydark', ${JSON.stringify(pb)}); const g = await Q.go(t, { D: 4, max: 40000, tries: 4 }); const e = Q.local('gfaydark', [W.p.x, W.p.y, W.p.z]); return { start: s.map(Math.round), r: g.r, end: e.map(Math.round), left: Math.round(Math.hypot(W.p.x - t[0], W.p.z - t[2])), dy: Math.round(W.p.y - t[1]) }; })()`);
  n++; if (typeof r === 'string') { console.log(a, b, r.slice(0, 150)); continue; }
  const good = r.left < 14 && Math.abs(r.dy) < 6; if (good) ok++; else console.log(a, '->', b, JSON.stringify(r), 'goal', pb.map(Math.round).join());
}
console.log('legs', n, 'arrived', ok);
P.done();
