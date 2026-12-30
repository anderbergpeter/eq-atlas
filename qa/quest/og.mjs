import { page } from './lib.mjs'; import fs from 'node:fs';
const D = JSON.parse(fs.readFileSync('qa/quest/ids122.json'));
const all = [...new Set([...D.added.map((e) => e[0]), ...D.ogres.filter((e) => e[1] === 'oggok').map((e) => e[0]), ...D.ogres.filter((e) => e[1] === 'feerrott').map((e) => e[0])])];
const [from, to] = process.argv.slice(2).map(Number); console.log('total', all.length);
const P = await page(); await P.send('Emulation.setDeviceMetricsOverride', { width: 960, height: 600, deviceScaleFactor: 1, mobile: false }); await P.go(); await P.ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const id of all.slice(from, to)) {
  const r = await P.ev(`(async () => { const A = atlas, M = A.mobs, W = A.walk, s = (ms) => new Promise((r) => setTimeout(r, ms)); const e = M.list.find((x) => x.id === '${id}'); if (!e) return 'NOT IN LIST'; window.Q.hideUI(false); W.stop(); A.rig.setFree(false); await M.go(e); for (let k = 0; k < 80 && (A.busy || A.rig.anim); k++) await s(100); await s(2600); const f = M.out.get(e); if (!f) return e.zone + ' NOT OUT'; const p = f.pos, h = f.h; for (let k = 0; k < 300 && !W.gather(p.x, p.z, 12); k++) await s(10); const g = Math.max(W.floor(p.x, p.z, p.y + 3), W.land(p.x, p.z, p.y)), roof = W.over(p.x, p.z, p.y + 1)[0];
    const clear = []; for (let d = 0; d < 8; d++) { const a = d * Math.PI / 4; let c = 9; for (const y of [.3, .55, .8]) for (let rr = .4; rr < c; rr += .4) if (W.cross(p.x, p.z, p.x + Math.sin(a) * rr, p.z + Math.cos(a) * rr, p.y + h * y)) { c = rr; break; } clear.push(c); }
    window.Q.hideUI(); return [e.zone, 'h' + h.toFixed(1), 'off' + (g < -1e8 ? 'NOFLOOR' : (p.y - g).toFixed(1)), 'head' + Math.min(99, roof - p.y - h).toFixed(1), 'min' + Math.min(...clear).toFixed(1), 'tight' + clear.filter((c) => c < h * .18).length, W.water(p) > p.y ? 'water' + (W.water(p) - p.y).toFixed(1) : ''].join(' '); })()`);
  console.log(id, r); await P.shot('og-' + id);
}
P.done();
