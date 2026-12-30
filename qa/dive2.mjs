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
// dive in every lake, river and drowned passage: eight ways down and along the bottom (W+Q), then up towards the shore (W+Space). One line a place, anomalies named
// one place, one direction, traced: node qa/dive1.mjs x z surface dir down|up
const [X, Z, L, D] = process.env.P.split(",").map(Number);
console.log(await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand(A.zoneAt(${X},${Z}), [${X}, ${L}-3, ${Z}], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<100 && !W.gather(${X},${Z},300);i++) await s(50); await s(1500); W.p.set(${X}, ${L}-4.6, ${Z}); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=${D}*Math.PI/4; W.pitch=0;
  const hist=[]; let f=0, dry=0, last=${L}; const rec=()=>{ const p=W.p, w=W.water(p), lk=W._lake(p); const h=A.hollow.wet({x:p.x,y:p.y+1,z:p.z}), e=A.hollow.wet({x:p.x,y:p.y+5.2,z:p.z}); return 'f'+f+' at '+[p.x,p.y,p.z].map(v=>v.toFixed(1)).join(' ')+(W.swim?' swim':W.ground?' ground':' AIR')+' water '+(w<-1e8?'none':Math.round(w))+' lake '+(lk<-1e8?'none':Math.round(lk))+' hollowFeet '+(h?1:0)+' eye '+(e?1:0)+' terrain '+Math.round(A.terrain.height(p.x,p.z))+' land '+(W.land(p.x,p.z,p.y+5.5)<-1e8?'none':Math.round(W.land(p.x,p.z,p.y+5.5)))+' floor '+(W.floor(p.x,p.z,p.y+4)<-1e8?'none':Math.round(W.floor(p.x,p.z,p.y+4)))+' view '+(W.drowned(A.cam.position)>0?'wet':'dry') };
  let was=true, cut=null; for(let i=0;i<300 && !cut;i++){ K.clear(); K.add('KeyW'); K.add('KeyQ'); W.update(1/30); K.clear(); f++; hist.push(rec()); if(was && !W.swim) cut=hist.slice(-4); was=W.swim; if(f%90===0) await s(30) }
  const out=cut||['no switch to dry', ...hist.filter((h,i)=>i%30===0)]; for(let i=0;i<90;i++){ K.clear(); K.add('KeyW'); K.add('KeyQ'); W.update(1/30); K.clear(); f++; if(i%10===9) out.push(rec()); if(i%30===29) await s(30) }
  return out.join('\\n') })()`));
ws.close(); process.exit(0);
