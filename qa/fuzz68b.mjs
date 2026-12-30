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
// random strokes from the top of each way down (seeded): does a swimmer under the surface ever get dry, fall or get put back?
console.log(await ev(`(async()=>{ const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); A.ground(); if(A.mode!=='world') await A.leave();
  let seed=7; const rnd=(n)=>{ seed=(seed*16807)%2147483647; return seed%n };
  const sets=[['KeyW'],['KeyW','KeyQ'],['KeyW','KeyQ'],['KeyQ'],['KeyW','Space'],['KeyS','KeyQ'],['KeyA','KeyQ'],['KeyD','KeyQ'],['KeyW','ShiftLeft','KeyQ']];
  const out=[];
  for(const [wx,wz] of [[-48666,-8134],[-46402,-8335]]){ await Q.stand('lakerathe', [wx, 0, wz], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<200 && !W.gather(wx,wz,200);i++) await s(100); await s(3000);
    let dry=0, deep=0, reached=0, first=[];
    for(let run=0;run<90;run++){ W.p.set(wx,-12,wz); W.v.set(0,0,0); W.swim=true; W.ground=false; let prev=W.p.clone(), bad=null, f=0, low=0, n=0, at=null, keys_=null;
      for(let k=0;k<45 && !bad;k++){ const yaw=rnd(16)*Math.PI/8, keys=sets[rnd(sets.length)]; W.yaw=yaw; W.pitch=0;
        for(let i=0;i<22;i++){ K.clear(); for(const c of keys) K.add(c); W.update(1/30); f++; const p=W.p; if(p.y<low) low=p.y; n = (!W.swim && p.y<-20) ? n+1 : 0; if(n){ const S=(window.__S||(window.__S={dur:0,fall:0,dryView:0,frames:0,epis:0,hist:{}})); if(n===1){ window.__y0=p.y; S.epis++ } if(n>S.dur) S.dur=n; if(window.__y0-p.y>S.fall) S.fall=window.__y0-p.y; S.frames++; W._look(0); if(!(W.drowned(A.cam.position)>0)) S.dryView++; } if(n===1){ at=[p.x,p.y,p.z].map(Math.round).join(' ')+' land '+(W.land(p.x,p.z,p.y+5.5)<-1e8?'none':Math.round(W.land(p.x,p.z,p.y+5.5)))+' floor '+(W.floor(p.x,p.z,p.y+4)<-1e8?'none':Math.round(W.floor(p.x,p.z,p.y+4)))+' over '+Math.round(Math.min(9999,W.over(p.x,p.z,p.y+5.3)[0]))+(W.ground?' standing':' air'); keys_=keys.join('+')+' yaw '+Math.round(yaw*180/Math.PI) } if(n>=400) bad='dry 8 frames, first at '+at+' keys '+keys_; else if(p.distanceTo(prev)>25) bad='jump to '+[p.x,p.y,p.z].map(Math.round).join(' ')+' from '+[prev.x,prev.y,prev.z].map(Math.round).join(' '); prev.copy(p); const h=(window.__H||(window.__H=[])); h.push(run+' f'+f+' '+[p.x,p.y,p.z].map(v=>v.toFixed(1)).join(' ')+(W.swim?' swim':W.ground?' ground':' air')+' feet '+(A.hollow.wet({x:p.x,y:p.y+1,z:p.z})?1:0)+' eye '+(A.hollow.wet({x:p.x,y:p.y+5.2,z:p.z})?1:0)+' land '+(W.land(p.x,p.z,p.y)<-1e8?'none':Math.round(W.land(p.x,p.z,p.y)))+' floor '+(W.floor(p.x,p.z,p.y+4)<-1e8?'none':Math.round(W.floor(p.x,p.z,p.y+4)))+' '+keys.join('+')+' yaw '+Math.round(yaw*180/Math.PI)); if(h.length>8) h.shift(); if(bad && bad.startsWith('jump') && !window.__J) window.__J=h.join('\\n'); if(bad) break } K.clear(); }
      if(bad){ dry++; let lo=W.p.y; const q=W.p.clone(); let back=false; for(let i=0;i<300;i++){ K.clear(); if(i<150) K.add('KeyW'); W.update(1/30); if(W.p.y<lo) lo=W.p.y; if(W.swim) back=true; } K.clear(); const kind=(lo<-800?'FALLS':back?'swims again':W.ground?'stands':'?'); out['k'+kind]=(out['k'+kind]||0)+1; if(first.length<6 && kind!=='swims again') first.push('run '+run+': '+bad+' -> '+kind+' low '+Math.round(lo)+' ends '+[W.p.x,W.p.y,W.p.z].map(Math.round).join(' ')); else if(first.length<3) first.push('run '+run+': '+bad+' -> '+kind) } if(low<-280) reached++; if(low<-100) deep++; if(run%6===5) await s(20) }
    out.push('way '+wx+','+wz+': '+JSON.stringify(Object.fromEntries(Object.entries(out).filter(([k])=>k[0]==='k')))+' '); for(const k of Object.keys(out).filter(k=>k[0]==='k')) delete out[k]; out.push(dry+' of 90 leave the water; below -100 in '+deep+', down to the cavern in '+reached+'\\n  '+first.join('\\n  ')) }
  out.push('dry episodes: '+JSON.stringify(window.__S||'none')); if(window.__J) out.push('jump trace:\\n'+window.__J); return out.join('\\n') })()`));
ws.close(); process.exit(0);
