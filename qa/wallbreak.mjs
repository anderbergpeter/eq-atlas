// try to break the ravine walls: node qa/wallbreak.mjs [name ...]   (QA Chrome on 9760, server on 8141)
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const c = (x0, x1, z0, z1) => [(x0 + x1) / 2, (z0 + z1) / 2];
// zone, the two ends of the way (in the zone's own x, z) and the box around it
const WAYS = {
  'ecommons-nektulos': ['ecommons', [[-720, -1900], [-750, -1270]], [-1150, -400, -2050, -1150]],
  'butcher-cauldron': ['butcher', [[320, 2990], [320, 2830]], [80, 620, 2700, 3130]],
  'butcher-gfaydark': ['butcher', null, null],
  'kithicor-commons': ['kithicor', [c(1040, 1190, -1545, -1472), c(976, 1190, -1400, -1200)], [860, 1420, -1830, -1060]],
  'innothule-sro': ['innothule', [c(-1120, -870, -2780, -2620), c(-1260, -850, -2480, -2300)], [-1500, -750, -2880, -2200]],
  'feerrott-innothule': ['feerrott', [c(3200, 3320, 850, 1210), c(2970, 3050, 880, 1210)], [2850, 3420, 750, 1310]],
  'nektulos-lavastorm': ['nektulos', [c(-740, -190, -3420, -3200), c(-740, -190, -2990, -2790)], [-850, -80, -3520, -2690]],
  'gfaydark-lfaydark': ['gfaydark', [c(985, 1180, 2700, 2800), c(985, 1180, 2496, 2580)], [880, 1280, 2400, 2900]],
  'lfaydark-steamfont': ['lfaydark', [c(2300, 2400, -1240, -860), c(1980, 2080, -1240, -860)], [1880, 2500, -1340, -760]],
};
const RUN = `(async (zone, box, ends) => { const a = atlas, W = a.walk, o = a.W.zones[zone].off; W._gate = () => {};
  let x0, x1, z0, z1, va, vb;
  if (box) { x0 = o[0] + box[0]; x1 = o[0] + box[1]; z0 = o[1] + box[2]; z1 = o[1] + box[3]; va = [o[0] + ends[0][0], o[1] + ends[0][1]]; vb = [o[0] + ends[1][0], o[1] + ends[1][1]]; }
  else { const g = a.W.zones.gfaydark.off; va = [o[0] + 3150, o[1] + 1204]; vb = [g[0] - 2760, g[1] + 1448]; x0 = o[0] + 2900; x1 = g[0] - 2600; z0 = Math.min(va[1], vb[1]) - 350; z1 = Math.max(va[1], vb[1]) + 350; }
  const S = Math.max(5, Math.ceil(Math.max(x1 - x0, z1 - z0) / 220)), nx = Math.ceil((x1 - x0) / S), nz = Math.ceil((z1 - z0) / S), H = [];
  a.ground(); a.rig.setFree(false); a.rig.fly((x0 + x1) / 2, (z0 + z1) / 2, 500, { dur: 0 }); await new Promise((r) => setTimeout(r, 2500)); await W._ready((x0 + x1) / 2, (z0 + z1) / 2);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const x = x0 + i * S, z = z0 + j * S; if (i % 12 === 0) await Q.gather(x + 6 * S, z, 8 * S); H.push(Math.max(W.floor(x, z, 600), W.land(x, z, 600))); }
  const N = nx * nz, steep = new Uint8Array(N); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const sx = (H[j * nx + Math.min(nx - 1, i + 1)] - H[j * nx + Math.max(0, i - 1)]) / (2 * S), sz = (H[Math.min(nz - 1, j + 1) * nx + i] - H[Math.max(0, j - 1) * nx + i]) / (2 * S); steep[j * nx + i] = Math.hypot(sx, sz) > (window.__steep || 0.8) ? 1 : 0; }
  const nb = (k) => { const i = k % nx, j = (k / nx) | 0, r = []; if (i) r.push(k - 1); if (i < nx - 1) r.push(k + 1); if (j) r.push(k - nx); if (j < nz - 1) r.push(k + nx); return r; };
  const wd = new Int32Array(N).fill(1e6), q = []; for (let k = 0; k < N; k++) if (steep[k]) { wd[k] = 0; q.push(k); } for (let h = 0; h < q.length; h++) for (const d of nb(q[h])) if (wd[d] > wd[q[h]] + 1) { wd[d] = wd[q[h]] + 1; q.push(d); }
  const near = ([x, z]) => { const ci = Math.round((x - x0) / S), cj = Math.round((z - z0) / S); let best = null; for (let j = Math.max(0, cj - 20); j < Math.min(nz, cj + 21); j++) for (let i = Math.max(0, ci - 30); i < Math.min(nx, ci + 31); i++) { const k = j * nx + i; if (steep[k]) continue; const v = Math.hypot(i - ci, j - cj) * 0.5 - Math.min(wd[k], 12) * 0.8; if (!best || v < best.v) best = { k, v }; } return best.k; };
  const s0 = near(va), s1 = near(vb), dist = new Float64Array(N).fill(1e18), prev = new Int32Array(N).fill(-1); dist[s0] = 0; const open = new Set([s0]);
  while (open.size) { let k = -1; for (const p of open) if (k < 0 || dist[p] < dist[k]) k = p; open.delete(k); if (k === s1) break; for (const d of nb(k)) { if (steep[d] || Math.abs(H[d] - H[k]) > S * (window.__steep || 0.8)) continue; const v = dist[k] + 1 + 14 / (1 + wd[d]); if (v < dist[d]) { dist[d] = v; prev[d] = k; open.add(d); } } }
  if (prev[s1] < 0) return { error: 'no floor way', S, from: [s0 % nx, (s0 / nx) | 0], to: [s1 % nx, (s1 / nx) | 0] };
  const path = []; for (let k = s1; k >= 0; k = prev[k]) path.push(k); path.reverse();
  const P = path.filter((_, i) => i % 2 === 0 || i === path.length - 1).map((k) => [x0 + (k % nx) * S, H[k], z0 + ((k / nx) | 0) * S]);
  const walk = {}; for (const [n, p] of [['go', P], ['back', P.slice().reverse()]]) { await Q.stand(zone, p[0], { world: true, wait: 2000 }); const w = await Q.follow(p, {}); const l = p[p.length - 1]; walk[n] = [w.r ?? w.ok, Math.round(Math.hypot(W.p.x - l[0], W.p.z - l[2]))];
    if ((w.r ?? w.ok) !== 'there' && walk[n][1] > 10) { const q = [W.p.x, W.p.y, W.p.z], yaw = W.yaw; let free = [];
      for (let d = 0; d < 8; d++) for (const jump of [false, true]) { await Q.gather(q[0], q[2], 120); W.p.set(...q); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; await Q.frames(10); const s = [W.p.x, W.p.z]; W.yaw = d * Math.PI / 4; for (let k = 0; k < 45; k++) await Q.frames(1, ['KeyW', ...(jump && k % 22 < 5 ? ['Space'] : [])]); free.push(Math.round(Math.hypot(W.p.x - s[0], W.p.z - s[1]))); }
      walk[n].push({ at: q.map(Math.round), floor: Math.round(Math.max(W.floor(q[0], q[2], q[1] + 4), W.land(q[0], q[2], q[1] + 4))), moves8: free, ev: (w.ev || []).slice(0, 3) }); (window.__stops ||= []).push({ q, yaw }); } }
  window.__P = P; if (window.__walkonly) return { length: 0, walk, stops: window.__stops || [] };
  // how far along from the nearer mouth
  const len = [0]; for (let i = 1; i < P.length; i++) len.push(len[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][2] - P[i - 1][2])); const L = len[len.length - 1];
  const at = (p) => p.map(Math.round);
  const set = async (p, y) => { await Q.gather(p[0], p[2], 120); W.rung = null; W.p.set(p[0], y, p[2]); W.v.set(0, 0, 0); W.safe = W.p.clone(); W.ground = false; W.from = null; };
  const res = { length: Math.round(L), walk, tries: {}, up: {}, stuck: [] };
  const MODES = [['walk', 90, false, 150], ['walk45', 45, false, 150], ['jump', 90, true, 150], ['jump45', 45, true, 150], ['slide', 18, true, 120]];
  const step = Math.max(2, Math.round(70 / (2 * S))); const ups = [];
  for (let i = 2; i < P.length - 2; i += step) { const p = P[i], n = P[i + 2], h = Math.atan2(-(n[0] - p[0]), -(n[2] - p[2])), inner = Math.min(len[i], L - len[i]);
    for (const [name, deg, jump, frames] of MODES) for (const side of [1, -1]) { await set(p, p[1] + 0.3); W.yaw = h + side * deg * Math.PI / 180; await Q.frames(6); res.tries[name] = (res.tries[name] || 0) + 1; let top = p[1], where = null;
      for (let k = 0; k < frames; k++) { await Q.frames(1, ['KeyW', ...(jump && k % 22 < 5 ? ['Space'] : [])]); if (W.ground && W.p.y > top) { top = W.p.y; where = [W.p.x, W.p.y, W.p.z]; } }
      if (top - p[1] > 30) ups.push({ mode: name, up: Math.round(top - p[1]), inner: Math.round(inner), from: at(p), top: at(where), yaw: +W.yaw.toFixed(2) }); } }
  for (const u of ups) { const k = u.mode + (u.inner < 120 ? ' mouth' : ''); res.up[k] = (res.up[k] || 0) + 1; }
  res.upInner = ups.filter((u) => u.inner >= 120).sort((a, b) => b.inner - a.inner).filter((_, i, l) => i % Math.ceil(l.length / 5 || 1) === 0).slice(0, 5);
  // from the air onto the walls and the brim: can one get down again, or at least move
  let drops = 0, down = 0, stayed = 0; const dstep = Math.max(2, Math.round(140 / (2 * S)));
  for (let i = 3; i < P.length - 3; i += dstep) { const p = P[i], n = P[i + 2], dx = n[0] - p[0], dz = n[2] - p[2], l = Math.hypot(dx, dz) || 1;
    for (const side of [1, -1]) for (const off of [50, 70, 95, 130]) { const x = p[0] - dz / l * side * off, z = p[2] + dx / l * side * off; await Q.gather(x, z, 120); const g = Math.max(W.floor(x, z, 600), W.land(x, z, 600)); if (g < p[1] + 8) continue;
      await set([x, g, z], g + 25); drops++; await Q.frames(90); const landed = [W.p.x, W.p.y, W.p.z];
      W.yaw = Math.atan2(-(p[0] - W.p.x), -(p[2] - W.p.z)); for (let k = 0; k < 220; k++) { await Q.frames(1, ['KeyW']); if (W.p.y < p[1] + 4 && W.ground) break; }
      if (W.p.y < p[1] + 8) { down++; continue; }
      // not down: does any way move at all
      let best = 0; for (let d = 0; d < 8; d++) { await set(landed, landed[1] + 0.3); await Q.frames(10); const s = [W.p.x, W.p.z]; W.yaw = d * Math.PI / 4; for (let k = 0; k < 45; k++) await Q.frames(1, ['KeyW', ...(k % 22 < 5 ? ['Space'] : [])]); best = Math.max(best, Math.hypot(W.p.x - s[0], W.p.z - s[1])); if (best > 12) break; }
      if (best <= 12) res.stuck.push({ at: at(landed), best: Math.round(best), ground: !!W.ground }); else stayed++; } }
  res.drops = { n: drops, cameDown: down, stayedUpButFree: stayed, stuck: res.stuck.length }; res.stuck = res.stuck.slice(0, 6);
  return res; })`;
if (process.env.WALKONLY) await ev('window.__walkonly = 1');
if (process.env.STEEP) await ev('window.__steep = ' + +process.env.STEEP);
const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(WAYS);
for (const name of names) {
  const [zone, ends, box] = WAYS[name]; const t0 = Date.now();
  const r = await ev(`${RUN}(${JSON.stringify(zone)}, ${JSON.stringify(box)}, ${JSON.stringify(ends)})`);
  console.log(name, JSON.stringify(r), Math.round((Date.now() - t0) / 1000) + 's');
  if (process.env.WALKONLY && r.stops) for (let k = 0; k < r.stops.length; k++) { await ev(`(async()=>{ const W=atlas.walk, s=window.__stops[${k}]; W._gate=()=>{}; await Q.stand(${JSON.stringify(zone)}, s.q, {world:true, wait:800}); W.yaw=s.yaw; W.pitch=0; await Q.frames(4); await Q.draw(1500); return 1 })()`); const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/stop-${name}-${k}.jpg`, Buffer.from(p.result.data, 'base64')); }
  await ev('window.__stops=[]');
}
ws.close(); process.exit(0);
