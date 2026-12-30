// five zones in the original look: walk out and home from three places in each, stuck, falls and the time a frame takes
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go('&orig'); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const data = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const all = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => data[v.id]);
const pace = () => P.ev(`(async () => { const f = () => new Promise((r) => requestAnimationFrame(r)); for (let i = 0; i < 20; i++) await f(); let t = performance.now(); const l = []; for (let i = 0; i < 90; i++) { await f(); const n = performance.now(); l.push(n - t); t = n; } l.sort((a, b) => a - b); return Math.round(l[45]) + '/' + Math.round(l[85]); })()`);
const toggle = () => P.ev(`(async () => { const b = [...document.querySelectorAll('button')].find((x) => /original/i.test(x.textContent)); window.Q.hideUI(false); b.click(); await new Promise((r) => setTimeout(r, 5000)); window.Q.hideUI(); return b.getAttribute('aria-pressed'); })()`);
const v = all.find((x) => x.id === 'a-barbed-bone-skeleton-unrest'), at = JSON.stringify(data[v.id].slice(0, 3));
await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('unrest', ${at}); await Q.frames(150); Q.hideUI(); const q = await Q.plan([W.p.x + 220, null, W.p.z], { D: 4, max: 3500, tol: 30 }); window.PATH = q.path; })()`);
await toggle();
console.log('the path of the original look walked in ours', await P.ev(`(async () => { const Q = window.Q; await Q.stand('unrest', ${at}); await Q.frames(90); Q.hideUI(); const o = await Q.follow(window.PATH, { frames: 5000 }); return o.r + ' at ' + Q.pos().local.map(Math.round); })()`));
P.done();
