// walk the path an earlier entrance run got through with, waypoint by waypoint, on foot: does it still go?
// PAIRS=a:b,c:d OLD=qa/entr.jsonl.0128 node qa/replay.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
const load = async () => { await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8')); };
const old = new Map(fs.readFileSync(process.env.OLD || 'qa/entr.jsonl.0128', 'utf8').split('\n').filter((l) => l.trim()).map(JSON.parse).map((d) => [d.a + ':' + d.b, d]));
fs.mkdirSync('qa/pics/replay', { recursive: true });
await load();
for (const pair of process.env.PAIRS.split(',')) {
  const d = old.get(pair); const traj = process.env.REV ? d?.walk?.traj?.slice().reverse() : d?.walk?.traj; if (!traj) { console.log(pair, 'no earlier path'); continue; }
  const [a, b] = pair.split(':');
  const r = await ev(`(async (a, traj) => { const A = atlas, W = A.walk, Z = A.W.zones;
    const wp = traj.map((p) => [p[0] + Z[a].off[0], p[1] + Z[a].y, p[2] + Z[a].off[1]]);
    await Q.stand(a, wp[0], { world: true, wait: 1800 }); const g0 = W._gate; W._gate = () => {};
    let i = 1, n = 0, stall = 0, best = 1e9, falls = [], stuckAt = null, skipped = 0;
    while (i < wp.length && n < 12000) {
      const q = wp[i], dx = q[0] - W.p.x, dz = q[2] - W.p.z, h = Math.hypot(dx, dz);
      if (h < 5) { i++; best = 1e9; stall = 0; continue; }
      if (h < best - .4) { best = h; stall = 0; } else stall++;
      if (stall > 90) { if (skipped < 6 && i + 1 < wp.length) { skipped++; i++; best = 1e9; stall = 0; continue; } stuckAt = i; break; }
      W.yaw = Math.atan2(-dx, -dz); const y0 = W.p.y; await Q.frames(1, stall > 12 && stall % 24 < 6 ? ['KeyW', 'Space'] : ['KeyW']); n++;
      if (y0 - W.p.y > 6) falls.push([Math.round(y0), Math.round(W.p.y)]);
    }
    await Q.idle(); W.yaw = i < wp.length ? Math.atan2(-(wp[i][0] - W.p.x), -(wp[i][2] - W.p.z)) : W.yaw; W.pitch = -.05; await Q.frames(2); await Q.draw(1500); W._gate = g0;
    const loc = (p) => [Math.round(p[0] - Z[a].off[0]), Math.round(p[1] - Z[a].y), Math.round(p[2] - Z[a].off[1])];
    return { done: i >= wp.length, i, of: wp.length, skipped, stuckAt: stuckAt == null ? null : { me: loc([W.p.x, W.p.y, W.p.z]), meLoc: Q.pos(), next: loc(wp[stuckAt]), world: [W.p.x, W.p.y, W.p.z].map(Math.round), want: wp[stuckAt].map(Math.round) }, falls: falls.slice(0, 5) };
  })(${JSON.stringify(a)}, ${JSON.stringify(traj)})`);
  console.log(pair, JSON.stringify(r));
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); if (s.result) fs.writeFileSync(`qa/pics/replay/${a}-${b}${process.env.REV ? '-back' : ''}.jpg`, Buffer.from(s.result.data, 'base64'));
  if (typeof r === 'string') await load();
}
ws.close(); process.exit(0);
