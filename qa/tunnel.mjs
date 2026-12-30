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
// loc a, b -> local x = k*b, z = k*a
const MOUTH = { burningwood: [-2577, -4200], frontiermtns: [-2604, 3800] };
const out = [];
for (const [a, b] of [['burningwood', 'frontiermtns'], ['frontiermtns', 'burningwood']]) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, Z=A.W.zones, M=${JSON.stringify(MOUTH)}; const at=(s)=>{ const k=Z[s].turn?1:-1; return [k*M[s][1]+Z[s].off[0], k*M[s][0]+Z[s].off[1]] }; const [x0,z0]=at('${a}'), [x1,z1]=at('${b}');
    A.ground(); A.rig.setFree(false); A.rig.fly(x1,z1,120,{dur:0}); await new Promise(r=>setTimeout(r,2500)); await Q.gather(x1,z1,40); const y1=A.land(x1,z1), f1=W.floor(x1,z1,y1+4);
    A.rig.fly(x0,z0,120,{dur:0}); await new Promise(r=>setTimeout(r,2500)); await Q.gather(x0,z0,40); const y0=A.land(x0,z0);
    await Q.stand('${a}', [x0,y0,z0], {world:true, wait:2500}); W._gate=W._gate; const g0=W._gate; W._gate=()=>{}; const start=Q.pos();
    const traj=[], up=W.update.bind(W); let n=0; W.update=(d)=>{ up(d); if(n++%6===0) traj.push([+(W.p.x-Z['${a}'].off[0]).toFixed(1), +(W.p.y-Z['${a}'].y).toFixed(1), +(W.p.z-Z['${a}'].off[1]).toFixed(1)]) };
    const r=await Q.go([x1,y1,z1], {D:8, max:90000}); W.update=up; W._gate=g0;
    return { mouths:{from:[Math.round(x0),Math.round(y0),Math.round(z0)], to:[Math.round(x1),Math.round(y1),Math.round(z1)], floorTo: Math.round(f1)}, start, r:r.r, total:r.total, left:r.left, dy:r.dy, fell:r.log?.flatMap(x=>x.ev||x.events||[]).slice(0,6), end:Q.pos(), traj } })()`);
  if (typeof r === 'string') { console.log(a, b, r); continue; }
  const { traj, ...rest } = r; console.log(a, '->', b, JSON.stringify(rest), 'points', traj.length);
  out.push({ a, b, walk: { traj } });
}
fs.writeFileSync('qa/tunnel-walk.jsonl', out.map((o) => JSON.stringify(o)).join('\n') + '\n');
ws.close(); process.exit(0);
