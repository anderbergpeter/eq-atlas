const t = (await (await fetch('http://127.0.0.1:9769/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: false }); await send('Emulation.clearDeviceMetricsOverride'); await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=2&open&p=' + Date.now() }); await new Promise((r) => setTimeout(r, 2500));
for (let i = 0; i < 200; i++) { const r = await send('Runtime.evaluate', { expression: '!!(window.atlas?.ready && atlas.mobs?.ready)', returnByValue: true }); if (r.result?.result?.value === true) break; await new Promise((r) => setTimeout(r, 300)); }
ws.close(); process.exit(0);
