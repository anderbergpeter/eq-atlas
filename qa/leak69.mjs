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
fs.mkdirSync('qa/pics/water', { recursive: true });
await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand('lakerathe', [-48666, 0, -8134], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<200 && !W.gather(-48666,-8134,200);i++) await s(100); await s(3000); return 1 })()`);
console.log('jump', await ev(`(()=>{ const W=atlas.walk, K=atlas.rig.keys; const out=[]; for(const [dx,dz,dy] of [[0,0,0],[1,0,0],[-1,0,0],[0,1,1],[0,0,3]]){ W.p.set(-48640+dx,-147.3+dy,-8100.6+dz); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=Math.PI/2; W.pitch=0; let r='stays, ends '; let f=0; for(;f<90;f++){ const y=W.p.y; K.clear(); K.add('KeyD'); K.add('KeyQ'); W.update(1/30); K.clear(); if(W.p.y-y>50){ r='THROWN UP after '+f+' frames from y '+Math.round(y)+' to '; break } } out.push(r+[W.p.x,W.p.y,W.p.z].map(Math.round).join(' ')) } return out.join(' ; ') })()`));
console.log('air', await ev(`(()=>{ const A=atlas, W=A.walk, K=A.rig.keys; const out=[]; for(const q of [[-48650,-32,-8146],[-48656,-31,-8138],[-48653,-59,-8175],[-46408,-55,-8353],[-46412,-60,-8360],[-46415,-40,-8354]]){ const [x,y,z]=q; const w=(e)=>A.hollow.wet({x,y:y+e,z})?1:0; W.p.set(x,y,z); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=0; W.pitch=0; let n=0, lo=y; for(let f=0;f<45;f++){ K.clear(); W.update(1/30); if(!W.swim) n++; if(W.p.y<lo) lo=W.p.y; } out.push(q.join(' ')+' feet '+w(1)+' eye '+w(5.2)+' -> dry '+n+'/45 frames, falls '+Math.round(y-lo)) } return out.join(' ; ') })()`));
await ev(`(async()=>{ const W=atlas.walk, K=atlas.rig.keys; W.p.set(-48650,-32,-8146); W.v.set(0,0,0); W.swim=true; W.yaw=0; W.pitch=0; for(let f=0;f<6;f++){ K.clear(); W.update(1/30) } W._look(0); await Q.frames(1); await Q.draw(0); return 1 })()`);
{ const a = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync('qa/pics/water/air.jpg', Buffer.from(a.result.data, 'base64')); }
ws.close(); process.exit(0);
