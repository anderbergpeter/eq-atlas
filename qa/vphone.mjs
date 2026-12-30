import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 375, height: 812, deviceScaleFactor: 2, mobile: true }); await send('Emulation.setTouchEmulationEnabled', { enabled: true });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&p=' + Date.now() }); await sleep(3000); for (let i = 0; i < 200 && (await ev('!!(window.atlas?.ready && atlas.mobs?.ready)')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev(fs.readFileSync('qa/vland.js', 'utf8')); await ev(fs.readFileSync('qa/vmob.js', 'utf8'));
for (const z of ['qeynos', 'freportw', 'cabeast']) console.log(await ev(`__vland('${z}', 4, 5)`));
/* a real finger on the button */
await ev(`(async () => { atlas.walk.stop(); const e = atlas.mobs.list.find((x) => x.name === 'Barthal'); atlas.mobs.go(e); await new Promise((r) => setTimeout(r, 6000)); return 1 })()`);
const b = await ev(`(() => { const x = [...document.querySelectorAll('button')].find((n) => n.textContent.trim() === 'Walk' && n.getBoundingClientRect().width > 0); if (!x) return null; const r = x.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
console.log('walk button at', JSON.stringify(b));
if (b) { await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b[0], y: b[1] }] }); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(7000); }
console.log('after tap', await ev(`(() => { const e = atlas.mobs.list.find((x) => x.name === 'Barthal'); return JSON.stringify({ walking: atlas.walk.on, dist: Math.round(Math.hypot(atlas.walk.p.x - e.at.x, atlas.walk.p.z - e.at.z)), dy: +(atlas.walk.p.y - e.at.y).toFixed(1) }); })()`));
await ev('atlas.frame(); 1'); const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync('qa/pics/shot/v-phone.jpg', Buffer.from(s.result.data, 'base64'));
ws.close(); process.exit(0);
