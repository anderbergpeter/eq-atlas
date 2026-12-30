import fs from 'node:fs';
import { page } from './quest/lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(); await P.sleep(3000); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
// run and jump against both walls of the ravine from three places
console.log(await P.ev(`(async () => { const W = atlas.walk, K = atlas.rig.keys, out = [], A0 = [-67030, -25602], B = [-67220, -25820]; const ux = B[0] - A0[0], uz = B[1] - A0[1], L = Math.hypot(ux, uz);
  for (const t of [.15, .5, .85]) for (const side of [1, -1]) { const x = A0[0] + ux * t, z = A0[1] + uz * t; await Q.stand('qey2hh1', [x, 90, z], { world: true }); const y0 = W.p.y; const dx = -uz / L * side, dz = ux / L * side; let top = y0;
    for (let i = 0; i < 420; i++) { if (W.hold || atlas.busy) break; K.clear(); K.add('KeyW'); K.add('ShiftLeft'); if (i % 20 < 3) K.add('Space'); W.yaw = Math.atan2(-dx, -dz) + (i > 210 ? .7 : 0); W.update(1 / 30); K.clear(); top = Math.max(top, W.p.y); if (i % 10 === 9) await new Promise((r) => setTimeout(r, 0)); }
    out.push({ t, side, off: Math.round(Math.abs((W.p.x - A0[0]) * -uz / L + (W.p.z - A0[1]) * ux / L)), rose: Math.round(top - y0), end: Math.round(W.p.y - y0), zone: atlas.zoneAt(W.p.x, W.p.z) }); }
  return JSON.stringify(out); })()`));
for (const [n, w, h] of [['320', 320, 568], ['side', 812, 375]]) {
  await P.ev(`atlas.walk.stop()`); await P.size(w, h); await P.ev(`atlas.ui.zone ? 0 : 0`);
  await P.ev(`(async () => { const i = document.querySelector('#q'); i.focus(); i.value = 'greater faydark'; i.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((r) => setTimeout(r, 900)); document.querySelector('#hits button')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); })()`); await P.sleep(9000); await P.shot('p29-' + n);
  await P.ev(`atlas.walk.start()`); await P.sleep(4000); await P.shot('p29-walk-' + n);
}
P.done();
