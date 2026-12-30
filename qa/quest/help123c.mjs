import { page } from './lib.mjs';
const P = await page();
await P.send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 1, mobile: true }); await P.send('Emulation.setTouchEmulationEnabled', { enabled: true });
for (const [name, hash] of [['nocard', ''], ['card', '#lakerathe']]) {
  await P.go(hash); await P.sleep(1500);
  console.log(name, await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)); const vis = (x) => x.getClientRects().length > 0; const find = () => [...document.querySelectorAll('button')].find((x) => /^help$/i.test(x.textContent.trim()) && vis(x)); if (!find()) { document.querySelector('#b-more').click(); await s(400); } find().click(); await s(700); const e = document.querySelector('#help'), q = e.getBoundingClientRect(); let on = 0, n = 0; for (let y = q.top + 10; y < q.bottom; y += 12) for (const x of [q.left + 30, q.left + q.width / 2, q.right - 30]) { n++; const t = document.elementFromPoint(x, y); if (e.contains(t)) on++; } const p = document.querySelector('#panel'); return JSON.stringify({ card: !p.hidden, helpShownShare: Math.round(on / n * 100), helpTop: Math.round(q.top), helpBottom: Math.round(q.bottom), cardTop: p.hidden ? null : Math.round(p.getBoundingClientRect().top), z: [getComputedStyle(e).zIndex, getComputedStyle(p).zIndex] }); })()`));
  await P.shot('help123-phone-' + name);
}
P.done();
