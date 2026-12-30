// load the page with 3D graphics refused and read what it says
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Page.enable'); const a = await send('Page.addScriptToEvaluateOnNewDocument', { source: "const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (k, ...r) { return /webgl/.test(k) ? null : g.call(this, k, ...r); };" });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&nogl=' + Date.now() }); await new Promise((r) => setTimeout(r, 9000));
const r = await send('Runtime.evaluate', { expression: 'document.body.innerText.slice(0, 600)', returnByValue: true }); console.log(r.result?.result?.value);
await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: a.result.identifier }); ws.close();
