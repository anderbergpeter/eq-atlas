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
// Rumbleroot's feet, the swamp gate from the city, and the way back from where the Hate portal sets one down
console.log('rumbleroot', await ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find('rumbleroot'), s=(ms)=>new Promise(r=>setTimeout(r,ms)); await M.go(e); let f; for(let i=0;i<200;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(3000); const W=A.walk, p=f.pos; while(!W.gather(p.x,p.z,20)) await s(100); const fl=W.floor(p.x,p.z,p.y+20); return JSON.stringify({ feet:Math.round(p.y), floorUnder: fl<-1e6?'none':Math.round(fl), land:Math.round(A.land(p.x,p.z)), height:Math.round(f.h) }) })()`));
console.log('swamp: named to mouth', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('cabeast', [64790,304,-24921], {world:true, wait:3000}); W._gate=()=>{}; const s=[W.p.x,W.p.y,W.p.z].map(Math.round); const r=await Q.go([66257,96,-25438], {D:5, max:80000, tries:10}); return JSON.stringify({ start:s, r:r.r, total:r.total, left:r.left, end:[W.p.x,W.p.y,W.p.z].map(Math.round) }) })()`));
console.log('hate: arrival to the way back', await ev(`(async()=>{ const W=atlas.walk; await Q.stand('hateplane', [-19197,6500,-30135], {world:true, wait:3000}); W._gate=()=>{}; const s=[W.p.x,W.p.y,W.p.z].map(Math.round); const r=await Q.go([-19170,6587,-30099], {D:4, max:60000, tries:10}); return JSON.stringify({ start:s, r:r.r, total:r.total, left:r.left, end:[W.p.x,W.p.y,W.p.z].map(Math.round) }) })()`));
ws.close(); process.exit(0);
