// floor map round some spots, zone coordinates: SITE=... node qa/probe2.mjs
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
// zone, x, z, y, half width
for (const [zone, x, z, y, r] of [['feerrott', -791, -1614, 57, 30], ['oggok', 18, 301, 0, 30], ['oggok', 54, 373, 0, 30]]) {
  console.log(zone, x, z, await ev(`(async()=>{ const Z=atlas.W.zones, o=Z.${zone}, W=atlas.walk; await Q.stand('${zone}', [${x}+o.off[0], ${y}+o.y, ${z}+o.off[1]], {world:true, wait:3000}); const rows=[]; let none=0, all=0;
    for (let dz=-${r}; dz<=${r}; dz+=3) { let s=''; for (let dx=-${r}; dx<=${r}; dx+=2) { const X=${x}+dx+o.off[0], Zz=${z}+dz+o.off[1]; await Q.gather(X,Zz,6); const f=W.floor(X,Zz,${y}+o.y+4); all++; if (f<-1e8) { none++; s+='.' } else s+= Math.abs(f-o.y-${y})<3?'#':'v' } rows.push(s) }
    return 'no floor at '+none+' of '+all+String.fromCharCode(10)+rows.join(String.fromCharCode(10)) })()`));
}
ws.close(); process.exit(0);
