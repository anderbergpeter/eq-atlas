// Kelethin: from one platform person to the next, always starting by being stood properly on the platform; up from the ground too
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const L = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => D[v.id] && v.zone === 'gfaydark' && D[v.id][1] > 50).map((v) => [v.id, D[v.id].slice(0, 3)]);
const P = await page(); await P.size(640, 360); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
const pick = []; for (const q of L) if (pick.every((o) => Math.hypot(o[1][0] - q[1][0], o[1][2] - q[1][2]) > 130)) pick.push(q);
console.log('platform places', pick.length, pick.map((p) => p[0] + ':' + Math.round(p[1][1])).join(' '));
await P.ev(`(async () => { await window.Q.stand('gfaydark', ${JSON.stringify(pick[0][1])}, { wait: 5000 }); await window.Q.frames(120); })()`);
const by = Object.fromEntries(L);
for (const [a, b] of [['aleena-lightleaf', 'astar-leafsinger'], ['bilrio-surecut', 'horth-evergreen'], ['horth-evergreen', 'innkeep-anisyla'], ['innkeep-linen', 'innkeep-wuleran'], ['merchant-aluuvila', 'merchant-aluwenae'], ['merchant-laedar', 'merchant-sylnis'], ['devin-ashwood', 'laren']]) {
  console.log(a, '->', b, await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; const by = ${JSON.stringify(by)}; await Q.stand('gfaydark', by['${a}'], { wait: 600 }); await Q.frames(40); const T = Q.world('gfaydark', by['${b}']); let last = null, falls = []; const loc = (p) => Q.local('gfaydark', [p[0], p[1], p[2]]).map(Math.round).join(); const step = () => { if (W.ground) { if (last && last[1] - W.p.y > 25 && falls.length < 3) falls.push('left ' + loc(last) + ' landed ' + loc([W.p.x, W.p.y, W.p.z])); last = [W.p.x, W.p.y, W.p.z]; } }; const g = await Q.go(T, { D: 4, max: 40000, tries: 1, step }); return g.r + ' | ' + (falls.join(' | ') || 'no fall, ended ' + loc([W.p.x, W.p.y, W.p.z])); })()`));
}
P.done();
