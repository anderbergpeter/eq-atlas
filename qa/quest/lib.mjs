import fs from 'node:fs';
export const PORT = 9769, BASE = process.env.SITE || 'https://eq-atlas.abacs.workers.dev/atlas/';
export async function page(wsUrl) { const t = wsUrl ? { webSocketDebuggerUrl: wsUrl } : (await (await fetch(`http://127.0.0.1:${PORT}/json`)).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
  let id = 0; const pend = new Map(), logs = []; ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } else if (d.method === 'Runtime.exceptionThrown') logs.push((d.params.exceptionDetails.exception?.description || d.params.exceptionDetails.text).slice(0, 200)); else if (d.method === 'Runtime.consoleAPICalled' && d.params.type === 'error') logs.push(d.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 200)); };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true, userGesture: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
  await send('Runtime.enable'); await send('Page.enable'); await send('Page.addScriptToEvaluateOnNewDocument', { source: 'Element.prototype.requestPointerLock = function () {};' }); await send('Runtime.evaluate', { expression: 'Element.prototype.requestPointerLock = function () {}' });
  const size = async (w, h) => { await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: w < 500 ? 2 : 1, mobile: w < 500 }); await send('Emulation.setTouchEmulationEnabled', { enabled: w < 500 }); };
  const ready = async () => { await sleep(1500); for (let i = 0; i < 200 && (await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) !== true; i++) await sleep(300); await sleep(1500); };
  const go = async (hash = '') => { await send('Page.navigate', { url: 'about:blank' }); await sleep(300); await send('Page.navigate', { url: BASE + '?q=1&open&test&p=' + Date.now() + hash }); await ready(); };
  const shot = async (name) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(`qa/quest/pics/${name}.jpg`, Buffer.from(s.result.data, 'base64')); };
  const press = async (code, key, vk, hold = 60) => { await send('Input.dispatchKeyEvent', { type: 'keyDown', code, key, windowsVirtualKeyCode: vk }); await sleep(hold); await send('Input.dispatchKeyEvent', { type: 'keyUp', code, key, windowsVirtualKeyCode: vk }); };
  return { ws, send, ev, sleep, size, ready, go, shot, press, logs, done: () => { if (logs.length) console.log('PAGE ERRORS:', logs.slice(0, 6)); ws.close(); process.exit(0); } };
}
