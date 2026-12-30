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
// the same view of an entrance on Lowest and on Very low: does the coarser land cover an opening? FROM, TO: which of every third outdoor entrance
const spots = JSON.parse(fs.readFileSync('qa/cams.json', 'utf8')).filter((c) => c.outdoors).filter((c, i) => i % 3 === 0).slice(+process.env.FROM || 0, +process.env.TO || 24);
fs.mkdirSync('qa/pics/low', { recursive: true });
for (const q of (process.env.QS || "-2,-1").split(",").map(Number)) {
  await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=' + q + '&open&r=' + Date.now() }); await sleep(2000);
  for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
  await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()');
  for (const c of spots) { if (fs.existsSync(`qa/pics/low/${c.key}${q}.jpg`)) continue;
    const r = await ev(`(async()=>{ const W=atlas.walk, c=${JSON.stringify({ a: c.a, eye: c.eye, at: c.at })}; await Q.stand(c.a, c.eye, { wait: 1200 }); W._gate=()=>{}; const t=Q.world(c.a, c.at); W.yaw=Math.atan2(-(t[0]-W.p.x), -(t[2]-W.p.z)); W.pitch=0.02; await Q.frames(2); await Q.draw(900); return atlas.level })()`);
    const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/low/${c.key}${q}.jpg`, Buffer.from(p.result.data, 'base64'));
    if (typeof r === 'string') console.log(c.key, q, r.slice(0, 160));
  }
  console.log('level', q, 'done', spots.length);
}
ws.close(); process.exit(0);
