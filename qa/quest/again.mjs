// five zones in the original look: walk out and home from three places in each, stuck, falls and the time a frame takes
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go('&orig'); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const data = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const all = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => data[v.id]);
const pace = () => P.ev(`(async () => { const f = () => new Promise((r) => requestAnimationFrame(r)); for (let i = 0; i < 20; i++) await f(); let t = performance.now(); const l = []; for (let i = 0; i < 90; i++) { await f(); const n = performance.now(); l.push(n - t); t = n; } l.sort((a, b) => a - b); return Math.round(l[45]) + '/' + Math.round(l[85]); })()`);
const toggle = () => P.ev(`(async () => { const b = [...document.querySelectorAll('button')].find((x) => /original/i.test(x.textContent)); window.Q.hideUI(false); b.click(); await new Promise((r) => setTimeout(r, 5000)); window.Q.hideUI(); return b.getAttribute('aria-pressed'); })()`);
const v = all.find((x) => x.id === 'a-barbed-bone-skeleton-unrest');
for (const [k, look] of ['ours', 'original', 'ours', 'original', 'ours', 'original'].entries()) {
  if (k) await toggle(); else if (look === 'ours') await toggle();
  const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('unrest', ${JSON.stringify(data[v.id].slice(0, 3))}); await Q.frames(120); Q.hideUI(); const home = [W.p.x, W.p.y, W.p.z];
    const q = await Q.plan([home[0] + 220, null, home[2]], { D: 4, max: 3500, tol: 30 }); const o = await Q.follow(q.path, { frames: 5000 }); const at = Q.pos().local.map(Math.round), end = [W.p.x, W.p.y, W.p.z];
    let free = []; if (o.r !== 'there') for (let y = 0; y < 8; y++) { const s = [W.p.x, W.p.z]; W.yaw = y * Math.PI / 4; await Q.frames(12, ['KeyW']); free.push(Math.round(Math.hypot(W.p.x - s[0], W.p.z - s[1]))); W.p.set(...end); await Q.frames(6); }
    return { path: q.path.length, far: Math.round(Math.hypot(q.end[0] - home[0], q.end[2] - home[2])), out: o.r, at, free: free.join(' ') }; })()`);
  console.log(look, JSON.stringify(r)); if (k === 1) await P.shot('unrest-stop');
}
await P.ev(`(async () => { await window.Q.stand('felwithea', ${JSON.stringify(data['elia-the-pure'].slice(0, 3))}); await window.Q.frames(60); window.Q.hideUI(); const W = atlas.walk, h = [W.p.x, W.p.y, W.p.z]; let best = null, far = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = await window.Q.plan([h[0] + dx * 220, null, h[2] + dz * 220], { D: 4, max: 3500, tol: 30 }); const f = Math.hypot(q.end[0] - h[0], q.end[2] - h[2]); if (f > far) { far = f; best = q; } if (f > 170) break; } await window.Q.follow(best.path, { frames: 5000 }); await window.Q.frames(30); })()`);
await P.shot('felwithe-stop');
P.done();
