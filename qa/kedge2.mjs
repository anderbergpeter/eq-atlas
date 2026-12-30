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
// Kedge Keep: swim in from the surface, out again through the exit and up; water every frame; then pictures, close up, of both gates
fs.mkdirSync('qa/pics/kedge', { recursive: true });
const snapK = async (n) => { const p = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }); fs.writeFileSync(`qa/pics/kedge/${n}.jpg`, Buffer.from(p.result.data, 'base64')); };
console.log(await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const where=()=>A.mode==='world'?'world:'+A.zoneAt(W.p.x,W.p.z):A.zoneIn, at=()=>[W.p.x,W.p.y,W.p.z].map(v=>Math.round(v));
  A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand('cauldron', [13600, 0, -15300], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<200 && !W.gather(13600,-15300,200);i++) await s(100); await s(3000); for(let f=0;f<90;f++){ K.clear(); W.update(1/30) }
  const trace=[]; let last=null, fr=0; const note=(tag)=>{ fr++; const st=(W.swim?'wet':'dry')+' '+where(); if(st!==last){ trace.push(tag+' f'+fr+' '+st+' at '+at().join(' ')); last=st } };
  const go=async(T, tag, near, max)=>{ const p0=W.p.clone(); W._gate=()=>{}; const found=await window.__swim(T, near, max); W.p.copy(p0); W.v.set(0,0,0); W.swim=true; delete W._gate; W.from=W._exits().find(e=>W._at(e,W.p))||null; let took=false;
    for(const [yaw,keys] of found.acts){ W.v.set(0,0,0); W.yaw=yaw; W.pitch=0; for(let f=0;f<26 && !took;f++){ K.clear(); for(const c of keys) K.add(c); W.update(1/30); note(tag); if(A.busy||W.hold) took=true; } K.clear(); if(took) break; }
    for(let f=0;f<90 && !took;f++){ W.yaw=Math.atan2(-(T[0]-W.p.x), -(T[2]-W.p.z)); await Q.frames(1,['KeyW']); note(tag); if(A.busy||W.hold) took=true; }
    if(took){ await Q.idle(); for(let k=0;k<60&&W.hold;k++) await s(100); await s(1500); } return { found:found.reached, nearest:found.nearest, strokes:found.acts.length, taken:took, now:at().join(' '), zone:where(), yaw:+W.yaw.toFixed(2) }; };
  const inn=await go([13600,-792,-15243], 'in', 9, 4000);
  for(let f=0;f<45;f++){ K.clear(); W.update(1/30); note('rest') }
  const out=await go([13602,-800,-15277], 'out', 8, 3000);
  let back=false; const z1=where(); for(let f=0;f<60;f++){ await Q.frames(1,['KeyW']); note('on'); if(A.busy||W.hold||where()!==z1){ back=true; await Q.idle(); break } }
  for(let f=0;f<900 && W.swim && !back;f++){ K.clear(); K.add('Space'); W.update(1/30); note('up'); if(f%30===0) await s(0); if(W.p.y>-501.5) break } K.clear();
  return JSON.stringify({ in:inn, out, takenBackWhenWalkingOn:back, end:at().join(' ')+' '+(W.swim?'wet':'dry')+' '+where(), changes:trace }) })()`));
// close up: swim straight towards each gate a little at a time and picture every step
for (const [side, zone, from, to] of [['out', 'kedge', [13602, -800, -15245], [13602, -800, -15280]], ['in', 'cauldron', [13600, -792, -15205], [13600, -792, -15243]]]) {
  await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); W._gate=()=>{}; W.stop(); await Q.idle(); if('${zone}'==='kedge'){ if(A.mode!=='world') await A.leave(); await A.enter('kedge'); await Q.idle(); } else { if(A.mode!=='world') await A.leave(); A.ground(); } await Q.stand('${zone}', ${JSON.stringify(from)}, {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<100 && !W.gather(${from[0]},${from[2]},60);i++) await s(100); W.p.set(${from.join()}); W.v.set(0,0,0); W.swim=true; W.yaw=Math.atan2(-(${to[0]}-${from[0]}), -(${to[2]}-(${from[2]}))); W.pitch=0; await s(1500); return 1 })()`);
  const rows = [];
  for (let i = 0; i < 24; i++) {
    const r = await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys; for(let f=0;f<3;f++){ K.clear(); K.add('KeyW'); W.update(1/30); } K.clear(); await Q.draw(150); return (W.swim?'w':'d')+' '+Math.round(W.p.x)+','+Math.round(W.p.y)+','+Math.round(W.p.z) })()`);
    rows.push(r); await snapK(`${side}-${String(i).padStart(2, '0')}`);
  }
  console.log(side, rows.join(' | '));
}
ws.close(); process.exit(0);
