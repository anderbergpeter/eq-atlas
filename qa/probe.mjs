// land and floor along a recorded route, in zone coordinates: SITE=... node qa/probe.mjs log
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 300); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Page.navigate', { url: (process.env.SITE || 'http://localhost:8141/atlas/') + '?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
for (const row of fs.readFileSync(process.argv[2], 'utf8').split('\n').filter(Boolean).map(JSON.parse)) {
  const traj = row.walk?.traj; if (!traj?.length) continue;
  console.log(row.a, row.b, await ev(`(async()=>{ const A=atlas, Z=A.W.zones, z=Z[${JSON.stringify(row.a)}], W=A.walk; const P=${JSON.stringify(traj)}; const out=[];
    await Q.stand(${JSON.stringify(row.a)}, [P[0][0]+z.off[0], P[0][1]+z.y, P[0][2]+z.off[1]], {world:true, wait:2500});
    for (let i=0;i<P.length;i+=3) { const x=P[i][0]+z.off[0], y=P[i][1]+z.y, zz=P[i][2]+z.off[1]; await Q.gather(x,zz,30); out.push([P[i][0]|0, P[i][2]|0, 'route', Math.round(P[i][1]), 'land', Math.round(A.land(x,zz)-z.y), 'floor', Math.round(W.floor(x,zz,y+4)-z.y), 'walkerland', Math.round(W.land(x,zz,y+4)-z.y)].join(' ')) }
    return 'off '+JSON.stringify(z.off)+' y '+z.y+' holes '+JSON.stringify(A.terrain.holes.filter(h=>h[0]<P[0][0]+z.off[0]+200&&h[2]>P[0][0]+z.off[0]-200&&h[1]<P[0][2]+z.off[1]+200&&h[3]>P[0][2]+z.off[1]-200)).slice(0,300)+String.fromCharCode(10)+out.join(String.fromCharCode(10)) })()`));
}
ws.close(); process.exit(0);
