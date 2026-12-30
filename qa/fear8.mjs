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
// the whole way on foot, point by point, from the grass before the outer rock to the portal and back, as the page is
const WAY = [[-21052,130],[-21052,230],[-21054,296],[-21082,352],[-21146,332],[-21215,331],[-21283,332],[-21348,344],[-21385,394],[-21397,463],[-21426,524],[-21415,592],[-21355,614],[-21286,620],[-21225,644],[-21165,662],[-21094,662],[-21039,628],[-21009,599],[-20967,609],[-20938,665],[-20936,736],[-20940,806],[-20958,869],[-20961,942],[-20961,1014],[-20961,1055]];
await ev(`(async()=>{ await Q.stand('feerrott', [-21052,8,130], {world:true, wait:3000}); return 1 })()`);
for (const [name, way] of [['into Fear', WAY], ['out again', [...WAY].reverse()]]) {
  console.log(name, await ev(`(async()=>{ const W=atlas.walk; let way=${JSON.stringify(way)}; await Q.stand('feerrott', way[0][1]>1000 ? [-20961,24.4,1058] : [way[0][0],8,way[0][1]], {world:true, wait:1500}); W._gate=()=>{}; if(way[0][1]>1000){ for(let f=0;f<200 && W.p.z>810;f++){ W.yaw=0; await Q.frames(1,['KeyW']) } way=way.filter(q=>q[1]<=810 || q[0]<-20990) } let top=-1e9, stuck=null; const up=W.update.bind(W); W.update=(d)=>{ up(d); top=Math.max(top,W.p.y) }; for(let i=way[0][1]>1000?0:1;i<way.length;i++){ const [x,z]=way[i]; const near=()=>Math.hypot(x-W.p.x, z-W.p.z); if(near()<20) continue; const r=await Q.go([x, i===way.length-1 && z>1000 ? 25 : 6, z], {D:3, max:2500}); if(near()>30 && i<way.length-1 && Math.hypot(way[i+1][0]-W.p.x, way[i+1][1]-W.p.z)>60){ stuck={ point:i, of:way.length, at:[W.p.x,W.p.y,W.p.z].map(Math.round), r:r.r }; break } } W.update=up; return JSON.stringify({ arrived:!stuck, stuck, highest:Math.round(top), end:[W.p.x,W.p.y,W.p.z].map(Math.round) }) })()`));
}
console.log('pic', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('feerrott', [-20961,8,900], {world:true, wait:2000}); W._gate=()=>{}; W.yaw=0; W.pitch=0; await Q.frames(4); await Q.draw(2000); return JSON.stringify(Q.pos().world) })()`)); await shot('from-inside-145');
ws.close(); process.exit(0);
