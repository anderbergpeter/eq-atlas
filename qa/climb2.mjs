// one spot in the East Commons canyon: walk at the wall with and without jumping, picture the way up
import fs from 'node:fs';
const t = (await (await fetch('http://127.0.0.1:9760/json')).json()).find((x) => x.type === 'page'); const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => (ws.onopen = r));
let id = 0; const pend = new Map(); ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id) { pend.get(d.id)?.(d); pend.delete(d.id); } };
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async (js) => (await send('Runtime.evaluate', { expression: js, awaitPromise: true, returnByValue: true })).result?.result?.value;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await send('Runtime.enable'); await send('Page.enable'); await send('Emulation.setDeviceMetricsOverride', { width: 800, height: 500, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: 'http://localhost:8141/atlas/?q=1&open&r=' + Date.now() }); await sleep(1500);
for (let i = 0; i < 300 && (await ev('!!window.atlas?.ready')) !== true; i++) await sleep(300);
await ev(fs.readFileSync('qa/inject.js', 'utf8'));
const P = [-18078, 74, -22879];
console.log(await ev(`(async()=>{ const W=atlas.walk; W._gate=()=>{}; await Q.stand('ecommons',${JSON.stringify(P)},{world:true,wait:2500}); const out=[];
  for (const turn of [1.5708,-1.5708]) { await Q.gather(${P[0]},${P[2]},200); W.p.set(${P[0]},${P[1]}+.3,${P[2]}); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; W.yaw=turn; await Q.frames(8);
    for(let k=0;k<=200;k++){ await Q.frames(1,['KeyW']); if(k%10===0){ const p=W.p; let n10=0, steep=0, others={}; for(let i=0,o=0;i<W.n;i++,o+=12){ const T=W.T; const cx=T[o], cz=T[o+2]; if(Math.hypot(cx-p.x,cz-p.z)>40) continue; if(W.K[i]===10){ n10++; if(Math.abs(T[o+10])<.55) steep++ } else others[W.K[i]]=(others[W.K[i]]||0)+1 } const l=atlas.land(p.x,p.z); out.push([k, +(p.x-(${P[0]})).toFixed(0), +p.y.toFixed(1), 'land', +l.toFixed(1), 'ground', W.ground?1:0, 'soil', W.soil?1:0, 'k10', n10, 'steep', steep, 'other', JSON.stringify(others)].join(' ')) } } out.push('---') }
  return out.join(String.fromCharCode(10)) })()`));
ws.close(); process.exit(0);
