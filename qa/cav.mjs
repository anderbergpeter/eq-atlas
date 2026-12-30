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
// the cavern under Lake Rathetear: swim in by the two ways to Lord Bergurgle and out again; then look out from his tower all round. And the hut of Marl Kastane from outside and in
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
fs.mkdirSync('qa/pics/cav', { recursive: true });
const snapC = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`qa/pics/cav/${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
const see = (who) => ev(`(async()=>{ const A=atlas, M=A.mobs, e=M.find('${who}'), s=(ms)=>new Promise(r=>setTimeout(r,ms)); for(let i=0;i<100 && !M.ready;i++) await s(100); await M.go(e); let f; for(let i=0;i<150;i++){ f=M.out.get(e); if(f?.mesh && !A.busy && !A.rig.anim) break; await s(200) } await s(2000); if(!window.__up){ const o=A.rig.update.bind(A.rig); window.__up=o; A.rig.update=(dt)=>{ o(dt); const c=window.__cam; if(c){ A.cam.position.set(...c.p); A.cam.lookAt(...c.t); A.cam.updateMatrixWorld(); } }; } window.__f=[f.pos.x,f.pos.y,f.pos.z,f.h]; return JSON.stringify({ at: window.__f.map(Math.round), land: Math.round(A.terrain.height(f.pos.x,f.pos.z)) }) })()`);
console.log('bergurgle', await see('lord-bergurgle'));
for (let i = 0; i < 8; i++) { await ev(`(async()=>{ const [x,y,z,h]=window.__f, a=${i}*Math.PI/4; window.__cam={ p:[x,y+h*0.9,z], t:[x+Math.sin(a)*40, y+h*0.9+4, z+Math.cos(a)*40] }; await new Promise(r=>setTimeout(r,800)); return 1 })()`); await snapC(`tower-${i}`); }
const target = await ev('window.__cam=null, JSON.stringify(window.__f)');
for (const [n, loc] of [[1, [2815, -878]], [2, [2614, 1386]]]) {
  console.log('way', n, await ev(`(async()=>{ const A=atlas, W=A.walk, w=A.W.zones.lakerathe, k=w.turn?1:-1, x=k*${loc[1]}+w.off[0], z=k*${loc[0]}+w.off[1], T=${target}, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand('lakerathe', [x, 0, z], {world:true, wait:3000}); W._gate=()=>{}; await Q.frames(60); const start=[W.p.x,W.p.y,W.p.z].map(Math.round);
    const r=await Q.go([T[0], T[1], T[2]], {D:4, max:60000, tries:8, tol:12}); const inside=[W.p.x,W.p.y,W.p.z].map(Math.round); const dist=Math.round(Math.hypot(W.p.x-T[0],W.p.y-T[1],W.p.z-T[2]));
    const b=await Q.go([start[0], start[1], start[2]], {D:4, max:60000, tries:8, tol:10}); return JSON.stringify({ start, swimAtStart:!!W.swim, landThere:Math.round(A.terrain.height(x,z)), in:r.r, inside, toLord:dist, out:b.r, end:[W.p.x,W.p.y,W.p.z].map(Math.round) }) })()`));
}
console.log('marl', await see('marl-kastane'));
for (const [n, back, up] of [['in', 1.3, 0.8], ['out', 6, 2.2]]) for (const [i, a] of [0, 2.1, 4.2].entries()) { await ev(`(async()=>{ const [x,y,z,h]=window.__f; window.__cam={ p:[x+Math.sin(${a})*h*${back}, y+h*${up}, z+Math.cos(${a})*h*${back}], t:[x, y+h*0.4, z] }; await new Promise(r=>setTimeout(r,800)); return 1 })()`); await snapC(`marl-${n}-${i}`); }
await ev('window.__cam=null');
ws.close(); process.exit(0);
