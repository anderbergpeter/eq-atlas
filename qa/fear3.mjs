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
await ev(`(async()=>{ await Q.stand('feerrott', [-20950,10,640], {world:true, wait:3000}); atlas.walk._gate=()=>{}; return 1 })()`);
// from outside, north of the wall, straight back toward the portal (+z), at several places across
for (const x of [-20990, -20970, -20950, -20930, -20910]) {
  console.log('from outside x', x, await ev(`(async()=>{ const W=atlas.walk; const p=await Q.stand('feerrott', [${x},10,660], {world:true, wait:700}); const path=[]; for(let i=0;i<200;i++){ W.yaw=Math.PI; await Q.frames(1, i%40>34?['KeyW','Space']:['KeyW']); if(i%25===24) path.push([Math.round(W.p.x),Math.round(W.p.y),Math.round(W.p.z)]) } return JSON.stringify({ start:p.world.map(Math.round), end:path.at(-1), reachedPassage: W.p.z>780 && Math.abs(W.p.x+20950)<50 }) })()`));
}
console.log('face', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', [-20950,10,690], {world:true, wait:1500}); W.yaw=Math.PI; W.pitch=0.05; await Q.frames(4); await Q.draw(2000); return JSON.stringify(Q.pos().world) })()`));
await shot('outer');
await ev(`(async()=>{ const A=atlas; A.walk.stop(); await Q.idle(); A.ground(); A.rig.setFree(false); A.rig.fly(-20950, 700, 260, {dur:0, tilt:0.6, yaw:Math.PI}); await new Promise(r=>setTimeout(r,6000)); return 1 })()`); await shot('outer-high');
// the way out of the clearing that the walker did find, to see where it leads
console.log('out left, the trail', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', ${JSON.stringify(IN)}, {world:true, wait:1500}); const t=[]; for(let i=0;i<360;i++){ W.yaw=0.5; await Q.frames(1,['KeyW']); if(i%30===29) t.push([Math.round(W.p.x),Math.round(W.p.y),Math.round(W.p.z)]) } return JSON.stringify(t) })()`));
ws.close(); process.exit(0);
