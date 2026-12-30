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
// pictures from the places under the lake bed where the swimmer was out of the water
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await ev(`(async()=>{ const A=atlas; if(A.mode!=='world') await A.leave(); if(!window.__up){ const o=A.rig.update.bind(A.rig); window.__up=o; A.rig.update=(dt)=>{ o(dt); const c=window.__cam; if(c){ A.cam.position.set(...c.p); A.cam.lookAt(...c.t); A.cam.updateMatrixWorld(); } }; } return 1 })()`);
for (const [n, p, mouth] of [['way2', [-48647, -200, -8165], [-48666, -8134]], ['way1', [-46428, -270, -8359], [-46402, -8335]]]) {
  await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); window.__cam=null; await Q.stand('lakerathe', [${mouth[0]}, 0, ${mouth[1]}], {world:true, wait:4000}); await s(3000); return 1 })()`);
  for (const [tag, cam] of [['above', { p: [mouth[0] + 40, -90, mouth[1] + 40], t: [mouth[0], -150, mouth[1]] }], ['down', { p, t: [p[0] + 3, p[1] - 40, p[2] + 3] }], ['up', { p, t: [p[0] + 3, p[1] + 40, p[2] + 3] }], ['side', { p, t: [p[0] + 40, p[1], p[2]] }]]) {
    await ev(`(async()=>{ window.__cam=${JSON.stringify(cam)}; await new Promise(r=>setTimeout(r,1200)); return 1 })()`); const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`qa/pics/cav/${n}-${tag}.jpg`, Buffer.from(r.result.data, 'base64')); }
  console.log('shot', n);
}
ws.close(); process.exit(0);
