// the ground along the middle of the way at x 16200..16240
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', [16308, 54, -21352], { world: true, wait: 6000 }); await Q.frames(90); const rows = []; for (const z of [-21570, -21550, -21538, -21525]) { const row = []; for (const x of [16240, 16230, 16224, 16220, 16218, 16216, 16212, 16200]) { while (!W.gather(x, z, 8)); const f = W.floor(x, z, 62); row.push(x + ': floor ' + (f < -1e8 ? '-' : f.toFixed(1)) + ' land ' + W.land(x, z, 56).toFixed(1) + ' roof ' + (W.over(x, z, 55)[0] > 1e4 ? '-' : W.over(x, z, 55)[0].toFixed(0))); } rows.push('z ' + z + ' | ' + row.join(' ; ')); } return rows.join('\\n'); })()`));
console.log('exits and gates near', await P.ev(`JSON.stringify((atlas.walk._exits()).filter((e) => Math.hypot(e.x - 16218, e.z + 21545) < 500).map((e) => [e.a, e.b, Math.round(e.x), Math.round(e.z), !!e.gates]))`));
P.done();
