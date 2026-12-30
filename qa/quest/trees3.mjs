// Greater Faydark's original trees on the local server: which plants, trunks against floors and figures, trees one walks through
import fs from 'node:fs'; import { page } from './lib.mjs';
const D = JSON.parse(fs.readFileSync('atlas/data/named.json'));
const L = [...JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors, ...JSON.parse(fs.readFileSync('atlas/named/named.json')).named].filter((v) => D[v.id] && v.zone === 'gfaydark').map((v) => [v.id, D[v.id].slice(0, 3)]);
const P = await page(); await P.send('Network.enable'); await P.send('Network.setCacheDisabled', { cacheDisabled: true }); await P.size(1280, 720); await P.go('&orig'); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
const high = L.slice().sort((a, b) => b[1][2] - a[1][2])[0];
console.log('figures', L.length, 'highest', high.join(' '));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', ${JSON.stringify(high[1])}); for (let i = 0; i < 100 && !atlas.plants.old.live.get('gfaydark')?.ready; i++) await Q.frames(20); const e = atlas.plants.old.live.get('gfaydark'); if (!e?.ready) return 'original trees never came up';
  const b = await (await fetch('./orig/sky/index.json')).status; const I = atlas.plants.old.I; const r = await fetch('./orig/trees/gfaydark.bin'); const out = ['zones with original trees ' + Object.keys(I.zones).filter((z) => I.zones[z]).length + ', trunk kinds ' + e.models.length + ', trunks ' + e.models.reduce((s, m) => s + m.at.length / 8, 0) + ', meshes ' + e.list.length];
  const T = []; for (const { M, at } of e.models) { const [tx, tz, tr] = M.trunk; for (let o = 0; o < at.length; o += 8) { const s = at[o + 3], a = at[o + 5], c = at[o + 7], cs = 1 - 2 * a * a, sn = 2 * a * c; T.push({ x: at[o] + (tx * cs + tz * sn) * s, z: at[o + 2] + (tz * cs - tx * sn) * s, y0: at[o + 1] + M.y[0] * s, y1: at[o + 1] + M.y[1] * s * .7, top: at[o + 1] + M.y[1] * s, base: at[o + 1], w: tr * s }); } }
  window.TR = T; const F = ${JSON.stringify(L)}.map(([id, l]) => [id, Q.world('gfaydark', l)]);
  const inside = []; for (const [id, p] of F) for (const t of T) { const d = Math.hypot(p[0] - t.x, p[2] - t.z); if (d < t.w + 1.5 && p[1] < t.y1 && p[1] > t.y0 - 8) inside.push(id + ' ' + (d - t.w).toFixed(1)); }
  out.push('figures touching or inside a trunk: ' + (inside.join(', ') || 'none'));
  const thru = []; let n = 0; for (const t of T) { while (!W.gather(t.x, t.z, t.w + 2)); const land = W.land(t.x, t.z); const f = W.floor(t.x, t.z, t.top); if (f > -1e8 && f > land + 15) thru.push({ x: Math.round(t.x), z: Math.round(t.z), floor: Math.round(f), up: Math.round(f - land), w: +t.w.toFixed(1) }); if (++n % 200 === 0) await new Promise((s) => setTimeout(s, 0)); }
  window.THRU = thru; out.push('trunks that go through a floor above ground: ' + thru.length + ' of ' + T.length);
  return out.join('\\n'); })()`));
console.log(await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, T = window.TR; const F = ${JSON.stringify(L)}.map(([id, l]) => { const p = Q.world('gfaydark', l); while (!W.gather(p[0], p[2], 4)); return { id, p, up: Math.round(p[1] - W.land(p[0], p[2])), fl: W.floor(p[0], p[2], p[1] + 5) }; }).filter((q) => q.up > 30); window.UP = F;
  const clip = []; let n = 0; for (const t of T) { const R = t.w + .5; while (!W.gather(t.x, t.z, R + 2)); const land = W.land(t.x, t.z); for (let k = 0; k < 8; k++) { const x = t.x + Math.sin(k * .785) * R, z = t.z + Math.cos(k * .785) * R; const f = W.floor(x, z, t.top); if (f > -1e8 && f > land + 30) { clip.push([Math.round(x), Math.round(f - land), Math.round(z)]); break; } } if (++n % 200 === 0) await new Promise((s) => setTimeout(s, 0)); }
  return 'platform figures with a floor under them: ' + F.filter((q) => Math.abs(q.fl - q.p[1]) < 3).length + ' of ' + F.length + ' | trunks with a platform against their side: ' + clip.length + ' ' + JSON.stringify(clip.slice(0, 6)); })()`));
const spots = await P.ev(`window.UP.filter((q, i, a) => a.findIndex((o) => Math.hypot(o.p[0] - q.p[0], o.p[2] - q.p[2]) < 120) === i).slice(0, 8).map((q) => [q.id, q.p])`);
let k = 0;
for (const [id] of spots) { const l = L.find((v) => v[0] === id)[1]; console.log(id, await P.ev(`(async () => { const Q = window.Q, W = atlas.walk; await Q.stand('gfaydark', ${JSON.stringify(l)}); await Q.frames(120); Q.hideUI(); return 'feet ' + Math.round(W.p.y - W.land(W.p.x, W.p.z)) + ' over the ground'; })()`));
  for (let a = 0; a < 3; a++) { await P.ev(`(async () => { const W = atlas.walk; W.yaw = ${a} * 2.094; W.pitch = -.12; await window.Q.frames(8); })()`); const d = (await P.send('Page.captureScreenshot', { format: 'jpeg', quality: 75 })).result.data; fs.writeFileSync(`qa/quest/pics/kel-${String(k++).padStart(2, '0')}.jpg`, Buffer.from(d, 'base64')); }
  await P.ev('window.Q.hideUI(false)'); }
console.log('pictures', k, spots.map((s) => s[0]).join(' '));
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(300); await P.ev('window.I = []');
for (let i = 0; i < k; i++) await P.ev(`window.I.push('data:image/jpeg;base64,${fs.readFileSync(`qa/quest/pics/kel-${String(i).padStart(2, '0')}.jpg`).toString('base64')}')`);
const d = await P.ev(`(async () => { const C = document.createElement('canvas'); C.width = 1200; C.height = Math.ceil(window.I.length / 3) * 225; const g = C.getContext('2d'); for (let i = 0; i < window.I.length; i++) { const im = new Image(); im.src = window.I[i]; await im.decode(); g.drawImage(im, (i % 3) * 400, Math.floor(i / 3) * 225, 400, 225); } return C.toDataURL('image/jpeg', .9); })()`);
fs.writeFileSync('qa/quest/pics/kel.jpg', Buffer.from(d.split(',')[1], 'base64'));
P.done();
