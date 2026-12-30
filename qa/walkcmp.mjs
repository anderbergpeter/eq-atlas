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
// short walks from where the named stand, eight ways each, the same frames every time: run before and after a version and compare
// node qa/walkcmp.mjs <out.json>
const out = {};
for (const zone of (process.env.ZONES || 'kael,mistmoore,gukbottom').split(',')) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, res=[]; for(let i=0;i<150 && !A.mobs.ready;i++) await new Promise(r=>setTimeout(r,100)); const l=A.mobs.list.filter(e=>e.zone===${JSON.stringify(zone)}).slice(0,5);
    for(const e of l){ const m=A.mobs; await m.go(e); for(let i=0;i<100 && (A.busy||A.rig.anim||!m.out.get(e)?.pos);i++) await new Promise(r=>setTimeout(r,100)); const f=m.out.get(e); if(!f?.pos) continue; const p=[f.pos.x,f.pos.y+0.5,f.pos.z];
      for(let k=0;k<8;k++){ await Q.stand(${JSON.stringify(zone)}, p, {world:true, wait:200}); W._gate=()=>{}; const s=[W.p.x,W.p.y,W.p.z]; W.yaw=k*Math.PI/4; W.pitch=0; await Q.frames(60,['KeyW']); res.push({ who:e.id, k, from:s.map(v=>Math.round(v)), to:[W.p.x,W.p.y,W.p.z].map(v=>+v.toFixed(1)), ground:!!W.ground }) } }
    return JSON.stringify(res) })()`);
  try { out[zone] = JSON.parse(r); console.log(zone, out[zone].length, 'walks, moved', out[zone].filter((w) => Math.hypot(w.to[0] - w.from[0], w.to[2] - w.from[2]) > 10).length); } catch { console.log(zone, String(r).slice(0, 300)); }
}
fs.writeFileSync(process.argv[2] || 'qa/walkcmp.json', JSON.stringify(out));
ws.close(); process.exit(0);
