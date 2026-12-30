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
// swim from the surface above a way in to Lord Bergurgle and back, trying strokes in all directions (best first): node qa/swim.mjs
await ev(`(()=>{ const A=atlas, W=A.walk, K=A.rig.keys, H=Math.PI/4;
  const acts=[]; for(let i=0;i<8;i++) for(const k of [['KeyW'],['KeyW','KeyQ']]) acts.push([i*H,k]); acts.push([0,['Space']],[0,['KeyQ']]);
  window.__swim=async(goal, near, max)=>{ const at=()=>[W.p.x,W.p.y,W.p.z], d=(p)=>Math.hypot(p[0]-goal[0],p[1]-goal[1],p[2]-goal[2]), cell=(p)=>p.map(v=>Math.round(v/6)).join(); const first=at(); const open=[{p:first,h:d(first),n:0}], seen=new Set([cell(first)]); let best=open[0], n=0;
    while(open.length && n<max){ open.sort((a,b)=>b.h-a.h); const c=open.pop(); n++;
      for(const [yaw,keys] of acts){ W.p.set(...c.p); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=yaw; W.pitch=0; for(let f=0;f<26;f++){ K.clear(); for(const k of keys) K.add(k); W.update(1/30); } K.clear(); const p=at(), key=cell(p); if(Math.hypot(p[0]-c.p[0],p[1]-c.p[1],p[2]-c.p[2])>60) continue; if(seen.has(key)) continue; seen.add(key); const node={p,h:d(p),n:c.n+1,from:c,act:[yaw,keys]}; open.push(node); if(node.h<best.h) best=node; }
      if(best.h<near) break; if(n%40===0) await new Promise(r=>setTimeout(r)); }
    W.p.set(...best.p); W.v.set(0,0,0); return { reached: best.h<near, nearest: Math.round(best.h), at: best.p.map(Math.round), looked: n, strokes: best.n, acts: (()=>{ const r=[]; for(let q=best;q&&q.act;q=q.from) r.unshift(q.act); return r })() }; }; return 1 })()`);
// way 2: find the strokes, then make them again from the surface without ever setting the position: where does the swimmer end up?
// the lake places where one did not start swimming: drop in from above and see what is there
await ev('(async()=>{ atlas.ground(); if(atlas.mode!=="world") await atlas.leave(); return 1 })()');
const run = (name, x, z, y, yaw, plan) => ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand(A.zoneAt(${x},${z}), [${x}, ${y}, ${z}], {world:true, wait:2500}); W._gate=()=>{}; for(let i=0;i<100 && !W.gather(${x},${z},300);i++) await s(50); await s(800); W.p.set(${x}, ${y}, ${z}); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=${yaw}; W.pitch=0; const out=[]; let f=0, st='';
  for(const [keys,n] of ${JSON.stringify(plan)}) for(let i=0;i<n;i++){ K.clear(); for(const c of keys) K.add(c); W.update(1/30); K.clear(); f++; const t=(W.swim?'swim':W.ground?'ground':'air')+'/'+(A.zoneIn||'world'); if(t!==st || f%90===0){ out.push('f'+f+' '+t+' '+[W.p.x,W.p.y,W.p.z].map(Math.round).join(' ')); st=t } if(f%90===0) await s(30) }
  return out.slice(0,24).join(' | ') })()`).then((r) => console.log(name, r));
await run('ek falls', -39615, -21515, 279.4, Math.PI/2, [[['KeyW','KeyQ'], 270], [['KeyW'], 180]]);
await run('qn straight down', -69862, -22138, 13, 0, [[['KeyQ'], 600], [['Space'], 300]]);
for (const d of [0, 2, 4, 6]) await run('qn dir ' + d, -69862, -22138, 13, d * Math.PI / 4, [[['KeyQ'], 40], [['KeyW'], 150]]);
console.log(await ev("JSON.stringify(atlas.exits.filter(e=>e.a==='qeynos2'&&e.b==='qcat'||e.a==='qeynos'&&e.b==='qcat').map(e=>({a:e.a,x:Math.round(e.x),z:Math.round(e.z),k:e.k,g:(e.gates||[]).map(g=>g.box.map(v=>Math.round(v)))})))"));
ws.close(); process.exit(0);
