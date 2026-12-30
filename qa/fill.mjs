import fs from 'node:fs';
const [mode, D = '900'] = process.argv.slice(2);
const t = (await (await fetch('http://127.0.0.1:9769/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.clearDeviceMetricsOverride'); await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&p=' + Date.now() }); await sleep(3000); for (let i = 0; i < 200 && (await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/fill.js', 'utf8'));
const out = []; const t0 = Date.now();
for (let i = 0; i < 5 && Date.now() - t0 < 80000; i++) { const r = await ev(`__${mode}(${i}, ${D})`); out.push(r); const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(`qa/pics/shot/fill-${mode}-${D}-${i}.jpg`, Buffer.from(s.result.data, 'base64')); }
fs.writeFileSync(`qa/fill-${mode}-${D}.json`, JSON.stringify(out.map((x) => { try { return JSON.parse(x); } catch { return x; } })));
console.log(mode, D, 'done', out.length); ws.close(); process.exit(0);
