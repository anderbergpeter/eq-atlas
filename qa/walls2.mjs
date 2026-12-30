// walk through every walk-through wall from both sides, with and without the rule that holds ravine walls. node qa/walls2.mjs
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
const walls = JSON.parse(fs.readFileSync(process.env.WALLS || 'qa/walls.json', 'utf8'));
const only = process.argv[2]?.split(',');
fs.writeFileSync('qa/walls-test.jsonl', '');
let zone = null;
for (const w of walls) {
  if (only && !only.includes(w.zone)) continue;
  const at = [w.c[0] + w.n[0] * 14, w.lo + 3, w.c[2] + w.n[1] * 14];
  const r = await ev(`(async()=>{ const W=atlas.walk, w=${JSON.stringify(w)}; try { await Q.stand(w.zone, ${JSON.stringify(at)}, {world:true, wait:${w.zone === zone ? 500 : 3000}}); } catch(e) { return JSON.stringify({err:String(e).slice(0,200)}) } W._gate=()=>{};
    const trial=async(side, rule)=>{ if(!rule) W._up=()=>false; const nx=w.n[0]*side, nz=w.n[1]*side; let y=w.lo+3;
      for(let i=0;i<40 && !W.gather(w.c[0],w.c[2],45);i++) await new Promise(r=>setTimeout(r,100));
      W.p.set(w.c[0]+nx*12, y, w.c[2]+nz*12); W.v.set(0,0,0); W.safe=W.p.clone(); W.ground=false; W.from=null; await Q.frames(15);
      const start=[W.p.x,W.p.y,W.p.z]; const yaw=Math.atan2(nx,nz); let min=(W.p.x-w.c[0])*nx+(W.p.z-w.c[2])*nz; const d0=min;
      for(let i=0;i<36;i++){ W.yaw=yaw; await Q.frames(1,['KeyW']); min=Math.min(min,(W.p.x-w.c[0])*nx+(W.p.z-w.c[2])*nz) }
      delete W._up; return { d0:Math.round(d0), min:Math.round(min), y:Math.round(start[1]) } };
    const o={mode:atlas.mode}; for(const side of [1,-1]) for(const rule of [true,false]) o[(side>0?'front':'back')+(rule?'':'Free')]=await trial(side,rule); return JSON.stringify(o) })()`);
  zone = w.zone;
  fs.appendFileSync('qa/walls-test.jsonl', JSON.stringify({ ...w, r: r?.startsWith?.('{') ? JSON.parse(r) : r }) + '\n');
}
console.log('done');
ws.close(); process.exit(0);
