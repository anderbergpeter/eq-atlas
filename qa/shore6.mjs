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
// walk from the shore into sea, lakes and rivers, swim, turn and get out again
const shores = JSON.parse(await ev(`(async()=>{ const A=atlas, W=A.walk; A.ground(); if(A.mode!=='world') await A.leave();
  const H=(x,z)=>A.terrain.height(x,z), sea={}, out=[];
  const shore=(x,z,L,dx,dz)=>{ for(let t=8;t<2400;t+=8){ const h=H(x+dx*t,z+dz*t); if(h>L+2) return [Math.round(x+dx*t), Math.round(z+dz*t), t] } return null };
  const add=(w,x,z,L)=>{ let best=null; for(let d=0;d<8;d++){ const dx=Math.round(Math.sin(d*Math.PI/4)*1000)/1000, dz=Math.round(Math.cos(d*Math.PI/4)*1000)/1000; const q=shore(x,z,L,dx,dz); if(q && (!best||q[2]<best[2])) best=[...q,dx,dz] } if(best) out.push({ w, sx:best[0], sz:best[1], dx:best[3], dz:best[4], L }) };
  for(let x=-90000;x<=95000;x+=700) for(let z=-45000;z<=45000;z+=700){ const zn=A.zoneAt(x,z); if(!zn || (sea[zn]||0)>=2 || H(x,z)>-14 || A.dry(x,z)) continue; if(sea[zn] && Math.hypot(x-sea['@'+zn][0], z-sea['@'+zn][1])<2500) continue; const n=out.length; add('sea '+zn, x, z, 0); if(out.length>n){ sea[zn]=(sea[zn]||0)+1; sea['@'+zn]=[x,z] } }
  for(const [i,k] of W._lakes().entries()){ W.gather((k.b.min.x+k.b.max.x)/2,(k.b.min.z+k.b.max.z)/2, Math.max(k.b.max.x-k.b.min.x, k.b.max.z-k.b.min.z)/2+10); for(let t=0;t<100 && !k.grid?.build(2000);t++) await new Promise(r=>setTimeout(r,50)); let p=null, m=0; const dx=k.b.max.x-k.b.min.x, dz=k.b.max.z-k.b.min.z, st=Math.max(32, Math.max(dx,dz)/60); for(let x=k.b.min.x+st/2;x<k.b.max.x;x+=st) for(let z=k.b.min.z+st/2;z<k.b.max.z;z+=st){ const L=W._lake({x, y:k.b.min.y-2000, z}); if(L<-1e8) continue; const d=L-H(x,z); if(d>m){ m=d; p=[x,z,L] } } if(p && m>10) add('lake'+i+' '+A.zoneAt(p[0],p[1]), p[0], p[1], Math.round(p[2])) }
  return JSON.stringify(out) })()`));
for (const n of [45, 61]) { const p = shores[n];
  console.log(n, p.w, await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const P=${JSON.stringify(p)}; A.ground(); if(A.mode!=='world') await A.leave();
    const x=P.sx+P.dx*24, z=P.sz+P.dz*24; await Q.stand(A.zoneAt(x,z)||A.zoneAt(P.sx,P.sz)||'qeynos', [x, Math.max(A.terrain.height(x,z), P.L)+8, z], {world:true, wait:2000}); W._gate=()=>{}; for(let i=0;i<60 && !W.gather(P.sx,P.sz,400);i++) await s(50); await s(800);
    W.p.set(x, Math.max(W.land(x,z,P.L+40), P.L)+4, z); W.v.set(0,0,0); W.swim=false; let f=0; const out=[]; const t=()=>Math.round((W.p.x-P.sx)*P.dx+(W.p.z-P.sz)*P.dz); const rec=(tag)=>out.push(tag+" t"+t()+" y"+Math.round(W.p.y)+(W.swim?" swim":W.ground?" ground":" air")+" land "+Math.round(W.land(W.p.x,W.p.z,W.p.y+5))+" lake "+Math.round(Math.max(-9999,W._lake(W.p)))+" x"+Math.round(W.p.x)+" z"+Math.round(W.p.z));
    const step=(keys)=>{ K.clear(); for(const c of keys) K.add(c); W.update(1/30); K.clear(); f++ };
    for(let i=0;i<30;i++) step([]); rec('start');
    W.yaw=Math.atan2(P.dx, P.dz); W.pitch=0; let swam=0; for(let i=0;i<360;i++){ step(['KeyW']); if(W.swim) swam++; if(swam>90) break } rec('turn');
    W.yaw=Math.atan2(-P.dx, -P.dz); for(let i=0;i<300;i++){ step(['KeyW']); if(i%30===29) rec('W'); if(!W.swim && W.ground && t()>0) break } window.__keep=[W.p.x,W.p.y,W.p.z]; W.pitch=0.2; W._look(0); await Q.frames(1); await s(1500);
    return out.join(' | ') })()`));
  const a = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); fs.writeFileSync(`qa/pics/water/lakeshore${n}.jpg`, Buffer.from(a.result.data, 'base64'));
}
ws.close(); process.exit(0);
