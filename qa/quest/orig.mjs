// the original look, local server only: stand in houses, look three ways, walk out and back. Pictures stay here.
import fs from 'node:fs'; import { page } from './lib.mjs';
const [from, to] = [+process.argv[2] || 0, +process.argv[3] || 99];
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false });
await P.go('&orig'); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('button', await P.ev(`[...document.querySelectorAll('button')].filter((b) => /original/i.test(b.textContent)).map((b) => b.textContent.trim() + ' ' + b.getAttribute('aria-pressed')).join(' | ')`));
const data = JSON.parse(fs.readFileSync('atlas/data/named.json')), all = JSON.parse(fs.readFileSync('atlas/named/vendors.json')).vendors;
const picks = [];
for (const [zone, n] of [['freporte', 2], ['freportw', 2], ['freportn', 2], ['qeynos', 2], ['qeynos2', 2], ['halas', 2], ['neriaka', 1], ['neriakb', 1], ['neriakc', 2], ['cabeast', 2], ['cabwest', 1], ['kaladima', 1], ['kaladimb', 1], ['kael', 2]]) {
  const l = all.filter((v) => v.zone === zone && data[v.id] && data[v.id][6] < 30), out = [];
  for (let i = 0; i < l.length && out.length < n; i++) { const e = l[Math.floor((i * 7 + 2) % l.length)], p = data[e.id]; if (!out.some((o) => Math.hypot(o.p[0] - p[0], o.p[2] - p[2]) < 90)) out.push({ zone, id: e.id, p: p.slice(0, 3) }); }
  picks.push(...out);
}
console.log('houses', picks.length); console.log('people off', await P.ev(`[atlas.ui.bT, atlas.ui.bM].map((b) => { if (b.getAttribute('aria-pressed') !== 'false') b.click(); return b.getAttribute('aria-pressed'); }).join()`));
const shots = [];
for (const [k, h] of picks.entries()) {
  if (k < from || k >= to) continue;
  const r = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, z = ${JSON.stringify(h.zone)}, at = ${JSON.stringify(h.p)};
    const st = await Q.stand(z, at); const home = [W.p.x, W.p.y, W.p.z]; await Q.frames(60);
    const after = Q.pos(); window._home = home; return JSON.stringify({ drop: Math.round(at[1] - after.local[1]), mode: after.mode, zone: after.zone }); })()`);
  const names = [];
  for (const yaw of [0, 120, 240]) { await P.ev(`(async () => { Q.hideUI(); await Q.look(${yaw}, 0); })()`); const n = 'o-' + k + '-' + yaw; await P.shot(n); names.push(n); }
  const walk = await P.ev(`(async () => { const Q = window.Q, W = atlas.walk, home = window._home; let p = null, far = 0;
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = await Q.plan([home[0] + dx * 80, null, home[2] + dz * 80], { D: 3, max: 2500, tol: 20 }); const f = Math.hypot(q.end[0] - home[0], q.end[2] - home[2]); if (f > far) { far = f; p = q; } if (f > 55) break; }
    if (far < 35) return 'no way out planned, far ' + Math.round(far);
    const o = await Q.follow(p.path, { frames: 3000 }); const b = o.r === 'there' ? await Q.go(home, { D: 3, max: 4000, tries: 3 }) : null;
    return 'out ' + o.r + ' ' + Math.round(far) + (b ? ' back ' + b.r : '') + ' fell ' + Math.round(home[1] - W.p.y); })()`);
  console.log(k, h.zone, h.id, r, walk);
  shots.push({ k, label: k + ' ' + h.zone + ' ' + h.id, names });
}
const set = shots.map((s) => ({ label: s.label, u: s.names.map((n) => 'data:image/jpeg;base64,' + fs.readFileSync('qa/quest/pics/' + n + '.jpg').toString('base64')) }));
await P.send('Page.navigate', { url: 'about:blank' }); await P.sleep(500);
for (let s = 0; s * 4 < set.length; s++) { const url = await P.ev(`(async (set) => { const c = document.createElement('canvas'); c.width = 1440; c.height = set.length * 300; const g = c.getContext('2d'); for (let i = 0; i < set.length; i++) { for (let j = 0; j < 3; j++) { const im = new Image(); im.src = set[i].u[j]; await im.decode(); g.drawImage(im, j * 480, i * 300, 480, 300); } g.fillStyle = '#000'; g.fillRect(0, i * 300, 460, 22); g.fillStyle = '#ff0'; g.font = '16px sans-serif'; g.fillText(set[i].label, 6, i * 300 + 17); } return c.toDataURL('image/jpeg', .85); })(${JSON.stringify(set.slice(s * 4, s * 4 + 4))})`); fs.writeFileSync('qa/quest/pics/osheet-' + from + '-' + s + '.jpg', Buffer.from(url.split(',')[1], 'base64')); }
P.done();
