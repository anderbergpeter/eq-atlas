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
const H = `const A=atlas, W=A.walk, K=A.rig.keys, s=(ms)=>new Promise(r=>setTimeout(r,ms)); const where=()=>A.mode==='world'?'world:'+A.zoneAt(W.p.x,W.p.z):A.zoneIn, at=()=>[W.p.x,W.p.y,W.p.z].map(v=>Math.round(v)).join(' ');`;
const E = (body) => ev(`(async()=>{ ${H} ${body} })()`);
const beginC = () => E(`delete W._gate; A.ground(); if(A.mode!=='world') await A.leave(); await Q.stand('cauldron', [13600, 0, -15300], {world:true, wait:3000}); W._gate=()=>{}; for(let i=0;i<200 && !W.gather(13600,-15300,200);i++) await s(100); await s(3000); for(let f=0;f<90;f++){ K.clear(); W.update(1/30) } return at()+' '+(W.swim?'wet':'dry')`);
// replay the strokes found, a few frames at a time, a picture after each piece; water every frame
const replay = async (tag, every) => {
  await E(`delete W._gate; W.from=W._exits().find(e=>W._at(e,W.p))||null; window.__q=[]; for(const [yaw,keys] of window.__acts) for(let f=0;f<26;f++) window.__q.push([yaw,keys,f===0]); window.__st=null; window.__tr=[]; window.__n=0; return 1`);
  let i = 0;
  for (; i < 400; i++) {
    const r = await E(`let took=false; for(let f=0;f<${every};f++){ const c=window.__q.shift(); if(!c) break; const [yaw,keys,first]=c; if(first) W.v.set(0,0,0); W.yaw=yaw; W.pitch=0; K.clear(); for(const k of keys) K.add(k); W.update(1/30); K.clear(); window.__n++; const st=(W.swim?'wet':'dry')+' '+where(); if(st!==window.__st){ window.__tr.push('f'+window.__n+' '+st+' at '+at()); window.__st=st } if(A.busy||W.hold){ took=true; break } } await Q.draw(60); return JSON.stringify({ took, left: window.__q.length })`);
    if (!String(r).startsWith('{')) { console.log(tag, r); break; }
    const q = JSON.parse(r); if (q.took) break; await snapK(`${tag}-${String(i).padStart(3, '0')}`); if (!q.left) break;
  }
  return E(`await Q.idle(); for(let k=0;k<60&&W.hold;k++) await s(100); await s(1500); return JSON.stringify({ pictures: ${i}, frames: window.__n, now: at(), zone: where(), yaw: +W.yaw.toFixed(2), changes: window.__tr.slice(0,12), changesInAll: window.__tr.length })`);
};
// pools indoors: find water by the game's own cells, look at it from just above and from under
await E(`W.stop(); await Q.idle(); if(!window.__up){ const o=A.rig.update.bind(A.rig); window.__up=o; A.rig.update=(dt)=>{ o(dt); const c=window.__cam; if(c){ A.cam.position.set(...c.p); A.cam.lookAt(...c.t); A.cam.updateMatrixWorld(); } }; } return 1`);
for (const zone of ['guktop', 'gukbottom']) {
  const r = await E(`window.__cam=null; if(A.mode!=='world') await A.leave(); await A.enter('${zone}'); await Q.idle(); await s(3000); const B=A.SI['${zone}'];
    const cells=[]; for(let x=B.min[0]; x<=B.max[0]; x+=12) for(let z=B.min[2]; z<=B.max[2]; z+=12) for(let y=B.max[1]; y>=B.min[1]; y-=6) if(W._wet(x,y,z) && !W._wet(x,y+6,z)) cells.push([x,y,z]);
    const good=[]; for(const [x,y,z] of cells){ if(good.some(g=>Math.hypot(g[0]-x,g[2]-z)<200)) continue; W.gather(x,z,14); const f=W.floor(x,z,y); if(!(f>y-40 && f<y)) continue; let top=y; while(W._wet(x,top+0.5,z) && top<y+40) top+=0.5; if(W.over(x,z,top+0.2)[0]<top+9) continue; if(![[10,0],[-10,0],[0,10],[0,-10]].every(([a,b])=>W._wet(x+a,y,z+b))) continue; good.push([x,f,z,top]); if(good.length>=4) break }
    window.__g=good; return JSON.stringify(good.map(g=>g.map(Math.round)))`);
  console.log(zone, 'pools (x floor z surface):', r);
  const n = await E('return window.__g.length');
  for (let k = 0; k < Math.min(3, +n || 0); k++) {
    const got = await E(`window.__cam=null; const [x,f,z,top]=window.__g[${k}]; await Q.stand('${zone}', [x, f, z], {world:true, wait:1500}); await Q.frames(30); await s(800); return 'stands '+at()+' surface '+Math.round(top)+(W.swim?' swims':' wades')+' eye '+(W.drowned(A.cam.position)>0?'wet':'dry')`);
    console.log(' ', k, got);
    for (const [tag, yaw, pitch] of [['a', 0, -0.45], ['b', 1.57, -0.45], ['c', 3.14, -0.45], ['d', 4.71, -0.45]]) { await E(`W.yaw=${yaw}; W.pitch=${pitch}; await Q.frames(2); await s(700); return 1`); await snapK(`pool3-${zone}-${k}-${tag}`); }
  }
}
ws.close(); process.exit(0);
