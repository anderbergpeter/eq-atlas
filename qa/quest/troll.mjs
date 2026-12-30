import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(), W = 260, H = 320;
await P.send('Emulation.setDeviceMetricsOverride', { width: W * 2, height: H * 2, deviceScaleFactor: 1, mobile: false });
await P.send('Page.navigate', { url: 'https://eq-atlas.abacs.workers.dev/atlas/named/index.html?shot' }); for (let i = 0; i < 100 && (await P.ev('!!window.ready')) !== true; i++) await P.sleep(300);
await P.ev(`{ const b = document.querySelector('#b-man'); if (b.getAttribute('aria-pressed') === 'true') b.click(); }`);
const all = JSON.parse(await P.ev(`JSON.stringify(gallery.list.filter((e) => /troll/i.test(e.race || '') || /troll/i.test(e.model)).map((e) => [e.id, e.model, e.zone]))`));
const seen = {}; for (const [id, m, z] of all) (seen[m] ||= []).push(id); console.log(all.length, Object.entries(seen).map(([m, l]) => m + ':' + l.length).join(' '));
const pick = [...new Set([...Object.values(seen).flatMap((l) => l.filter((_, i) => i % Math.ceil(l.length / 6) === 0)), 'zahal-the-vile'])].filter((id) => all.some((a) => a[0] === id)).slice(0, 14);
const rows = [];
for (const id of pick) rows.push({ id, u: await P.ev(`(async () => { const G = gallery, e = G.list.find((x) => x.id === ${JSON.stringify(id)}); await G.show(e); const f = G.cur; f.still = true; const h = f.h, out = []; G.cam.clearViewOffset(); G.cam.aspect = ${W / H}; G.cam.updateProjectionMatrix();
  G.r.setSize(260, 320, false); for (const [y, size, a] of [[.5, 1.25, 0], [.5, 1.25, .8], [.5, 1.25, 1.57], [.5, 1.25, 3.14], [.85, .36, 2.4], [.1, .36, .9]]) { const D = h * size / 2 / Math.tan(G.cam.fov * Math.PI / 360); G.ctl.minDistance = 0; G.ctl.target.set(0, h * y, 0); G.cam.position.set(Math.sin(a) * D, h * y + (y < .2 ? h * .12 : 0), Math.cos(a) * D); G.ctl.update(); for (let i = 0; i < 3; i++) G.frame(20 + i * .001); out.push(G.r.domElement.toDataURL('image/jpeg', .8)); }
  return out; })()`) });
console.log(rows.map((r) => r.id + ' ' + (Array.isArray(r.u) ? r.u.length : String(r.u).slice(0, 200))).join('\n'));
const good = rows.filter((r) => Array.isArray(r.u));
for (let k = 0; k * 4 < good.length; k++) { const d = await P.ev(`(async () => { const R = ${JSON.stringify(good.slice(k * 4, k * 4 + 4))}, C = document.createElement('canvas'); C.width = ${W * 6}; C.height = R.length * ${H}; const x = C.getContext('2d'); for (let i = 0; i < R.length; i++) { for (let j = 0; j < 6; j++) { const im = new Image(); im.src = R[i].u[j]; await im.decode(); x.drawImage(im, j * ${W}, i * ${H}, ${W}, ${H}); } x.fillStyle = '#ff0'; x.font = '14px sans-serif'; x.fillText(R[i].id, 6, i * ${H} + 16); } return C.toDataURL('image/jpeg', .85); })()`); fs.writeFileSync('qa/quest/pics/troll' + k + '.jpg', Buffer.from(d.split(',')[1], 'base64')); }
P.done();
