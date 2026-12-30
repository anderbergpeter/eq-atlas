// walk a way in the atlas and picture it every so often: node tour.mjs <tag> <zoneA> x,y,z <zoneB> x,y,z [every]
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), DIR = path.join(HERE, 'pics', 'tour'); fs.mkdirSync(DIR, { recursive: true });
const [tag, A, pa, B, pb, every = '80'] = process.argv.slice(2);
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'), ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || r.result.exceptionDetails.text); return r.result?.result?.value; };
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 854, height: 480, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=2&open&r=' + Date.now() }); await new Promise((r) => setTimeout(r, 1500));
for (let i = 0; i < 300; i++) { if ((await ev('!!window.atlas?.ready')) === true) break; await new Promise((r) => setTimeout(r, 300)); }
await ev(fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8'));
const plan = await ev(`(async()=>{ const W=atlas.walk; const P=(s)=>s.split(',').map(Number); const wa=Q.world('${A}',P('${pa}')), wb=Q.world('${B}',P('${pb}')); await Q.stand('${A}', wa, {world:true}); const g0=W._gate; W._gate=()=>{}; W.p.set(wa[0],wa[1]+.5,wa[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.from=null; await Q.frames(60); let pathAll=[]; let short=0; for (let leg=0; leg<4; leg++) { const r=await Q.plan(wb,{D:6,max:90000,tol:14,ytol:30,drop:14}); pathAll=pathAll.concat(r.path); short=r.short; if(r.ok||r.path.length<2) break; const e=r.path[r.path.length-1]; W.p.set(e[0],e[1],e[2]); W.safe=W.p.clone(); } W._gate=g0; const s=[pathAll[0]]; let d=0, len=0; for(let i=1;i<pathAll.length;i++){ const l=Math.hypot(pathAll[i][0]-pathAll[i-1][0], pathAll[i][2]-pathAll[i-1][2]); d+=l; len+=l; if(d>=${every}){s.push(pathAll[i]); d=0;} } s.push(pathAll[pathAll.length-1]); window.__tour=s; return {n:s.length, len:Math.round(len), short, heights:s.map(p=>Math.round(p[1])), zones:s.map(p=>atlas.zoneAt(p[0],p[2]))}; })()`);
console.log(JSON.stringify(plan));
for (let i = 0; i < (plan.n || 0); i++) {
  await ev(`(async()=>{ const s=window.__tour, a=atlas, W=a.walk, p=s[${i}]; let q=s[Math.min(s.length-1,${i}+1)]; if(q===p) q=[p[0]*2-s[${i}-1][0], p[1], p[2]*2-s[${i}-1][2]]; W.stop&&0; const g0=W._gate; W._gate=()=>{}; W.p.set(p[0],p[1]+.3,p[2]); W.v.set(0,0,0); W.safe=W.p.clone(); W.from=null; W.yaw=Math.atan2(-(q[0]-p[0]),-(q[2]-p[2])); W.pitch=0.02; await Q.frames(20); await Q.draw(${i} ? 700 : 2500); W._gate=g0; return 1; })()`);
  const s = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(path.join(DIR, `${tag}-${String(i).padStart(2, '0')}.jpg`), Buffer.from(s.result.data, 'base64'));
}
ws.close(); process.exit(0);
