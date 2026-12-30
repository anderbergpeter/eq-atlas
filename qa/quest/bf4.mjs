// is the way between Butcherblock and Greater Faydark shut at x about 16200? Hold forward across it from both sides, all across its width
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', [16308, 54, -21352], { world: true, wait: 6000 }); await Q.frames(90);
  window.PUSH = async (x, z, tx, hop) => { W.p.set(x, Math.max(W.land(x, z, 54), 54) + .5, z); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.from = null; while (!W.gather(x, z, 40)); await Q.frames(20); const s = [W.p.x, W.p.y, W.p.z]; W.yaw = Math.atan2(-(tx - x), 0); W.pitch = 0; for (let i = 0; i < 240; i++) { while (!W.gather(W.p.x, W.p.z, 20)); W.yaw = Math.atan2(-(tx - x), 0); await Q.frames(1, hop && i % 30 < 3 ? ['KeyW', 'Space'] : ['KeyW']); } return Math.round(s[0]) + ',' + Math.round(s[2]) + '>' + Math.round(W.p.x) + ',' + Math.round(W.p.y) + ',' + Math.round(W.p.z); }; })()`);
for (const [name, x, tx] of [['westward from x 16260', 16260, 16000], ['eastward from x 16150', 16150, 16400]]) for (const hop of [false, true]) { const out = []; for (let z = -21578; z <= -21522; z += 8) out.push(await P.ev(`window.PUSH(${x}, ${z}, ${tx}, ${hop})`)); console.log(name, hop ? 'hopping' : 'walking', out.join(' | ')); }
const seen = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; const hits = []; for (const y of [56, 60, 66, 80]) { let row = []; for (let z = -21578; z <= -21522; z += 8) row.push(W.cross(16260, z, 16150, z, y) ? 'wall' : 'open'); hits.push('y' + y + ' ' + row.join(',')); } return hits.join(' | '); })()`);
console.log('walls between x 16260 and 16150:', seen);
await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; Q.hideUI(); await window.PUSH(16262, -21550, 16000, false); W.pitch = 0; await Q.frames(10); })()`); await P.sleep(2000); await P.shot('bf-seam');
P.done();
