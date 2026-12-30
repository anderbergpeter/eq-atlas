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
// flooded dungeons: find water in each, dive along the bottom eight ways, then up
const zones = JSON.parse(await ev("JSON.stringify(Object.keys(atlas.W.zones).filter(s=>atlas.W.zones[s].kind!=='outdoor'&&atlas.SI[s]))"));
console.log('zones', zones.length);
for (const [n, z] of zones.entries()) {
  if (n < +(process.env.FROM || 0) || n >= +(process.env.TO || 999)) continue;
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)), Z='${z}'; A.ground(); if(A.mode!=='world') await A.leave(); await A.enter(Z); for(let i=0;i<80 && (A.busy||A.rig.anim);i++) await s(100); await s(700); if(!A.wetIn||!A.wetIn.length) return 'no water map';
    const o=A.W.zones[Z], mn=A.SI[Z].min, mx=A.SI[Z].max; let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647 };
    const xs=A.SI[Z]; const wet=[]; const k=o.turn?-1:1; for(let i=0;i<60000 && wet.length<600;i++){ const x=mn[0]+rnd()*(mx[0]-mn[0]), y=mn[1]+rnd()*(mx[1]-mn[1]), zz=mn[2]+rnd()*(mx[2]-mn[2]); if(!W._wet(x,y,zz) || !W._wet(x,y+5.5,zz) || !W._wet(x,y-3,zz)) continue; wet.push([x,y,zz]) }
    if(!wet.length) return 'no water point found';
    const pick=[wet[0]]; while(pick.length<4){ let b=null,m=0; for(const q of wet){ const d=Math.min(...pick.map(p=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]))); if(d>m){m=d;b=q} } if(m<60) break; pick.push(b) }
    await W.start(); for(let i=0;i<60 && (!A.rig.foot||W.glide);i++) await s(100); W._gate=()=>{};
    const bad=[]; let tried=0, moved=0;
    for(const [n,q] of pick.entries()){ for(let d=0;d<8;d++){ W.p.set(q[0], q[1], q[2]); W.gather(q[0],q[2],150); await s(20); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=d*Math.PI/4; W.pitch=0; K.clear(); W.update(1/30); if(!W.swim) continue; tried++; let prev=W.p.clone(), dry=0, hit=false;
          for(const [keys,len] of [[['KeyQ'],90],[['KeyW','KeyQ'],120],[['KeyW','Space'],180]]){ for(let i=0;i<len && !hit;i++){ K.clear(); for(const c of keys) K.add(c); W.update(1/30); K.clear(); const p=W.p; const under=!W.swim && W._wet(p.x,p.y+5.5,p.z); dry=under?dry+1:0; if(dry>=5){ hit=true; bad.push('pool '+n+' dir '+d+': DRY under water at '+[p.x,p.y,p.z].map(Math.round).join(' ')+(W.ground?' standing':' air')) } else if(p.distanceTo(prev)>30){ hit=true; bad.push('pool '+n+' dir '+d+': JUMP '+[prev.x,prev.y,prev.z].map(Math.round).join(' ')+' > '+[p.x,p.y,p.z].map(Math.round).join(' ')) } prev.copy(p) } } if(Math.hypot(W.p.x-q[0],W.p.z-q[2])>6) moved++ } await s(0) }
    W.stop(); return 'pools '+pick.length+' dives '+tried+' moved '+moved+' bad '+bad.length+(bad.length?' | '+bad.slice(0,3).join(' | '):'') })()`);
  console.log(n, z, r);
}
ws.close(); process.exit(0);
