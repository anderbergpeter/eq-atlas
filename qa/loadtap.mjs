// taps while loading: how long the main thread is busy at a stretch (a tap waits that long), processor four times slower, simulated phone
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true }); await send('Emulation.setCPUThrottlingRate', { rate: 4 });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) __lt.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ entryTypes: ['longtask'] }); (function w() { if (window.atlas?.ready) window.__readyAt = performance.now(); else setTimeout(w, 50); })();` });
for (let run = 3; run <= 6; run++) {
  await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&p=' + Date.now() }); await sleep(1000);
  for (let i = 0; i < 200 && !(await ev('window.__readyAt')); i++) await sleep(300);
  await sleep(8000);
  console.log('run', run, await ev(`(() => { const R = window.__readyAt, L = __lt; const part = (f) => { const l = L.filter(f).map((x) => x[1]).sort((a, b) => b - a); return { longestMs: l[0] || 0, over200: l.filter((v) => v > 200).length, sumMs: l.reduce((a, b) => a + b, 0) }; }; return JSON.stringify({ readyAfterMs: Math.round(R), whileLoading: part((x) => x[0] < R), first8sOnMap: part((x) => x[0] >= R), slowOnes: L.filter((x) => x[1] > 180), worstOnMap: L.filter((x) => x[0] >= R && x[1] > 200).map((x) => [Math.round(x[0] - R), x[1]]) }); })()`));
}
await send('Emulation.setCPUThrottlingRate', { rate: 1 }); await send('Emulation.clearDeviceMetricsOverride'); await send('Emulation.setTouchEmulationEnabled', { enabled: false });
ws.close(); process.exit(0);
