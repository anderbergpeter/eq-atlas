// does the one ladder in South Qeynos lead to the arena's gallery?
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(640, 360); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('qeynos', [580.9, 30, -36], { wait: 4000 }); await Q.frames(90); const y0 = Q.world('qeynos', [0, 0, 0])[1]; const at = Q.pos().local.map(Math.round).join(); await Q.plan([W.p.x - 3000, y0 + 900, W.p.z], { D: 3, max: 60000 }); let n = 0, minx = 1e9; for (const [x, z, y] of Q.reached) { const l = Q.local('qeynos', [x, 0, z]); if (y - y0 > 24) { minx = Math.min(minx, l[0]); if (l[0] > 340 && l[0] < 520 && l[2] > -150 && l[2] < 50) n++; } } return 'from the ladder top ' + at + ': gallery places reached in the arena ' + n + ', westmost high place x ' + Math.round(minx); })()`));
P.done();
