// the new horses and the like, and the three on the table: go to each and take a picture. node qa/horses.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?open&r=' + Date.now() }); await sleep(2500); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8')); await ev('Q.hideUI()');
fs.mkdirSync('qa/pics/horse', { recursive: true });
let ids = (process.env.IDS || 'keeper-of-souls galiel-spirithoof lithiniath a-white-stallion fellspine swirlspine-guardian undertow quillmane kroldir-thunderhoof equestrielle equestrielle-the-corrupted coloth-meadowgreen').split(' ');
const table = await ev(`atlas.mobs.list.filter(e=>e.zone==='mischiefplane' && /dinner|^bit$|mizer/i.test(e.id+' '+e.name)).map(e=>e.id)`); if (!process.env.IDS) ids = ids.concat(table);
for (const m of ids) {
  const r = await ev(`(async()=>{ const A=atlas, M=A.mobs, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const e=M.find('${m}'); if(!e) return 'not found'; await M.go(e); for(let k=0;k<100&&(A.busy||A.rig.anim);k++) await s(100); await s(4000); const f=M.out.get(e); return { zone:e.zone, out:!!f, h: f? Math.round(f.h*10)/10 : null } })()`);
  console.log(m, JSON.stringify(r));
  const sh = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/horse/${m}.jpg`, Buffer.from(sh.result.data, 'base64'));
}
ws.close(); process.exit(0);
