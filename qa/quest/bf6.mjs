// the stop on the Butcherblock way, with the Original button on and off; pictures from a little way back
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(960, 540); await P.ev('localStorage.clear()'); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await P.ev(`fetch('version.json').then((r) => r.json()).then((v) => v.version)`));
await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', [16308, 54, -21352], { world: true, wait: 6000 }); await Q.frames(90); Q.hideUI();
  window.PUSH = async (x, z, tx) => { W.p.set(x, Math.max(W.land(x, z, 54), 54) + .5, z); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.from = null; while (!W.gather(x, z, 40)); await Q.frames(20); for (let i = 0; i < 240; i++) { while (!W.gather(W.p.x, W.p.z, 20)); W.yaw = Math.atan2(-(tx - x), 0); W.pitch = 0; await Q.frames(1, ['KeyW']); } return 'from ' + x + ',' + z + ' got to ' + [W.p.x, W.p.y, W.p.z].map(Math.round).join(); };
  window.LOOK = async (x, z, yaw) => { W.p.set(x, Math.max(W.floor(x, z, 62), W.land(x, z, 54)) + .5, z); W.v.set(0, 0, 0); W.from = null; while (!W.gather(x, z, 40)); W.yaw = yaw; W.pitch = -.05; await Q.frames(20); return 1; }; })()`);
const state = () => P.ev(`'Original ' + [...document.querySelectorAll('button')].find((b) => /^original$/i.test(b.textContent.trim()))?.getAttribute('aria-pressed')`);
for (let k = 0; k < 2; k++) {
  console.log(await state(), '|', await P.ev(`window.PUSH(16260, -21546, 16000)`), '|', await P.ev(`window.PUSH(16150, -21546, 16400)`));
  await P.ev(`window.LOOK(16300, -21546, Math.PI / 2)`); await P.sleep(2500); await P.shot('bfw-' + k);
  await P.ev(`window.LOOK(16120, -21546, -Math.PI / 2)`); await P.sleep(2500); await P.shot('bfe-' + k);
  await P.ev(`(async () => { [...document.querySelectorAll('button')].find((b) => /^original$/i.test(b.textContent.trim())).click(); await new Promise((r) => setTimeout(r, 8000)); return 1; })()`);
}
P.done();
