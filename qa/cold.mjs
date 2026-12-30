// the outer side of the passage: walk at it from outside, and picture it. node qa/fear3.mjs
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => { const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true }); if (r.result?.exceptionDetails) return 'ERR ' + (r.result.exceptionDetails.exception?.description || '').slice(0, 400); return r.result?.result?.value; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Network.enable'); await send('Network.setCacheDisabled', { cacheDisabled: true });
await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 520, deviceScaleFactor: 1, mobile: false });
// out of every dungeon from a cold start: a fresh page straight in the dungeon (#zone), through the line out, then straight on. node qa/cold.mjs (FROM, TO)
fs.mkdirSync('qa/pics/cold', { recursive: true });
const snapK = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 80 }); fs.writeFileSync(`qa/pics/cold/${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
const load = async (hash) => { await send('Page.navigate', { url: 'about:blank' }); await sleep(300); await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() + (hash ? '#' + hash : '') }); await sleep(1500); for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300); };
await load('');
const G = JSON.parse(fs.readFileSync('atlas/data/gates.json', 'utf8'));
const all = JSON.parse(await ev(`JSON.stringify(atlas.exits.filter(e=>e.k!=='boat' && atlas.W.zones[e.a].kind==='under' && atlas.W.zones[e.b].kind!=='under').map(e=>({a:e.a,b:e.b,x:Math.round(e.x),z:Math.round(e.z),g:(e.gates||[]).map(g=>({box:g.box,to:g.to}))})))`));
const list = all.flatMap((e) => { const g = e.g.map((q, i) => ({ q, i })).filter((q) => q.q.box); const keep = e.a === 'kurn' ? g : [g.find((q) => q.q.to) || g[0]].filter(Boolean); return keep.map((q) => ({ ...e, ...q.q, i: q.i })); });
const part = list.slice(+process.env.FROM || 0, +process.env.TO || 99); console.log('exits', list.length, 'here', part.length);
for (const q of part) {
  await load(q.a);
  await ev(fs.readFileSync('qa/inject.js', 'utf8'));
  const c = [(q.box[0] + q.box[3]) / 2, q.box[1] + 0.5, (q.box[2] + q.box[5]) / 2];
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const where=()=>A.mode==='world'?'world:'+A.zoneAt(W.p.x,W.p.z):A.zoneIn;
    for(let i=0;i<100 && (A.busy || A.zoneIn!=='${q.a}');i++) await s(100); const start=where(); const e=A.exits.find(x=>x.a==='${q.a}' && x.b==='${q.b}' && Math.round(x.x)===${q.x} && Math.round(x.z)===${q.z}); if(!e) return 'no exit';
    await W.start(); for(let i=0;i<60 && (!A.rig.foot||W.glide);i++) await s(60); W.glide=null; for(let i=0;i<100 && !W.gather(${c[0]},${c[2]},14);i++) await s(50); W.p.set(${c.join()}); W.v.set(0,0,0); W.from=null; const t0=performance.now(); await W.pass(e); await Q.idle(); for(let i=0;i<100 && W.hold;i++) await s(100); const took=Math.round(performance.now()-t0); await s(1200);
    const at=[W.p.x,W.p.y,W.p.z], z1=where(), yaw=+W.yaw.toFixed(2); const h=A.mode==='world'?W.land(at[0],at[2],at[1]):null; window.__at=at; window.__z=z1;
    return JSON.stringify({ start, z:z1, at:at.map(Math.round), yaw, off:${q.to ? `Math.round(Math.hypot(at[0]-(${q.to[0]}), at[1]-(${q.to[1]}), at[2]-(${q.to[2]})))` : 'null'}, under: h===null?null:Math.round(h-at[1]), ms:took }) })()`);
  await ev('(async()=>{ await Q.draw(800); return 1 })()'); await snapK(`${q.a}-${q.b}-${q.i}`);
  const r2 = await ev(`(async()=>{ const A=atlas, W=A.walk; const where=()=>A.mode==='world'?'world:'+A.zoneAt(W.p.x,W.p.z):A.zoneIn; let back=null, f=0; for(;f<90;f++){ await Q.frames(1,['KeyW']); if(A.busy||W.hold||where()!==window.__z){ await Q.idle(); back=where()+' after '+(f/30).toFixed(1)+' s'; break } } return back ? 'BACK to '+back : 'stays' })()`);
  console.log(`${q.a}-${q.b}-${q.i}`, r, r2);
}
ws.close(); process.exit(0);
