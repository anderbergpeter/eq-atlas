// head and hands close up, ours only
import fs from 'node:fs'; import { page } from '../quest/lib.mjs';
const P = await page(), W = 300, H = 300;
const ids = ['andad-filla', 'bank-clerk-jaylin', 'rushka-deklamoor', 'gamin-griststone', 'nella-stonebraids', 'bristlebane', 'peachy-d-vicci', 'khrix-fritchoff', 'brother-qwinn', 'officer-grush', 'lord-grimrot', 'jaeil-the-wretched'];
await P.send('Emulation.setDeviceMetricsOverride', { width: W * 2, height: H * 2, deviceScaleFactor: 1, mobile: false });
await P.send('Page.navigate', { url: 'http://127.0.0.1:8141/atlas/named/index.html?shot' }); for (let i = 0; i < 100 && (await P.ev('!!window.ready')) !== true; i++) await P.sleep(300);
await P.ev(`{ const b = document.querySelector('#b-man'); if (b.getAttribute('aria-pressed') === 'true') b.click(); }`);
const rows = [];
for (const id of ids) rows.push({ id, u: await P.ev(`(async () => { const G = gallery, e = G.list.find((x) => x.id === ${JSON.stringify(id)}); if (!e) return null; await G.show(e); const f = G.cur; f.still = true; const h = f.h, out = []; G.cam.clearViewOffset(); G.cam.aspect = 1; G.cam.updateProjectionMatrix();
  for (const [y, size, a] of [[.91, .24, 0], [.91, .24, 1.2], [.47, .30, .5], [.47, .30, 1.6]]) { const D = h * size / 2 / Math.tan(G.cam.fov * Math.PI / 360); G.ctl.minDistance = 0; G.ctl.target.set(a && y < .5 ? h * .14 : 0, h * y, 0); G.cam.position.set(G.ctl.target.x + Math.sin(a) * D, h * y, Math.cos(a) * D); for (let i = 0; i < 3; i++) G.frame(20 + i * .001); out.push(G.r.domElement.toDataURL('image/jpeg', .9)); } return out; })()`) });
await P.send('Page.navigate', { url: 'http://127.0.0.1:8141/qa/models/orig.html' }); for (let i = 0; i < 50 && (await P.ev('!!window.ok')) !== true; i++) await P.sleep(200);
const good = rows.filter((r) => Array.isArray(r.u)); console.log(good.length, rows.filter((r) => !Array.isArray(r.u)).map((r) => r.id + ' ' + r.u));
for (let k = 0; k * 6 < good.length; k++) { const d = await P.ev(`(async () => { const R = ${JSON.stringify(good.slice(k * 6, k * 6 + 6))}, C = document.createElement('canvas'); C.width = ${W * 4}; C.height = R.length * ${H}; const x = C.getContext('2d'); for (let i = 0; i < R.length; i++) { for (let j = 0; j < 4; j++) { const im = new Image(); im.src = R[i].u[j]; await im.decode(); x.drawImage(im, j * ${W}, i * ${H}, ${W}, ${H}); } x.fillStyle = '#fff'; x.font = 'bold 16px sans-serif'; x.fillText(R[i].id, 6, i * ${H} + 18); } return C.toDataURL('image/jpeg', .88); })()`); fs.writeFileSync(`qa/models/pics/close-${k}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
P.done();
