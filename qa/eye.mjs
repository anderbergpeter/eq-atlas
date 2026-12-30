// free camera (no walker) at the same spot as the walker shot, to see what really is in the passage: node eye.mjs key ...
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), cams = JSON.parse(fs.readFileSync(path.join(HERE, 'cams.json')));
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => r({}), 60000); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 480, height: 300, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=2&open&r=' + Date.now() }); await new Promise((r) => setTimeout(r, 1500)); for (let i = 0; i < 300; i++) { if ((await ev('!!window.atlas?.ready')) === true) break; await new Promise((r) => setTimeout(r, 300)); } await ev(fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8'));
for (const k of process.argv.slice(2)) { const c = cams.find((x) => x.key === k);
  const r = await ev(`(async()=>{ const W=atlas.walk; await Q.stand('${c.a}', Q.world('${c.a}',${JSON.stringify(c.eye)}), {world:true}); const g0=W._gate; W._gate=()=>{}; Q.hideUI(); await Q.eye('${c.a}', ${JSON.stringify(c.eye)}, ${JSON.stringify(c.line)}, 2500); W._gate=g0; const e=Q.world('${c.a}',${JSON.stringify(c.eye)}); return [Math.round(atlas.land(e[0],e[2])-e[1]), !!atlas.hollow.about(e[0],e[1],e[2])]; })()`);
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); if (s.result) fs.writeFileSync(path.join(HERE, 'pics', 'cmp', k + '-eye.jpg'), Buffer.from(s.result.data, 'base64'));
  console.log(k, 'land above eye', JSON.stringify(r)); }
ws.close(); process.exit(0);
