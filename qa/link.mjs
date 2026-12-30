// the outer side of the passage: walk at it from outside, and picture it. node qa/fear3.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const shot = async (n) => { const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/phone/fear-${n}.jpg`, Buffer.from(s.result.data, 'base64')); };
const IN = [-20961, 24.4, 1058], GATE = [-20962, 29, 1074];
await ev('Q.hideUI()');
// the link to a view, the same link through the old address, and what the feedback button would open (nothing is sent: window.open is replaced)
const ready = async () => { for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await sleep(6000); };
const where = () => ev(`(()=>{ const r=atlas.rig; return JSON.stringify([Math.round(r.T.x), Math.round(r.T.z), Math.round(r.D), +r.yaw.toFixed(2), +r.tilt.toFixed(2), location.host, location.search, location.hash]) })()`);
await ev(`(async()=>{ const A=atlas; A.rig.fly(-3000, 2500, 900, { yaw: 1.2, tilt: .5, dur: 0 }); await new Promise(r=>setTimeout(r,4000)); return 1 })()`);
const link = await ev('atlas.ui.spot().link'); console.log('spot', await ev('JSON.stringify(atlas.ui.spot())'), await where());
await send('Page.navigate', { url: 'about:blank' }); await sleep(500); await send('Page.navigate', { url: link }); await ready(); console.log('link opened', await where());
const old = link.replace('https://eq-atlas.abacs.workers.dev', 'https://anderbergpeter.github.io/eq-atlas');
await send('Page.navigate', { url: 'about:blank' }); await sleep(500); await send('Page.navigate', { url: old }); await sleep(3000); await ready(); console.log('old address', old, await where());
console.log('feedback', await ev(`(()=>{ let got=null; window.open=(u)=>{ got=u; return null }; document.querySelector('#b-say').click(); const shown=!document.querySelector('#say').hidden; document.querySelector('#saytext').value='qa check, not sent'; document.querySelector('#say').requestSubmit(); const u=got?new URL(got):null; return JSON.stringify({ shown, to: u&&u.origin+u.pathname, title: u&&u.searchParams.get('title'), body: u&&u.searchParams.get('body') }) })()`));
ws.close(); process.exit(0);
