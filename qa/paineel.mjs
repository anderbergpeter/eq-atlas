// the named in Paineel, the Warrens and the Hole after the move: go to each, does it stand on a floor? node qa/paineel.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&r=' + Date.now() }); await sleep(2500); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()');
fs.mkdirSync('qa/pics/paineel', { recursive: true });
const ids = JSON.parse(await ev("JSON.stringify(atlas.mobs.list.filter(e=>['paineel','warrens','hole'].includes(e.zone)).map(e=>e.id))"));
for (const m of ids) {
  const r = await ev(`(async()=>{ const A=atlas, M=A.mobs, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const e=M.find('${m}'); await M.go(e); for(let k=0;k<100&&(A.busy||A.rig.anim);k++) await s(100); await s(3500); const f=M.out.get(e); const p=f?.pos||e.at; for(let k=0;k<300&&!W.gather(p.x,p.z,8);k++) await s(10); const fl=W.floor(p.x,p.z,p.y+4), low=fl<-1e8?W.floor(p.x,p.z,p.y+60):fl; return { zone:e.zone, out:!!f, floorUnder: low<-1e8?'none':Math.round((p.y-low)*10)/10, open:e.open, land: A.mode==='world'? Math.round((p.y-A.land(p.x,p.z))*10)/10 : null } })()`);
  console.log(m, JSON.stringify(r));
  const sh = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/paineel/${m}.jpg`, Buffer.from(sh.result.data, 'base64'));
}
ws.close(); process.exit(0);
