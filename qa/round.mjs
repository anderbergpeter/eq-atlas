// the places the new rule stopped a straight walk: does the route finder get there anyway, with the rule on?
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(2000); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await ev(fs.readFileSync('qa/inject.js', 'utf8'));
console.log('version', await ev('window.V.version'));
for (const l of fs.readFileSync('qa/walls.log', 'utf8').split('\n')) {
  const i = l.indexOf('{'); if (i < 0) continue; const town = l.slice(0, i).trim();
  for (const [n, q] of JSON.parse(l.slice(i)).found.entries()) {
    const r = await ev(`(async()=>{ const A=atlas, W=A.walk; await Q.stand('${town}', ${JSON.stringify(q.from)}, { world: true, wait: 1500 }); W.p.set(${q.from[0]}, ${q.from[1]} + .3, ${q.from[2]}); W.v.set(0,0,0); W.safe=W.p.clone(); const g0=W._gate; W._gate=()=>{}; await Q.frames(10); const r=await Q.go(${JSON.stringify(q.goes)}, { D: 3, max: 60000, tries: 3, tol: 6, ytol: 12, drop: 14 }); W._gate=g0; return { r: r.r, left: r.left, dy: r.dy, walked: r.total } })()`);
    console.log(town, n, JSON.stringify(q.loc), 'straight', Math.round(Math.hypot(q.goes[0] - q.from[0], q.goes[2] - q.from[2])), JSON.stringify(r));
  }
}
ws.close(); process.exit(0);
