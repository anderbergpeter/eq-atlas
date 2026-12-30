// original figures that stood sideways: five pictures over half a minute each
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.size(1280, 720); await P.go('&orig'); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const ids = ['aarina-ratsbone', 'rueppy-kutpurse', 'assistant-buford', 'hendi-mrubble', 'vacto-molunel'];
const rows = [];
for (const id of ids) {
  await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas; const e = window.cur = A.mobs.list.find((x) => x.id === '${id}'); window.Q.hideUI(false); await A.mobs.go(e); let q = null, still = 0; for (let k = 0; k < 150 && still < 7; k++) { await s(200); const c = A.cam.position; still = !A.busy && !A.rig.anim && q && c.distanceTo(q) < 1 ? still + 1 : 0; q = c.clone(); } await s(1500); })()`);
  const info = await P.ev(`(async () => { for (let i = 0; i < 60; i++) { const g = atlas.mobs.out.get(window.cur); if (g && String(g.M.id).startsWith('orig:')) { window.Q.hideUI(); const T = await import('three'), A = atlas; const at = (dy) => { const v = new T.Vector3(g.pos.x, g.pos.y + dy, g.pos.z).project(A.cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }; const to = Math.atan2(A.cam.position.x - g.pos.x, A.cam.position.z - g.pos.z); return { id: g.M.id, b: at(0), t: at(g.h), off: Math.round(((to - g.yaw) * 180 / Math.PI + 540) % 360 - 180) }; } await new Promise((r) => setTimeout(r, 200)); } return null; })()`);
  if (!info) { console.log(id, 'no original'); continue; }
  const h = Math.abs(info.b[1] - info.t[1]), side = Math.min(720, Math.max(90, h * 1.45)), clip = { x: Math.max(0, Math.min(1280 - side, info.t[0] - side / 2)), y: Math.max(0, Math.min(720 - side, (info.b[1] + info.t[1]) / 2 - side / 2)), width: side, height: side, scale: 240 / side };
  const u = []; for (let k = 0; k < 5; k++) { u.push((await P.send('Page.captureScreenshot', { format: 'jpeg', quality: 90, clip })).result.data); await P.sleep(6300); }
  console.log(id, info.id, 'camera is', info.off, 'degrees from where the figure is turned'); rows.push({ label: id + ' ' + info.id, u });
}
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(700);
await P.ev(`(() => { const c = document.createElement('canvas'); c.width = 1200; c.height = ${rows.length * 240}; window.c = c; })()`);
for (let i = 0; i < rows.length; i++) for (let k = 0; k < 5; k++) await P.ev(`(async () => { const im = new Image(); im.src = 'data:image/jpeg;base64,${rows[i].u[k]}'; await im.decode(); const g = window.c.getContext('2d'); g.drawImage(im, ${k * 240}, ${i * 240}, 240, 240); ${k === 4 ? `g.fillStyle = '#000'; g.fillRect(0, ${i * 240}, 300, 18); g.fillStyle = '#ff0'; g.font = '14px sans-serif'; g.fillText(${JSON.stringify(rows[i].label)}, 4, ${i * 240 + 14});` : ''} })()`);
const url = await P.ev(`window.c.toDataURL('image/jpeg', .9)`); fs.writeFileSync('qa/quest/pics/face.jpg', Buffer.from(url.split(',')[1], 'base64'));
P.done();
