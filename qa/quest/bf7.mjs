// look at the stop from above and from along the road, both looks
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.ev('localStorage.clear()'); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', [16308, 54, -21352], { world: true, wait: 6000 }); await Q.frames(90); W.p.set(16280, 55, -21546); W.v.set(0, 0, 0); W.from = null; while (!W.gather(16218, -21546, 60)); W.yaw = Math.PI / 2; await Q.frames(10); Q.hideUI(); return 1; })()`);
const cam = async (name, from, to) => { console.log(name, await P.ev(`(async () => { atlas.walk.stop(); await new Promise((r) => setTimeout(r, 1500)); const c = atlas.camera || atlas.rig.camera || atlas.rig.cam; if (!c) return 'no camera: ' + Object.keys(atlas).join(); atlas.rig.update = () => {}; c.position.set(${from.join()}); c.lookAt(${to.join()}); c.updateMatrixWorld(); await new Promise((r) => setTimeout(r, 3000)); c.position.set(${from.join()}); c.lookAt(${to.join()}); return 'ok'; })()`)); await P.sleep(1500); await P.shot(name); };
await cam('bfa-1', [16218, 620, -21360], [16218, 40, -21550]);
await cam('bfa-2', [16360, 110, -21546], [16200, 70, -21546]);
await cam('bfa-3', [16080, 110, -21546], [16240, 70, -21546]);
P.done();
