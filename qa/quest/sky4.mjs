// walk from the pool hall to the bank rooms, both ways, and take a picture every so often looking the way one goes
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go(''); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
await P.ev(`(async () => { const Q = window.Q; await Q.stand('skyshrine', [751, 40, -290]); await Q.frames(120); })()`);
const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('skyshrine', [350, 40, -450]); await Q.frames(60); const from = Q.pos().local.map(Math.round); const g = Q.world('skyshrine', [704, 10, -571]); const p = await Q.plan(g, { D: 3, max: 60000 }); window.PATH = p.path; const f = await Q.follow(p.path, {}); const at = Q.pos().local.map(Math.round); const back = await Q.go(Q.world('skyshrine', [350, 40, -450]), { D: 3, max: 60000, tries: 3 });
  return JSON.stringify({ from, planned: p.ok, short: Math.round(p.short || 0), walk: f.r, at, back: back.r, path: p.path.filter((q, i) => i % 8 === 0 || i === p.path.length - 1).map((q) => Q.local('skyshrine', q).map(Math.round).join()) }); })()`);
console.log(r);
const n = await P.ev(`(() => { let d = 0; window.SPOTS = []; const L = window.PATH; for (let i = 1; i < L.length; i++) { d += Math.hypot(L[i][0] - L[i-1][0], L[i][2] - L[i-1][2]); if (d > 45 || i === 1) { d = 0; const j = Math.min(L.length - 1, i + 6); window.SPOTS.push([L[i], Math.atan2(-(L[j][0] - L[i][0]), -(L[j][2] - L[i][2]))]); } } return window.SPOTS.length; })()`);
for (let k = 0; k < Math.min(n, 24); k++) {
  const at = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, [p, yaw] = window.SPOTS[${k}]; Q.hideUI(); W.p.set(p[0], p[1] + .3, p[2]); W.safe = W.p.clone(); W.v.set(0, 0, 0); W.from = null; W.yaw = yaw; W.pitch = -.08; await Q.frames(20); return Q.local('skyshrine', [W.p.x, W.p.y, W.p.z]).map(Math.round).join(); })()`);
  fs.writeFileSync(`qa/quest/pics/bk-${String(k).padStart(2, '0')}.jpg`, Buffer.from((await P.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).result.data, 'base64')); console.log(k, at);
}
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(300); await P.ev('window.I = []');
const m = Math.min(n, 24);
for (let i = 0; i < m; i++) await P.ev(`window.I.push('data:image/jpeg;base64,${fs.readFileSync(`qa/quest/pics/bk-${String(i).padStart(2, '0')}.jpg`).toString('base64')}')`);
for (let s = 0; s * 12 < m; s++) { const d = await P.ev(`(async () => { const R = window.I.slice(${s * 12}, ${s * 12 + 12}), C = document.createElement('canvas'); C.width = 1200; C.height = Math.ceil(R.length / 3) * 225; const g = C.getContext('2d'); for (let i = 0; i < R.length; i++) { const im = new Image(); im.src = R[i]; await im.decode(); const x = (i % 3) * 400, y = Math.floor(i / 3) * 225; g.drawImage(im, x, y, 400, 225); g.fillStyle = '#ff0'; g.font = 'bold 16px sans-serif'; g.fillText(${s * 12} + i, x + 5, y + 18); g.strokeStyle = '#ff0'; g.strokeRect(x, y, 400, 225); } return C.toDataURL('image/jpeg', .9); })()`); fs.writeFileSync(`qa/quest/pics/bank-${s}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
P.done();
