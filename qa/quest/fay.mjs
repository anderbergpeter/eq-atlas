// Greater Faydark in the original look on the public site: every step of Graphics, computer and phone
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const P = await page(); await P.send('Network.enable'); await P.size(1280, 720);
await P.ev('localStorage.clear()'); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; window.ERR = []; addEventListener('error', (e) => window.ERR.push(e.message)); addEventListener('unhandledrejection', (e) => window.ERR.push(String(e.reason))); const oe = console.error; console.error = (...a) => { window.ERR.push(a.join(' ').slice(0, 200)); oe(...a); }; await Q.stand('gfaydark', ${JSON.stringify(D['aleena-lightleaf'].slice(0, 3))}); await Q.frames(200); window.VIEW = [W.p.clone(), W.yaw]; return 1; })()`);
const lev = (v) => P.ev(`(async () => { const s = document.querySelector('#gfxlev'); s.value = ${v}; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); await new Promise((r) => setTimeout(r, 7000)); await window.Q.frames(5); await window.Q.draw(500); const n = []; for (let i = 0; i < 12; i++) { const t = performance.now(); await new Promise((r) => requestAnimationFrame(r)); n.push(performance.now() - t); } n.sort((a, b) => a - b); return document.querySelector('#gfxname')?.textContent + ' | Original ' + [...document.querySelectorAll('button')].find((b) => /^original$/i.test(b.textContent.trim()))?.getAttribute('aria-pressed') + ' | tree zones ' + atlas.plants.old?.live.size + ' | frame ' + Math.round(n[6]) + ' ms'; })()`);
for (const [w, h, tag] of [[1280, 720, 'pc'], [390, 844, 'phone']]) {
  if (tag === 'phone') { await P.size(w, h); await P.sleep(3000); }
  for (const v of [-1, 0, 1, 2, 3, 4]) { console.log(tag, v, await lev(v)); await P.shot(`fay-${tag}-${v + 1}`); }
  await lev(2);
}
console.log('errors', await P.ev('JSON.stringify(window.ERR.slice(0, 8))'));
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(300);
for (const [tag, cw, ch, cols] of [['pc', 640, 360, 3], ['phone', 260, 563, 6]]) { await P.size(1920, 1200); const data = [0, 1, 2, 3, 4, 5].map((i) => 'data:image/jpeg;base64,' + fs.readFileSync(`qa/quest/pics/fay-${tag}-${i}.jpg`).toString('base64')); await P.ev(`window.I = ${JSON.stringify(data)}`); const d = await P.ev(`(async () => { const C = document.createElement('canvas'); C.width = ${cw * cols}; C.height = ${ch} * Math.ceil(6 / ${cols}); const g = C.getContext('2d'); for (let i = 0; i < 6; i++) { const im = new Image(); im.src = window.I[i]; await im.decode(); const x = (i % ${cols}) * ${cw}, y = Math.floor(i / ${cols}) * ${ch}; g.drawImage(im, x, y, ${cw}, ${ch}); g.fillStyle = '#ff0'; g.font = 'bold 16px sans-serif'; g.fillText('step ' + i, x + 6, y + ${ch} - 8); g.strokeStyle = '#ff0'; g.strokeRect(x, y, ${cw}, ${ch}); } return C.toDataURL('image/jpeg', .9); })()`); fs.writeFileSync(`qa/quest/pics/faysheet-${tag}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
P.done();
