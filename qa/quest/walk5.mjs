// five zones in the original look: walk out and home from three places in each, stuck, falls and the time a frame takes
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go('&orig'); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const data = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const all = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => data[v.id]);
const pace = () => P.ev(`(async () => { const f = () => new Promise((r) => requestAnimationFrame(r)); for (let i = 0; i < 20; i++) await f(); let t = performance.now(); const l = []; for (let i = 0; i < 90; i++) { await f(); const n = performance.now(); l.push(n - t); t = n; } l.sort((a, b) => a - b); return Math.round(l[45]) + '/' + Math.round(l[85]); })()`);
const toggle = () => P.ev(`(async () => { const b = [...document.querySelectorAll('button')].find((x) => /original/i.test(x.textContent)); window.Q.hideUI(false); b.click(); await new Promise((r) => setTimeout(r, 5000)); window.Q.hideUI(); return b.getAttribute('aria-pressed'); })()`);
for (const zone of process.argv[2].split(',')) {
  const here = all.filter((v) => v.zone === zone); const spots = [here[0]];
  for (let k = 0; k < 2; k++) spots.push(here.map((v) => [Math.min(...spots.map((s) => Math.hypot(data[v.id][0] - data[s.id][0], data[v.id][2] - data[s.id][2]))), v]).sort((a, b) => b[0] - a[0])[0][1]);
  for (const [n, v] of spots.entries()) {
    const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('${zone}', ${JSON.stringify(data[v.id].slice(0, 3))}); await Q.frames(60); Q.hideUI(); const home = [W.p.x, W.p.y, W.p.z];
      let best = null, far = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = await Q.plan([home[0] + dx * 220, null, home[2] + dz * 220], { D: 4, max: 3500, tol: 30 }); const f = Math.hypot(q.end[0] - home[0], q.end[2] - home[2]); if (f > far) { far = f; best = q; } if (f > 170) break; }
      let low = home[1], max = 0, was = W.p.y, on = true; const watch = () => { if (!on) return; low = Math.min(low, W.p.y); max = Math.max(max, was - W.p.y); was = W.p.y; requestAnimationFrame(watch); }; watch();
      const o = await Q.follow(best.path, { frames: 5000 }); const at = Q.pos(); const b = await Q.go(home, { D: 4, max: 20000, tries: 4 }); on = false;
      let free = null; if (b.r !== 'there') { const s = [W.p.x, W.p.z]; free = 0; for (let y = 0; y < 8; y++) { W.yaw = y * Math.PI / 4; await Q.frames(40, ['KeyW']); free = Math.max(free, Math.round(Math.hypot(W.p.x - s[0], W.p.z - s[1]))); } }
      return { out: o.r, far: Math.round(far), back: b.r, left: Math.round(Math.hypot(W.p.x - home[0], W.p.z - home[2])), dy: Math.round(W.p.y - home[1]), deepest: Math.round(low - home[1]), step: +max.toFixed(1), free, ground: W.ground, swim: Q.pos().swim, at: at.local.map(Math.round) }; })()`);
    let t = ''; if (n === 0) { await P.ev(`(async () => { await window.Q.stand('${zone}', ${JSON.stringify(data[v.id].slice(0, 3))}); await window.Q.frames(90); window.Q.hideUI(); })()`); const o = await pace(); await P.shot('w-' + zone); await toggle(); const u = await pace(); await toggle(); t = ' | ms a frame (middle/slow) original ' + o + ', ours ' + u; }
    console.log(zone, v.id, JSON.stringify(r) + t);
  }
}
P.done();
