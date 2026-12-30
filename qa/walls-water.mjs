// water by walls, seen from straight above, in the towns with canals and moats. node qa/walls-water.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&r=' + Date.now() }); await sleep(2500); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()');
fs.mkdirSync('qa/pics/moat', { recursive: true });
for (const z of (process.env.ZONES || 'cabeast,cabwest,qeynos,freporte,freportn,freportw,citymist,felwithea').split(',')) {
  const r = await ev(`(async()=>{ const A=atlas, I=A.SI['${z}']; const x=(I.min[0]+I.max[0])/2, zz=(I.min[2]+I.max[2])/2, w=Math.max(I.max[0]-I.min[0], (I.max[2]-I.min[2])*1.5); const h=A.land(x,zz); const y=(h>-1e8?h:I.min[1])+w*.62; await Q.cam([x,y,zz+1],[x,h>-1e8?h:I.min[1],zz],9000); return [Math.round(w), Math.round(y)] })()`);
  console.log(z, JSON.stringify(r));
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`qa/pics/moat/${z}.jpg`, Buffer.from(s.result.data, 'base64'));
}
ws.close(); process.exit(0);
