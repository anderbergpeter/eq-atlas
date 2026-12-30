// the way to the Plane of Fear: walk out from before the portal, and in from well inside Feerrott. node qa/fear.mjs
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
console.log('stand before the portal', await ev(`(async()=>{ const p=await Q.stand('feerrott', ${JSON.stringify(IN)}, {world:true, wait:3000}); atlas.walk._gate=()=>{}; return JSON.stringify(p) })()`));
// walk straight out, away from the portal, and a few ways beside straight
for (const [n, yaw] of [['straight', 0], ['left', 0.5], ['right', -0.5]]) {
  console.log('walk out', n, await ev(`(async()=>{ const W=atlas.walk; const p=await Q.stand('feerrott', ${JSON.stringify(IN)}, {world:true, wait:800}); W.yaw=${yaw}; W.pitch=0; const trail=[]; let last=W.p.clone(), still=0; for(let i=0;i<600;i++){ W.yaw=${yaw}; await Q.frames(1, still>20&&still<26?['KeyW','Space']:['KeyW']); if(i%10===9){ trail.push([Math.round(W.p.x),Math.round(W.p.y),Math.round(W.p.z)]); if(W.p.distanceTo(last)<1) still+=10; else still=0; last.copy(W.p); if(still>60) break } } W.yaw=${yaw}; await Q.frames(3); await Q.draw(1500); return JSON.stringify({ stopped: still>60, at: trail.at(-1), went: Math.round(Math.hypot(W.p.x-(${IN[0]}), W.p.z-(${IN[2]}))), over: Math.round(W.over(W.p.x,W.p.z,W.p.y+1)[0]-W.p.y) }) })()`));
  await shot('out-' + n);
}
// look from above at the whole place
await ev(`(async()=>{ const A=atlas; A.walk.stop(); await Q.idle(); A.ground(); A.rig.setFree(false); A.rig.fly(${IN[0]}, ${IN[2] - 80}, 420, {dur:0, tilt:1.25, yaw:0}); await new Promise(r=>setTimeout(r,6000)); return 1 })()`); await shot('top');
ws.close(); process.exit(0);
