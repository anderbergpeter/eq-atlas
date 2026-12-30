// ground and water along lines in the desert: node qa/water.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 900, height: 700, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
// pictures along the beach
await ev('atlas.ui.hide()');
const shot = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 }); fs.writeFileSync(`qa/pics/phone/coast-${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
let k = 0;
for (const z of [-17800, -16200, -14600, -13200, -11800, -10200, -9000]) {
  // walk east along z until the ground goes under the sea and stays there
  const x = await ev(`(async()=>{ const A=atlas; A.ground(); A.rig.setFree(false); A.rig.fly(-12500,${z},600,{dur:0}); await new Promise(r=>setTimeout(r,2500)); let x=-13400; while(x<-11400 && !(A.land(x,${z})<-2 && A.land(x+100,${z})<-2)) x+=10; return x })()`);
  await ev(`(async()=>{ const A=atlas; A.rig.fly(${x}-60,${z},420,{dur:0,tilt:0.75,yaw:0}); await new Promise(r=>setTimeout(r,4500)); return 1 })()`);
  console.log('coast z', z, 'x', x); await shot(k++);
}
console.log(await ev(`(async()=>{ const A=atlas; A.rig.fly(-13060,-18990,260,{dur:0,tilt:0.9,yaw:0}); await new Promise(r=>setTimeout(r,5000)); return 'pond' })()`)); await shot(k++);
ws.close(); process.exit(0);
