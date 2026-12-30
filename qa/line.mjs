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
// where on the ground is the dark line seen from the first view of Gorenaire? two points of it, as places in the zone
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=3&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
console.log(await ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find('gorenaire'), s=(ms)=>new Promise(r=>setTimeout(r,ms)); await M.go(e); let f; for(let i=0;i<150;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(2500); A.rig.yaw+=-0.75; await s(1500); const o=A.W.zones.dreadlands.off, k=A.W.zones.dreadlands.turn?1:-1;
  return JSON.stringify([[115,420],[280,393],[450,366]].map(([x,y])=>{ const r=A.rig.ray(x,y), p=r.origin.clone(), d=r.direction.clone().normalize(); for(let i=0;i<4000;i++){ p.addScaledVector(d,1); if(p.y<A.terrain.height(p.x,p.z)) return { px:[x,y], loc:[Math.round(k*(p.z-o[1])), Math.round(k*(p.x-o[0]))] } } return { px:[x,y], loc:null } })) })()`));
const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync('qa/pics/line-view.jpg', Buffer.from(p.result.data, 'base64'));
ws.close(); process.exit(0);
