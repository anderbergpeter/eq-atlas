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
const pts = JSON.parse(await ev(`(async()=>{ const A=atlas, W=A.walk, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave(); const out=[];
  for(const [i,k] of W._lakes().entries()){ W.gather((k.b.min.x+k.b.max.x)/2,(k.b.min.z+k.b.max.z)/2, Math.max(k.b.max.x-k.b.min.x, k.b.max.z-k.b.min.z)/2+10); for(let t=0;t<100 && !k.grid?.build(2000);t++) await s(50);
    const dx=k.b.max.x-k.b.min.x, dz=k.b.max.z-k.b.min.z, step=Math.max(24, Math.min(dx,dz)/24, Math.max(dx,dz)/120), c=[];
    for(let x=k.b.min.x+step/2;x<k.b.max.x;x+=step) for(let z=k.b.min.z+step/2;z<k.b.max.z;z+=step){ const L=W._lake({x, y:k.b.min.y-2000, z}); if(L<-1e8) continue; const h=A.terrain.height(x,z); const d=L-h; if(d>14) c.push([x,z,L,d]); }
    const pick=[]; if(c.length){ pick.push(c.reduce((a,b)=>b[3]>a[3]?b:a)); const n=c.length>400?5:c.length>60?3:1; while(pick.length<n){ let best=null,m=-1; for(const q of c){ const d=Math.min(...pick.map(p=>Math.hypot(q[0]-p[0],q[1]-p[1]))); if(d>m){m=d;best=q} } if(m<60) break; pick.push(best) } }
    for(const p of pick) out.push({ w:'lake'+i, x:Math.round(p[0]), z:Math.round(p[1]), L:Math.round(p[2]), deep:Math.round(p[3]) }); }
  for(const [i,g] of A.hollow.l.entries()){ if(!g.wet.length) continue; for(const [a,b,c,d,y] of g.wet.slice(0,4)) out.push({ w:'passage'+i, x:Math.round((a+c)/2), z:Math.round((b+d)/2), L:Math.round(y), deep:null }); }
  return JSON.stringify(out.map(p=>{ const zn=A.zoneAt(p.x,p.z); const o=zn&&A.W.zones[zn]; if(o){ const k=o.turn?1:-1; p.zone=zn; p.loc=[Math.round((p.z-o.off[1])/k), Math.round((p.x-o.off[0])/k)] } return p })) })()`));
console.log('places', pts.length);
for (const [n, p] of pts.slice(+process.env.FROM || 0, +process.env.TO || 999).entries()) {
  const r = await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const P=${JSON.stringify(p)}, EYE=5.5; A.ground(); if(A.mode!=='world') await A.leave();
    const bad=[], shore={ ground:0, swims:0, stuck:[] }; let reached=1e9;
    for(let d=0;d<8;d++){ await Q.stand(A.zoneAt(P.x,P.z)||'lakerathe', [P.x, P.L-3, P.z], {world:true, wait:d?100:2500}); W._gate=()=>{}; if(!d){ for(let i=0;i<100 && !W.gather(P.x,P.z,150);i++) await s(50); await s(800); } W.p.set(P.x, P.L-4.6, P.z); W.v.set(0,0,0); W.swim=true; W.ground=false; W.yaw=d*Math.PI/4; W.pitch=0;
      if(!d){ for(let i=0;i<20;i++){ K.clear(); W.update(1/30) } if(!W.swim) return JSON.stringify({ skip:'not in water at the start' }); W.p.set(P.x, P.L-4.6, P.z); W.v.set(0,0,0) }
      let lastL=P.L, dry=0, prev=W.p.clone(), found=false, f=0;
      const step=(keys, phase)=>{ K.clear(); for(const c of keys) K.add(c); W.update(1/30); K.clear(); f++; const p=W.p; const jump=p.distanceTo(prev);
        if(W.swim){ const L=W.water(p); if(L>-1e8) lastL=L; dry=0 } else { const over=Math.max(W._lake(p), P.w.startsWith('passage')?lastL:-1e9); if(over-(p.y+EYE)>4) dry++; else dry=0; }
        if(!found && jump>30){ bad.push(phase+' dir '+d+': JUMP from '+[prev.x,prev.y,prev.z].map(Math.round).join(' ')+' to '+[p.x,p.y,p.z].map(Math.round).join(' ')); found=true }
        if(!found && dry>=6){ bad.push(phase+' dir '+d+': DRY under water at '+[p.x,p.y,p.z].map(Math.round).join(' ')+' surface '+Math.round(lastL)+(W.ground?' standing':' falling')+' land '+(W.land(p.x,p.z,p.y+EYE)<-1e8?'none':Math.round(W.land(p.x,p.z,p.y+EYE)))+' floor '+(W.floor(p.x,p.z,p.y+4)<-1e8?'none':Math.round(W.floor(p.x,p.z,p.y+4)))); found=true }
        if(p.y<reached) reached=p.y; prev.copy(p); };
      for(let i=0;i<300 && !found;i++){ step(['KeyW','KeyQ'],'down'); if(i%60===59) await s(0) }
      const mark=[]; for(let i=0;i<600 && !found;i++){ step(['KeyW','Space'],'up'); if(!W.swim && W.ground) break; if(i%100===99){ mark.push(W.p.clone()); await s(0) } }
      if(found) continue; if(!W.swim && W.ground) shore.ground++; else if(mark.length>=3 && mark.at(-1).distanceTo(mark.at(-3))<4 && W.swim) shore.stuck.push('dir '+d+' '+[W.p.x,W.p.y,W.p.z].map(Math.round).join(' ')); else shore.swims++; }
    return JSON.stringify({ lowest:Math.round(reached), bad, shore }) })()`);
  console.log((+process.env.FROM || 0) + n, p.w, p.zone, 'loc', p.loc?.join(','), 'xz', p.x, p.z, 'surface', p.L, r);
}
ws.close(); process.exit(0);
