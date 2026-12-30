// look straight down on the places where the walker left Kelethin's floor
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 640); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { await window.Q.stand('gfaydark', [-183, 74, 134], { wait: 5000 }); await window.Q.frames(60); window.Q.hideUI(); atlas.walk.stop(); await new Promise((r) => setTimeout(r, 1500)); atlas.rig.update = () => {}; })()`);
for (const [n, l, h] of [['kel-a', [-240, 115, 85], 110], ['kel-b', [-215, 80, 99], 90]]) { await P.ev(`(async () => { const p = window.Q.world('gfaydark', ${JSON.stringify(l)}); atlas.cam.position.set(p[0] + ${h * .6}, p[1] + ${h}, p[2] + ${h * .6}); atlas.cam.lookAt(p[0], p[1], p[2]); atlas.cam.updateMatrixWorld(); await new Promise((r) => setTimeout(r, 4000)); })()`); await P.sleep(1500); await P.shot(n); }
P.done();
