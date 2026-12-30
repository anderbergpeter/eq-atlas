// one spot in the East Commons canyon: walk at the wall with and without jumping, picture the way up
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => (await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })).result?.result?.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const P = [-18078, 74, -22819];
for (const [name, jump, turn] of [['walk only', false, 1.5708], ['walk and jump', true, 1.5708]]) {
  for (const n of [40, 200]) {
    console.log(name, n, await ev(`(async()=>{ const W=atlas.walk; W._gate=()=>{}; await Q.stand('ecommons',${JSON.stringify(P)},{world:true,wait:2000}); W.p.set(${P[0]},${P[1]}+.3,${P[2]}); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.yaw=${turn}; await Q.frames(8); const y0=W.p.y; for(let k=0;k<${n};k++) await Q.frames(1,['KeyW',...(${jump}&&k%22<5?['Space']:[])]); for(let k=0;k<20;k++) await Q.frames(1); await Q.draw(1500); return JSON.stringify({up:Math.round(W.p.y-y0), at:[W.p.x,W.p.y,W.p.z].map(Math.round)}) })()`));
    const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/climb-${jump ? 'j' : 'w'}-${n}.jpg`, Buffer.from(s.result.data, 'base64'));
  }
}
ws.close(); process.exit(0);
