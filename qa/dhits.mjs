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
// (copy) replay the hits of dpools.mjs with a trace. node qa/dhits.mjs
// flooded dungeons: find water in each, dive along the bottom eight ways, then up
const HITS = [['qcat',2,0],['guktop',2,0],['hole',1,0],['kaladimb',2,4],['nurga',0,0],['sirens',2,2],['sleeper',0,0],['growthplane',1,0],['mischiefplane',3,3],['gukbottom',3,6]];
fs.mkdirSync('qa/pics/dhits', { recursive: true });
for (const [z, pool, dir] of HITS) {
  if (process.env.ONLY && !process.env.ONLY.split(',').includes(z)) continue;
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)), Z='${z}'; A.ground(); if(A.mode!=='world') await A.leave(); await A.enter(Z); for(let i=0;i<80 && (A.busy||A.rig.anim);i++) await s(100); await s(700);
    const mn=A.SI[Z].min, mx=A.SI[Z].max; let seed=11; const rnd=()=>{ seed=(seed*16807)%2147483647; return seed/2147483647 }; const wet=[]; for(let i=0;i<60000 && wet.length<600;i++){ const x=mn[0]+rnd()*(mx[0]-mn[0]), y=mn[1]+rnd()*(mx[1]-mn[1]), zz=mn[2]+rnd()*(mx[2]-mn[2]); if(!W._wet(x,y,zz) || !W._wet(x,y+5.5,zz) || !W._wet(x,y-3,zz)) continue; wet.push([x,y,zz]) }
    const pick=[wet[0]]; while(pick.length<4){ let b=null,m=0; for(const q of wet){ const d=Math.min(...pick.map(p=>Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]))); if(d>m){m=d;b=q} } if(m<60) break; pick.push(b) }
    await W.start(); for(let i=0;i<60 && (!A.rig.foot||W.glide);i++) await s(100); const g0=W._gate; W._gate=()=>{};
    window.__wet=false; window.__left=null; const q=pick[${pool}], R=(a)=>a.map(Math.round).join(' ');
    W.p.set(q[0],q[1],q[2]); W.gather(q[0],q[2],150); await s(200); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=${dir}*Math.PI/4; W.pitch=0; K.clear(); W.update(1/30);
    let prev=W.p.clone(), dry=0, hit=null, f=0; const trail=[]; const freed0=(W.freed||[]).length;
    for(const [keys,len] of [[['KeyQ'],90],[['KeyW','KeyQ'],120],[['KeyW','Space'],180]]){ for(let i=0;i<len && !hit;i++){ K.clear(); for(const c of keys) K.add(c); const safe0=W.safe&&[W.safe.x,W.safe.y,W.safe.z]; W.update(1/30); K.clear(); f++; const p=W.p;
        trail.push([f, keys.join('+'), R([p.x,p.y,p.z]), W.swim?'swim':W.ground?'stand':'air', (W._wet(p.x,p.y+.4,p.z)?1:0)+''+(W._wet(p.x,p.y+5.5,p.z)?1:0)]); if(trail.length>6) trail.shift(); const nowWet=W._wet(p.x,p.y+.4,p.z); if(window.__wet && !nowWet){ window.__left={f, keys:keys.join('+'), at:R([p.x,p.y,p.z]), floorBelow:Math.round(W.floor(p.x,p.z,p.y+1)) } } window.__wet=nowWet;
        const under=!W.swim && W._wet(p.x,p.y+5.5,p.z); dry=under?dry+1:0; if(dry>=5) hit={kind:'dry',at:[p.x,p.y,p.z]}; else if(p.distanceTo(prev)>30) hit={kind:'jump',from:[prev.x,prev.y,prev.z],to:[p.x,p.y,p.z],safe:safe0, toIsSafe: safe0&&Math.hypot(p.x-safe0[0],p.y-safe0[1],p.z-safe0[2])<2, freed:(W.freed||[]).length-freed0}; prev.copy(p) } }
    if(!hit) return {none:true, at:R([W.p.x,W.p.y,W.p.z])};
    const out={f, kind:hit.kind, minY:Math.round(mn[1]), zoneIn:A.zoneIn, start:R(q)};
    if(hit.kind==='jump'){ Object.assign(out,{from:R(hit.from),to:R(hit.to),safe:hit.safe&&R(hit.safe),toIsSafe:hit.toIsSafe,freed:hit.freed}); window.__h=hit.from; }
    else { const p=W.p; out.at=R([p.x,p.y,p.z]); out.floor=Math.round(W.floor(p.x,p.z,p.y+3)); out.over=W.over(p.x,p.z,p.y+.5)[0]-p.y; out.wetColumn=[-3,0,1,2,3,4,5,6,8,12,20,40].filter(d=>W._wet(p.x,p.y+d,p.z)); window.__h=[p.x,p.y,p.z]; }
    if(hit.kind==='dry'){ const p0=W.p.clone(); { let n=0; for(let i=0;i<150;i++){ K.clear(); K.add('KeyQ'); W.update(1/30); K.clear(); if(!W.swim && W._wet(W.p.x,W.p.y+5.5,W.p.z)) n++ } out.stillDiving={L:Math.round(W.water(W.p)*10)/10, mode:A.mode, ground:W.ground, under:Math.round(W.under(W.p.x,W.p.z,W.p.y+2.8,W.p.y)*10)/10, y:Math.round(W.p.y*10)/10, rung:!!W.rung, hold:!!W.hold, glide:!!W.glide, dryFramesOf150:n, endsSwimming:W.swim, at:[W.p.x,W.p.y,W.p.z].map(Math.round)}; W.p.copy(p0); W.v.set(0,0,0); W.swim=false; } let swam=0, up=0; for(let i=0;i<120;i++){ K.clear(); K.add('Space'); if(i>60) K.add('KeyW'); W.update(1/30); K.clear(); if(W.swim) swam++; up=Math.max(up,W.p.y-p0.y); } out.withSpace={swimFrames:swam, rose:Math.round(up)}; W.p.copy(p0); W.v.set(0,0,0); } else out.left=window.__left; W._gate=g0; W.pitch=-.25; await Q.draw(900); return out; })()`);
  console.log(z, pool, dir, JSON.stringify(r));
  const sh = await send('Page.captureScreenshot', { format: 'jpeg', quality: 75 }); if (sh.result) fs.writeFileSync(`qa/pics/dhits/${z}.jpg`, Buffer.from(sh.result.data, 'base64'));
  await ev('(async()=>{ atlas.walk.stop(); await Q.idle(); return 1 })()');
}
ws.close(); process.exit(0);
