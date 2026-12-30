import { page } from './lib.mjs';
const P = await page();
for (const [w, h, zoom] of [[1920, 950], [1536, 730, '125%'], [1280, 600, '150%'], [1097, 540, '175%'], [960, 475, '200%'], [375, 812], [812, 375]]) {
  const phone = w < 500 || h < 420; await P.send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: phone }); await P.send('Emulation.setTouchEmulationEnabled', { enabled: phone }); await P.go(); await P.sleep(1000);
  const r = await P.ev(`(async () => { const q = (s) => document.querySelector(s), vis = (e) => e && getComputedStyle(e).display !== 'none'; if (vis(q('#b-help'))) q('#b-help').click(); else { q('#b-more')?.click(); await new Promise((r) => setTimeout(r, 300)); q('#b-help').click(); } await new Promise((r) => setTimeout(r, 500)); const e = q('#help'), b = e.getBoundingClientRect(); return { top: Math.round(b.top), height: Math.round(b.height), left: Math.round(b.left), right: Math.round(b.right), scrolls: e.scrollHeight > e.clientHeight + 1 && getComputedStyle(e).overflowY !== 'visible', view: innerWidth + 'x' + innerHeight }; })()`);
  console.log(w, h, zoom || '100%', JSON.stringify(r)); await P.shot(`help-${w}x${h}`);
}
P.done();
