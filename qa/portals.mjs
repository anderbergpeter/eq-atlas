// every end of every portal: into it, away from it, and to it from far inside the zone. node qa/portals.mjs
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
const only = process.argv[2]?.split(',');
if (!only) fs.writeFileSync('qa/portals.jsonl', '');
for (const e of L.exits.filter((q) => q.k === 'portal')) {
  if (only && !only.includes(e.a)) continue;
  const gates = G[[e.a, e.b, e.x, e.z].join()] || []; const Z = Wd.zones[e.a], k = Z.turn ? 1 : -1;
  const g = gates[0] || {}; const bx = g.box || g.at; const c = bx ? [(bx[0] + bx[3]) / 2, (bx[1] + bx[4]) / 2, (bx[2] + bx[5]) / 2] : [e.x, e.y, e.z];
  const starts = g.in ? [g.in.slice(0, 3)] : [[c[0], c[1] - 4, c[2] + 18], [c[0], c[1] - 4, c[2] - 18], [c[0] + 18, c[1] - 4, c[2]], [c[0] - 18, c[1] - 4, c[2]]];
  const far = named.filter((n) => n.zone === e.a && n.loc).map((n) => [k * n.loc[1] + Z.off[0], (n.loc[2] || 0) + Z.y, k * n.loc[0] + Z.off[1]]).sort((p, q) => Math.hypot(q[0] - c[0], q[2] - c[2]) - Math.hypot(p[0] - c[0], p[2] - c[2]))[0];
  const r = await ev(`(async()=>{ const W=atlas.walk, c=${JSON.stringify(c)}, out={}; const P=()=>[W.p.x,W.p.y,W.p.z].map(Math.round);
    let start=null; for(const s of ${JSON.stringify(starts)}){ await Q.stand('${e.a}', s, {world:true, wait:3000}); if(W.ground && Math.abs(W.p.y-s[1])<20){ start=W.p.clone(); break } } if(!start){ await Q.stand('${e.a}', ${JSON.stringify(starts[0])}, {world:true, wait:500}); start=W.p.clone(); out.badStart=true }
    out.start=P(); out.mode=atlas.mode; const gate=W._gate.bind(W);
    const back=async()=>{ W.p.copy(start); W.v.set(0,0,0); W.safe=start.clone(); W.ground=false; W.from=W._exits().find(q=>Math.hypot(q.x-start.x,q.z-start.z)<60)||null; await Q.frames(10) };
    W._gate=()=>{}; out.away=[]; for(let i=0;i<8;i++){ await back(); W.from=null; const yaw=i*Math.PI/4; let m=0; for(let f=0;f<180;f++){ W.yaw=yaw; await Q.frames(1, f%45>40?['KeyW','Space']:['KeyW']); m=Math.max(m,Math.hypot(W.p.x-start.x,W.p.z-start.z)) } out.away.push(Math.round(m)) }
    W._gate=gate; await back(); const dir=Math.atan2(-(c[0]-start.x), -(c[2]-start.z)); let moved=null; for(let f=0;f<120;f++){ W.yaw=dir; await Q.frames(1,['KeyW']); if(atlas.busy){ await Q.idle(); } if(Math.hypot(W.p.x-start.x,W.p.z-start.z)>300){ moved=f; break } } await new Promise(r=>setTimeout(r,1500)); await Q.idle();
    out.into = moved===null ? { through:false, at:P() } : { through:true, to:Q.pos().zone, at:P() };
    return JSON.stringify(out) })()`);
  let res = r?.startsWith?.('{') ? JSON.parse(r) : { err: r };
  // pictures: toward the portal and away from it
  for (const [n, extra] of [['to', 0], ['from', Math.PI]]) {
    await ev(`(async()=>{ const W=atlas.walk, c=${JSON.stringify(c)}, s=${JSON.stringify(res.start || starts[0])}; await Q.stand('${e.a}', s, {world:true, wait:1500}); W._gate=()=>{}; W.yaw=Math.atan2(-(c[0]-W.p.x), -(c[2]-W.p.z))+${extra}; W.pitch=0.1; await Q.frames(4); await Q.draw(1500); return 1 })()`); await shot(`portal-${e.a}-${e.b}-${n}`);
  }
  if (far) { const t = await ev(`(async()=>{ const W=atlas.walk; const p=await Q.stand('${e.a}', ${JSON.stringify(far)}, {world:true, wait:3000}); W._gate=()=>{}; const r=await Q.go(${JSON.stringify(res.start || starts[0])}, {D:6, max:60000}); return JSON.stringify({ from:p.world.map(Math.round), r:r.r, total:r.total, left:r.left, at:Q.pos().world.map(Math.round) }) })()`); res.in = t?.startsWith?.('{') ? JSON.parse(t) : t; }
  fs.appendFileSync('qa/portals.jsonl', JSON.stringify({ a: e.a, b: e.b, hasIn: !!g.in, ...res }) + '\n');
  console.log(e.a + ' > ' + e.b, JSON.stringify(res).slice(0, 420));
}
ws.close(); process.exit(0);
