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
// candidate pictures for showing the atlas off: very high graphics, no interface. SPOTS: a list of named (from three sides), or JSON [name, js] in VIEWS
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 2, mobile: false });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=3&open&t=' + (process.env.T || 17.6) + '&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()');
fs.mkdirSync('qa/pics/ad', { recursive: true });
const snapAd = async (n) => { const p = await send("Page.captureScreenshot", { format: "jpeg", quality: 92 }); fs.writeFileSync(`qa/pics/ad/${n}.jpg`, Buffer.from(p.result.data, 'base64')); console.log('shot', n); };
for (const who of (process.env.SPOTS || '').split(',').filter(Boolean)) {
  const r = await ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find(${JSON.stringify(who)}), s=(ms)=>new Promise(r=>setTimeout(r,ms)); if(!e) return 'no such'; await M.go(e); let f; for(let i=0;i<150;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(2500); return { yaw:A.rig.yaw, tilt:A.rig.tilt, D:A.rig.D, open:!!e.open } })()`);
  if (typeof r === 'string') { console.log(who, r.slice(0, 200)); continue; }
  // our own camera round the figure: [turn, distance as part of the arrival's, eye height as part of the figure's]
  await ev(`(()=>{ const A=atlas; if(!window.__up){ const o=A.rig.update.bind(A.rig); window.__up=o; A.rig.update=(dt)=>{ o(dt); const c=window.__cam; if(c){ A.cam.position.set(...c.p); A.cam.lookAt(...c.t); A.cam.updateMatrixWorld(); } }; } window.__cam=null; return 1 })()`);
  for (const [i, v] of [[0, 1.02, 0.22], [-0.45, 1.02, 0.22], [0.45, 1.02, 0.22], [-0.85, 1.08, 0.3]].entries()) {
    await ev(`(async()=>{ const A=atlas, M=A.mobs, f=M.out.get(M.find(${JSON.stringify(who)})), p=f.pos, h=f.h, c=A.cam.position; window.__a ??= {}; const k=${JSON.stringify(who)}; window.__a[k] ??= { yaw: Math.atan2(c.x-p.x, c.z-p.z), R: Math.hypot(c.x-p.x, c.z-p.z) }; const b=window.__a[k], y=b.yaw+${v[0]}, R=b.R*${v[1]}; window.__cam={ p:[p.x+Math.sin(y)*R, p.y+h*${v[2]}, p.z+Math.cos(y)*R], t:[p.x, p.y+h*0.58, p.z] }; await new Promise(r=>setTimeout(r,1500)); return 1 })()`);
    await snapAd(`${who}-c${i}`); }
  await ev('window.__cam=null');
}
for (const [name, js] of JSON.parse(process.env.VIEWS || '[]')) { const r = await ev(`(async()=>{ const A=atlas, s=(ms)=>new Promise(r=>setTimeout(r,ms)); ${js}; await s(6000); for(let i=0;i<200 && (A.busy||A.terrain.pending.size>0);i++) await s(200); await s(2000); return 1 })()`); if (r !== 1) console.log(name, String(r).slice(0, 200)); await snapAd(name); }
ws.close(); process.exit(0);
