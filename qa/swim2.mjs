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
  window.__swim=async(goal, near, max)=>{ const at=()=>[W.p.x,W.p.y,W.p.z], d=(p)=>Math.hypot(p[0]-goal[0],p[1]-goal[1],p[2]-goal[2]), cell=(p)=>p.map(v=>Math.round(v/6)).join(); const first=at(); const open=[{p:first,h:d(first),n:0}], seen=new Set([cell(first)]); let best=open[0], n=0, top=null;
    while(open.length && n<max){ open.sort((a,b)=>b.h-a.h); const c=open.pop(); n++;
      for(const [yaw,keys] of acts){ W.p.set(...c.p); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=yaw; W.pitch=0; for(let f=0;f<26;f++){ K.clear(); for(const k of keys) K.add(k); W.update(1/30); } K.clear(); const p=at(), key=cell(p); if(Math.hypot(p[0]-c.p[0],p[1]-c.p[1],p[2]-c.p[2])>60) continue; if(seen.has(key)) continue; seen.add(key); const node={p,h:d(p),n:c.n+1,from:c,act:[Math.round(yaw/H),keys.join('+')]}; if(!top || p[1]>top[1]) top=p; open.push(node); if(node.h<best.h) best=node; }
      if(best.h<near) break; if(n%40===0) await new Promise(r=>setTimeout(r)); }
    W.p.set(...best.p); W.v.set(0,0,0); return { reached: best.h<near, nearest: Math.round(best.h), at: best.p.map(Math.round), looked: n, strokes: best.n, highest: top&&Math.round(top[1]), cells: seen.size, path: (()=>{ const r=[]; for(let q=best;q;q=q.from) r.unshift(q.p.map(Math.round)); return r })() }; }; return 1 })()`);
// way 2 again, step by step: where does one go, and can one get up from there by simply swimming up?
console.log(await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, w=A.W.zones.lakerathe, k=w.turn?1:-1, x=k*1386+w.off[0], z=k*2614+w.off[1], s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand('lakerathe', [x, 0, z], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<200 && !W.gather(x,z,80);i++) await s(100); await s(3000);
  const land=A.terrain.height(x,z); await window.__swim([x, land-25, z], 14, 1500); const mouth=[W.p.x,W.p.y,W.p.z]; const inn=await window.__swim([-47439,-336,-8297], 30, 600); const bottom=[W.p.x,W.p.y,W.p.z];
  const tries=[]; for(const [keys,yaw] of [[['Space'],0], ...[0,1,2,3,4,5,6,7].map(i=>[['KeyW','Space'],i*Math.PI/4])]) { W.p.set(...bottom); W.v.set(0,0,0); W.swim=true; W.yaw=yaw; W.pitch=0; let top=bottom[1]; for(let f=0;f<450;f++){ K.clear(); for(const c of keys) K.add(c); W.update(1/30); if(W.p.y>top) top=W.p.y; } K.clear(); tries.push([keys.join('+'), +(yaw/(Math.PI/4)).toFixed(0), Math.round(top), [W.p.x,W.p.y,W.p.z].map(Math.round).join(' ')]); }
  W.p.set(...bottom); const up=await window.__swim([mouth[0], mouth[1], mouth[2]], 20, 2500);
  return JSON.stringify({ x:Math.round(x), z:Math.round(z), land:Math.round(land), mouth:mouth.map(Math.round), bottom:bottom.map(Math.round), path:inn.path, tries, up:{ reached:up.reached, highest:up.highest, cells:up.cells, looked:up.looked } }) })()`));
ws.close(); process.exit(0);
