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
console.log(await P.ev(`(() => { const Q = window.Q, W = atlas.walk, T = window.TR; const F = ${JSON.stringify(L)}.map(([id, l]) => { const p = Q.world('gfaydark', l); while (!W.gather(p[0], p[2], 4)); return { id, p, up: Math.round(p[1] - W.land(p[0], p[2])) }; }).filter((q) => q.up > 30);
  const H = T.map((t) => t.top - t.base).sort((a, b) => a - b); window.UP = F;
  return 'figures up on platforms: ' + F.length + ', heights over ground ' + [...new Set(F.map((q) => q.up))].sort((a, b) => a - b).slice(0, 12).join() + ' | trunk height middle ' + Math.round(H[H.length >> 1]) + ', tallest ' + Math.round(H.at(-1)) + ' | nearest trunk to each platform figure: ' + F.slice(0, 40).map((f) => { let m = 1e9; for (const t of T) if (f.p[1] < t.top && f.p[1] > t.y0) m = Math.min(m, Math.hypot(f.p[0] - t.x, f.p[2] - t.z) - t.w); return Math.round(m); }).join(); })()`));
console.log(await P.ev(`JSON.stringify(window.THRU.sort((a, b) => b.up - a.up).slice(0, 12))`));
P.done();
