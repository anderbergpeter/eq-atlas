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
const find = `(() => { const x = [...document.querySelectorAll('button')].find((n) => n.textContent.trim() === 'Walk' && n.getBoundingClientRect().width > 0); if (!x) return null; const r = x.getBoundingClientRect(), at = [r.x + r.width / 2, r.y + r.height / 2]; const top = document.elementFromPoint(...at); return JSON.stringify({ at, id: x.id, onTop: top === x || x.contains(top), top: top?.tagName + '#' + top?.id + '.' + top?.className, pressed: x.getAttribute('aria-pressed') }); })()`;
await ev('Q.hideUI(false); 1');
for (const name of ['Barthal', 'Lady Shae']) {
  await ev(`(async () => { atlas.walk.stop(); await new Promise((r) => setTimeout(r, 1000)); const e = atlas.mobs.list.find((x) => x.name === '${name}'); atlas.rig.setFree(false); atlas.ground(); atlas.mobs.go(e); await new Promise((r) => setTimeout(r, 8000)); return 1 })()`);
  const b = JSON.parse(await ev(find)); console.log(name, 'button', JSON.stringify(b));
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: b.at[0], y: b.at[1] }] }); await sleep(60); await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const log = []; for (let i = 0; i < 6; i++) { await sleep(1200); log.push(await ev(`(() => { const e = atlas.mobs.list.find((x) => x.name === '${name}'); return [atlas.walk.on, !!atlas.rig.foot, Math.round(Math.hypot(atlas.walk.p.x - e.at.x, atlas.walk.p.z - e.at.z))].join('/'); })()`)); }
  console.log(name, 'after tap', log.join('  '));
}
await ev('atlas.frame(); 1'); const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync('qa/pics/shot/v-phone.jpg', Buffer.from(s.result.data, 'base64'));
ws.close(); process.exit(0);
