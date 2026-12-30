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
// weapon holders (and Kerafyrm) from two or more sides: our own camera round the figure. IDS, or the list in qa/weap.txt cut with FROM, TO
await send('Emulation.setDeviceMetricsOverride', { width: 600, height: 600, deviceScaleFactor: 1, mobile: false });
fs.mkdirSync('qa/pics/weap', { recursive: true });
const snapW = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`qa/pics/weap/${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
// feet: where is the figure's foot height and where is the floor under it; a picture from low down
for (const who of (process.env.IDS || 'dinner,moosh,donk,trunt,officer-grush').split(',')) {
  const r = await ev(`(async()=>{ const A=atlas, M=A.mobs, W=A.walk, e=M.find(${JSON.stringify('X')}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(!e) return 'no such'; for(let i=0;i<100 && !M.ready;i++) await s(100); window.__cam=null; await M.go(e); let f; for(let i=0;i<150;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(2000);
    if(!window.__up){ const o=A.rig.update.bind(A.rig); window.__up=o; A.rig.update=(dt)=>{ o(dt); const c=window.__cam; if(c){ A.cam.position.set(...c.p); A.cam.lookAt(...c.t); A.cam.updateMatrixWorld(); } }; }
    const p=f.pos, h=f.h; for(let i=0;i<100 && !W.gather(p.x,p.z,20);i++) await s(100); const fl=(dy)=>{ const v=W.floor(p.x,p.z,p.y+dy); return v<-1e8?null:+v.toFixed(1) }; const c=A.cam.position, yaw=Math.atan2(c.x-p.x, c.z-p.z); window.__cam={ p:[p.x+Math.sin(yaw)*h*0.9, p.y+h*0.45, p.z+Math.cos(yaw)*h*0.9], t:[p.x, p.y+h*0.12, p.z] }; await s(1000);
    return JSON.stringify({ footHeight:+p.y.toFixed(1), h:+h.toFixed(1), floorJustAbove:fl(1), floorHigher:fl(h*0.3) }) })()`.replace('"X"', JSON.stringify(who)));
  console.log(who, r); await snapW(`feet-${who}`);
}
await ev('window.__cam=null');
ws.close(); process.exit(0);
