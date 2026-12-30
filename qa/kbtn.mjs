const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => (await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })).result?.result?.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const state = `(() => { const b = atlas.ui.bV, r = b.getBoundingClientRect(); return b.id + ' pressed=' + b.getAttribute('aria-pressed') + ' shown=' + (r.width > 0 && getComputedStyle(b).visibility !== 'hidden') + ' text=' + b.textContent.trim() + ' title=' + b.title; })()`;
await ev('Q.hideUI(false); document.activeElement?.blur(); 1');
console.log('wide', await ev(state));
for (let i = 0; i < 2; i++) { await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyK', key: 'k', windowsVirtualKeyCode: 75 }); await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyK', key: 'k', windowsVirtualKeyCode: 75 }); await sleep(1500); console.log('after K', await ev(state)); }
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true }); await sleep(2500);
await ev(`[...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'More')?.click(); 1`); await sleep(1500); console.log('phone More', await ev(state));
await send('Emulation.clearDeviceMetricsOverride'); ws.close(); process.exit(0);
