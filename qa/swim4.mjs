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
// swim from the surface above a way in to Lord Bergurgle and back, trying strokes in all directions (best first): node qa/swim.mjs
// as a player would: from the surface above each way in, hold the key for diving (Q), alone and together with W in eight directions
for (const [n, loc] of [[1, [2815, -878]], [2, [2614, 1386]]]) {
  console.log('way', n, await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, w=A.W.zones.lakerathe, k=w.turn?1:-1, x=k*${loc[1]}+w.off[0], z=k*${loc[0]}+w.off[1], s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand('lakerathe', [x, 0, z], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<200 && !W.gather(x,z,200);i++) await s(100); await s(3000);
    const res=[]; for(const [keys,yaw] of [[['KeyQ'],0], ...[0,1,2,3,4,5,6,7].map(i=>[['KeyW','KeyQ'],i])]) { await Q.stand('lakerathe', [x, 0, z], {world:true, wait:200}); for(let f=0;f<90;f++){ K.clear(); W.update(1/30) } W.yaw=yaw*Math.PI/4; W.pitch=0; let low=W.p.y, fell=null, prev=W.p.clone();
      for(let f=1;f<=450;f++){ K.clear(); for(const c of keys) K.add(c); W.update(1/30); if(W.p.y<low) low=W.p.y; if(!fell && !W.swim && W.p.y<-145 && W.floor(W.p.x,W.p.z,W.p.y+4)<-1e8) fell={ f, at:[W.p.x,W.p.y,W.p.z].map(Math.round) }; prev.copy(W.p); } K.clear();
      res.push([keys.join('+')+' '+yaw, Math.round(low), fell?'OUT OF THE WATER, no floor, at '+fell.at.join(' '):[W.p.x,W.p.y,W.p.z].map(Math.round).join(' ')+(W.swim?' swim':' no swim')]) }
    return JSON.stringify(res) })()`));
}
ws.close(); process.exit(0);
