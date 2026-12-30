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
// the tunnel between the two false rocks, on foot: from outside going south, and from inside going north without the ravine rule
const walk = (from, yaw, rule) => ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', ${JSON.stringify(from)}, {world:true, wait:1500}); W._gate=()=>{}; ${rule ? '' : 'W._up=()=>false;'} const t=[]; for(let i=0;i<330;i++){ W.yaw=${yaw}; await Q.frames(1,['KeyW']); if(i%30===29){ const c=W.over(W.p.x,W.p.z,W.p.y+3)[0]-W.p.y; t.push([Math.round(W.p.x),Math.round(W.p.y),Math.round(W.p.z), c>500?'sky':Math.round(c)]) } } delete W._up; return JSON.stringify(t) })()`);
for (const x of [-21070, -21052, -21035]) console.log('from outside x', x, await walk([x, 8, 130], 'Math.PI', true));
for (const x of [-20940, -20930]) console.log('from inside x', x, 'no rule', await walk([x, 8, 850], '0', false));
console.log('pic', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', [-21052,8,110], {world:true, wait:2000}); W._gate=()=>{}; W.yaw=Math.PI; W.pitch=0.1; await Q.frames(4); await Q.draw(2000); return JSON.stringify(Q.pos().world) })()`)); await shot('mouth');
console.log('pic2', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', [-21052,8,260], {world:true, wait:1500}); W._gate=()=>{}; W.yaw=Math.PI-0.2; W.pitch=0.1; await Q.frames(4); await Q.draw(2000); return JSON.stringify(Q.pos().world) })()`)); await shot('behind');
ws.close(); process.exit(0);
