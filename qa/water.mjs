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
// world z, from x to x
for (const [z, x0, x1] of [[-10544, -14400, -13000], [-9980, -14400, -13000]]) {
  console.log('z', z, await ev(`(async()=>{ const A=atlas, W=A.walk; const out=[]; await Q.stand('oasis',[${x0}, A.land(${x0},${z})+2, ${z}],{world:true,wait:2500}); const v=W.p.clone(); for(let x=${x0}; x<=${x1}; x+=80){ await Q.gather(x,${z},60); const h=A.land(x,${z}); v.set(x,h,${z}); const L=W.water(v); out.push([x, 'ground', Math.round(h), 'water', L<-1e8?'none':Math.round(L), A.dry(x,${z})?'dry':'sea'].join(' ')) } return out.join(' | ') })()`));
}
console.log(await ev(`(async()=>{ atlas.ui.hide(); atlas.ground(); atlas.rig.setFree(false); atlas.rig.fly(-13700,-10400,1100,{dur:0,tilt:0.95,yaw:0}); await new Promise(r=>setTimeout(r,6000)); return 'ok' })()`));
const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync('qa/pics/phone/oasis-west.jpg', Buffer.from(s.result.data, 'base64'));
ws.close(); process.exit(0);
