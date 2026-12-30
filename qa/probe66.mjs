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
fs.mkdirSync('qa/pics/water', { recursive: true });
const P = [['lake4a',70668,-30652,347],['lake4b',70740,-30532,355],['lake13',-14094,-21817,49],['lake18a',-27215,-20807,30],['lake18b',-26591,-20529,30],['lake29',-77716,-1508,261],['ek-edge',-39610,-21515,284],['qn-pool',-69862,-22138,18]];
for (const [n, x, z, L] of P) {
  console.log(n, await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand(A.zoneAt(${x},${z}), [${x}, ${L}+25, ${z}], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<100 && !W.gather(${x},${z},200);i++) await s(50); W.p.set(${x}, ${L}+25, ${z}); W.v.set(0,0,0); W.swim=false; for(let i=0;i<120;i++){ K.clear(); W.update(1/30) } const p=W.p, f=(v)=>v<-1e8?'none':Math.round(v); const out='ends y '+Math.round(p.y)+(W.swim?' swim':W.ground?' ground':' air')+' surface '+${L}+' lake '+f(W._lake(p))+' water '+f(W.water(p))+' over '+f(W.over(p.x,p.z,p.y+.1,true)[0])+' land '+f(W.land(p.x,p.z,p.y+2))+' floor '+f(W.floor(p.x,p.z,p.y+4))+' moved '+Math.round(Math.hypot(p.x-(${x}),p.z-(${z}))); W.yaw=0; W.pitch=-0.6; await Q.frames(2); await s(2500); return out })()`));
  const a = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/water/${n}.jpg`, Buffer.from(a.result.data, 'base64'));
  await ev('(async()=>{ atlas.walk.stop(); await Q.idle(); const A=atlas; A.rig.tilt=0.7; A.rig.D=500; A.rig.update(0.016); await new Promise(r=>setTimeout(r,3500)); return 1 })()');
  const b = await send('Page.captureScreenshot', { format: 'jpeg', quality: 70 }); fs.writeFileSync(`qa/pics/water/${n}-air.jpg`, Buffer.from(b.result.data, 'base64'));
}
ws.close(); process.exit(0);
