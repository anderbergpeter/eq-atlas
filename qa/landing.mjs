// landings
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
await ev('Q.hideUI()');
// every passage that has a measured landing: go through it, then walk straight on as the face is turned. node qa/landing.mjs  (FROM, TO = slice)
fs.mkdirSync('qa/pics/land', { recursive: true });
const G = JSON.parse(fs.readFileSync('atlas/data/gates.json', 'utf8'));
const list = Object.entries(G).flatMap(([k, v]) => v.map((g, i) => ({ k, i, g }))).filter((q) => q.g.to && q.g.box).slice(+process.env.FROM || 0, +process.env.TO || 99);
for (const q of list) {
  const [ea, eb, ex, ez] = q.k.split(','); const b = q.g.box, c = [(b[0] + b[3]) / 2, b[1] + 0.5, (b[2] + b[5]) / 2];
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const e=A.exits.find(x=>x.a==='${ea}' && x.b==='${eb}' && Math.round(x.x)===${ex} && Math.round(x.z)===${ez}) || A.exits.find(x=>x.a==='${ea}' && x.b==='${eb}'); if(!e) return 'no exit';
    await Q.stand('${ea}', ${JSON.stringify(c)}, {world:true, wait:2500}); await Q.idle(); W.from=null; W.p.set(${c.join()}); await W.pass(e); await Q.idle(); for(let i=0;i<100 && W.hold;i++) await s(100); await s(600);
    const where=()=>A.mode==='world'?'world:'+A.zoneAt(W.p.x,W.p.z):A.zoneIn; const at=[W.p.x,W.p.y,W.p.z].map(v=>Math.round(v*10)/10), z0=where(), yaw=+W.yaw.toFixed(2); window.__z0=z0; window.__at=at;
    return JSON.stringify({ z:z0, at, yaw, off:Math.round(Math.hypot(at[0]-(${q.g.to[0]}), at[1]-(${q.g.to[1]}), at[2]-(${q.g.to[2]}))) }) })()`);
  await ev('(async()=>{ await Q.draw(1200); return 1 })()');
  const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); const n = `${ea}-${eb}-${q.i}`; fs.writeFileSync(`qa/pics/land/${n}.jpg`, Buffer.from(p.result.data, 'base64'));
  const r2 = await ev(`(async()=>{ const A=atlas, W=A.walk, at=window.__at; const where=()=>A.mode==='world'?'world:'+A.zoneAt(W.p.x,W.p.z):A.zoneIn; let back=null; for(let f=0;f<90;f++){ await Q.frames(1,['KeyW']); if(A.busy||W.hold){ await Q.idle(); back='taken on to '+where(); break } } return JSON.stringify({ walked:Math.round(Math.hypot(W.p.x-at[0], W.p.z-at[2])), z:where(), back }) })()`);
  console.log(n, r, r2);
}
ws.close(); process.exit(0);
