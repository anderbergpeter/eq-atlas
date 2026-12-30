// the atlas from the same cameras as the game views (cams.json): node shoot.mjs [from] [count]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(HERE, 'pics', 'cmp'), cams = JSON.parse(fs.readFileSync(path.join(HERE, 'cams.json')));
const from = +(process.argv[2] || 0), count = +(process.argv[3] || 9999);
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => r({}), 60000); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 480, height: 300, deviceScaleFactor: 1, mobile: false });
const load = async () => { await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=2&open&r=' + Date.now() }); await new Promise((r) => setTimeout(r, 1500)); for (let i = 0; i < 300; i++) { if ((await ev('!!window.atlas?.ready')) === true) break; await new Promise((r) => setTimeout(r, 300)); } await ev(fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8')); };
await load(); let n = 0;
for (let i = from; i < Math.min(cams.length, from + count); i++) {
  const c = cams[i]; const file = path.join(DIR, c.key + '-atlas.jpg'); if (fs.existsSync(file)) continue; if (n && n % 60 === 0) await load(); n++;
  const lift = c.len > 0 ? 9 : 6;
  const res = await ev(`(async()=>{ const W=atlas.walk; if(!atlas.W.zones['${c.a}']) return 'no zone'; const feet=Q.world('${c.a}',[${c.eye[0]},${c.eye[1] - lift + 0.4},${c.eye[2]}]), to=Q.world('${c.a}',${JSON.stringify(c.line)}); await Q.stand('${c.a}', feet, {world:true}); const g0=W._gate; W._gate=()=>{}; const put=()=>{ W.p.set(feet[0],feet[1],feet[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.from=null; const dx=to[0]-feet[0], dz=to[2]-feet[2], dy=to[1]-(feet[1]+5.5); W.yaw=Math.atan2(-dx,-dz); W.pitch=Math.atan2(dy,Math.hypot(dx,dz)); }; put(); await Q.frames(10); put(); await Q.draw(900); put(); await Q.frames(2); W._gate=g0; return [Math.round(W.p.y-feet[1]), atlas.zoneAt(W.p.x,W.p.z)]; })()`);
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); if (s.result) fs.writeFileSync(file, Buffer.from(s.result.data, 'base64'));
  console.log(i, c.key, JSON.stringify(res));
}
ws.close(); process.exit(0);
