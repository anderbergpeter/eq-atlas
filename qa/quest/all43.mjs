// the 43 resized creatures: each visited on the public site (what is under it), then drawn beside a man in the gallery
import fs from 'node:fs'; import cp from 'node:child_process'; import { page } from './lib.mjs';
const J = (r) => JSON.parse(cp.execSync(`git show ${r}:atlas/named/named.json`, { maxBuffer: 1e8 })).named;
const old = new Map(J('1d92cc32~1').map((v) => [v.id + '|' + v.zone, v])), L = J('1d92cc32').filter((v) => JSON.stringify(old.get(v.id + '|' + v.zone)) !== JSON.stringify(v));
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(640, 400); await P.go('');
const world = [];
for (const v of L) {
  const r = await P.ev(`(async () => { const m = atlas.mobs, e = m.list.find((x) => x.id === ${JSON.stringify(v.id)} && x.zone === ${JSON.stringify(v.zone)}) || m.list.find((x) => x.id === ${JSON.stringify(v.id)}); if (!e) return 'not listed'; m.go(e); let f; for (let i = 0; i < 60; i++) { await new Promise((s) => setTimeout(s, 250)); f = m.out.get(e); if (f && i > 14) break; } if (!f) return 'no figure'; const p = f.pos, K = atlas.walk; K.gather(p.x, p.z, 8); const fl = K.floor(p.x, p.z, p.y + 2), land = K.land(p.x, p.z), w = K.water(p); return { h: +f.h.toFixed(1), floor: fl > -1e8 ? +(p.y - fl).toFixed(1) : null, land: land > -1e8 ? +(p.y - land).toFixed(1) : null, wet: w > -1e8 }; })()`);
  console.log(v.id, v.zone, JSON.stringify(r)); world.push([v.id, (await P.send('Page.captureScreenshot', { format: 'jpeg', quality: 80 })).result.data]);
}
await P.size(1280, 800); await P.send('Page.navigate', { url: 'https://eq-atlas.abacs.workers.dev/atlas/named/index.html?shot' }); for (let i = 0; i < 100 && (await P.ev('!!window.ready')) !== true; i++) await P.sleep(300);
const man = [];
await P.ev(`{ const b = document.querySelector('#b-man'); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); }`); console.log('man button', await P.ev(`document.querySelector('#b-man')?.getAttribute('aria-pressed')`));
for (const v of L) {
  const u = await P.ev(`(async () => { const G = gallery, e = G.list.find((x) => x.id === ${JSON.stringify(v.id)}); if (!e) return null; await G.show(e); const f = G.cur; f.still = true; G.cam.clearViewOffset(); G.cam.aspect = 1.6; G.cam.updateProjectionMatrix(); G.r.setSize(480, 300, false); const tall = Math.max(f.h, 8), wide = Math.max(f.r || f.h, 4), D = Math.max(tall * 1.5, wide * 3) / 2 / Math.tan(G.cam.fov * Math.PI / 360); G.ctl.minDistance = 0; G.ctl.maxDistance = 1e5; G.ctl.target.set(0, tall * .4, 0); G.cam.position.set(Math.sin(.45) * D, tall * .4 + D * .18, Math.cos(.45) * D); G.ctl.update(); for (let i = 0; i < 3; i++) G.frame(20 + i * .001); return G.r.domElement.toDataURL('image/jpeg', .9); })()`);
  if (u && u.startsWith('data:')) man.push([v.id, u.split(',')[1]]); else console.log('not in gallery', v.id, u);
}
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(300);
for (const [tag, list, w, h] of [['w', world, 320, 200], ['m', man, 320, 200]]) {
  await P.ev(`{ window.I = []; }`); for (const [id, d] of list) await P.ev(`window.I.push([${JSON.stringify(id)}, 'data:image/jpeg;base64,${d}'])`);
  for (let k = 0; k * 24 < list.length; k++) { const d = await P.ev(`(async () => { const R = window.I.slice(${k * 24}, ${k * 24 + 24}), C = document.createElement('canvas'); C.width = ${w * 4}; C.height = Math.ceil(R.length / 4) * ${h}; const g = C.getContext('2d'); for (let i = 0; i < R.length; i++) { const im = new Image(); im.src = R[i][1]; await im.decode(); const x = (i % 4) * ${w}, y = Math.floor(i / 4) * ${h}; g.drawImage(im, x, y, ${w}, ${h}); g.fillStyle = '#000'; g.fillRect(x, y, ${w}, 15); g.fillStyle = '#ff0'; g.font = '12px sans-serif'; g.fillText(R[i][0], x + 3, y + 12); g.strokeStyle = '#ff0'; g.strokeRect(x, y, ${w}, ${h}); } return C.toDataURL('image/jpeg', .9); })()`); fs.writeFileSync(`qa/quest/pics/c43-${tag}${k}.jpg`, Buffer.from(d.split(',')[1], 'base64')); }
}
P.done();
