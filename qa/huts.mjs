// the outer side of the passage: walk at it from outside, and picture it. node qa/fear3.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/fear-${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
const IN = [-20961, 24.4, 1058], GATE = [-20962, 29, 1074];
await ev('Q.hideUI()');
// does grass stand under the roofs of huts? Hut-sized patches of data/roofs.json: one picture from inside, one from just outside. Also: where is the dark line behind Gorenaire
const snapH = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`qa/pics/hut/${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
fs.mkdirSync('qa/pics/hut', { recursive: true });
const roofs = JSON.parse(fs.readFileSync('atlas/data/roofs.json', 'utf8'));
for (const zone of (process.env.ZONES || 'rivervale,qeytoqrg,misty').split(',')) {
  const [a, c, w, R] = roofs[zone], M = new Set(); let k = 0; for (let i = 0; i < R.length; i += 2) { k += R[i]; for (let q = 0; q < R[i + 1]; q++) M.add(k + q); k += R[i + 1]; }
  const seen = new Set(), blobs = [];
  for (const s0 of M) { if (seen.has(s0)) continue; const st = [s0], cells = []; seen.add(s0); while (st.length) { const v = st.pop(); cells.push(v); for (const d of [1, -1, w, -w]) if (M.has(v + d) && !seen.has(v + d)) { seen.add(v + d); st.push(v + d); } } if (cells.length >= 15 && cells.length <= 400) { const xs = cells.map((v) => v % w), zs = cells.map((v) => Math.floor(v / w)); blobs.push({ n: cells.length, x: a + 3 * (xs.reduce((s, v) => s + v, 0) / xs.length), z: c + 3 * (zs.reduce((s, v) => s + v, 0) / zs.length) }); } }
  blobs.sort((p, q) => q.n - p.n); const pick = blobs.filter((_, i) => i % Math.max(1, Math.floor(blobs.length / 4)) === 0).slice(0, 4);
  console.log(zone, 'hut-sized patches', blobs.length);
  for (const [i, h] of pick.entries()) for (const [tag, back, pitch] of [['in', 0, -0.6], ['out', 16, -0.3]]) {
    const r = await ev(`(async()=>{ const A=atlas, W=A.walk, o=A.W.zones[${JSON.stringify(zone)}].off, x=${h.x}+o[0], z=${h.z}+o[1], s=(ms)=>new Promise(r=>setTimeout(r,ms)); await Q.stand(${JSON.stringify(zone)}, [x, A.terrain.height(x,z+${back})+1, z+${back}], {world:true, wait:2500}); W._gate=()=>{}; W.yaw=${back ? 'Math.atan2(-(x-W.p.x), -(z-W.p.z))' : '0.6'}; W.pitch=${pitch}; await Q.frames(2); await s(2500); return [W.p.x-o[0], W.p.y, W.p.z-o[1]].map(Math.round).join(' ') })()`);
    await snapH(`${zone}-${i}-${tag}`); if (tag === 'in') console.log(zone, i, 'cells', h.n, 'at', String(r).slice(0, 80));
  }
}
ws.close(); process.exit(0);
