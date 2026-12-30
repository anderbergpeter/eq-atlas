// on foot: the gaps between pictures on screen while turning, walking and running. node qa/perf10.mjs <atlas url> <label> zone...
import fs from 'node:fs';
const [base, label, ...zones] = process.argv.slice(2);
const t = (await (await fetch('http://127.0.0.1:9769/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: false });
await send('Emulation.setDeviceMetricsOverride', { width: 1707, height: 870, deviceScaleFactor: 1.5, mobile: false });
for (const zone of zones) {
  await send('Page.navigate', { url: base + '?q=-2&open&p=' + Date.now() }); await sleep(2500);
  for (let i = 0; i < 200 && (await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) !== true; i++) await sleep(300);
  const r = await ev(`(async () => { const A = atlas, W = A.walk, R = A.r, K = A.rig.keys, s = (ms) => new Promise((r) => setTimeout(r, ms)); R.setAnimationLoop(() => A.frame()); const c = A.labels.center['${zone}']; A.rig.setFree(false); A.rig.fly(c[0], c[1], 120, { dur: 0 }); await s(3000); A.ui.bW.click(); for (let i = 0; i < 100 && !(W.on && A.rig.foot && !W.glide); i++) await s(100); await s(9000);
    const sq0 = A.terrain.tiles.size, live = () => [...A.structs.live.keys()].join(' ');
    /* n pictures as the player gets them; each() steers */
    const run = (n, each) => new Promise((ok) => { const T = []; let i = 0, last = 0, calls = 0, tri = 0; R.setAnimationLoop(() => { each?.(i); A.frame(); calls += R.info.render.calls; tri += R.info.render.triangles; const now = performance.now(); if (last) T.push(now - last); last = now; if (++i > n) { R.setAnimationLoop(() => A.frame()); const S = T.slice().sort((a, b) => a - b); ok({ med: +S[S.length >> 1].toFixed(1), p95: Math.round(S[Math.floor(S.length * .95)]), max: Math.round(S[S.length - 1]), over33: T.filter((v) => v > 33).length, over50: T.filter((v) => v > 50).length, calls: Math.round(calls / i), ktri: Math.round(tri / i / 1000), sec: +(T.reduce((a, b) => a + b, 0) / 1000).toFixed(1) }); } }); });
    const out = { start: [Math.round(W.p.x), Math.round(W.p.z)], sq: sq0 };
    out.turn1 = await run(189, () => { W.yaw += .1; }); out.turn2 = await run(189, () => { W.yaw += .1; });
    const go = async (keys, n) => { const from = W.p.clone(); keys.forEach((k) => K.add(k)); const res = await run(n, (i) => { if (i % 90 === 45 && Math.hypot(W.p.x - go.x, W.p.z - go.z) < 25) W.yaw += 2.1; if (i % 45 === 0) { go.x = W.p.x; go.z = W.p.z; } }); keys.forEach((k) => K.delete(k)); res.feet = Math.round(Math.hypot(W.p.x - from.x, W.p.z - from.z)); return res; }; go.x = 1e9;
    W.yaw = .3; out.walk = await go(['KeyW'], 480); W.yaw = 2.0; out.run = await go(['KeyW', 'ShiftLeft'], 600); out.turnAfter = await run(189, () => { W.yaw += .1; });
    out.sqEnd = A.terrain.tiles.size; out.live = live(); W.stop(); R.setAnimationLoop(() => A.frame()); return JSON.stringify(out); })()`);
  const line = JSON.stringify({ label, zone, r: typeof r === 'string' && r[0] === '{' ? JSON.parse(r) : r }); fs.appendFileSync('qa/perf10.log', line + '\n'); console.log(line);
}
ws.close(); process.exit(0);
