import { page } from './lib.mjs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 1000, height: 640, deviceScaleFactor: 1, mobile: false }); await P.go();
for (const [id, n] of [['library-book', 2], ['quellious-symbols', 1], ['quellious-symbols', 10], ['vasty-deep-water', 4], ['the-bridge', 3], ['colliers-weapon-treatment', 1]]) {
  await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas; await A.ui.quests.open('${id}', ${n}); await s(500); for (let k = 0; k < 120 && (A.busy || A.rig.anim); k++) await s(100); await s(5000); })()`); await P.shot(`mk-${id}-${n}`);
}
P.done();
