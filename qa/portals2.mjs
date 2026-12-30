// walk at each portal from eight sides and see whether it takes one along. node qa/portals2.mjs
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
const G = JSON.parse(fs.readFileSync('atlas/data/gates.json', 'utf8')), L = JSON.parse(fs.readFileSync('atlas/open/labels.json', 'utf8')), Wd = JSON.parse(fs.readFileSync('atlas/open/world.json', 'utf8')), nj = JSON.parse(fs.readFileSync('atlas/named/named.json', 'utf8')), named = Array.isArray(nj) ? nj : nj.named || nj.list;
for (const e of L.exits.filter((q) => q.k === 'portal')) {
  if (['cobaltscar', 'freporte', 'airplane'].includes(e.a)) continue; if (process.env.ONLY && !process.env.ONLY.split(',').includes(e.a)) continue;
  const gates = G[[e.a, e.b, e.x, e.z].join()] || []; const boxes = gates.filter((g) => g.box).map((g) => g.box);
  const targets = boxes.length ? boxes.map((b) => [(b[0] + b[3]) / 2, b[1], (b[2] + b[5]) / 2]) : [[e.x, e.y, e.z]];
  const r = await ev(`(async()=>{ const W=atlas.walk, T=${JSON.stringify(targets)}, res={ took:0, of:0, arrive:null, under:null }; const t=T[0]; const where=()=>atlas.mode+':'+atlas.zoneIn;
    await Q.stand('${e.a}', [t[0], t[1], t[2]+16], {world:true, wait:3000});
    while(!W.gather(t[0],t[2],30)); const f=W.floor(t[0],t[2],t[1]+2); res.under= f<-1e6 ? 'nothing' : Math.round(t[1]-f);
    for(let i=0;i<8;i++){ const a=i*Math.PI/4, R=18; await Q.stand('${e.a}', [t[0]+Math.sin(a)*R, t[1]+1, t[2]+Math.cos(a)*R], {world:true, wait:200}); W.from=null; if(!W.ground || Math.abs(W.p.y-t[1])>45) continue; res.of++;
      const before=where(); let prev=W.p.clone(); for(let fr=0;fr<60;fr++){ W.yaw=Math.atan2(-(t[0]-W.p.x), -(t[2]-W.p.z)); await Q.frames(1,['KeyW']); if(atlas.busy||W.hold){ await Q.idle(); for(let k=0;k<30&&W.hold;k++) await new Promise(r=>setTimeout(r,200)); await new Promise(r=>setTimeout(r,1500)); } if(where()!==before || Math.abs(W.p.y-prev.y)>200 || Math.hypot(W.p.x-prev.x,W.p.z-prev.z)>40){ res.took++; for(let k=0;k<20&&(atlas.busy||W.hold);k++) await new Promise(r=>setTimeout(r,200)); await Q.frames(30); const q=Q.pos(); res.arrive={ mode:atlas.mode, zone:q.zone, at:q.world.map(Math.round), ground:W.ground }; break } prev=W.p.clone() } }
    return JSON.stringify(res) })()`);
  if (r?.startsWith?.('{') && JSON.parse(r).arrive) { await ev(`(async()=>{ await Q.draw(2000); return 1 })()`); await shot(`arrive-${e.a}-${e.b}`); }
  console.log(e.a + ' > ' + e.b, boxes.length ? 'line' : 'sign', r);
}
ws.close(); process.exit(0);
