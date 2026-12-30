// ground and water along lines in the desert: node qa/water.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 900, height: 700, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(2000);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
// world z, from x to x
const row = fs.readFileSync('qa/entr-cabilis.jsonl','utf8').split('\n').filter(Boolean).map(JSON.parse)[0];
for (const R of [2.5, 4, 7]) {
  console.log('R', R, await ev(`(async()=>{ const A=atlas, W=A.walk, Z=A.W.zones, a=${JSON.stringify(row.a)}; const P=${JSON.stringify(row.walk.traj)}.map(q=>[q[0]+Z[a].off[0], q[1]+Z[a].y, q[2]+Z[a].off[1]]);
    await Q.stand(a, P[195], {world:true, wait:2500}); let k=196, stalls=[], last=W.p.clone();
    for(let n=0;n<1500 && k<P.length;n++){ const q=W.p; for(let j=k;j<Math.min(P.length,k+6);j++) if(Math.hypot(P[j][0]-q.x,P[j][2]-q.z)<${R}) k=j+1; if(k>=P.length) break; const t=P[k]; W.yaw=Math.atan2(-(t[0]-q.x),-(t[2]-q.z)); await Q.frames(1,['KeyW']);
      if(n%45===44){ if(W.p.distanceTo(last)<2) stalls.push({k, at:[Math.round(q.x),Math.round(q.y),Math.round(q.z)], aim:t.map(Math.round), loc: Q.pos().local.map(Math.round)}); last=W.p.clone(); } }
    return JSON.stringify({ reached:k, of:P.length, stalls: stalls.slice(0,3), count: stalls.length }) })()`));
}
ws.close(); process.exit(0);
