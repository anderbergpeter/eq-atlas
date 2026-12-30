// at the builder's two spots: how far one gets in eight directions, and a picture there
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const [i, l] of [[700, 84, 2387], [480, -9, 2357]].entries()) {
  console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('nektulos', ${JSON.stringify(l)}); await Q.frames(90); const at = W.p.clone(), out = []; for (let k = 0; k < 8; k++) { W.p.copy(at); W.v.set(0, 0, 0); W.yaw = k * Math.PI / 4; await Q.frames(90, ['KeyW']); await Q.frames(40); out.push(Math.round(Math.hypot(W.p.x - at.x, W.p.z - at.z)) + '/' + Math.round(W.p.y - at.y)); } W.p.copy(at); W.yaw = Math.atan2(-(-18053 - at.x), -(-22557 - at.z)); W.pitch = 0; await Q.frames(40); Q.hideUI(); return '${l}: stands at ' + [at.x, at.y, at.z].map(Math.round) + ', land ' + Math.round(W.land(at.x, at.z)) + ', eight directions (far/up) ' + out.join(' '); })()`));
  await P.shot('nek-' + i); await P.ev('window.Q.hideUI(false)');
}
P.done();
