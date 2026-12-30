// water drawn in this version that was not drawn in the one before: where is it, and does it lie up a slope? node qa/newwater.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
const tris = async (site) => { await send('Page.navigate', { url: site + '?q=1&open&r=' + Date.now() }); await sleep(2500); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); await sleep(1500);
  return JSON.parse(await ev("(()=>{ const out=[]; for(const m of atlas.lakes.children){ const g=m.geometry, a=g.getAttribute('aP').array, I=g.index.array; for(let i=0;i<I.length;i+=3){ const v=[0,1,2].map(k=>{const o=I[i+k]*4; return [a[o],a[o+1],a[o+2],a[o+3]]}); out.push([Math.round((v[0][0]+v[1][0]+v[2][0])/3), Math.round((v[0][2]+v[1][2]+v[2][2])/3), Math.round((v[0][1]+v[1][1]+v[2][1])/3), Math.round(Math.max(v[0][1],v[1][1],v[2][1])-Math.min(v[0][1],v[1][1],v[2][1])), Math.round(Math.max(v[0][3],v[1][3],v[2][3])*10)/10, Math.round(Math.max(Math.hypot(v[0][0]-v[1][0],v[0][2]-v[1][2]),Math.hypot(v[0][0]-v[2][0],v[0][2]-v[2][2])))]) } } return JSON.stringify(out) })()")); };
const old = await tris('http://localhost:8142/atlas/'), now = await tris('http://localhost:8141/atlas/');
const C = 24, had = new Set(); for (const q of old) if (q[4] > 0) had.add(Math.floor(q[0] / C) + ',' + Math.floor(q[1] / C));
const near = (x, z) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (had.has((Math.floor(x / C) + i) + ',' + (Math.floor(z / C) + j))) return true; return false; };
const fresh = now.filter((q) => q[4] > 0 && !near(q[0], q[1]));
// gathered into patches 200 across
const P = new Map(); for (const q of fresh) { const k = Math.floor(q[0] / 200) + ',' + Math.floor(q[1] / 200); const p = P.get(k) || P.set(k, { n: 0, x: 0, z: 0, y: 0, rise: 0, run: 0 }).get(k); p.n++; p.x += q[0]; p.z += q[1]; p.y += q[2]; if (q[5] && q[3] / q[5] > p.run) { p.run = q[3] / q[5]; p.rise = q[3]; } }
const list = [...P.values()].map((p) => ({ n: p.n, x: Math.round(p.x / p.n), z: Math.round(p.z / p.n), y: Math.round(p.y / p.n), slope: Math.round(p.run * 100) / 100 }));
fs.writeFileSync('qa/newwater.json', JSON.stringify(list));
console.log('triangles', old.length, now.length, 'new wet', fresh.length, 'patches', list.length);
console.log('zones', JSON.stringify(await ev(`(()=>{ const out={}; for(const p of ${JSON.stringify(list)}){ const z=atlas.zoneAt?.({x:p.x,y:p.y,z:p.z}); let n=typeof z==='string'?z:z?.short||z?.id; if(!n){ for(const k in atlas.SI){const I=atlas.SI[k]; if(p.x>I.min[0]&&p.x<I.max[0]&&p.z>I.min[2]&&p.z<I.max[2]){n=k;break}} } out[n||'?']=(out[n||'?']||0)+1 } return out })()`)));
ws.close(); process.exit(0);
