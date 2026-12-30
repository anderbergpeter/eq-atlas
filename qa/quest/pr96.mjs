// the repaired steps of PR 96: fly to each, say where the camera ends and picture it
import fs from 'node:fs'; import { page } from './lib.mjs';
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go();
const want = [['monk epic', 27], ['monk epic', 28], ['shaman epic', 22], ['rogue redemption', 22], ['druid epic', 52], ['shaman epic', 26], ['shaman epic', 30], ['monk headbands', 10], ['ivy etched armor', 13], ['the emissary', 3], ['fire goblin runner', 2]];
const shots = [];
for (const [name, n] of want) {
  const r = await P.ev(`(async () => { const s = (ms) => new Promise((r) => setTimeout(r, ms)), A = atlas, U = A.ui.quests; await U.load(); const x = U.list.find((q) => q.name.toLowerCase().startsWith('${name}')) || U.list.find((q) => q.name.toLowerCase().includes('${name}')); if (!x) return 'no quest'; const q = await U.quest(x.id); await U.open(x.id); await s(800); U.at(q, ${n}); let p = null, still = 0; for (let k = 0; k < 160 && still < 8; k++) { await s(200); const c = A.cam.position; still = !A.busy && !A.rig.anim && p && c.distanceTo(p) < 1 ? still + 1 : 0; p = c.clone(); } await s(1500); const [who, zone, loc] = q.steps[${n} - 1].at[0], f = who && U.figure(who, zone), o = f && A.mobs.out.get(f); return x.id + ' step ${n}: ' + who + ' in ' + zone + ' ' + JSON.stringify(loc) + ' | figure ' + (f ? f.id + ' ' + JSON.stringify(f.loc) + (o ? ' d' + Math.round(A.cam.position.distanceTo(o.pos)) : ' not out') : 'none') + ' | shown ' + document.querySelector('#herename')?.textContent + ' | text: ' + (q.steps[${n} - 1].text || '').slice(0, 90); })()`);
  console.log(r); const id = name.replace(/ /g, '-') + '-' + n; await P.shot('s-' + id); shots.push(id);
}
const set = shots.map((id) => [id, 'data:image/jpeg;base64,' + fs.readFileSync('qa/quest/pics/s-' + id + '.jpg').toString('base64')]);
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(500);
const url = await P.ev(`(async (set) => { const c = document.createElement('canvas'); c.width = 1440; c.height = Math.ceil(set.length / 3) * 300; const g = c.getContext('2d'); for (let i = 0; i < set.length; i++) { const im = new Image(); im.src = set[i][1]; await im.decode(); const x = (i % 3) * 480, y = Math.floor(i / 3) * 300; g.drawImage(im, x, y, 480, 300); g.fillStyle = '#000'; g.fillRect(x, y + 278, 300, 22); g.fillStyle = '#ff0'; g.font = '16px sans-serif'; g.fillText(set[i][0], x + 6, y + 295); } return c.toDataURL('image/jpeg', .85); })(${JSON.stringify(set)})`);
fs.writeFileSync('qa/quest/pics/pr96.jpg', Buffer.from(url.split(',')[1], 'base64'));
P.done();
