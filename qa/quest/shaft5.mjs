// walk in from the room to the lowest left ladder, holding forward only; follow where one gets
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('cabeast', [105, -27, -1015], { wait: 3000 }); await Q.frames(60); const out = []; for (const dz of [-3, 0, 3]) { const a = Q.world('cabeast', [87, -27, -1015]), s = Q.world('cabeast', [99, -27, -1015 + dz]); W.p.set(s[0], s[1] + 1, s[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.from = null; W.rung = null; await Q.frames(30); W.yaw = Math.atan2(W.p.x - a[0], W.p.z - a[2]); const t = []; for (let n = 0; n < 24; n++) { await Q.frames(12, ['KeyW']); const q = Q.local('cabeast', [W.p.x, W.p.y, W.p.z]); t.push(q.map(Math.round).join('/') + (W.rung ? 'r' : '')); } out.push('start dz ' + dz + ': ' + t.filter((v, i) => i === 0 || v !== t[i - 1]).join(' ')); } return out.join('\\n'); })()`));
await P.sleep(800); await P.shot('shaft');
P.done();
