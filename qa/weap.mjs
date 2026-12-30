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
const ids = process.env.IDS ? process.env.IDS.split(',') : fs.readFileSync('qa/weap.txt', 'utf8').trim().split(',').slice(+process.env.FROM || 0, +process.env.TO || 15);
const turns = (process.env.TURNS || '0.6,-1.1').split(',').map(Number);
for (const who of ids) {
  const r = await ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find(${JSON.stringify(who)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(!e) return 'no such'; for(let i=0;i<100 && !M.ready;i++) await s(100); window.__cam=null; await M.go(e); let f; for(let i=0;i<150;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } if(!f?.mesh) return 'no figure'; await s(800);
    if(!window.__up){ const o=A.rig.update.bind(A.rig); window.__up=o; A.rig.update=(dt)=>{ o(dt); const c=window.__cam; if(c){ A.cam.position.set(...c.p); A.cam.lookAt(...c.t); A.cam.updateMatrixWorld(); } }; }
    const c=A.cam.position, p=f.pos; window.__b={ yaw: Math.atan2(c.x-p.x, c.z-p.z), p:[p.x,p.y,p.z], h:f.h }; return 1 })()`);
  if (r !== 1) { console.log(who, String(r).slice(0, 160)); continue; }
  for (const [i, t] of turns.entries()) { await ev(`(async()=>{ const b=window.__b, y=b.yaw+${t}, R=b.h*${process.env.FAR || 1.75}; window.__cam={ p:[b.p[0]+Math.sin(y)*R, b.p[1]+b.h*0.75, b.p[2]+Math.cos(y)*R], t:[b.p[0], b.p[1]+b.h*0.48, b.p[2]] }; await new Promise(r=>setTimeout(r,700)); return 1 })()`); await snapW(`${who}-${i}`); }
  console.log('shot', who);
}
await ev('window.__cam=null');
ws.close(); process.exit(0);
