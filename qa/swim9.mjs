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
console.log(await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, w=A.W.zones.lakerathe, k=w.turn?1:-1, x=k*1386+w.off[0], z=k*2614+w.off[1], s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave();
  const begin=async()=>{ await Q.stand('lakerathe', [x, 0, z], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<200 && !W.gather(x,z,200);i++) await s(100); await s(3000); for(let f=0;f<60;f++){ K.clear(); W.update(1/30) } };
  await begin(); const land=A.terrain.height(x,z); const m=await window.__swim([x, land-25, z], 14, 1500); const inn=await window.__swim([-47439,-336,-8297], 30, 600); const acts=m.acts.concat(inn.acts);
  await begin(); const trace=[]; let prev=W.p.clone(), jump=null, n=0;
  for(const [yaw,keys] of acts){ if(!window.__keep) W.v.set(0,0,0); W.yaw=yaw; W.pitch=0; for(let f=0;f<26;f++){ K.clear(); for(const c of keys) K.add(c); W.update(1/30); window.__fr=(window.__fr||0)+1; const p=W.p; const h=(window.__h||=[]); const [o,wf]=W.over(p.x,p.z,p.y+.1,true); h.push([window.__fr, +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), W.swim?1:0, 'feet:'+(!!A.hollow.wet({x:p.x,y:p.y+1,z:p.z})?1:0), 'eye:'+(!!A.hollow.wet({x:p.x,y:p.y+5.2,z:p.z})?1:0), 'view:'+(W.drowned(A.cam.position)>0?1:0), 'land:'+Math.round(W.land(p.x,p.z,p.y)), 'over:'+(o>1e8?'sky':Math.round(o))+(wf?'w':''), 'floor:'+Math.round(W.floor(p.x,p.z,p.y+4))]); if(!W.swim && p.y<-140 && !window.__cut){ window.__cut={ at:h.slice(-8), keys:keys.join('+'), yaw:Math.round(yaw/(Math.PI/4)) } } } K.clear(); n++; trace.push([Math.round(W.p.x), Math.round(W.p.y), Math.round(W.p.z), W.swim?1:0]); }
  const end=[W.p.x,W.p.y,W.p.z].map(Math.round), wet=!!W.swim, floor=W.floor(W.p.x,W.p.z,W.p.y+4);
  A.locked; const after=[]; prev.copy(W.p); for(let f=1;f<=450;f++){ K.clear(); K.add('Space'); W.update(1/30); if(!jump && W.p.distanceTo(prev)>60) jump={ f, from:Math.round(prev.y), to:[W.p.x,W.p.y,W.p.z].map(Math.round) }; prev.copy(W.p); if(f%50===0) after.push(Math.round(W.p.y)) } K.clear();
  return JSON.stringify({ cut: window.__cut, start:[Math.round(x),Math.round(z)], land:Math.round(land), strokes:acts.length, acts: acts.map(([y,k])=>Math.round(y/(Math.PI/4))+':'+k.join('+')), trace, end, swimming:wet, floorBelow: floor<-1e8?'none':Math.round(floor), holdingSpace: after, putBack: jump }) })()`));
ws.close(); process.exit(0);
