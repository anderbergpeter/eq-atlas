// streaks on walls at the highest Graphics step? Several views in Kelethin and in a grazing look, High against Very high
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const P = await page(); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', ${JSON.stringify(D['aleena-lightleaf'].slice(0, 3))}); await Q.frames(200); Q.hideUI(); window.VIEW = [W.p.clone(), W.yaw]; return 1; })()`);
const lev = (v) => P.ev(`(async () => { const s = document.querySelector('#gfxlev'); s.value = ${v}; s.dispatchEvent(new Event('input', { bubbles: true })); s.dispatchEvent(new Event('change', { bubbles: true })); await new Promise((r) => setTimeout(r, 7000)); return 1; })()`);
for (const v of [3, 4]) { await lev(v); for (let k = 0; k < 4; k++) { await P.ev(`(async () => { const W = atlas.walk, [p, yaw] = window.VIEW; W.p.copy(p); W.v.set(0, 0, 0); W.yaw = yaw + ${k} * Math.PI / 2 + .6; W.pitch = -.15; await window.Q.frames(6); await window.Q.draw(600); return 1; })()`); await P.shot(`st-${v}-${k}`); } }
await lev(2);
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(300);
const data = []; for (const v of [3, 4]) for (let k = 0; k < 4; k++) data.push('data:image/jpeg;base64,' + fs.readFileSync(`qa/quest/pics/st-${v}-${k}.jpg`).toString('base64'));
await P.ev(`window.I = ${JSON.stringify(data)}`);
const d = await P.ev(`(async () => { const C = document.createElement('canvas'); C.width = 1920; C.height = 4 * 540; const g = C.getContext('2d'); for (let i = 0; i < 8; i++) { const im = new Image(); im.src = window.I[i]; await im.decode(); const x = Math.floor(i / 4) * 960, y = (i % 4) * 540; g.drawImage(im, x, y, 960, 540); g.fillStyle = '#ff0'; g.font = 'bold 20px sans-serif'; g.fillText((i < 4 ? 'High ' : 'Very high ') + (i % 4), x + 8, y + 530); g.strokeStyle = '#ff0'; g.strokeRect(x, y, 960, 540); } return C.toDataURL('image/jpeg', .9); })()`);
fs.writeFileSync('qa/quest/pics/streaks.jpg', Buffer.from(d.split(',')[1], 'base64'));
P.done();
