// our models from the gallery, one picture each: node gal.mjs [id ...]   (own window in the running headless Chrome)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(HERE, 'pics', 'models'); fs.mkdirSync(DIR, { recursive: true });
const list = JSON.parse(fs.readFileSync(path.join(HERE, '..', 'atlas', 'named', 'named.json'))).named, made = new Set(JSON.parse(fs.readFileSync(path.join(HERE, '..', 'atlas', 'named', 'models', 'index.json'))));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : list.filter((e) => made.has(e.model)).map((e) => e.id);
const made1 = await (await fetch('http://127.0.0.1:9760/json/new?about:blank', { method: 'PUT' })).json();
const ws = new WebSocket(made1.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); setTimeout(() => r({}), 60000); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1200, height: 640, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/named/?shot&r=' + Date.now() });
for (let i = 0; i < 200; i++) { if ((await ev('!!window.ready')) === true) break; await new Promise((r) => setTimeout(r, 300)); }
await ev(`(()=>{ const s=document.createElement('style'); s.textContent='#side,#card,#tools,#say{display:none!important}'; document.head.append(s); return 1; })()`);
for (const k of ids) {
  const r = await ev(`(async()=>{ const G=gallery, e=G.list.find(x=>x.id==='${k}'); if(!e) return 'not in list'; await G.show(e); await new Promise(r=>setTimeout(r,300)); G.ctl.update(); for(let i=0;i<4;i++) G.frame(0, 5+i*.05); return 1; })()`);
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80, clip: { x: 250, y: 0, width: 700, height: 640, scale: .6 } }); if (s.result) fs.writeFileSync(path.join(DIR, k + '.jpg'), Buffer.from(s.result.data, 'base64'));
  if (r !== 1) console.log(k, r);
}
await fetch('http://127.0.0.1:9760/json/close/' + made1.id); ws.close(); console.log('pictures', ids.length); process.exit(0);
