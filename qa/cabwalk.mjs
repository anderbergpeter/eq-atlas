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
// out of each Cabilis gate on foot, from 150 inside it, along the builder's way points, and back in. node qa/cabwalk.mjs
const src = fs.readFileSync('atlas/tools/eq/passes.mjs', 'utf8'); const i0 = src.indexOf('const COURT'), i1 = src.indexOf('};', src.indexOf("'cabwest,lakeofillomen'")) + 2; const CAB = eval(src.slice(i0, i1) + ' CABILIS');
const off = [65616, -25512], N = { 'cabeast,fieldofbone': [1, -1], 'cabeast,swampofnohope': [1, 1], 'cabwest,warslikswood': [-1, -1], 'cabwest,lakeofillomen': [-1, 1] };
const only = process.argv[2];
await ev(`(async()=>{ await Q.stand('cabeast', [65330,97,-25443], {world:true, wait:3000}); return 1 })()`);
for (const [key, [, to, P]] of Object.entries(CAB)) {
  if (only && !key.includes(only)) continue;
  const n = N[key], way = P.map(([x, z, y]) => [x + off[0], y, z + off[1]]); const g = way[0]; way.unshift([g[0] - n[0] * 106, g[1], g[2] - n[1] * 106]);
  for (const [dir, w] of [['out', way], ['in', [...way].reverse()]]) {
    console.log(key, dir, await ev(`(async()=>{ const W=atlas.walk, way=${JSON.stringify(way && w)}; await Q.stand(${JSON.stringify(dir === 'out' ? key.split(',')[0] : to)}, way[0], {world:true, wait:2500}); W._gate=()=>{}; const start=[W.p.x,W.p.y,W.p.z].map(Math.round); let stuck=null, worst=0, worstAt=null, jumps=0;
      for(let i=1;i<way.length && !stuck;i++){ const [x,y,z]=way[i]; let best=1e9, idle=0; for(let f=0;f<900;f++){ const d=Math.hypot(x-W.p.x, z-W.p.z); if(d<14) break; if(d<best-.5){ best=d; idle=0 } else idle++; if(idle>150){ stuck={ point:i, of:way.length-1, at:[W.p.x,W.p.y,W.p.z].map(Math.round), want:[x,y,z].map(Math.round) }; break } W.yaw=Math.atan2(-(x-W.p.x), -(z-W.p.z)); if(idle>30 && idle%40<3) jumps++; await Q.frames(1, idle>30 && idle%40<3 ? ['KeyW','Space'] : ['KeyW']) } if(!stuck && Math.abs(W.p.y-y)>Math.abs(worst)){ worst=Math.round(W.p.y-y); worstAt=[W.p.x,W.p.y,W.p.z].map(Math.round) } }
      await Q.frames(10); return JSON.stringify({ start, arrived:!stuck, stuck, worstHeight:worst, worstAt, jumps, end:[W.p.x,W.p.y,W.p.z].map(Math.round) }) })()`));
    await shot(`cab-${key.split(',')[1].slice(0, 4)}-${dir}`);
  }
}
ws.close(); process.exit(0);
